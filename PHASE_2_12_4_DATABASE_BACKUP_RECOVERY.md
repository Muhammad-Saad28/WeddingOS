# WeddingOS — Phase 2.12.4 Database Backup & Recovery

- **Automated Backups**: Managed by Supabase (daily backups on Pro plan; manual `pg_dump` export available on Free/Pro).
- **Manual Export**: `npx supabase db dump -f backup.sql` (or Supabase Dashboard → Database → Backups).
- **Migration Recovery**: All schema changes are version-controlled in `supabase/migrations/20261215000001` through `20261216000006`.
- **Note**: Restore was **not** executed against live production.
