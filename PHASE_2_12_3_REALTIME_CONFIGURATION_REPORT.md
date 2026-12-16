# WeddingOS — Phase 2.12.3 Realtime Configuration Report

- **Publication**: `supabase_realtime`
- **Tables**: `notifications`, `bookings`, `quotations`, `booking_requests`, `availability_blocks`, `tentative_holds`, `booking_activity_history`.
- **Security**: RLS remains enabled on all 7 tables; Realtime filters are only for client routing, never authorization.
