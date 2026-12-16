# WeddingOS — Phase 2.7 Hardening Report

## 1. Financial Integrity Audit (`src/lib/calculations/finance.ts`)
- **Passed**: Distinct metrics maintained (`originalBudget`, `allocatedBudget`, `estimatedExpenditure`, `quotedExpenditure`, `agreedExpenditure`, `actualExpenditure`, `totalPaid`, `outstandingPayments`, `remainingAvailableBudget`).
- **Passed**: Confirmed bookings link to expenses via `booking_id` without double-counting.
- **Passed**: All monetary columns in PostgreSQL use `numeric(12,2)` / `numeric(14,2)` with `PKR` default.

## 2. Security Hardening Audit
- **Passed**: No `service_role` key in `.env.local` `NEXT_PUBLIC_` variables or client bundles.
- **Passed**: RLS enabled on all 17 `public` tables; verified live with 4 separate authenticated users (`Planner A`, `Planner B`, `Business A`, `Business B`).
- **Passed**: `profiles.account_type` immutability enforced by RLS `WITH CHECK` and verified live.
- **Passed**: `accept_quotation_and_confirm_booking` RPC uses `FOR UPDATE` + `ON CONFLICT (quotation_id)` + `auth.uid()` ownership check.

## 3. Test Account & Data Cleanup Plan (Manual Execution)
When ready to clean up test data, delete the 4 test users in **Supabase Dashboard → Authentication → Users**:
- `plannera@weddingos.test`
- `plannerb@weddingos.test`
- `businessa@weddingos.test`
- `businessb@weddingos.test`
Because `profiles` and downstream tables use `ON DELETE CASCADE`, removing those 4 auth users cleanly removes all test profiles, businesses, weddings, functions, booking requests, quotations, bookings, expenses, payments, tasks, reviews, and notifications.
