# WeddingOS — Phase 2.12.4 Custom SMTP Setup Guide

1. **Recommended Provider**: Resend or Brevo (supports SPF, DKIM, DMARC, and Supabase Auth SMTP).
2. **DNS Records**: Add provider SPF (`TXT`), DKIM (`CNAME`/`TXT`), and DMARC (`v=DMARC1; p=none;`) on your domain.
3. **Supabase Dashboard → Authentication → Settings → SMTP**:
   - Enable Custom SMTP, enter host, port (`587`/`465`), username, password, and sender (`noreply@yourdomain.com`).
4. **URL Configuration**: Set Site URL to `https://your-production-domain.com` and Redirect URLs to `https://your-production-domain.com/**`.
5. **Email Tests**: **BLOCKED** until custom SMTP is configured.
