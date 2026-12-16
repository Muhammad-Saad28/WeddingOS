# WeddingOS — Phase 2.12.2 Pre-Migration Security & Integration Review

**Date:** 2026-12-15  
**Migration:** `20261216000005_phase_2_12_2_portfolio_items.sql` (Not applied)

| Area | Status | Evidence | Required Action |
|---|---|---|---|
| SQL schema | PASS | `business_portfolio_items` uses UUID PK, `business_id` FK (`on delete cascade`), `idx_portfolio_items_biz`. | Apply `000005` in Supabase SQL Editor. |
| Database RLS | PASS | RLS enabled; `SELECT` restricted to active businesses; `ALL` restricted to `bp.owner_id = auth.uid()`. | None. |
| Storage policies | PASS | `000001` restricts `business-assets` & `business-portfolios` to `(storage.foldername(name))[1] = auth.uid()::text`. | Optionally set bucket `file_size_limit` / `allowed_mime_types` in Supabase Dashboard. |
| Ownership validation | PASS | `storage.ts` uses `currentUser.id` (`auth.uid()`); `business_profiles` has `owner_id unique`. | None. |
| Upload helper (`storage.ts`) | PASS | Validates JPEG/PNG/WebP, non-empty, 5MB/8MB limits, sanitizes filenames. | None. |
| Business UI | PASS | Logo, Cover, and Portfolio Gallery upload/delete wired in `BusinessPortal.tsx`. | Live-test after applying `000005`. |
| Planner UI | PASS | `PlannerPortal.tsx` displays `b.logoUrl` in vendor discovery cards. | Live-test after applying `000005`. |
| Build | PASS | `npx tsc --noEmit` & `npm run build` passed. | None. |
