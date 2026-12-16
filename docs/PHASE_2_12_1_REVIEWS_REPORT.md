# WeddingOS — Phase 2.12.1 Reviews Report

- Created `LeaveReviewModal.tsx` wired to `Completed` bookings in `PlannerPortal.tsx` calling `submitReview` (`reviews` table).
- RLS enforces `planner_id = auth.uid()` and `booking.status = 'Completed'`, with `UNIQUE (booking_id)`.
