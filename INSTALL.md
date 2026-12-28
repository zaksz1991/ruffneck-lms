# RuffNeck Learn — Visual Accessibility & CSS Consistency v1

## Included source files

- `src/app/visual-accessibility.css` — new final-layer stylesheet.
- `src/app/layout.tsx` — complete replacement of the current root layout, with one additional CSS import.
- `AUDIT-RESULTS.txt` — source findings, measured contrast ratios and validation limits.

This is a code package, not a patch-only instruction bundle. It does not replace `globals.css`, remove existing page styles, alter course content, or change database data.

## Install through GitHub

Repository: `zaksz1991/ruffneck-lms`

1. Add `src/app/visual-accessibility.css` at that exact path using the file from this package.
2. Replace `src/app/layout.tsx` with the complete replacement in this package.
3. Commit both files with message: `Improve global typography and accessible color contrast`.
4. Check the Vercel deployment log. Require the build to complete successfully before visually reviewing the site.

## Intended changes

- Harmonises the site font stack around system UI fonts; no unconfigured external font download is introduced.
- Corrects low-contrast global link colours on light surfaces.
- Corrects white-header hover colours that used bright cyan text on white.
- Darkens low-contrast course-catalogue metadata labels and increases their size.
- Improves muted text contrast on pale application backgrounds.
- Replaces translucent focus rings with high-contrast keyboard focus indicators.
- Makes native form controls use the site's light colour scheme consistently.
- Preserves the existing dark course hero text and button colour treatments.
- Restores the page-canvas gradient that was overridden by the later `social-shell.css` body rule.
- Preserves print backgrounds for certificates and documents.

## Required post-deployment visual checks

Review these routes at 320, 375, 768, 1024 and 1440 CSS-pixel viewport widths:

- Homepage
- Course catalogue
- Individual course page
- Free-course registration
- Student dashboard and forms
- Assessment screens
- Certificate view and print

Also test keyboard navigation, browser autofill, selects, checkboxes, disabled controls, placeholder text and code-editor surfaces.

No screenshot-based browser testing or full application production build was performed as part of preparing this package.
