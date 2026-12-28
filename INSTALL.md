# RuffNeck Learn — Root and Student Dashboard Visual Foundation v4

## Included full source files

1. `src/app/layout.tsx` — complete root layout replacement.
2. `src/app/visual-accessibility.css` — complete replacement for the previously created accessibility layer. It avoids broad `font-family: !important` rules on every descendant element.
3. `src/app/student-dashboard-visual-overrides.css` — new stylesheet containing dashboard-only overrides. It deliberately uses higher-specificity scoped selectors to override the current `PAGE_STYLES` without rewriting the 1,476-line page or changing data logic.

## Installation

In GitHub repository `zaksz1991/ruffneck-lms` on `main`:

- Replace `src/app/layout.tsx`.
- Replace `src/app/visual-accessibility.css`.
- Add `src/app/student-dashboard-visual-overrides.css`.

No change to `src/app/student/dashboard/page.tsx` is needed for these CSS overrides; the root layout imports the new stylesheet after the other global styles.

## What this addresses

- Activates the shared accessibility stylesheet.
- Adds Nigerian English document locale, title template, global description and social metadata.
- Adds a keyboard skip link and main-content target.
- Uses scoped typography and contrast rules rather than forcing fonts on every `div`, `span`, editor or icon.
- Improves header navigation and dropdown text sizes/contrast.
- Fixes the dashboard's 10px/11px supporting text, weak muted colours, button size and low-contrast translucent focus ring.
- Preserves the existing dashboard route logic, Supabase queries, JSX structure, course cards and progress calculations.

## Commit

`Apply global visual foundation and improve student dashboard readability`

## Verification boundary

Static source checks and contrast calculations were run on the values in this package. A full Next.js build, actual browser rendering, mobile screenshot comparison, keyboard/assistive-technology test and WCAG conformance audit have NOT been run. Do not describe the site as WCAG-certified on the strength of this package alone.
