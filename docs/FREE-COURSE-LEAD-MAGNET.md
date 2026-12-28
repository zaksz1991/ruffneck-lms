# RuffNeck Learn — Free Course Lead Magnet

## Funnel

Homepage lead magnet banner → `/free-course` → learner account creation → email confirmation (when enabled) → automatic free-course enrollment → lessons and assessment → certificate eligibility under the existing course rules.

## Data captured

Required: full name, email address, account password, and acceptance of the course-access/privacy acknowledgement.

Optional: marketing updates consent. This is independently unchecked by default and stored separately from service communications.

## Lead data security

`free_course_leads` is populated through a security-definer trigger on `auth.users`. The table has RLS enabled and no direct privileges for `anon` or `authenticated`. Only the server-side service-role client used after an explicit admin-role check can read the leads. Email verification is stored separately from marketing consent.

## Certificate representation

The offer promises access to a free course and eligibility for a certificate after satisfying course requirements. It does not promise an instant certificate. Registration alone does not qualify a learner for certification.
