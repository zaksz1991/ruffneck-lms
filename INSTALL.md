# RuffNeck Learn — Course Catalogue & Course Detail Visual Upgrade v1

## Scope

This package updates the public `/courses` catalogue and `/courses/[slug]` detail pages. It does not modify enrollment, payment, Supabase queries, course records, metadata generation, or student progress logic.

## Add exactly two files

1. `src/app/courses/layout.tsx`
2. `src/app/courses/courses-visual.css`

The nested App Router layout imports the stylesheet for both the catalogue and every course-detail route. It returns the existing page children unchanged. No edits to the 212-line catalogue page or 993-line course detail page are required.

## GitHub browser steps

1. Open `zaksz1991/ruffneck-lms` on GitHub.
2. Create the folder `src/app/courses` if it does not exist (it should already exist).
3. Add `layout.tsx` at that path using the file in this package.
4. Add `courses-visual.css` beside it using the file in this package.
5. Commit both files with: `Improve course catalogue and course detail visual consistency`.
6. Confirm the Vercel deployment completes before checking the live pages.

## Why this approach

The repository has a very large global stylesheet with multiple later course-page overrides. Editing that entire file or replacing either page component would create unnecessary risk. A nested route layout activates a dedicated stylesheet only for the public course routes, keeping existing server-rendered content and actions intact.

## Expected visual corrections

- Fixes the course catalogue's 10px `#8491a2` metadata labels with a darker, readable label colour and 12px sizing.
- Improves catalogue descriptions, category badges, price badges, card boundaries, focus styling and 44px primary course links.
- Defines the course-detail custom properties actually referenced by existing rules: `--rn-course-navy`, `--rn-course-cyan`, `--rn-course-gold`, `--rn-course-muted`, and `--rn-course-border`.
- Increases small lesson metadata and curriculum supporting text to readable sizes.
- Improves lesson links, curriculum focus, payment messaging, detail breadcrumbs, mobile spacing and forced-colour outlines.
- Preserves existing 2-column tablet and 1-column mobile catalogue behaviour.

## Verification boundary

The files in this package are actual source code, not patch instructions. CSS syntax and contrast calculations are checked in the accompanying audit report. A full Next.js production build and live browser/device regression test have not been run in this environment.
