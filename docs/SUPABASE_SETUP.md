# WeddingOS — Supabase Setup Guide

## 1. Environment Variables
`.env.local` is configured with:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

(Never expose `service_role` keys in `NEXT_PUBLIC_` variables.)

## 2. Apply Database Migration
Run the migration in `supabase/migrations/20261215000001_weddingos_schema.sql` against your Supabase project:
- **Via Supabase Dashboard**: Open **SQL Editor** → paste the contents of `supabase/migrations/20261215000001_weddingos_schema.sql` → click **Run**.
- **Via Supabase CLI**:
  ```bash
  npx supabase link --project-ref fmdhxohxzrhqwjhuqrxl
  npx supabase db push
  ```

## 3. Auth Redirect URLs
In **Authentication → URL Configuration**:
- Site URL: `http://localhost:3000`
- Redirect URLs: `http://localhost:3000/**`
