# WeddingOS — Phase 2.11 Implementation Report

- **Migration**: `supabase/migrations/20261215000002_unified_availability_and_manual_bookings.sql`
  - Extended `bookings` with `booking_source` (`'app' | 'manual'`), `event_title`, `start_time`, `end_time`, `all_day`, `resource_name`, `customer_name`, `customer_phone`, `event_type`.
  - Added `create_manual_booking_safe` RPC with `FOR UPDATE` row-level locking on `business_profiles` to prevent concurrent double-booking.
- **Frontend**:
  - Updated `Booking` type in `src/types/index.ts`.
  - Added `addManualBooking` and `cancelManualBooking` in `src/context/AppContext.tsx`.
  - Updated `BusinessPortal.tsx` `availability` tab with the Unified Availability Calendar (`+ Add Manual Booking`, App vs Manual badges, Cancel action).
