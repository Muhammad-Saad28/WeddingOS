-- WeddingOS Phase 2: Normalized PostgreSQL Schema, RLS Policies, RPCs & Storage

create extension if not exists "pgcrypto";

-- 1. PROFILES
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null unique,
  phone text,
  city text default 'Lahore',
  account_type text not null check (account_type in ('planner', 'business')),
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "Users can update own profile without changing account_type"
  on public.profiles for update
  using (auth.uid() = id)
  with check (
    auth.uid() = id
    and account_type = (select account_type from public.profiles where id = auth.uid())
  );

-- 2. BUSINESS PROFILES
create table if not exists public.business_profiles (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references public.profiles(id) on delete cascade,
  business_name text not null,
  slug text unique,
  category text not null check (category in (
    'Marriage Hall / Marquee',
    'Catering',
    'Decoration',
    'Photography & Videography',
    'Makeup & Salon',
    'Bridal & Groom Clothing',
    'Jewellery',
    'Transportation',
    'Wedding Equipment Rental',
    'Other Wedding Services'
  )),
  description text,
  email text,
  phone text,
  city text not null default 'Lahore',
  address text,
  logo_url text,
  cover_image_url text,
  status text not null default 'active' check (status in ('active', 'pending_setup', 'inactive')),
  category_metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_business_profiles_city_cat on public.business_profiles(city, category);
alter table public.business_profiles enable row level security;

create policy "Authenticated users can discover active businesses"
  on public.business_profiles for select
  to authenticated
  using (status = 'active' or owner_id = auth.uid());

create policy "Business owners can insert own business"
  on public.business_profiles for insert
  with check (owner_id = auth.uid());

create policy "Business owners can update own business"
  on public.business_profiles for update
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid());

