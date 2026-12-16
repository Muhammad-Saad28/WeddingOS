# WeddingOS — Phase 2.12.1 Test Matrix

| Deliverable | Status | Notes |
|---|---|---|
| Cross-Workflow Conflict Parity (`000004` SQL) | PASS (SQL authored) / BLOCKED (live test pending apply) | Apply `20261216000004` in Supabase SQL Editor |
| `BookingActivityTimeline.tsx` | PASS (Build) / NOT VERIFIED (Browser) | Wired into `BusinessPortal.tsx` |
| `NotificationDropdown.tsx` | PASS (Build) / NOT VERIFIED (Browser) | Wired into `PortalShell.tsx` |
| `LeaveReviewModal.tsx` | PASS (Build) / NOT VERIFIED (Browser) | Wired into `PlannerPortal.tsx` |
| `npx tsc --noEmit` & `npm run build` | PASS | Verified in this pass |
