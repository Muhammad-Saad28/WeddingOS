-- WeddingOS Phase 2.11: Unified Availability Calendar & Manual Booking Management

-- 1. Extend bookings table for manual/external bookings
alter table public.bookings
  alter column planner_id drop not null,
  alter column wedding_id drop not null;

alter table public.bookings
  add column if not exists booking_source text not null default 'app' check (booking_source in ('app', 'manual')),
  add column if not exists event_title text,
  add column if not exists start_time text,
  add column if not exists end_time text,
  add column if not exists all_day boolean not null default true,
  add column if not exists resource_name text,
  add column if not exists customer_name text,
  add column if not exists customer_phone text,
  add column if not exists event_type text;

alter table public.bookings
  drop constraint if exists chk_booking_source_ownership;

alter table public.bookings
  add constraint chk_booking_source_ownership check (
    (booking_source = 'app' and planner_id is not null and wedding_id is not null)
    or (booking_source = 'manual')
  );

create index if not exists idx_bookings_biz_date on public.bookings(business_id, booking_date);

-- 2. RLS policies for manual bookings (Business owners only; planners cannot see or modify manual bookings)
drop policy if exists "Business owners can insert own manual bookings" on public.bookings;
create policy "Business owners can insert own manual bookings"
  on public.bookings for insert
  with check (
    booking_source = 'manual'
    and exists (
      select 1 from public.business_profiles bp
      where bp.id = business_id and bp.owner_id = auth.uid()
    )
  );

drop policy if exists "Business owners can delete own manual bookings" on public.bookings;
create policy "Business owners can delete own manual bookings"
  on public.bookings for delete
  using (
    booking_source = 'manual'
    and exists (
      select 1 from public.business_profiles bp
      where bp.id = business_id and bp.owner_id = auth.uid()
    )
  );

-- 3. Atomic RPC for manual booking creation with conflict prevention
create or replace function public.create_manual_booking_safe(
  p_business_id uuid,
  p_event_title text,
  p_booking_date date,
  p_start_time text default null,
  p_end_time text default null,
  p_all_day boolean default true,
  p_resource_name text default null,
  p_customer_name text default null,
  p_customer_phone text default null,
  p_event_type text default 'Wedding',
  p_agreed_amount numeric default 0,
  p_advance_amount numeric default 0,
  p_notes text default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_owner_id uuid;
  v_conflict_count integer;
  v_booking_id uuid;
begin
  -- Lock business row to serialize concurrent booking checks
  select owner_id into v_owner_id
  from public.business_profiles
  where id = p_business_id
  for update;

  if not found or v_owner_id <> auth.uid() then
    raise exception 'Not authorized to manage bookings for this business';
  end if;

  -- Check for overlapping active bookings on the same date & resource
  select count(*) into v_conflict_count
  from public.bookings b
  where b.business_id = p_business_id
    and b.booking_date = p_booking_date
    and b.status in ('Pending', 'Confirmed', 'In Progress')
    and (
      p_resource_name is null
      or b.resource_name is null
      or b.resource_name = p_resource_name
    )
    and (
      p_all_day = true
      or b.all_day = true
      or (
        p_start_time is not null and p_end_time is not null
        and b.start_time is not null and b.end_time is not null
        and p_start_time < b.end_time and p_end_time > b.start_time
      )
    );

  if v_conflict_count > 0 then
    raise exception 'Scheduling conflict: this date/resource already has an active booking';
  end if;

  insert into public.bookings (
    booking_source, business_id, event_title, booking_date,
    start_time, end_time, all_day, resource_name,
    customer_name, customer_phone, event_type,
    agreed_amount, advance_amount, status, notes
  )
  values (
    'manual', p_business_id, p_event_title, p_booking_date,
    p_start_time, p_end_time, p_all_day, p_resource_name,
    p_customer_name, p_customer_phone, p_event_type,
    coalesce(p_agreed_amount, 0), coalesce(p_advance_amount, 0), 'Confirmed', p_notes
  )
  returning id into v_booking_id;

  return v_booking_id;
end;
$$;

revoke all on function public.create_manual_booking_safe(uuid, text, date, text, text, boolean, text, text, text, text, numeric, numeric, text) from public;
grant execute on function public.create_manual_booking_safe(uuid, text, date, text, text, boolean, text, text, text, text, numeric, numeric, text) to authenticated;
