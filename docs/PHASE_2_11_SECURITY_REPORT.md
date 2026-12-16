# WeddingOS — Phase 2.11 Security Report

- **RLS**: Business owners can only `INSERT`, `UPDATE`, or `DELETE` their own `booking_source = 'manual'` rows. Planners cannot see or modify manual bookings.
- **RPC**: `create_manual_booking_safe` verifies `owner_id = auth.uid()` and locks the business row with `FOR UPDATE` before checking conflicts and inserting.
