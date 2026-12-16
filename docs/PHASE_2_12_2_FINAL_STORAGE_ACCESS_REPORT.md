# WeddingOS — Phase 2.12.2 Final Storage Access Report

**Date:** 2026-12-15  
**Scope:** Read-only inspection of `storage.buckets`, `storage.objects` policies, `src/lib/supabase/storage.ts`, and `PlannerPortal.tsx`.

## 1. Configured Buckets (`20261215000001_weddingos_schema.sql`)
- `avatars`: `public = true`
- `business-assets`: `public = true`
- `business-portfolios`: `public = true`
- `file_size_limit` and `allowed_mime_types`: Not set at bucket level in `000001`; enforced client-side in `storage.ts` (JPEG/PNG/WebP, 5 MB logo / 8 MB cover & portfolio).

## 2. Deployed `storage.objects` Policies (`000001`)
- `"Users manage own avatars"`: `FOR ALL TO authenticated USING (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text) WITH CHECK (...)`
- `"Business owners manage own assets"`: `FOR ALL TO authenticated USING (bucket_id in ('business-assets', 'business-portfolios') and (storage.foldername(name))[1] = auth.uid()::text) WITH CHECK (...)`

## 3. URL Generation & Recommendation
- `storage.ts` uses `supabase.storage.from(params.bucket).getPublicUrl(path)`, which matches the `public = true` bucket configuration for public-facing logos, covers, and portfolio images in `PlannerPortal.tsx`.
- **Recommendation**: Keep `business-assets` and `business-portfolios` as **public-read, authenticated owner-only write** (already configured), and optionally set `file_size_limit = 8388608` and `allowed_mime_types = ['image/jpeg', 'image/png', 'image/webp']` on those buckets in the Supabase Dashboard.
