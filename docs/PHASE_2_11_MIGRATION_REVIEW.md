# WeddingOS — Phase 2.11 Migration Review

**Reviewed File:** `supabase/migrations/20261215000002_unified_availability_and_manual_bookings.sql`  
**Verdict:** **Safe to apply** (additive, backward-compatible, preserves all existing `app` bookings and RLS policies).

## 1. Migration Safety & Schema Compatibility
- **Backward Compatibility**: All existing `bookings` rows default to `booking_source = 'app'` and `all_day = true`, satisfying `chk_booking_source_ownership`.
- **No Destructive Changes**: Uses `ADD COLUMN IF NOT EXISTS` and `CREATE INDEX IF NOT EXISTS`.

## 2. Security & RPC Correctness
- **RLS**: `Business owners can insert own manual bookings` and `Business owners can delete own manual bookings` enforce `booking_source = 'manual'` and `bp.owner_id = auth.uid()`. Planners cannot insert, update, or delete manual bookings.
- **RPC (`create_manual_booking_safe`)**:
  - `SECURITY DEFINER` with `set search_path = public`.
  - Locks `business_profiles` row (`FOR UPDATE`) and verifies `v_owner_id = auth.uid()`.
  - Checks active bookings (`Pending`, `Confirmed`, `In Progress`) so cancelled bookings do not block availability.
  - Handles `all_day` and partial/nested time overlaps (`p_start_time < b.end_time and p_end_time > b.start_time`).

## 3. Phase 2.11 Scope Classification
- **Unified availability calendar**: Implemented (UI + Supabase `bookings` read)
- **Manual bookings**: Implemented (`+ Add Manual Booking` + `create_manual_booking_safe` RPC)
- **Database-level conflict prevention**: Implemented (SQL RPC)
- **Manual booking financial tracking**: Implemented (`agreed_amount`, `advance_amount` on `bookings`)
- **Business tenant isolation**: Implemented (RLS)
- **Availability blocks**: Partially implemented (`unavailableDates` in UI state; no dedicated DB table yet)
- **Tentative holds & expiration**: Not implemented in this migration
- **Resource management table**: Not implemented (uses `resource_name` text field)
- **Booking activity history table**: Not implemented in this migration
