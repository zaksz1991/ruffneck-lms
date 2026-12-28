# RuffNeck Learn — Privacy and Course Terms Upgrade v1

## Purpose

The current free-course signup form links its required privacy/terms statement to the RuffNeck Entertainment homepage rather than to a readable privacy notice or course-terms page. This package adds dedicated RuffNeck Learn pages and updates the signup form to link to them.

## Files

Add:
- `src/app/legal.module.css`
- `src/app/privacy/page.tsx`
- `src/app/terms/page.tsx`

Replace:
- `src/app/free-course/FreeCourseOptIn.tsx`

## GitHub installation

1. Open `zaksz1991/ruffneck-lms` on GitHub.
2. Add the three new files at the exact paths above.
3. Replace the existing `src/app/free-course/FreeCourseOptIn.tsx` with the supplied version.
4. Commit the changes with: `Add RuffNeck Learn privacy notice and course terms`.
5. Confirm Vercel completes the production deployment.

## Routes after deployment

- `https://ruffneck-lms.vercel.app/privacy`
- `https://ruffneck-lms.vercel.app/terms`

## Important review before production

This is a transparent operational draft based on the data and services visible in the current application code. It is not a legal opinion or a certification of compliance with the Nigeria Data Protection Act or any other law. Before treating it as the company's final policy, verify that the listed contact email is monitored, confirm the actual retention/deletion procedure, and have the business owner/legal reviewer approve the wording. Do not describe this package as legal compliance certification.

## Scope and exclusions

- No database migration is included.
- No new package dependency is required.
- No authentication redirect logic is changed.
- The free-course claim/pricing eligibility logic is not changed by this package.
- Existing optional marketing consent remains optional and unchecked by default.
