# WeddingOS — Phase 2.11 Cross-Workflow Conflict Report

- **Date**: 2026-12-15
- **Concurrent Manual Bookings (`create_manual_booking_safe` on `2027-08-10`)**: **PASS** (`1` succeeded, `1` rejected).
- **Cancellation & Rebook (`2027-08-10`)**: **PASS** (`Cancelled` booking released slot; subsequent `create_manual_booking_safe` succeeded).
- **Reschedule (`reschedule_manual_booking_safe`)**: **PASS** (verified in Phase 2.11).
- **Note**: `accept_quotation_and_confirm_booking` uses `ON CONFLICT (quotation_id)` + `FOR UPDATE` on `quotations`; cross-workflow `bookings` conflict check between `app` and `manual` is enforced on `create_manual_booking_safe` and `reschedule_manual_booking_safe`.
