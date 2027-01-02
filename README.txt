RUFFNECK LEARN — COURSE DETAIL VISIBILITY + LOGO PATCH
Repository: zaksz1991/ruffneck-lms
Affected route: /courses/ai-literacy (and all course detail routes)

WHAT THIS PATCH FIXES
1. The focus heading "Build confident, responsible AI skills for real workplace tasks." is forced to white on the dark navy/cyan course hero. Its previous dark text color lost contrast against the dark hero background.
2. The course preview card replaces the text-only RN / RUFFNECK LEARN treatment with the existing RuffNeck Learn logo asset at /brand/ruffneck-logo.png. This is the same logo path already used by the site's main Header component.
3. The CSS is scoped to the course detail page and includes a mobile adjustment.

FILES
- changes.patch: minimal source changes to src/app/courses/[slug]/page.tsx
- src/app/courses/[slug]/course-detail.module.css: new scoped styles file

APPLY
Apply changes.patch to the current main branch, then add the new CSS module at the path shown above. Do not replace the entire course page: the patch intentionally preserves the live Supabase queries, enrolment/payment handling, progress tracking, curriculum, and assessment logic.

VALIDATION
After applying, check /courses/ai-literacy on desktop and mobile:
- Hero heading is white and clearly readable.
- Course preview card shows the RuffNeck Learn logo, not the RN initials or plain text caption.
- Enrolment, curriculum, progress, assessment and payment controls still behave as before.

This is a source patch only. No GitHub commit, database change, or Vercel deployment has been performed.
