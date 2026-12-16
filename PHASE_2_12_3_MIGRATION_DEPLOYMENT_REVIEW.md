# WeddingOS — Phase 2.12.3 Migration Deployment Review

- **File**: `supabase/migrations/20261216000006_phase_2_12_3_realtime_publication.sql`
- **Action**: Idempotently adds `notifications`, `bookings`, `quotations`, `booking_requests`, `availability_blocks`, `tentative_holds`, and `booking_activity_history` to `supabase_realtime` publication.
- **Safety**: Preserves existing publication membership, does not modify RLS, does not broaden permissions. **Safe to apply.**
