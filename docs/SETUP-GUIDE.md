# RuffNeck Learn — Production Auth Email Delivery

## Purpose

Configure reliable transactional email for Supabase Auth so students can receive signup confirmations, password resets, magic links and email-change confirmations. These templates brand those messages as RuffNeck Learn. They do not themselves configure SMTP or prove delivery.

## Important prerequisites

1. A domain you own and can edit DNS records for. `ruffneck-lms.vercel.app` is a Vercel-hosted subdomain and is not a domain you can authenticate for email. A Gmail address is not a substitute for an authenticated sending domain.
2. A Resend account.
3. Access to the DNS host for your owned domain.
4. Access to the RuffNeck Learn Supabase project.

Use a dedicated sending subdomain if possible, for example `auth.YOUR-OWNED-DOMAIN`. Do not copy that example literally. Choose a domain you control.

## A. Verify a sending domain with Resend

1. Sign in to Resend.
2. Open **Domains** and add a domain or dedicated subdomain that you own.
3. Resend will display DNS records for domain verification and sending authentication (including DKIM and SPF/return-path records, depending on the setup).
4. Open the DNS management page at the company where your domain's nameservers are managed.
5. Add the exact records shown by Resend. Do not invent or alter record names or values.
6. Return to Resend and complete domain verification.
7. Create a new API key with sending access. Keep it private.

Do not use `onboarding@resend.dev` for public student registration. That is a test sender, not the production RuffNeck Learn identity.

## B. Connect Resend to Supabase

Preferred GUI path where available:

1. Open the RuffNeck Learn Supabase project.
2. Open **Integrations** or the Resend partner integration in the Supabase dashboard.
3. Select **Add integration / Connect Resend** and follow the account authorization flow.
4. Confirm the intended verified sending domain and sender address are selected.
5. Save the connection.

Manual SMTP alternative:

1. In Supabase, open **Authentication → Emails → SMTP Settings** (dashboard labels may vary).
2. Enable **Custom SMTP**.
3. Use the following Resend SMTP settings:
   - Host: `smtp.resend.com`
   - Port: `465`
   - Username: `resend`
   - Password: the Resend API key created for SMTP use
   - Sender email: a sender address on the verified domain, e.g. `no-reply@auth.YOUR-OWNED-DOMAIN`
   - Sender name: `RuffNeck Learn`
4. Save.

Never place the Resend API key in frontend code, a public repository, a client-side environment variable, or a student-facing template. It belongs only in the Supabase SMTP password field (or a secure server secret store where applicable).

## C. Keep email confirmation enabled and configure redirects

In Supabase **Authentication → URL Configuration**:

- Site URL: `https://ruffneck-lms.vercel.app`
- Add the production redirect URL: `https://ruffneck-lms.vercel.app/auth/callback`
- Add only additional exact preview/custom-domain callback URLs that the application actually uses.

Keep **Confirm email** enabled for public account registration. Turning it off confirms arbitrary addresses without proving ownership.

## D. Install the email templates

In Supabase **Authentication → Email Templates**, open each template type and paste the matching file from `templates/`:

| Supabase template | File | Subject |
|---|---|---|
| Confirm signup | `confirm-signup.html` | Confirm your RuffNeck Learn account |
| Reset password | `reset-password.html` | Reset your RuffNeck Learn password |
| Magic link | `magic-link.html` | Your RuffNeck Learn sign-in link |
| Change email address | `change-email.html` | Confirm your new RuffNeck Learn email address |
| Invite user | `invite-user.html` | You're invited to RuffNeck Learn |
| Reauthentication | `reauthentication.html` | Your RuffNeck Learn verification code |

The confirmation, password-reset, magic-link, email-change and invite templates use Supabase's `{{ .ConfirmationURL }}` variable. Do not replace it with a hard-coded URL or remove its query parameters. The registration flow supplies a redirect to `/auth/callback`, followed by the free-course claim route.

## E. Disable link rewriting / click tracking

Disable click tracking and link rewriting for Supabase Auth messages in Resend (or any SMTP provider feature that rewrites message links). Supabase warns that provider link rewriting can break Auth confirmation links. Open/click analytics are not worth breaking account verification.

## F. Test the complete journey

Use an external email address that is not a member of the Supabase organization:

1. Open `https://ruffneck-lms.vercel.app/free-course`.
2. Register a new test learner.
3. Confirm the email arrives from the configured RuffNeck Learn sender.
4. Confirm the button opens the correct RuffNeck Learn callback URL.
5. Confirm the callback establishes a session and redirects to `/free-course/claim?course=...`.
6. Confirm the claim route activates the published free-course enrollment.
7. Confirm the learner lands at `/student/dashboard` and sees the course at 0% progress.
8. Open **My Learning**, start a lesson, complete it, and verify progress updates.
9. Test resend confirmation, password reset, and expired/used confirmation links.
10. In Resend, inspect the message event to distinguish accepted, delivered, bounced, delayed and complained messages. In Supabase, inspect Auth logs for send errors.

A success message from `supabase.auth.signUp()` or `supabase.auth.resend()` means the Auth API accepted the request; it does not prove that the recipient's mailbox received it.

## G. Do not mark the feature complete until these checks pass

- [ ] Domain verified in Resend.
- [ ] SPF/DKIM records show verified status; DMARC policy is configured for the domain.
- [ ] Custom SMTP is enabled in the production Supabase project.
- [ ] Sender address is on the verified domain.
- [ ] Auth confirmation remains enabled.
- [ ] Production callback URL is allowed.
- [ ] Correct templates are saved.
- [ ] Provider click tracking/link rewriting is disabled for Auth messages.
- [ ] External test address receives the message.
- [ ] Confirmation callback successfully activates course enrolment.
- [ ] Dashboard shows the course and progress.
- [ ] Resend delivery event and Supabase Auth logs are clean.

## Source documentation

- Supabase custom SMTP: https://supabase.com/docs/guides/auth/auth-smtp
- Supabase email templates: https://supabase.com/docs/guides/auth/auth-email-templates
- Supabase redirect URLs: https://supabase.com/docs/guides/auth/redirect-urls
- Supabase Resend integration: https://supabase.com/partners/catalog/resend
- Resend SMTP: https://resend.com/changelog/smtp-service
