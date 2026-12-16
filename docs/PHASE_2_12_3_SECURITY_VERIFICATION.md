# WeddingOS — Phase 2.12.3 Security Verification

- **RLS Authoritative**: All 7 tables in `000006` have RLS enabled; Supabase Realtime only delivers `postgres_changes` to authenticated clients permitted by RLS.
- **No Service-Role Exposure**: `realtime.ts` uses the browser `anon`/publishable client.
- **Live Realtime Isolation Test**: **Pending** (requires applying `20261216000006` in Supabase SQL Editor).
