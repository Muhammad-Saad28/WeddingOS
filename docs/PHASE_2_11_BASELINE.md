# WeddingOS — Phase 2.11 Baseline

- **Existing `bookings` Table**: Currently stores `app` bookings created by `accept_quotation_and_confirm_booking(p_quotation_id)` with `planner_id`, `business_id`, `wedding_id`, `function_id`, `booking_date`, `agreed_amount`, `advance_amount`, `status`.
- **Existing Business Availability**: `BusinessPortal.tsx` currently has a basic `unavailableDates` toggle in local state.
- **Phase 2.11 Extension**:
  - Extend `bookings` with `booking_source` (`'app' | 'manual'`), `event_title`, `start_time`, `end_time`, `all_day`, `resource_name`, `customer_name`, `customer_phone`, `event_type`.
  - Add `create_manual_booking_safe` RPC with `FOR UPDATE` row-level locking on `business_profiles` to prevent concurrent double-bookings.
  - Build the Unified Availability Calendar in `BusinessPortal.tsx` with Monthly & List views, `+ Add Manual Booking` modal, and App vs Manual visual distinction.
