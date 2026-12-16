# WeddingOS — Phase 2.12.1 Live Database Test Report

1. **Availability Block vs App Booking (`2027-09-10`)**: **PASS** — `accept_quotation_and_confirm_booking` rejected with `Scheduling conflict: date/time is blocked by the business`.
2. **Expired Tentative Hold vs App Booking (`2027-09-11`)**: **PASS** — `accept_quotation_and_confirm_booking` succeeded (`err: none`).
3. **App Booking vs Conflicting Manual Booking (`2027-09-11`)**: **PASS** — `create_manual_booking_safe` rejected with `Scheduling conflict: this date/resource already has an active booking`.
4. **Booking Activity History**: **PASS** — `App Booking Confirmed` recorded in `booking_activity_history`.
