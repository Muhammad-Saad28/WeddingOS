# WeddingOS — Phase 2.12.4 Deployment Guide

- **Recommended Hosting**: Vercel (native Next.js 16 App Router + `src/proxy.ts` support).
- **Build Command**: `npm run build`
- **Environment Variables**: Set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_APP_URL` in Vercel Project Settings.
- **Post-Deploy Smoke Tests**: Sign in as Planner & Business, verify `/`, verify Supabase Auth redirect URLs.
