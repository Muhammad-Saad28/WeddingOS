# WeddingOS — Phase 2.11 Pre-Deployment Checklist

- [x] Migrations `000001`, `000002`, `000003` applied to Supabase
- [x] RLS enabled & live-verified across all 22 `public` tables
- [x] `npx tsc --noEmit` & `npm run build` pass
- [ ] Configure **custom SMTP** in Supabase Dashboard (**Authentication → Settings → SMTP**)
- [ ] Delete `.test` accounts in **Authentication → Users** before public launch
