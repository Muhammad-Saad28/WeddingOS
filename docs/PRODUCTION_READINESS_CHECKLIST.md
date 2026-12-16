# WeddingOS — Production Readiness Checklist

- [x] Next.js 16 + React 19 + TypeScript (`npx tsc --noEmit` passes)
- [x] Production build (`npm run build` passes with `ƒ Proxy (Middleware)`)
- [x] Supabase SSR (`@supabase/ssr`, `src/proxy.ts`)
- [x] PostgreSQL schema + RLS on all 17 `public` tables
- [x] Atomic `accept_quotation_and_confirm_booking` RPC
- [x] Live 4-user multi-tenant RLS isolation verified
- [x] Browser QA passed for Planner & Business panels
- [ ] Configure custom SMTP in Supabase Dashboard for production email verification
- [ ] Remove the 4 `.test` accounts before production launch
