# WeddingOS — Phase 2.12.4 Master Production Launch Preparation Report

**Date:** 2026-12-15  
**Project:** `E:\Own\Clients\Wedding Planning App`  
**Stack:** Next.js 16.5.1, React 19.3.1, TypeScript 5, Tailwind CSS v4, Supabase Auth/PostgreSQL/Storage/Realtime.  
**Readiness Classification:** **READY FOR INTERNAL PILOT**

---

## 1. Baseline Audit
- Migrations `000001`–`000006` applied.
- 22-table RLS + atomic RPCs (`accept_quotation_and_confirm_booking`, `create_manual_booking_safe`, `reschedule_manual_booking_safe`) + Storage + Realtime (`notifications`) live-verified.
- `.env.local` configured; `.env.production.example` added.
- Launch blockers: Custom SMTP not yet configured; production domain not yet assigned; `.test` accounts still present for QA.

## 2. Security Audit
- **Authentication**: Supabase Auth (`signInWithPassword`, `signUp`, `resetPasswordForEmail`, `signOut`) + Next.js 16 `src/proxy.ts` cookie refresh.
- **Role Immutability**: `profiles.account_type` (`planner` | `business`) cannot be modified by ordinary users (`RLS WITH CHECK`).
- **RLS Coverage**: Enabled on all 22 `public` tables; cross-tenant isolation live-verified.
- **Storage**: `business-assets` & `business-portfolios` are public-read, owner-only write (`(storage.foldername(name))[1] = auth.uid()::text`).
- **Secrets**: `SUPABASE_SERVICE_ROLE_KEY` is not in `.env.local` or any `NEXT_PUBLIC_` variable.

## 3. Custom SMTP Setup Guide
1. **Recommended Provider**: Resend or Brevo (supports SPF, DKIM, DMARC, and Supabase Auth SMTP).
2. **DNS Records**: Add provider SPF (`TXT`), DKIM (`CNAME`/`TXT`), and DMARC (`v=DMARC1; p=none;`) on your domain.
3. **Supabase Dashboard → Authentication → Settings → SMTP**: Enable Custom SMTP, enter host, port (`587`/`465`), username, password, and sender (`noreply@yourdomain.com`).
4. **URL Configuration**: Set Site URL to `https://your-production-domain.com` and Redirect URLs to `https://your-production-domain.com/**`.
5. **Email Tests**: **BLOCKED** until custom SMTP is configured.

## 4. Environment Configuration
- **Template**: `.env.production.example`
- **Public Variables**: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_APP_URL`.
- **Server-Only**: Never expose `SUPABASE_SERVICE_ROLE_KEY` or SMTP credentials in `NEXT_PUBLIC_` variables.

## 5. Deployment Guide
- **Recommended Hosting**: Vercel (native Next.js 16 App Router + `src/proxy.ts` support).
- **Build Command**: `npm run build`
- **Post-Deploy Smoke Tests**: Sign in as Planner & Business, verify `/`, verify Supabase Auth redirect URLs.

## 6. Database Backup & Recovery
- **Automated Backups**: Managed by Supabase (daily backups on Pro plan; manual `pg_dump` export available on Free/Pro).
- **Manual Export**: `npx supabase db dump -f backup.sql` (or Supabase Dashboard → Database → Backups).
- **Migration Recovery**: All schema changes are version-controlled in `supabase/migrations/20261215000001` through `20261216000006`.
- **Note**: Restore was **not** executed against live production.

## 7. Monitoring & Error Handling
- **Current Observability**: Toast error feedback in UI (`ToastProvider`), Supabase Auth/DB error returns, and `realtimeStatus` (`connecting` / `connected` / `disconnected`).
- **Recommended Production Addition**: Sentry (`@sentry/nextjs`) after user approval, with PII/token scrubbing.

## 8. Regression Test Summary
- **Auth & Role Routing**: **PASS** (22/22 `@weddingos.test` + 4 Phase 2 accounts)
- **Planner & Business Panels (Browser)**: **PASS** (`Hall 01`, `Business A`, `Business B`, `Planner A`, `Planner 01`, mobile `390×844`)
- **Booking & Conflict RPCs**: **PASS** (live DB-verified)
- **Storage (`business-assets` & `business-portfolios`)**: **PASS** (live API-verified)
- **Realtime (`notifications`)**: **PASS** (live WebSocket-verified)
- **Email Verification / Password Reset**: **BLOCKED** (custom SMTP not configured)
- **TypeScript & Build**: **PASS** (`npx tsc --noEmit` 0 errors, `npm run build` exit code 0)

## 9. Pilot Launch Plan
1. **Internal Pilot**: Use existing staging deployment with invited planners & vendors.
2. **Pre-External Pilot**: Configure Custom SMTP + production domain + remove `.test` accounts in Supabase Dashboard.
3. **Controlled External Pilot**: Onboard 5–10 Lahore/Karachi/Islamabad planners and 10–20 verified vendors.

## 10. Production Readiness Checklist
| Area | Status | Notes |
|---|---|---|
| Security (RLS, Auth, Secrets) | COMPLETE | Live-verified across 22 tables |
| Environment (`.env.production.example`) | COMPLETE | Template created |
| Deployment Guide | COMPLETE | Vercel + Next.js 16 |
| Backup & Recovery Plan | COMPLETE | Documented |
| Monitoring Strategy | COMPLETE | Documented |
| Storage & Realtime | COMPLETE | Live API & WebSocket verified |
| Regression & Build | COMPLETE | `tsc` & `next build` pass |
| Custom SMTP | PENDING USER ACTION | Configure in Supabase Dashboard |
| Production Domain & DNS | PENDING USER ACTION | Confirm domain & set Redirect URLs |
| `.test` Account Cleanup | PENDING USER ACTION | Delete before public launch |
