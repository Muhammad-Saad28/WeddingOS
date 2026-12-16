-- WeddingOS Phase 2.12.1: Cross-Workflow Booking Conflict Parity & Activity Logging

-- 1. Internal helper to check bookings, availability_blocks, and unexpired tentative_holds
create or replace function public._assert_business_slot_available(
  p_business_id uuid,
  p_date date,
  p_start_time text default null,
  p_end_time text default null,
  p_all_day boolean default true,
  p_resource_name text default null,
  p_exclude_booking_id uuid default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_conflict_count integer;
begin
  -- Check active bookings (both app and manual)
  select count(*) into v_conflict_count
  from public.bookings b
  where b.business_id = p_business_id
    and (p_exclude_booking_id is null or b.id <> p_exclude_booking_id)
    and b.booking_date = p_date
    and b.status in ('Pending', 'Confirmed', 'In Progress')
    and (p_resource_name is null or b.resource_name is null or b.resource_name = p_resource_name)
    and (
      p_all_day = true or b.all_day = true
      or (p_start_time is not null and p_end_time is not null and b.start_time is not null and b.end_time is not null and p_start_time < b.end_time and p_end_time > b.start_time)
    );
  if v_conflict_count > 0 then
    raise exception 'Scheduling conflict: date/time already has an active booking';
  end if;

  -- Check availability blocks
  select count(*) into v_conflict_count
  from public.availability_blocks ab
  where ab.business_id = p_business_id
    and ab.block_date = p_date
    and (
      p_all_day = true or ab.all_day = true
      or (p_start_time is not null and p_end_time is not null and ab.start_time is not null and ab.end_time is not null and p_start_time < ab.end_time and p_end_time > ab.start_time)
    );
  if v_conflict_count > 0 then
    raise exception 'Scheduling conflict: date/time is blocked by the business';
  end if;

  -- Check active, unexpired tentative holds
  select count(*) into v_conflict_count
  from public.tentative_holds th
  where th.business_id = p_business_id
    and th.hold_date = p_date
    and th.status = 'Active'
    and th.expires_at > now()
    and (
      p_all_day = true
      or (p_start_time is not null and p_end_time is not null and th.start_time is not null and th.end_time is not null and p_start_time < th.end_time and p_end_time > th.start_time)
    );
  if v_conflict_count > 0 then
    raise exception 'Scheduling conflict: date/time has an active tentative hold';
  end if;
end;
$$;

revoke all on function public._assert_business_slot_available(uuid, date, text, text, boolean, text, uuid) from public, anon, authenticated;

-- 2. Update accept_quotation_and_confirm_booking with business_profiles FOR UPDATE lock + conflict check
create or replace function public.accept_quotation_and_confirm_booking(p_quotation_id uuid)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_q record;
  v_req record;
  v_booking_id uuid;
begin
  select * into v_q from public.quotations where id = p_quotation_id;
  if not found then
    raise exception 'Quotation not found';
  end if;
  if v_q.planner_id <> auth.uid() then
    raise exception 'Not authorized to accept this quotation';
  end if;

  -- Lock business_profiles first to serialize with manual bookings
  perform 1 from public.business_profiles where id = v_q.business_id for update;

  if v_q.status = 'Accepted' then
    select id into v_booking_id from public.bookings where quotation_id = p_quotation_id;
    return v_booking_id;
  end if;

  select * into v_req from public.booking_requests where id = v_q.booking_request_id;

  -- Enforce unified conflict parity
  perform public._assert_business_slot_available(v_q.business_id, v_req.requested_date, null, null, true, null, null);

  update public.quotations set status = 'Accepted', updated_at = now() where id = p_quotation_id;
  update public.booking_requests set status = 'Accepted', updated_at = now() where id = v_q.booking_request_id;

  insert into public.bookings (
    booking_source, booking_request_id, quotation_id, planner_id, business_id,
    wedding_id, function_id, booking_date, agreed_amount, currency, status
  )
  values (
    'app', v_q.booking_request_id, p_quotation_id, v_q.planner_id, v_q.business_id,
    v_req.wedding_id, v_req.function_id, v_req.requested_date, v_q.total_amount, v_q.currency, 'Confirmed'
  )
  on conflict (quotation_id) do update set updated_at = now()
  returning id into v_booking_id;

  insert into public.booking_activity_history (business_id, booking_id, actor_id, action, summary)
  values (v_q.business_id, v_booking_id, auth.uid(), 'App Booking Confirmed', 'Confirmed via quotation acceptance');

  return v_booking_id;
end;
$$;
