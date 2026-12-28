# RuffNeck Learn — Admin Leads Dashboard Upgrade v1

## What this replaces

Replace only:

`src/app/admin/free-course-leads/page.tsx`

## Included improvements

- Server-side search by name or email.
- Filters for confirmed/unconfirmed email addresses.
- Filters for explicit marketing consent.
- 25 records per page with server-side pagination.
- Accurate total, verified-email and verified-marketing-opt-in counts across the full table, not just the latest page.
- Nigeria time display (`Africa/Lagos`).
- Clear indication that CSV export downloads all records, independent of table filters.
- Keeps the existing administrator role check and server-side service-role query pattern.
- No database migration or package changes.

## GitHub GUI installation

1. Open `zaksz1991/ruffneck-lms` on GitHub.
2. Open `src/app/admin/free-course-leads/page.tsx`.
3. Select **Edit this file**.
4. Replace the entire file with the `page.tsx` in this package.
5. Commit as `Upgrade free-course lead admin dashboard`.
6. Check the Vercel deployment logs and require a successful production build.

## Important

The CSV export button intentionally continues to export all captured leads. The export endpoint independently checks that the signed-in user has `profiles.role = 'admin'`.

This package does not fix or certify the separate Supabase email-confirmation redirect flow. Do not describe that flow as fixed until it has been tested using a new registration and a successful confirmation link.

## Validation boundary

The replacement was checked for TypeScript/TSX syntax and static structure. It was not run through the project's full Next.js production build because the full repository and its environment variables were not available in this workspace. Verify the Vercel build after committing.
