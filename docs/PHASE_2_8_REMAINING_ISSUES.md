# WeddingOS — Phase 2.8 Remaining Issues

1. **Custom SMTP (Blocked by external configuration)**:
   - Supabase's default email provider enforces a strict hourly rate limit on `auth.signUp()`. Configure custom SMTP in **Supabase Dashboard → Authentication → Settings → SMTP** before public launch.
2. **Logout Network Notice (Minor)**:
   - `POST /auth/v1/logout?scope=global` can log `net::ERR_ABORTED` when the UI immediately transitions on sign-out; session state clears cleanly.
3. **Test Accounts**:
   - The 4 `.test` accounts (`plannera@weddingos.test`, `plannerb@weddingos.test`, `businessa@weddingos.test`, `businessb@weddingos.test`) remain in Supabase for ongoing QA and should be deleted before production launch.
