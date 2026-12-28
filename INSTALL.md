# RuffNeck Learn — Root Layout & Global Visual Foundation v3

## Replace these two files

1. `src/app/layout.tsx`
2. `src/app/visual-accessibility.css`

The ZIP contains full replacement files at those paths. This is not a patch or an instruction-only package.

## What changed

- Activates `visual-accessibility.css` as the final global stylesheet import.
- Adds production metadata base, title template, distinct default description, Open Graph, X/Twitter card metadata and crawler directives.
- Adds Nigerian English document locale (`en-NG`).
- Adds a keyboard-accessible skip link and a focusable main-content landmark.
- Keeps the existing Header component and footer structure.
- Fixes the footer's Main website link so it always points to RuffNeck Entertainment, rather than accidentally using the LMS site URL environment variable.
- Replaces the previous broad descendant font override with scoped visual rules, avoiding forced font replacement inside every nested `div`, `span`, editor or icon element.
- Improves header navigation and small-label readability, text-link contrast, keyboard focus indicators, reduced-motion support and forced-colour behaviour.

## Preserve

Do not delete `globals.css`, `certificate-social-print.css`, `background-upgrade.css`, `social-shell.css`, `Header.tsx` or `Header.module.css`.

## Commit

`Upgrade root layout metadata and activate accessible visual system`

## Validation boundary

These are complete replacement source files. A full Next.js build, Vercel deployment, screenshot comparison, assistive-technology test and page-by-page visual audit have not been run here. Do not describe this as WCAG-certified until those checks have been completed.
