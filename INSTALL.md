# RuffNeck Learn Header Visual Upgrade v1

## Replace one file

Replace the existing repository file:

`src/components/Header.module.css`

with the supplied file at the same path in this package.

Do not replace `Header.tsx`. Its existing navigation links, authentication checks, role-aware menu, mobile menu state and sign-out handling are preserved.

## What changes

- Raises small navigation and supporting-text sizes.
- Darkens dropdown and mobile section labels to improve contrast.
- Strengthens keyboard focus indicators and adds focus styling to previously omitted interactive controls.
- Standardises 44px touch targets for mobile navigation controls.
- Improves the responsive dropdown width on narrow viewports.
- Preserves the existing brand palette, layout, breakpoints, navigation class names and reduced-motion handling.

## Verification boundary

This is a complete replacement CSS Module, not a patch snippet. CSS parsing and a full Next.js build must still be run in the repository before deployment. Browser testing at 320px, 375px, 768px, 1024px and desktop widths is still required.
