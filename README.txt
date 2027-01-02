RUFFNECK LEARN — COURSE PAYMENTS PAGE FIX

Target repository: zaksz1991/ruffneck-lms
Branch: main

Files in this overlay:
1. src/app/admin/payments/page.tsx
2. src/app/admin/payments/payments.module.css

Apply these two files at the exact paths in the repository, replacing the existing page.tsx and adding payments.module.css.

The replacement preserves the current Supabase authentication, admin/instructor authorization, payment query, instructor course filtering, payment totals, profile/course lookups, status rendering, and ReconcilePaymentButton action. The visual layer is moved into a scoped CSS Module so it does not depend on mismatched global admin class names.

No database schema, payment records, Flutterwave settings, environment variables, or other routes are changed.

After applying, deploy the main branch through the existing Vercel production deployment workflow. Confirm /admin/payments at desktop and mobile widths and test the Reconcile button on a pending/initiated payment before considering the change fully verified.
