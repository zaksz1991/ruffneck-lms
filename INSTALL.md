# RuffNeck Learn — Free Course Pricing Hardening v1

## Purpose

This is a separate security correction, not another admin-dashboard installation package.

The live `main` source currently treats `price_ngn = NULL` as zero because it evaluates `Number(price_ngn ?? 0) <= 0`. That can classify a course with `is_free = false` and an unset price as free. The free-course landing page and claim page both use that pattern.

This update centralizes the decision in `src/lib/courses/is-course-free.ts` and uses it in both places.

## Files in this package

Add:
- `src/lib/courses/is-course-free.ts`

Replace:
- `src/app/free-course/page.tsx`
- `src/app/free-course/claim/page.tsx`

No database migration, environment variable, package dependency, or Supabase dashboard change is required.

## Install through GitHub

1. Open `zaksz1991/ruffneck-lms` on GitHub.
2. Add `src/lib/courses/is-course-free.ts` using the new-file action. Create the `courses` folder under `src/lib` if it does not already exist.
3. Replace `src/app/free-course/page.tsx` with the package version.
4. Replace `src/app/free-course/claim/page.tsx` with the package version.
5. Commit all three files together using:

   `Harden free-course eligibility against null prices`

6. Confirm that Vercel builds the commit successfully.

## Eligibility rule

A course is considered free only when:
- `price_ngn` is explicitly `0`; or
- `price_ngn` is `NULL` and `is_free` is explicitly `true`.

A positive price is never eligible, even if the `is_free` flag is inconsistent. A `NULL` price with `is_free = false` or `NULL` is not eligible. Negative prices are not eligible.

## Regression matrix

| `is_free` | `price_ngn` | Expected |
|---|---:|---|
| `true` | `0` | Free |
| `true` | `NULL` | Free |
| `false` | `0` | Free (explicit zero price) |
| `false` | `NULL` | Not free |
| `NULL` | `NULL` | Not free |
| `false` | `15000` | Not free |
| `true` | `15000` | Not free (conflicting positive price fails closed) |
| `true` | `-1` | Not free |

## Verification boundary

The shared eligibility helper was checked against the regression matrix. TypeScript/TSX syntax transpilation was run for the three files. A full Next.js build, Supabase integration test, and live enrollment test have not been run in this environment.
