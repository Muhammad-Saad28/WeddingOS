# WeddingOS — Phase 2.12.2 Baseline Audit

- **Existing Storage Buckets** (`20261215000001_weddingos_schema.sql`): `avatars`, `business-assets`, `business-portfolios` (all public-read, owner-write via `(storage.foldername(name))[1] = auth.uid()::text`).
- **Existing Columns**: `business_profiles.logo_url`, `business_profiles.cover_image_url`.
- **Gaps**:
  - No `business_portfolio_items` metadata table.
  - No client-side image validation/upload helper (`src/lib/supabase/storage.ts`).
  - No Logo/Cover/Portfolio upload UI in `BusinessPortal.tsx`, and no image display in `PlannerPortal.tsx` vendor cards.
