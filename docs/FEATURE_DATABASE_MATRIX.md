# WeddingOS — Feature-to-Database Integration Matrix

| Feature / UI | Table(s) | Read | Create | Update | Delete | RLS Policy | Status |
|---|---|---|---|---|---|---|---|
| Auth & Profile (`AuthScreen`) | `auth.users`, `profiles` | Yes | Yes | Own profile (role immutable) | Cascade | `auth.uid() = id` | Implemented, not runtime-tested (blocked on test accounts) |
| Business Profile (`BusinessPortal`) | `business_profiles` | Yes | Yes | Own business | Cascade | `owner_id = auth.uid()` | Implemented, not runtime-tested |
| Halls / Menu / Clothing (`BusinessPortal`) | `business_services` | Yes | Yes | Own business | Yes | `owner_id = auth.uid()` | Implemented, not runtime-tested |
| Packages (`BusinessPortal`) | `business_packages` | Yes | Yes | Own business | Unsupported | `owner_id = auth.uid()` | Implemented, not runtime-tested |
| Weddings (`PlannerPortal`) | `weddings` | Yes | Yes | Own weddings | Yes | `planner_id = auth.uid()` | Implemented, not runtime-tested |
| Functions (`PlannerPortal`) | `wedding_functions` | Yes | Yes | Unsupported | Yes | `weddings.planner_id = auth.uid()` | Implemented, not runtime-tested |
| Budgets & Budget Items | `budgets`, `budget_items` | Schema only | Schema only | Schema only | Schema only | `weddings.planner_id = auth.uid()` | Schema implemented; UI uses `weddings.estimated_budget` + `expenses` |
| Expenses (`PlannerPortal`) | `expenses` | Yes | Yes | Unsupported | Yes | `weddings.planner_id = auth.uid()` | Implemented, not runtime-tested |
| Payments (`PlannerPortal`) | `payments` | Yes | Yes | Unsupported | Unsupported | `planner_id = auth.uid()` or target business | Implemented, not runtime-tested |
| Tasks & Schedule (`PlannerPortal`) | `tasks` | Yes | Yes | Toggle status | Yes | `weddings.planner_id = auth.uid()` | Implemented, not runtime-tested |
| Booking Requests (`Planner` & `Business`) | `booking_requests` | Yes | Yes | Status | Unsupported | `planner_id` or target `business_id` | Implemented, not runtime-tested |
| Quotations (`Business` & `Planner`) | `quotations`, `quotation_items` | Yes | Yes | Accept (RPC) / Reject | Unsupported | `planner_id` or target `business_id` | Implemented, not runtime-tested |
| Confirmed Bookings | `bookings` | Yes | RPC | Status | Unsupported | `planner_id` or target `business_id` | Implemented, not runtime-tested |
| Reviews & Notifications | `reviews`, `notifications` | Schema only | Schema only | Schema only | Schema only | `completed` booking / `recipient_id = auth.uid()` | Schema & RLS implemented; UI wiring pending |
