# WeddingOS — Phase 2.12.4 Security Audit

- **Authentication**: Supabase Auth (`signInWithPassword`, `signUp`, `resetPasswordForEmail`, `signOut`) + Next.js 16 `src/proxy.ts` cookie refresh.
- **Role Immutability**: `profiles.account_type` (`planner` | `business`) cannot be modified by ordinary users (`RLS WITH CHECK`).
- **RLS Coverage**: Enabled on all 22 `public` tables; cross-tenant isolation live-verified.
- **Storage**: `business-assets` & `business-portfolios` are public-read, owner-only write (`(storage.foldername(name))[1] = auth.uid()::text`).
- **Secrets**: `SUPABASE_SERVICE_ROLE_KEY` is not in `.env.local` or any `NEXT_PUBLIC_` variable.
