# WeddingOS — Phase 2.12 Implementation Roadmap

## Phase 2.12.1 — Cross-Workflow Conflict Parity & Activity/Notification UI (P0/P1)
- **Scope**:
  - Update `accept_quotation_and_confirm_booking` (additive migration `000004`) to lock `business_profiles` (`FOR UPDATE`) and check `bookings`, `availability_blocks`, and unexpired `tentative_holds`.
  - Add read-only Activity History timeline in `BusinessPortal.tsx`.
  - Add Notification dropdown in `PortalShell.tsx` and Review modal for `Completed` bookings in `PlannerPortal.tsx`.
- **Complexity**: Medium.

## Phase 2.12.2 — Storage Uploads & Business Portfolio (P1)
- **Scope**: Wire `avatars`, `business-assets`, and `business-portfolios` image uploads with file-type/size validation.
- **Complexity**: Medium.

## Phase 2.12.3 — Supabase Realtime & Performance (P2)
- **Scope**: Centralized Realtime subscriptions for `booking_requests`, `quotations`, and `notifications`; selective column queries.
- **Complexity**: Small–Medium.

## Phase 2.12.4 — Production Launch Preparation (P0/P3)
- **Scope**: Configure custom SMTP, remove `.test` accounts, and run final production smoke tests.
- **Complexity**: Small.
