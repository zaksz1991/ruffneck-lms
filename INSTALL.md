# RuffNeck Learn — Admin Leads v2: Remaining Files Only

## Repository audit

The live `main` branch already contains:

- `src/app/admin/free-course-leads/FreeCourseLeads.module.css`

That CSS module is therefore deliberately NOT included in this repair package. The currently published dashboard page and CSV export route still contain the old implementation, so only those two files need replacement.

## Replace these two files

1. `src/app/admin/free-course-leads/page.tsx`
2. `src/app/api/admin/free-course-leads/export/route.ts`

Keep the existing `FreeCourseLeads.module.css` file unchanged.

## Changes included

- Four accurate all-time counts (total, confirmed, unconfirmed, marketing opt-ins).
- Server-side search by name or email.
- Combined email-verification and marketing-consent filters.
- 25-record pagination with filters preserved between pages.
- Explicit `Africa/Lagos` timestamp formatting.
- CSV export in batches of 1,000 up to a visible 100,000-record ceiling.
- `terms_accepted` and consent timestamps included in the CSV.
- CSV formula-injection neutralisation.
- Existing session and `profiles.role = 'admin'` checks retained before service-role data access.
- Deterministic secondary ordering by record ID when timestamps match.

## GitHub GUI installation

In `zaksz1991/ruffneck-lms`, edit each path above and replace its complete contents with the matching file from this package. Do not add or replace the CSS file again. Commit both replacements together:

`Complete admin lead dashboard v2 upgrade`

## Post-deployment verification

1. Vercel build reports Ready.
2. Admin dashboard opens for an admin user.
3. All-time counts match independent Supabase SQL counts.
4. Search works with both a name and an email.
5. Email and marketing-consent filters work together.
6. Previous/Next pagination retains filters.
7. Displayed dates use Nigeria time (WAT).
8. CSV contains `terms_accepted` and every record up to the documented ceiling.
9. Signed-out export receives HTTP 401.
10. Signed-in non-admin export receives HTTP 403.

The replacement files have been statically reviewed. A full repository build, live database test, browser test and Vercel deployment have not been run from this workspace.
