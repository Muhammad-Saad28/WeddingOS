# WeddingOS — Phase 2.12.3 Query Optimization Verification

- **Logout / Account Switching**: `logout()` resets `state` to `EMPTY_STATE` and `useEffect` removes the Realtime channel.
- **Targeted Notification Refresh**: `onNotificationsChange` queries only `notifications` instead of reloading all workspace tables.
- **Remaining Opportunity**: `onBookingsChange` still calls `loadAuthenticatedWorkspace(uid)`; can be narrowed further if needed.
