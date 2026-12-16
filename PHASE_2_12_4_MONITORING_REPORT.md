# WeddingOS — Phase 2.12.4 Monitoring Report

- **Current Observability**: Toast error feedback in UI (`ToastProvider`), Supabase Auth/DB error returns, and `realtimeStatus` (`connecting` / `connected` / `disconnected`).
- **Recommended Production Addition**: Sentry (`@sentry/nextjs`) after user approval, with PII/token scrubbing.
