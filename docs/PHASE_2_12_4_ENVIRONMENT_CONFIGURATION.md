# WeddingOS — Phase 2.12.4 Environment Configuration

- **Template**: `.env.production.example`
- **Public Variables**: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_APP_URL`.
- **Server-Only**: Never expose `SUPABASE_SERVICE_ROLE_KEY` or SMTP credentials in `NEXT_PUBLIC_` variables.
