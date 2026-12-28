RUFFNECK LEARN — VISUAL ACCESSIBILITY CSS ACTIVATION

AUDIT FINDING
The repository contains src/app/visual-accessibility.css, but the current
src/app/layout.tsx does not import it. The stylesheet therefore is not part of
the global CSS cascade and its font, link-colour, focus, metadata-contrast,
placeholder, and forced-colour rules are not active through the root layout.

IMPLEMENTATION
This package contains the complete replacement file:
  src/app/layout.tsx

The replacement adds:
  import "./visual-accessibility.css";

It is placed after the other global CSS imports so its accessibility overrides
are loaded last. The existing layout structure, Header, footer, metadata,
viewport, and environment-variable behavior are preserved.

INSTALL
Replace only src/app/layout.tsx with the supplied file and commit it.
Do not replace or recreate visual-accessibility.css; that file already exists
in the current GitHub main branch.

VALIDATION LIMITS
This package corrects the confirmed missing-import defect. A full Next.js
production build, browser visual regression test, mobile test, and automated
WCAG contrast scan have not been run. Do not treat this as WCAG certification.