-- 3. BUSINESS SERVICES & PACKAGES
create table if not exists public.business_services (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.business_profiles(id) on delete cascade,
  name text not null,
  description text,
  service_type text,
  base_price numeric(12,2) not null default 0 check (base_price >= 0),
  price_type text not null default 'Fixed' check (price_type in ('Fixed', 'Per person', 'Per event', 'Per hour', 'Custom quotation')),
  currency text not null default 'PKR',
  is_active boolean not null default true,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_business_services_biz on public.business_services(business_id);
alter table public.business_services enable row level security;

create policy "Authenticated users can view active services"
  on public.business_services for select
  to authenticated
  using (is_active = true or exists (select 1 from public.business_profiles bp where bp.id = business_id and bp.owner_id = auth.uid()));

create policy "Business owners manage own services"
  on public.business_services for all
  using (exists (select 1 from public.business_profiles bp where bp.id = business_id and bp.owner_id = auth.uid()))
  with check (exists (select 1 from public.business_profiles bp where bp.id = business_id and bp.owner_id = auth.uid()));

create table if not exists public.business_packages (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.business_profiles(id) on delete cascade,
  service_id uuid references public.business_services(id) on delete set null,
  name text not null,
  description text,
  price numeric(12,2) not null default 0 check (price >= 0),
  currency text not null default 'PKR',
  minimum_guests integer,
  maximum_guests integer,
  inclusions jsonb not null default '[]'::jsonb,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_business_packages_biz on public.business_packages(business_id);
alter table public.business_packages enable row level security;

create policy "Authenticated users can view active packages"
  on public.business_packages for select
  to authenticated
  using (is_active = true or exists (select 1 from public.business_profiles bp where bp.id = business_id and bp.owner_id = auth.uid()));

create policy "Business owners manage own packages"
  on public.business_packages for all
  using (exists (select 1 from public.business_profiles bp where bp.id = business_id and bp.owner_id = auth.uid()))
  with check (exists (select 1 from public.business_profiles bp where bp.id = business_id and bp.owner_id = auth.uid()));

-- 4. WEDDINGS & FUNCTIONS
create table if not exists public.weddings (
  id uuid primary key default gen_random_uuid(),
  planner_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  bride_name text not null,
  groom_name text not null,
  wedding_date date,
  city text not null default 'Lahore',
  guest_count integer not null default 0 check (guest_count >= 0),
  estimated_budget numeric(14,2) not null default 0 check (estimated_budget >= 0),
  currency text not null default 'PKR',
  notes text,
  status text not null default 'Active' check (status in ('Active', 'Completed', 'Archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_weddings_planner on public.weddings(planner_id);
alter table public.weddings enable row level security;

create policy "Planners manage own weddings"
  on public.weddings for all
  using (planner_id = auth.uid())
  with check (planner_id = auth.uid());

create table if not exists public.wedding_functions (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  name text not null,
  function_type text not null default 'Custom' check (function_type in ('Dholki', 'Mayun', 'Mehndi', 'Baraat', 'Walima', 'Custom')),
  function_date date,
  start_time text,
  end_time text,
  guest_count integer not null default 0 check (guest_count >= 0),
  venue_details text,
  budget numeric(14,2) not null default 0 check (budget >= 0),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_wedding_functions_wedding on public.wedding_functions(wedding_id);
alter table public.wedding_functions enable row level security;

create policy "Planners manage functions of own weddings"
  on public.wedding_functions for all
  using (exists (select 1 from public.weddings w where w.id = wedding_id and w.planner_id = auth.uid()))
  with check (exists (select 1 from public.weddings w where w.id = wedding_id and w.planner_id = auth.uid()));

-- 5. BOOKING REQUESTS, QUOTATIONS & BOOKINGS
create table if not exists public.booking_requests (
  id uuid primary key default gen_random_uuid(),
  planner_id uuid not null references public.profiles(id) on delete cascade,
  business_id uuid not null references public.business_profiles(id) on delete cascade,
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  function_id uuid references public.wedding_functions(id) on delete set null,
  service_id uuid references public.business_services(id) on delete set null,
  package_id uuid references public.business_packages(id) on delete set null,
  requested_date date not null,
  guest_count integer not null default 0 check (guest_count >= 0),
  requirements text,
  status text not null default 'Pending' check (status in ('Pending', 'Viewed', 'Quoted', 'Accepted', 'Rejected', 'Cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_booking_requests_planner on public.booking_requests(planner_id);
create index if not exists idx_booking_requests_business on public.booking_requests(business_id);
alter table public.booking_requests enable row level security;

create policy "Planners and target businesses can view booking requests"
  on public.booking_requests for select
  using (
    planner_id = auth.uid()
    or exists (select 1 from public.business_profiles bp where bp.id = business_id and bp.owner_id = auth.uid())
  );

create policy "Planners can create booking requests"
  on public.booking_requests for insert
  with check (planner_id = auth.uid());

create policy "Planners and target businesses can update booking requests"
  on public.booking_requests for update
  using (
    planner_id = auth.uid()
    or exists (select 1 from public.business_profiles bp where bp.id = business_id and bp.owner_id = auth.uid())
  );

create table if not exists public.quotations (
  id uuid primary key default gen_random_uuid(),
  booking_request_id uuid not null references public.booking_requests(id) on delete cascade,
  business_id uuid not null references public.business_profiles(id) on delete cascade,
  planner_id uuid not null references public.profiles(id) on delete cascade,
  subtotal numeric(14,2) not null default 0 check (subtotal >= 0),
  discount numeric(14,2) not null default 0 check (discount >= 0),
  tax numeric(14,2) not null default 0 check (tax >= 0),
  total_amount numeric(14,2) not null default 0 check (total_amount >= 0),
  currency text not null default 'PKR',
  valid_until date,
  notes text,
  status text not null default 'Sent' check (status in ('Draft', 'Sent', 'Accepted', 'Rejected', 'Expired')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_quotations_request on public.quotations(booking_request_id);
alter table public.quotations enable row level security;

create policy "Authorized planner and business can view quotations"
  on public.quotations for select
  using (
    planner_id = auth.uid()
    or exists (select 1 from public.business_profiles bp where bp.id = business_id and bp.owner_id = auth.uid())
  );

create policy "Business owners can create quotations"
  on public.quotations for insert
  with check (exists (select 1 from public.business_profiles bp where bp.id = business_id and bp.owner_id = auth.uid()));

create policy "Authorized planner and business can update quotations"
  on public.quotations for update
  using (
    planner_id = auth.uid()
    or exists (select 1 from public.business_profiles bp where bp.id = business_id and bp.owner_id = auth.uid())
  );

create table if not exists public.quotation_items (
  id uuid primary key default gen_random_uuid(),
  quotation_id uuid not null references public.quotations(id) on delete cascade,
  description text not null,
  quantity integer not null default 1 check (quantity > 0),
  unit_price numeric(12,2) not null default 0 check (unit_price >= 0),
  total_price numeric(14,2) not null default 0 check (total_price >= 0)
);

alter table public.quotation_items enable row level security;

create policy "Authorized users can view quotation items"
  on public.quotation_items for select
  using (
    exists (
      select 1 from public.quotations q
      where q.id = quotation_id
      and (q.planner_id = auth.uid() or exists (select 1 from public.business_profiles bp where bp.id = q.business_id and bp.owner_id = auth.uid()))
    )
  );

create policy "Business owners can insert quotation items"
  on public.quotation_items for insert
  with check (
    exists (
      select 1 from public.quotations q
      join public.business_profiles bp on bp.id = q.business_id
      where q.id = quotation_id and bp.owner_id = auth.uid()
    )
  );

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  booking_request_id uuid unique references public.booking_requests(id) on delete set null,
  quotation_id uuid unique references public.quotations(id) on delete set null,
  planner_id uuid not null references public.profiles(id) on delete cascade,
  business_id uuid not null references public.business_profiles(id) on delete cascade,
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  function_id uuid references public.wedding_functions(id) on delete set null,
  booking_date date not null,
  agreed_amount numeric(14,2) not null default 0 check (agreed_amount >= 0),
  currency text not null default 'PKR',
  advance_amount numeric(14,2) not null default 0 check (advance_amount >= 0),
  status text not null default 'Confirmed' check (status in ('Pending', 'Confirmed', 'In Progress', 'Completed', 'Cancelled')),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_bookings_planner on public.bookings(planner_id);
create index if not exists idx_bookings_business on public.bookings(business_id);
create index if not exists idx_bookings_wedding on public.bookings(wedding_id);
alter table public.bookings enable row level security;

create policy "Authorized planner and business can view bookings"
  on public.bookings for select
  using (
    planner_id = auth.uid()
    or exists (select 1 from public.business_profiles bp where bp.id = business_id and bp.owner_id = auth.uid())
  );

create policy "Planners can insert bookings"
  on public.bookings for insert
  with check (planner_id = auth.uid());

create policy "Authorized planner and business can update bookings"
  on public.bookings for update
  using (
    planner_id = auth.uid()
    or exists (select 1 from public.business_profiles bp where bp.id = business_id and bp.owner_id = auth.uid())
  );

-- 6. BUDGETS, EXPENSES & PAYMENTS
create table if not exists public.budgets (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null unique references public.weddings(id) on delete cascade,
  total_budget numeric(14,2) not null default 0 check (total_budget >= 0),
  currency text not null default 'PKR',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.budgets enable row level security;

create policy "Planners manage budgets of own weddings"
  on public.budgets for all
  using (exists (select 1 from public.weddings w where w.id = wedding_id and w.planner_id = auth.uid()))
  with check (exists (select 1 from public.weddings w where w.id = wedding_id and w.planner_id = auth.uid()));

create table if not exists public.budget_items (
  id uuid primary key default gen_random_uuid(),
  budget_id uuid not null references public.budgets(id) on delete cascade,
  category text not null,
  planned_amount numeric(14,2) not null default 0 check (planned_amount >= 0),
  allocated_amount numeric(14,2) not null default 0 check (allocated_amount >= 0),
  quoted_amount numeric(14,2) not null default 0 check (quoted_amount >= 0),
  agreed_amount numeric(14,2) not null default 0 check (agreed_amount >= 0),
  actual_amount numeric(14,2) not null default 0 check (actual_amount >= 0),
  paid_amount numeric(14,2) not null default 0 check (paid_amount >= 0),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.budget_items enable row level security;

create policy "Planners manage budget items of own weddings"
  on public.budget_items for all
  using (
    exists (
      select 1 from public.budgets b
      join public.weddings w on w.id = b.wedding_id
      where b.id = budget_id and w.planner_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.budgets b
      join public.weddings w on w.id = b.wedding_id
      where b.id = budget_id and w.planner_id = auth.uid()
    )
  );

create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  function_id uuid references public.wedding_functions(id) on delete set null,
  booking_id uuid references public.bookings(id) on delete set null,
  category text not null,
  description text not null,
  amount numeric(14,2) not null default 0 check (amount >= 0),
  currency text not null default 'PKR',
  expense_date date not null default current_date,
  status text not null default 'Pending' check (status in ('Pending', 'Paid', 'Partial')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_expenses_wedding on public.expenses(wedding_id);
alter table public.expenses enable row level security;

create policy "Planners manage expenses of own weddings"
  on public.expenses for all
  using (exists (select 1 from public.weddings w where w.id = wedding_id and w.planner_id = auth.uid()))
  with check (exists (select 1 from public.weddings w where w.id = wedding_id and w.planner_id = auth.uid()));

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid references public.bookings(id) on delete set null,
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  planner_id uuid not null references public.profiles(id) on delete cascade,
  business_id uuid references public.business_profiles(id) on delete set null,
  amount numeric(14,2) not null check (amount > 0),
  currency text not null default 'PKR',
  payment_date date not null default current_date,
  payment_method text not null default 'Bank Transfer' check (payment_method in ('Cash', 'Bank Transfer', 'Easypaisa', 'JazzCash', 'Other')),
  reference_number text,
  notes text,
  status text not null default 'Completed' check (status in ('Pending', 'Completed', 'Failed', 'Refunded')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_payments_wedding on public.payments(wedding_id);
create index if not exists idx_payments_booking on public.payments(booking_id);
alter table public.payments enable row level security;

create policy "Authorized planner and business can view payments"
  on public.payments for select
  using (
    planner_id = auth.uid()
    or exists (select 1 from public.business_profiles bp where bp.id = business_id and bp.owner_id = auth.uid())
  );

create policy "Planners can record payments for own weddings"
  on public.payments for insert
  with check (planner_id = auth.uid());

-- 7. TASKS, REVIEWS & NOTIFICATIONS
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  function_id uuid references public.wedding_functions(id) on delete set null,
  title text not null,
  description text,
  due_date date,
  priority text not null default 'Medium' check (priority in ('Low', 'Medium', 'High')),
  status text not null default 'Pending' check (status in ('Pending', 'Completed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_tasks_wedding on public.tasks(wedding_id);
alter table public.tasks enable row level security;

create policy "Planners manage tasks of own weddings"
  on public.tasks for all
  using (exists (select 1 from public.weddings w where w.id = wedding_id and w.planner_id = auth.uid()))
  with check (exists (select 1 from public.weddings w where w.id = wedding_id and w.planner_id = auth.uid()));

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.business_profiles(id) on delete cascade,
  planner_id uuid not null references public.profiles(id) on delete cascade,
  booking_id uuid not null unique references public.bookings(id) on delete cascade,
  rating integer not null check (rating between 1 and 5),
  comment text,
  created_at timestamptz not null default now()
);

alter table public.reviews enable row level security;

create policy "Authenticated users can read reviews"
  on public.reviews for select
  to authenticated
  using (true);

create policy "Planners can review completed bookings"
  on public.reviews for insert
  with check (
    planner_id = auth.uid()
    and exists (
      select 1 from public.bookings b
      where b.id = booking_id and b.planner_id = auth.uid() and b.status = 'Completed'
    )
  );

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  type text not null,
  title text not null,
  message text not null,
  related_entity_type text,
  related_entity_id uuid,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_notifications_recipient on public.notifications(recipient_id);
alter table public.notifications enable row level security;

create policy "Users manage own notifications"
  on public.notifications for all
  using (recipient_id = auth.uid())
  with check (recipient_id = auth.uid());

-- 8. ATOMIC RPC: ACCEPT QUOTATION & CONFIRM BOOKING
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
  select * into v_q from public.quotations where id = p_quotation_id for update;
  if not found then
    raise exception 'Quotation not found';
  end if;
  if v_q.planner_id <> auth.uid() then
    raise exception 'Not authorized to accept this quotation';
  end if;
  if v_q.status = 'Accepted' then
    select id into v_booking_id from public.bookings where quotation_id = p_quotation_id;
    return v_booking_id;
  end if;

  select * into v_req from public.booking_requests where id = v_q.booking_request_id;

  update public.quotations set status = 'Accepted', updated_at = now() where id = p_quotation_id;
  update public.booking_requests set status = 'Accepted', updated_at = now() where id = v_q.booking_request_id;

  insert into public.bookings (
    booking_request_id, quotation_id, planner_id, business_id,
    wedding_id, function_id, booking_date, agreed_amount, currency, status
  )
  values (
    v_q.booking_request_id, p_quotation_id, v_q.planner_id, v_q.business_id,
    v_req.wedding_id, v_req.function_id, v_req.requested_date, v_q.total_amount, v_q.currency, 'Confirmed'
  )
  on conflict (quotation_id) do update set updated_at = now()
  returning id into v_booking_id;

  return v_booking_id;
end;
$$;

revoke all on function public.accept_quotation_and_confirm_booking(uuid) from public;
grant execute on function public.accept_quotation_and_confirm_booking(uuid) to authenticated;

-- 9. STORAGE BUCKETS
insert into storage.buckets (id, name, public)
values
  ('avatars', 'avatars', true),
  ('business-assets', 'business-assets', true),
  ('business-portfolios', 'business-portfolios', true)
on conflict (id) do nothing;

create policy "Users manage own avatars"
  on storage.objects for all
  to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "Business owners manage own assets"
  on storage.objects for all
  to authenticated
  using (bucket_id in ('business-assets', 'business-portfolios') and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id in ('business-assets', 'business-portfolios') and (storage.foldername(name))[1] = auth.uid()::text);
