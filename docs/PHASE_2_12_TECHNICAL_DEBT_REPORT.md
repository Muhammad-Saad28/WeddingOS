# WeddingOS — Phase 2.12 Technical Debt Report

1. **Monolithic Portal Files**: `PlannerPortal.tsx` and `BusinessPortal.tsx` are large single-file components; future features should be extracted into focused subcomponents (`src/features/business/components/...`).
2. **State Reloads**: `AppContext.tsx` loads all workspace tables in `loadAuthenticatedWorkspace()`; adding pagination or selective queries for `bookings` and `business_profiles` will improve scale.
3. **Cross-Workflow Locking**: `accept_quotation_and_confirm_booking` locks `quotations`, whereas `create_manual_booking_safe` locks `business_profiles`. Aligning both to lock `business_profiles` first prevents any theoretical cross-workflow race condition.
4. **SMTP Postponed**: Public `auth.signUp()` is rate-limited by Supabase's default email provider until custom SMTP is configured.
