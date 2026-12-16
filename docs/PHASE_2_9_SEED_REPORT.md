# WeddingOS — Phase 2.9 Seed Report

- **Deliverables Created**:
  - `scripts/seed-test-users.ts` (idempotent Admin API user provisioning)
  - `supabase/seed/phase_2_9_vendor_test_data.sql` (idempotent SQL seed for all 10 categories + 2 planners)
  - `PHASE_2_9_TEST_ACCOUNTS.md`
  - `test-accounts.local.md` (git-ignored)
- **Execution Commands**:
  1. Provision Auth users: `SUPABASE_SERVICE_ROLE_KEY=... npx tsx scripts/seed-test-users.ts`
  2. Run `supabase/seed/phase_2_9_vendor_test_data.sql` in Supabase SQL Editor.
  3. Start WeddingOS: `npm run dev`
- **Status**: Scripts and SQL created and type-checked (`npx tsc --noEmit` passes). Remote execution of the 22-user seed script is ready to run whenever you supply `SUPABASE_SERVICE_ROLE_KEY`.
