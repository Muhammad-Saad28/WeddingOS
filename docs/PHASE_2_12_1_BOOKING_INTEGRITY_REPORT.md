# WeddingOS — Phase 2.12.1 Booking Integrity Report

- `_assert_business_slot_available` internal helper checks active `bookings`, `availability_blocks`, and unexpired `tentative_holds` (`expires_at > now()`).
- `accept_quotation_and_confirm_booking` updated to lock `business_profiles` (`FOR UPDATE`), call `_assert_business_slot_available`, preserve `ON CONFLICT (quotation_id)`, and append to `booking_activity_history`.
- **Status**: SQL authored and reviewed; pending manual application in Supabase SQL Editor.
