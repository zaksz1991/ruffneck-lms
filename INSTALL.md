# RuffNeck Learn — Free Course Lead Magnet

This is an incremental overlay for the existing `zaksz1991/ruffneck-lms` Next.js application. It does not replace the project, package manifest, authentication callback, course catalogue, or existing enrollment API.

## What it adds

- A professionally styled `/free-course` registration landing page.
- A reusable first-screen banner component for the public homepage.
- A registration form collecting full name, email, and account password.
- Required course-access / privacy acknowledgement and separate optional marketing consent.
- Supabase email confirmation compatibility. After confirmation, the existing `/auth/callback` flow returns the learner to the secure claim page.
- Server-side activation of the selected published free course, using the existing Supabase admin client and enrollment schema.
- A private `free_course_leads` table populated from Supabase Auth signup metadata by a database trigger.
- Admin-only lead viewing at `/admin/free-course-leads` and CSV export.

## Apply files

Copy the contents of this overlay into the existing RuffNeck Learn repository root, preserving all existing files. Add the new files at exactly the paths shown. There are no package.json or dependency changes.

## Supabase migration

1. Open the existing RuffNeck Learn Supabase project.
2. Open SQL Editor.
3. Run `supabase/migrations/202612280001_free_course_lead_capture.sql` only if it has not already been applied. Do not rerun an already-applied migration simply because you are updating the front-end files.
4. Confirm the `free_course_leads` table and trigger were created successfully.

The table has Row Level Security enabled and no direct anon/authenticated access. The server-side admin client reads it for the admin page and export. Do not add public SELECT policies.

## Put the offer first on the homepage

The overlay includes `src/components/FreeCourseLeadMagnetBanner.tsx` and its CSS module. In the existing `src/app/page.tsx`:

1. Add this import with the other imports:

   `import FreeCourseLeadMagnetBanner from "@/components/FreeCourseLeadMagnetBanner";`

2. Render `<FreeCourseLeadMagnetBanner />` as the first content section inside the homepage's main content, immediately after the existing site header and before the current homepage hero/other sections.

Do not replace the entire homepage file: its existing sections and integrations must be preserved. The main form is on `/free-course`; the banner should be the first thing visitors see after the navigation.

## Authentication and course behaviour

- The landing page selects a published free course. It prefers the `ai-literacy` slug when available, otherwise it uses the first published course marked free (or priced at zero).
- If there is no published free course, the page displays an unavailable notice rather than advertising a non-existent offer.
- The form creates a normal RuffNeck Learn Supabase Auth account. Password must be at least 8 characters.
- If email confirmation is enabled, the confirmation link returns to `/free-course/claim`; that server page verifies the signed-in user, checks that the course is still published and free, then activates the enrollment.
- If Supabase immediately returns a session, the same claim flow runs directly.
- A certificate is not issued merely for registering. Learners must satisfy the course's existing lesson, assessment, and any applicable capstone requirements.
- Marketing consent is optional and unchecked by default. Do not add unconsented leads to marketing campaigns. Course access and account/certificate notices are service communications.

## Admin lead access

After deploying, an administrator can open:

`/admin/free-course-leads`

The page is restricted to `profiles.role = 'admin'`. It shows up to 250 newest leads; the CSV export returns up to 10,000. The export includes the email-confirmation and marketing-consent fields so unconfirmed leads are not mistakenly treated as opted-in contacts.

## Deployment checks

1. Confirm the migration ran successfully.
2. Confirm a published free course exists in `courses`.
3. Confirm the course title and slug selected by `/free-course` are the intended lead magnet.
4. Confirm Supabase Auth email confirmation URLs allow the existing `/auth/callback` route on the RuffNeck Learn domain.
5. Confirm the existing `createAdminClient()` environment configuration is available in Vercel.
6. Confirm `FreeCourseLeadMagnetBanner` is rendered before the existing homepage hero.
7. Create a test learner using an address you control; confirm the email, sign in, and verify that the free enrollment activates.
8. Confirm the learner appears in `/admin/free-course-leads`, with email status and consent values accurate.
9. Test the CSV export as an admin and confirm non-admin users receive 403.
10. Complete the course's existing certificate eligibility requirements and verify the existing certificate workflow.

## Known integration boundary

This overlay cannot safely replace `src/app/page.tsx` because the current complete homepage source was not available in the source snapshot. The single import + one component insertion above is therefore required for homepage prominence. Existing legal policies on the RuffNeck Entertainment site are linked from the registration form; review those policies to ensure they cover RuffNeck Learn and the lead-capture table before launch.

## Registration-to-learning correction (revision 2)

The revised source replaces the original `src/app/free-course/FreeCourseOptIn.tsx`, `src/app/free-course/free-course.module.css`, and `src/app/free-course/claim/page.tsx` in full.

- A no-session signup now displays a pending-confirmation state, not a misleading delivery confirmation.
- Learners can request a resend and use a sign-in continuation link.
- The page explicitly states that the course is not enrolled/visible until confirmation and sign-in complete.
- After the secure claim route creates or confirms the free enrollment, it redirects the learner to `/student/dashboard`.

See `docs/REGISTRATION-TO-LEARNING-FIX.md` for the production SMTP configuration and GUI verification sequence.

### SMTP is a required production dependency

The code cannot send Auth emails by itself. Configure custom SMTP in Supabase, keep email confirmation enabled, verify the sender domain, and allow the production `/auth/callback` redirect. The default Supabase email sender is restricted to organisation-authorised addresses and currently permits only two messages per hour. Do not treat a successful `signUp` or `resend` API response as proof of inbox delivery.
