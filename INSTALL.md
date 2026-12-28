# RuffNeck Learn — Admin Free-Course Leads Upgrade v2

## Purpose

Upgrade `/admin/free-course-leads` with server-side search, filtering, pagination, accurate all-time statistics and Nigeria-time display. Harden the CSV export route against spreadsheet formula injection and remove its old silent 10,000-row truncation.

## Files in this package

Replace:

- `src/app/admin/free-course-leads/page.tsx`
- `src/app/api/admin/free-course-leads/export/route.ts`

Add:

- `src/app/admin/free-course-leads/FreeCourseLeads.module.css`

No database migration or dependency installation is required.

## GitHub installation

1. Open `https://github.com/zaksz1991/ruffneck-lms`.
2. Replace `src/app/admin/free-course-leads/page.tsx` with the file in this package.
3. Add `FreeCourseLeads.module.css` in the same directory.
4. Replace `src/app/api/admin/free-course-leads/export/route.ts` with the file in this package.
5. Commit all three changes with: `Upgrade admin lead management and secure CSV export`.
6. Wait for Vercel to finish the deployment and inspect the complete build log.

## What changes

- Four all-time counts use Supabase exact-count queries; they are no longer calculated from the visible page.
- Search covers name and email, with the search string restricted before it is passed to PostgREST.
- Email confirmation and marketing-consent filters are server-side.
- Results are paginated at 25 records per page.
- Registration timestamps explicitly use `Africa/Lagos` (WAT).
- CSV export fetches records in 1,000-row batches, includes the `terms_accepted` field, and enforces a visible 100,000-row safety ceiling rather than silently exporting only the first 10,000.
- CSV cells are protected against formulas even when formula characters are preceded by whitespace/control characters.
- The administrator profile-role check remains in place before service-role data access.

## Required environment / schema

The existing `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` and `SUPABASE_SERVICE_ROLE_KEY` settings must remain configured as they are today.

The export route uses columns already present in the lead record shown during the implementation: `full_name`, `email`, `course_slug`, `course_title`, `email_verified`, `terms_accepted`, `marketing_consent`, `marketing_consent_at`, and `created_at`.

## Verification after deployment

Sign in with an account whose `profiles.role` is `admin` and check:

1. `/admin/free-course-leads` opens.
2. Total, confirmed, pending and marketing opt-in values match independent SQL counts.
3. Search finds the test registration by both name and email.
4. Email and consent filters combine correctly with search.
5. Previous/Next preserve the active filters.
6. Displayed registration times use WAT.
7. `Export all CSV` includes `terms_accepted` and every row up to the safety ceiling.
8. A signed-out request receives HTTP 401 from the export route.
9. A signed-in non-admin request receives HTTP 403.

This package was generated from a static review of the current public `main` source. It has not been run against the user's Vercel environment or Supabase database. A successful production build and browser test must be confirmed after GitHub installation.
