# WeddingOS — Phase 2.11 Visible UI Audit

| Feature | UI Implemented | Context Connected | DB Operation Connected | Browser-Tested | Live DB-Tested |
|---|---|---|---|---|---|
| Resource Management (`+ Resource`, enable/disable) | Yes | Yes (`addBusinessResource`, `toggleBusinessResource`) | `business_resources` | No | Pending migration apply |
| Availability Blocks (`+ Block`, delete) | Yes | Yes (`addAvailabilityBlock`, `deleteAvailabilityBlock`) | `availability_blocks` | No | Pending migration apply |
| Tentative Holds (`+ Hold`, cancel) | Yes | Yes (`addTentativeHold`, `cancelTentativeHold`) | `tentative_holds` | No | Pending migration apply |
| Reschedule Manual Booking (`Reschedule` button + modal) | Yes | Yes (`rescheduleManualBooking`) | `reschedule_manual_booking_safe` RPC | No | Pending migration apply |
| Manual Booking Payments (`+ Payment` button + modal) | Yes | Yes (`addManualBookingPayment`) | `manual_booking_payments` | No | Pending migration apply |
