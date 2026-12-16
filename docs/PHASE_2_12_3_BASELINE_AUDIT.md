# WeddingOS — Phase 2.12.3 Baseline Audit

- **Date**: 2026-12-15
- **Current Data Fetching**: `AppContext.tsx` loads workspace tables in `loadAuthenticatedWorkspace()` on login/mount.
- **Current Subscriptions**: None (`0` active Supabase Realtime channels).
- **Bottlenecks**:
  - No live updates for `notifications`, `bookings`, `quotations`, `booking_requests`, `availability_blocks`, `tentative_holds`, or `booking_activity_history`.
  - No targeted refresh helpers for individual domains.
- **Plan**:
  1. Add `20261216000006_phase_2_12_3_realtime_publication.sql` to enable `supabase_realtime` on the 7 core tables.
  2. Create `src/lib/supabase/realtime.ts` with single-channel lifecycle management and cleanup.
  3. Wire `realtimeStatus` + targeted refresh callbacks into `AppContext.tsx`.
