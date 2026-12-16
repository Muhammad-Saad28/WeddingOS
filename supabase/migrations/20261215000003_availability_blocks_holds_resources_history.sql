-- WeddingOS Phase 2.11 Completion: Resources, Availability Blocks, Tentative Holds, Manual Payments & Audit History

-- 1. BUSINESS RESOURCES
create table if not exists public.business_resources (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.business_profiles(id) on delete cascade,
  name text not null,
  resource_type text not null default 'Exclusive',
  description text,
  capacity integer not null default 1 check (capacity > 0),
  quantity integer not null default 1 check (quantity > 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.business_resources enable row level security;

drop policy if exists "Business owners manage own resources" on public.business_resources;
create policy "Business owners manage own resources"
  on public.business_resources for all
  using (exists (select 1 from public.business_profiles bp where bp.id = business_id and bp.owner_id = auth.uid()))
  with check (exists (select 1 from public.business_profiles bp where bp.id = business_id and bp.owner_id = auth.uid()));

-- 2. AVAILABILITY BLOCKS
create table if not exists public.availability_blocks (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.business_profiles(id) on delete cascade,
  resource_id uuid references public.business_resources(id) on delete set null,
  title text not null,
  block_date date not null,
  start_time text,
  end_time text,
  all_day boolean not null default true,
  reason text not null default 'Personal Unavailability',
  notes text,
  created_at timestamptz not null default now()
);

alter table public.availability_blocks enable row level security;

drop policy if exists "Business owners manage own availability blocks" on public.availability_blocks;
create policy "Business owners manage own availability blocks"
  on public.availability_blocks for all
  using (exists (select 1 from public.business_profiles bp where bp.id = business_id and bp.owner_id = auth.uid()))
  with check (exists (select 1 from public.business_profiles bp where bp.id = business_id and bp.owner_id = auth.uid()));

-- 3. TENTATIVE HOLDS
create table if not exists public.tentative_holds (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.business_profiles(id) on delete cascade,
  resource_id uuid references public.business_resources(id) on delete set null,
  created_by uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  hold_date date not null,
  start_time text,
  end_time text,
  expires_at timestamptz not null,
  status text not null default 'Active' check (status in ('Active', 'Confirmed', 'Expired', 'Cancelled')),
  created_at timestamptz not null default now()
);

alter table public.tentative_holds enable row level security;

drop policy if exists "Business owners manage own tentative holds" on public.tentative_holds;
create policy "Business owners manage own tentative holds"
  on public.tentative_holds for all
  using (exists (select 1 from public.business_profiles bp where bp.id = business_id and bp.owner_id = auth.uid()))
  with check (exists (select 1 from public.business_profiles bp where bp.id = business_id and bp.owner_id = auth.uid()));

-- 4. MANUAL BOOKING PAYMENTS LEDGER
create table if not exists public.manual_booking_payments (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete cascade,
  business_id uuid not null references public.business_profiles(id) on delete cascade,
  amount numeric(14,2) not null check (amount > 0),
  payment_method text not null default 'Cash' check (payment_method in ('Cash', 'Bank Transfer', 'Easypaisa', 'JazzCash', 'Other')),
  payment_date date not null default current_date,
  notes text,
  created_at timestamptz not null default now()
);

alter table public.manual_booking_payments enable row level security;

drop policy if exists "Business owners manage own manual booking payments" on public.manual_booking_payments;
create policy "Business owners manage own manual booking payments"
  on public.manual_booking_payments for all
  using (exists (select 1 from public.business_profiles bp where bp.id = business_id and bp.owner_id = auth.uid()))
  with check (exists (select 1 from public.business_profiles bp where bp.id = business_id and bp.owner_id = auth.uid()));

-- 5. APPEND-ONLY BOOKING ACTIVITY HISTORY (No UPDATE/DELETE policies)
create table if not exists public.booking_activity_history (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.business_profiles(id) on delete cascade,
  booking_id uuid references public.bookings(id) on delete set null,
  actor_id uuid not null references public.profiles(id) on delete cascade,
  action text not null,
  summary text,
  created_at timestamptz not null default now()
);

alter table public.booking_activity_history enable row level security;

drop policy if exists "Business owners can view own activity history" on public.booking_activity_history;
create policy "Business owners can view own activity history"
  on public.booking_activity_history for select
  using (exists (select 1 from public.business_profiles bp where bp.id = business_id and bp.owner_id = auth.uid()));

drop policy if exists "Business owners can append activity history" on public.booking_activity_history;
create policy "Business owners can append activity history"
  on public.booking_activity_history for insert
  with check (
    actor_id = auth.uid()
    and exists (select 1 from public.business_profiles bp where bp.id = business_id and bp.owner_id = auth.uid())
  );

-- 6. ATOMIC RESCHEDULE MANUAL BOOKING RPC
create or replace function public.reschedule_manual_booking_safe(
  p_booking_id uuid,
  p_new_date date,
  p_new_start_time text default null,
  p_new_end_time text default null,
  p_new_all_day boolean default true,
  p_new_resource_name text default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_booking record;
  v_owner_id uuid;
  v_conflict_count integer;
begin
  select * into v_booking from public.bookings where id = p_booking_id for update;
  if not found or v_booking.booking_source <> 'manual' then
    raise exception 'Manual booking not found';
  end if;

  select owner_id into v_owner_id from public.business_profiles where id = v_booking.business_id for update;
  if v_owner_id <> auth.uid() then
    raise exception 'Not authorized to reschedule this booking';
  end if;

  select count(*) into v_conflict_count
  from public.bookings b
  where b.business_id = v_booking.business_id
    and b.id <> p_booking_id
    and b.booking_date = p_new_date
    and b.status in ('Pending', 'Confirmed', 'In Progress')
    and (p_new_resource_name is null or b.resource_name is null or b.resource_name = p_new_resource_name)
    and (
      p_new_all_day = true or b.all_day = true
      or (p_new_start_time is not null and p_new_end_time is not null and b.start_time is not null and b.end_time is not null and p_new_start_time < b.end_time and p_new_end_time > b.start_time)
    );

  if v_conflict_count > 0 then
    raise exception 'Scheduling conflict on new date/resource';
  end if;

  update public.bookings
  set booking_date = p_new_date,
      start_time = p_new_start_time,
      end_time = p_new_end_time,
      all_day = p_new_all_day,
      resource_name = p_new_resource_name,
      updated_at = now()
  where id = p_booking_id;

  return p_booking_id;
end;
$$;

revoke all on function public.reschedule_manual_booking_safe(uuid, date, text, text, boolean, text) from public;
grant execute on function public.reschedule_manual_booking_safe(uuid, date, text, text, boolean, text) to authenticated;
