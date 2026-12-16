# WeddingOS — Phase 2.13 Internal Pilot Checklist

- [x] `npx tsc --noEmit` & `npm run build` pass
- [x] Migrations `000001`–`000006` applied
- [x] 22-table RLS & cross-tenant isolation verified
- [x] All 8 Realtime tables subscribed & verified
- [x] Storage buckets (`business-assets`, `business-portfolios`) verified
- [x] Planner & Business panels verified in browser (desktop & mobile `390×844`)
- [ ] Configure Custom SMTP before public launch
- [ ] Deploy to Vercel & set production Redirect URLs before external pilot
