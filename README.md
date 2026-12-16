# WeddingOS

**PLAN. ORGANIZE. CELEBRATE.** — A multi-tenant Pakistani wedding planning and vendor management SaaS platform built with Next.js, TypeScript, Tailwind CSS, and Supabase.

## Architecture

WeddingOS uses a focused **two-panel architecture**:

1. **Planner Panel** (`src/features/planner/PlannerPortal.tsx`)
   - Wedding Workspace (`Overview`, `Weddings`, `Functions`, `Budget & Expenses`)
   - Vendor Discovery across 10 categories (`Venues & Halls`, `Catering & Food`, `Decoration`, `Photography`, `Other Vendors`)
   - `Bookings`, `Payments` (PKR — Cash, Bank Transfer, Easypaisa, JazzCash), `Tasks & Schedule`, `Reports` (CSV & Print), and `LeaveReviewModal`
2. **Dynamic Business Panel** (`src/features/business/BusinessPortal.tsx`)
   - Adapts navigation and modules to the business's registered category:
     - `Marriage Hall / Marquee` (`Halls & Spaces`, `Packages & Pricing`)
     - `Catering` (`Food Menu`, `Catering Packages`)
     - `Decoration` (`Themes & Stage Designs`, `Decoration Packages`)
     - `Photography & Videography`, `Makeup & Salon`, `Bridal & Groom Clothing`, `Jewellery`, `Transportation`, `Wedding Equipment Rental`, `Other Wedding Services`
   - **Unified Availability Calendar** (`List`, `Month`, `Week`, `Day` views, filters, `+ Add Manual Booking`, `Reschedule`, `+ Payment`, `+ Resource`, `+ Block`, `+ Hold`, and `BookingActivityTimeline`)
   - **Business Profile & Portfolio** (Logo, Cover Banner, and Portfolio Gallery via Supabase Storage)

## Tech Stack

- **Frontend**: Next.js 16.5.1 (App Router, Turbopack), React 19.3.1, TypeScript 5, Tailwind CSS v4
- **Backend**: Supabase Auth, PostgreSQL (22 RLS-enabled `public` tables), Storage (`avatars`, `business-assets`, `business-portfolios`), and Realtime (`supabase_realtime`)

## Local Setup

1. **Install dependencies**:
   ```bash
   npm install
   ```
2. **Configure environment variables** in `.env.local` (see `.env.example` / `.env.production.example`):
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   ```
3. **Apply Supabase migrations** (in order `000001` → `000006` from `supabase/migrations/`).
4. **Run the development server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

## Verification

```bash
npx tsc --noEmit
npm run build
```

## Documentation

All phase audits, security reviews, QA reports, and setup guides are organized in [`docs/`](./docs).
