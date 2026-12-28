# RuffNeck Learn — Free Course SEO & Social Preview Upgrade v1

## Scope

This package updates only the metadata for the existing `/free-course` page. It adds:

- A canonical URL to consolidate query-string variants of the offer page.
- Open Graph metadata for link previews on Facebook, LinkedIn, WhatsApp and other Open Graph consumers.
- A large-image Twitter/X card.
- A large-image preview directive for Googlebot.
- Explicit absolute image and page URLs so metadata does not depend on a `metadataBase` setting in the root layout.

The visible page content and registration flow are retained.

## File replacement

Replace this file in `zaksz1991/ruffneck-lms`:

`src/app/free-course/page.tsx`

Use the complete replacement file from this ZIP.

Commit message:

`Improve free course SEO and social sharing metadata`

## Image requirement

The metadata references the same banner asset already used by the homepage:

`public/brand/ruffneck-learn-banner.png`

The deployed file must remain available at:

`https://ruffneck-lms.vercel.app/brand/ruffneck-learn-banner.png`

The declared image dimensions are 1200 × 675 based on the homepage Image component dimensions. Verify the actual asset dimensions before relying on platform cropping behavior.

## No configuration changes

- No database migration.
- No environment variables.
- No new dependencies.
- No Supabase setting changes.
- No changes to authentication or enrollment.

## Verification after deployment

1. Confirm the Vercel production build is `Ready`.
2. Open `/free-course` and confirm the page content and sign-up form still render.
3. Inspect the page source for `rel="canonical"`, `property="og:title"`, `property="og:image"`, and `name="twitter:card"`.
4. Confirm the `og:image` URL returns the RuffNeck Learn banner.
5. Use a social preview validator to test the deployed URL. Preview caches may need to be refreshed after deployment.

This package does not claim search ranking gains or actual social preview validation before deployment.
