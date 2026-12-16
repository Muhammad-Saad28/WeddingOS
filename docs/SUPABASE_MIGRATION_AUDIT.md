# WeddingOS — Supabase Migration Audit

## 1. Existing Architecture
- **Framework**: Next.js 16.5.1 (App Router, Turbopack), React 19.3.1, TypeScript 5, Tailwind CSS v4.
- **Current Persistence**: `LocalStorageRepository` (`src/lib/repositories/LocalStorageRepository.ts`) using key `weddingos_v2_state`.
- **State Management**: Centralized `AppContext` (`src/context/AppContext.tsx`).
- **Two-Panel UI**:
  - `PlannerPortal.tsx`: 14-item sidebar + Wedding Workspace centerpiece.
  - `BusinessPortal.tsx`: Dynamic category-specific dashboards for 10 Pakistani wedding business categories.
  - `LoadingScreen.tsx` & `AuthScreen.tsx`: Branded startup loader and login/registration.

## 2. Existing Data Models (`src/types/index.ts`)
- `User` (`planner` | `business`)
- `Business` (with `HallSpace[]`, `MenuItem[]`, `CateringPackage[]`, `ServicePackage[]`, `ClothingProduct[]`, `themes`, `teamMembers`)
- `Wedding`, `WeddingFunction`, `Expense`, `Payment`, `Booking`, `Quotation`, `Task`, `Review`, `NotificationItem`, `ActivityLog`.

## 3. Required Database Entities
- `profiles` (immutable `account_type`: `planner` | `business`)
- `business_profiles`, `business_services`, `business_packages`
- `weddings`, `wedding_functions`
- `booking_requests`, `quotations`, `quotation_items`, `bookings`
- `budgets`, `budget_items`, `expenses`, `payments`
- `tasks`, `reviews`, `notifications`

## 4. Migration Risks & Mitigations
- **Role Escalation**: Enforced via `profiles.account_type` CHECK constraint + RLS UPDATE policy preventing role changes.
- **Double-Counting**: `bookings` represent agreed commitments; `expenses` link via `booking_id` without duplicating totals.
- **Duplicate Bookings**: Handled atomically via `accept_quotation_and_confirm_booking` PostgreSQL RPC.
