# WeddingOS — Phase 2.11 Availability Test Matrix

| Feature | Status | Notes |
|---|---|---|
| Unified Availability Calendar UI (`BusinessPortal.tsx`) | Implemented & Type-Checked | Displays App & Manual bookings + Blocked dates |
| `+ Add Manual Booking` Modal & `create_manual_booking_safe` RPC | Implemented & Type-Checked | Requires applying `20261215000002_unified_availability_and_manual_bookings.sql` in Supabase SQL Editor |
| Double-Booking Conflict Prevention | Implemented in SQL RPC | Uses `FOR UPDATE` locking + overlap check |
