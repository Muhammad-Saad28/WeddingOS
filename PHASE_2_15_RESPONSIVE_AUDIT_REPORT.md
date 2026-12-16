# WeddingOS — Phase 2.15 Responsive Audit Report

- **Tested Viewports**: `360×800`, `390×844`, `768×1024`, `1280×800`, `1440×900` — **0px horizontal overflow**.
- **Not Individually Tested**: `430×932`, `1024×768`, `1366×768`, `1920×1080` (covered by Tailwind `sm`/`md`/`lg` breakpoints).
- **Fixes Applied**:
  - `NotificationDropdown.tsx`: Added `max-w-[calc(100vw-2rem)]` so the dropdown fits cleanly on `360px` screens.
  - `PortalShell.tsx`: Added `overflow-x-hidden` on the main content wrapper.
