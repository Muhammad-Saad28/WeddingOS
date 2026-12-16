# WeddingOS — Phase 2.12 Product Gap Analysis

## 1. P0 (Critical Correctness / Reliability)
- **Cross-Workflow Conflict Parity**: `accept_quotation_and_confirm_booking` should also check `bookings`, `availability_blocks`, and active `tentative_holds` before confirming an app booking.

## 2. P1 (Essential Product Functionality)
- **Booking Activity Timeline UI**: `booking_activity_history` is live in PostgreSQL with append-only RLS; needs a read-only timeline drawer in `BusinessPortal.tsx`.
- **Notifications Bell & Reviews UI**: `notifications` and `reviews` are wired in `AppContext.tsx`; need a notification dropdown in `PortalShell.tsx` and a "Leave Review" button for `Completed` bookings in `PlannerPortal.tsx`.
- **Portfolio & Logo Uploads**: Storage buckets (`avatars`, `business-assets`, `business-portfolios`) are created; need upload UI in Business Profile.

## 3. P2 (High-Value Product Improvements)
- **Planner Guest & RSVP Module**: Optional guest list & function-wise RSVP tracking for Pakistani weddings.
- **Realtime Subscriptions**: Supabase Realtime on `booking_requests`, `quotations`, and `notifications`.

## 4. P3 (Future Enhancements)
- **Custom SMTP & Domain**: Production email verification and custom domain setup.
- **Subscription / Monetization**: Tiered planner/business plans.
