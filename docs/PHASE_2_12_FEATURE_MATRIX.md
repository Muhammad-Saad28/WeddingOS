# WeddingOS — Phase 2.12 Existing Feature Matrix

| Feature | Planner | Business | Database | UI | Verification | Status |
|---|---|---|---|---|---|---|
| Supabase Auth & Role Routing | Yes | Yes | `auth.users`, `profiles` | `AuthScreen.tsx` | Live + Browser | Fully implemented and verified |
| Weddings & Functions | Yes | — | `weddings`, `wedding_functions` | `PlannerPortal.tsx` | Live + Browser | Fully implemented and verified |
| Vendor Discovery (10 Categories) | Yes | — | `business_profiles`, `business_packages` | `PlannerPortal.tsx` | Live + Browser | Fully implemented and verified |
| Booking Request → Quotation → RPC | Yes | Yes | `booking_requests`, `quotations`, `bookings` | Both Portals | Live + Browser | Fully implemented and verified |
| Expenses & App Payments | Yes | Read | `expenses`, `payments` | `PlannerPortal.tsx` | Live + Browser | Fully implemented and verified |
| Unified Availability Calendar | — | Yes | `bookings` | `BusinessPortal.tsx` | Live DB + Build | Implemented (partial browser QA) |
| Manual Bookings & Conflict RPC | — | Yes | `create_manual_booking_safe`, `reschedule_manual_booking_safe` | `BusinessPortal.tsx` | Live DB + Build | Implemented (partial browser QA) |
| Resources, Blocks, Holds, Manual Payments | — | Yes | `business_resources`, `availability_blocks`, `tentative_holds`, `manual_booking_payments` | `BusinessPortal.tsx` | Live DB + Build | Implemented (browser QA pending) |
| Booking Activity History | — | — | `booking_activity_history` (append-only RLS) | Not wired | Live DB | Backend implemented, UI incomplete |
| Reviews & Notifications | — | — | `reviews`, `notifications` | Context wired; UI minimal | Live DB | Backend implemented, UI incomplete |
| Portfolio / Image Uploads | — | — | Storage buckets (`avatars`, `business-assets`, `business-portfolios`) | Not wired | Schema only | Missing UI |
| Guest Management & RSVP | — | — | Not in Phase 2 schema | Removed in 2-panel pivot | — | Missing |
