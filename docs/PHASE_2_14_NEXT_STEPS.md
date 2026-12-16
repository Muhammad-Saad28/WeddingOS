# WeddingOS — Phase 2.14 Next Steps

1. Conduct internal pilot sessions on `http://localhost:3000` with invited planners and vendors.
2. When ready for external pilot/public launch:
   - Configure Custom SMTP in Supabase Dashboard (**Authentication → Settings → SMTP**).
   - Deploy to Vercel and set `NEXT_PUBLIC_APP_URL` + Supabase Redirect URLs.
   - Delete `.test` accounts in **Authentication → Users**.
