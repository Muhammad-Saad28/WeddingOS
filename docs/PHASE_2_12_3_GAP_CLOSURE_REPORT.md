# WeddingOS — Phase 2.12.3 Gap Closure Report

- **Subscriptions Added (`src/lib/supabase/realtime.ts`)**: `availability_blocks`, `tentative_holds`, `booking_activity_history` (`INSERT`), and `reviews`.
- **Migration Updated (`20261216000006_phase_2_12_3_realtime_publication.sql`)**: Added `reviews` to the idempotent `supabase_realtime` publication block.
- **Targeted Refreshes (`src/context/AppContext.tsx`)**: Added `onAvailabilityChange`, `onActivityChange`, and `onReviewsChange` so only the affected slice is queried instead of reloading the entire workspace.
- **Next Step**: Apply `20261216000006_phase_2_12_3_realtime_publication.sql` in Supabase SQL Editor.
