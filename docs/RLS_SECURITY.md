# WeddingOS — Row Level Security (RLS) & Security Audit

## 1. Migration Audit (`20261215000001_weddingos_schema.sql`)
- **RLS Enabled**: Enabled on all 17 `public` tables (`profiles`, `business_profiles`, `business_services`, `business_packages`, `weddings`, `wedding_functions`, `booking_requests`, `quotations`, `quotation_items`, `bookings`, `budgets`, `budget_items`, `expenses`, `payments`, `tasks`, `reviews`, `notifications`).
- **Immutable Account Type**: `profiles` UPDATE policy enforces `account_type = (select account_type from public.profiles where id = auth.uid())`, preventing role escalation.
- **Planner Isolation**: `weddings`, `wedding_functions`, `budgets`, `budget_items`, `expenses`, `tasks` are restricted to `planner_id = auth.uid()`.
- **Business Isolation**: `business_profiles`, `business_services`, `business_packages` are restricted to `owner_id = auth.uid()` for writes; active listings are readable by `authenticated` users for discovery.
- **Cross-Panel Booking Access**: `booking_requests`, `quotations`, `quotation_items`, `bookings`, `payments` are readable only by the owning `planner_id` or the target `business_profiles.owner_id`.
- **Atomic RPC**: `accept_quotation_and_confirm_booking(p_quotation_id uuid)` uses `SECURITY DEFINER` with `set search_path = public`, `FOR UPDATE` row locking, `v_q.planner_id <> auth.uid()` authorization check, and `ON CONFLICT (quotation_id)` idempotency. Execution is revoked from `public` and granted only to `authenticated`.
- **Storage Policies**: `avatars`, `business-assets`, and `business-portfolios` restrict writes/deletes to `(storage.foldername(name))[1] = auth.uid()::text`.
