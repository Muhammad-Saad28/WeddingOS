-- WeddingOS Phase 2.12.2: Business Portfolio Items Metadata

create table if not exists public.business_portfolio_items (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.business_profiles(id) on delete cascade,
  title text not null,
  description text,
  image_path text not null,
  image_url text not null,
  display_order integer not null default 0,
  is_featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_portfolio_items_biz on public.business_portfolio_items(business_id, display_order);
alter table public.business_portfolio_items enable row level security;

drop policy if exists "Authenticated users can view portfolio items of active businesses" on public.business_portfolio_items;
create policy "Authenticated users can view portfolio items of active businesses"
  on public.business_portfolio_items for select
  to authenticated
  using (
    exists (
      select 1 from public.business_profiles bp
      where bp.id = business_id and (bp.status = 'active' or bp.owner_id = auth.uid())
    )
  );

drop policy if exists "Business owners manage own portfolio items" on public.business_portfolio_items;
create policy "Business owners manage own portfolio items"
  on public.business_portfolio_items for all
  using (exists (select 1 from public.business_profiles bp where bp.id = business_id and bp.owner_id = auth.uid()))
  with check (exists (select 1 from public.business_profiles bp where bp.id = business_id and bp.owner_id = auth.uid()));
