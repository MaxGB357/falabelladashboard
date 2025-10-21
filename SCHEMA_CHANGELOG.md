# Database Schema Changelog

This document tracks all changes to the database schema over time. When making schema changes, follow these steps:

1. **Backup database** (in production)
2. **Write and test SQL migration**
3. **Regenerate TypeScript types**: `npx supabase gen types typescript --project-id YOUR_PROJECT > types/database.ts`
4. **Update all code references** (TypeScript will help identify these)
5. **Update UI components** if needed
6. **Test thoroughly** before deploying
7. **Document the change** in this file

---

## Version 1.0.0 - Initial Schema (2025-10-21)

**Migration**: `supabase/migrations/001_initial_schema.sql`

**Changes**:
- Created `users` table
- Created `user_metrics` table
- Enabled Row Level Security (RLS) on both tables
- Created RLS policies for data isolation
- Created indexes for performance
- Created trigger for automatic `updated_at` timestamp

**Tables Created**:

### `users`
Stores user information synced from Clerk via webhooks.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY, DEFAULT gen_random_uuid() | Internal user ID |
| clerk_user_id | TEXT | UNIQUE NOT NULL | Clerk's user ID (links to auth) |
| email | TEXT | NOT NULL | User's email address |
| name | TEXT | NULL | User's display name |
| created_at | TIMESTAMP WITH TIME ZONE | DEFAULT NOW() | Account creation timestamp |
| updated_at | TIMESTAMP WITH TIME ZONE | DEFAULT NOW() | Last update timestamp |

**Indexes**:
- `idx_users_clerk_id` on `clerk_user_id` (for fast lookups during auth)

**RLS Policies**:
- `Users can view their own profile`: Users can only SELECT their own record based on JWT token

### `user_metrics`
Stores individual metric records for users.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY, DEFAULT gen_random_uuid() | Metric ID |
| user_id | UUID | FOREIGN KEY → users(id), ON DELETE CASCADE, NOT NULL | Owner of the metric |
| metric_name | TEXT | NOT NULL | Name of the metric |
| value | INTEGER | NOT NULL, CHECK (value >= 1 AND value <= 5) | Metric value (1-5 scale) |
| category | TEXT | NULL | Optional category for grouping |
| created_at | TIMESTAMP WITH TIME ZONE | DEFAULT NOW() | When metric was created |

**Indexes**:
- `idx_metrics_user_id` on `user_id` (for fast filtering by user)
- `idx_metrics_created_at` on `created_at DESC` (for sorting by date)

**RLS Policies**:
- `Users can view their own metrics`: Users can only SELECT metrics where `user_id` links to their `clerk_user_id` in JWT

**Foreign Keys**:
- `user_metrics.user_id` → `users.id` with CASCADE delete (when user deleted, all their metrics are deleted)

**Triggers**:
- `update_users_updated_at`: Automatically updates `updated_at` column when user record is modified

---

## Future Schema Changes

When adding new migrations, document them here using this template:

```markdown
## Version X.Y.Z - Change Description (YYYY-MM-DD)

**Migration**: `supabase/migrations/00X_migration_name.sql`

**Changes**:
- List of changes made
- New tables/columns added
- Columns modified/removed
- New indexes or constraints
- RLS policy changes

**Breaking Changes** (if any):
- Impact on existing code
- Migration steps required
- Deprecation notices

**Rollback Plan** (if needed):
- SQL to revert changes
- Steps to restore previous state
```

---

## Schema Best Practices

- **Always use migrations**: Never make manual changes to production database
- **Test locally first**: Use Supabase local development or a staging project
- **Regenerate types**: After every schema change, regenerate TypeScript types
- **Update RLS policies**: Ensure new tables have appropriate RLS policies
- **Consider performance**: Add indexes on frequently queried columns
- **Document everything**: Update this changelog immediately after changes
- **Backup first**: Always backup production database before schema changes
- **Use transactions**: Wrap complex migrations in transactions when possible
- **Versioning**: Use semantic versioning for schema versions (MAJOR.MINOR.PATCH)

---

## Useful Commands

```bash
# Generate TypeScript types from Supabase
npx supabase gen types typescript --project-id YOUR_PROJECT > types/database.ts

# Run migration in Supabase SQL Editor
# Copy contents of migration file and execute

# Backup database (via Supabase Dashboard)
# Go to Database > Backups > Create Backup

# Check table structure
# In Supabase SQL Editor:
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns
WHERE table_name = 'your_table_name';

# Check RLS policies
# In Supabase SQL Editor:
SELECT * FROM pg_policies WHERE tablename = 'your_table_name';
```

---

## Notes

- This is a **read-only** dashboard for MVP, so no INSERT/UPDATE/DELETE policies needed on `user_metrics`
- Future enhancements could add policies for user-initiated CRUD operations
- The `clerk_user_id` field in `users` table is critical for linking Clerk auth to database records
- RLS policies use `auth.jwt() ->> 'sub'` to extract the Clerk user ID from the JWT token
- All timestamps use `TIMESTAMP WITH TIME ZONE` for proper timezone handling
- UUID primary keys are used for better scalability and security
