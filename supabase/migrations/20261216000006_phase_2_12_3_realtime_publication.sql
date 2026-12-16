-- WeddingOS Phase 2.12.3: Enable Supabase Realtime Publication for Core Tables
-- Note: RLS policies already enforce tenant isolation on all tables below.

do $$
declare
  t text;
  tables text[] := array[
    'notifications',
    'bookings',
    'quotations',
    'booking_requests',
    'availability_blocks',
    'tentative_holds',
    'booking_activity_history',
    'reviews'
  ];
begin
  foreach t in array tables loop
    if not exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t
    ) then
      execute format('alter publication supabase_realtime add table public.%I', t);
    end if;
  end loop;
end $$;
