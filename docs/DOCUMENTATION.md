# Zafaf — Pakistani Wedding Management Ecosystem (Frontend Documentation)

## 1. Architecture Overview
- **Framework**: Next.js (App Router), React 19, TypeScript, Tailwind CSS v4.
- **Brand Configuration**: Configurable via `src/config/brand.ts` (`BRAND_CONFIG`).
- **Design System**: Warm cream (`#FAF6EF`), deep maroon (`#431323` / `#681F36`), champagne gold (`#C5A36A`), Playfair Display headings, and Plus Jakarta Sans UI typography.
- **Persistence Layer**: Abstracted behind `IAppRepository` (`src/lib/repositories/AppRepository.ts`) with `LocalStorageRepository` (`src/lib/repositories/LocalStorageRepository.ts`). Future backend integration only requires swapping `LocalStorageRepository` for an `APIRepository`.

## 2. Four Interconnected Portals
1. **Customer / Family Portal** (`src/features/customer/CustomerPortal.tsx`): Overview, My Weddings, Budget & Expenses, Wedding Functions (Dholki, Mayun, Mehndi, Baraat, Walima, Custom), Find Vendors, My Bookings, Guest Management, Tasks & Checklist, Payments (Cash, Bank Transfer, Easypaisa, JazzCash), Reports (CSV + Print), Settings (JSON Backup/Restore & Demo Reset).
2. **Professional Planner Portal** (`src/features/planner/PlannerPortal.tsx`): Planner Dashboard, Clients, Wedding Projects, Budgets, Vendors, Bookings, Client Quotations, Tasks & Team, Payments, Reports (CSV), Business Settings.
3. **Vendor Portal** (`src/features/vendor/VendorPortal.tsx`): Business Overview, Business Profile, Services & Packages, Availability Calendar, Booking Requests, Quotations, Confirmed Bookings, Payments, Reviews, Settings.
4. **Platform Admin Panel** (`src/features/admin/AdminPortal.tsx`): Overview, Users & Roles (activate/deactivate), Vendor Verification, Bookings, Disputes, Platform Settings (commission & governance).

## 3. Core Business Logic
- **Centralized Financial Calculations** (`src/lib/calculations/finance.ts`):
  - Distinguishes `originalBudget`, `allocatedBudget`, `estimatedExpenditure`, `quotedExpenditure`, `agreedExpenditure`, `actualExpenditure`, `totalPaid`, `outstandingPayments`, and `remainingAvailableBudget`.
  - Confirmed bookings automatically link to a single expense record (`linkedExpenseId`) so bookings and expenses are never double-counted.

## 4. Known Limitations & Future Development
- **Frontend-only**: No real database, authentication, payment gateway, or file storage in this phase.
- **Future Integration**: Replace `LocalStorageRepository` with `APIRepository` backed by PostgreSQL/REST or GraphQL, and add NextAuth/JWT authentication.
