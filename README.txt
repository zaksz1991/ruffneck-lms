RuffNeck Learn — Admin AI Draft Review styling fix
Target repository: zaksz1991/ruffneck-lms

Files in this package:
1. src/app/admin/ai-drafts/page.tsx
2. src/app/admin/ai-drafts/ai-drafts.module.css

Installation in GitHub:
1. Open the zaksz1991/ruffneck-lms repository.
2. Open src/app/admin/ai-drafts/page.tsx and replace its contents with the supplied page.tsx.
3. In the same folder, create ai-drafts.module.css and paste the supplied CSS module.
4. Commit both files to main. Vercel should build the resulting commit according to the project's configured deployment settings.

The page keeps the existing Supabase server authentication, role checks, query, statuses, record fields, date formatting, and review links. It adds local CSS module styles so layout does not depend on missing global selectors.

No database migration or data change is included.
Verification status: source authored; full Next.js production build and live deployment not performed in this environment.
