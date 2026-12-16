# WeddingOS — Phase 2.11 Database Review

- **Migrations**:
  - `20261215000002_unified_availability_and_manual_bookings.sql`
  - `20261215000003_availability_blocks_holds_resources_history.sql`
- **Audit**: All new tables have RLS enabled, `actor_id`/`owner_id` derived from `auth.uid()`, `booking_activity_history` has no `UPDATE`/`DELETE` policies, and both `create_manual_booking_safe` and `reschedule_manual_booking_safe` lock `business_profiles` (`FOR UPDATE`).
