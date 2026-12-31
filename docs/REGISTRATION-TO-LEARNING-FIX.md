# RuffNeck Learn — Registration-to-Learning Fix

## What changed in this revision

### Registration form

- The form no longer tells the learner to check email as though inbox delivery is confirmed.
- When Supabase returns no authenticated session, the page switches to a clear pending-confirmation screen.
- The screen explicitly says the course is not active yet and will not appear in My Learning until confirmation and sign-in.
- Learners can request another signup confirmation email from the same screen.
- Resend uses `supabase.auth.resend({ type: "signup", email, options: { emailRedirectTo } })` and observes a 60-second client cooldown.
- The resend response is described accurately: Supabase accepting a resend request does not prove the message reached the recipient.
- The screen links to `/login?next=/free-course/claim?...` so existing or already-confirmed users can sign in and complete the claim.
- A support email link is provided for unresolved delivery failures.

### Successful claim

After email confirmation and callback, `/free-course/claim` verifies the signed-in user, verifies the course is published and free, activates or creates the enrollment, and now redirects to `/student/dashboard` rather than sending the learner back to the public course page.

The existing dashboard is expected to display the enrolled course with its progress. The dashboard itself was not included in this overlay, so its live rendering must still be tested in the repository.

## Required production email configuration

Code cannot make Supabase deliver email when the project has no working SMTP provider. Do not disable email confirmation to hide the failure.

1. Create/verify a sending domain with an SMTP provider such as Resend, Brevo, Postmark or Amazon SES.
2. Publish the provider's required DNS records, especially SPF and DKIM. Add DMARC according to the provider's instructions.
3. In Supabase, open the project's Authentication settings and configure Custom SMTP with the provider's SMTP host, port, username and password/API credential. Set a verified From address such as `no-reply@auth.your-domain` and sender name `RuffNeck Learn`.
4. Keep email confirmation enabled.
5. In Authentication URL configuration, set the production Site URL to `https://ruffneck-lms.vercel.app` and allow the exact redirect `https://ruffneck-lms.vercel.app/auth/callback` (plus any explicitly used production callback URLs). Do not use an unrestricted wildcard for production redirects.
6. Keep authentication email separate from marketing email. The confirmation email should be short and service-focused.
7. Review the Supabase Confirm signup template and ensure its confirmation link uses the built-in `{{ .ConfirmationURL }}` or the documented TokenHash flow. Do not hard-code a stale preview deployment URL.

Supabase's built-in email sender is for testing: it only sends to pre-authorized organisation addresses and is currently limited to two emails per hour across the project. Custom SMTP is required for ordinary public signups. See the current Supabase custom SMTP guide: https://supabase.com/docs/guides/auth/auth-smtp

## GUI verification checklist

Use a new email address that you control and is not already registered.

1. Open `https://ruffneck-lms.vercel.app/free-course`.
2. Submit the form.
3. Confirm the page displays the pending-confirmation screen and does not claim the email was delivered.
4. Click **Resend confirmation email** once. Confirm the page reports a request was accepted, not that delivery was guaranteed.
5. In Supabase Logs Explorer, inspect Auth logs for the signup/resend attempt. Resolve `email_address_not_authorized`, `over_email_send_rate_limit`, SMTP authentication, sender-domain or provider errors before proceeding.
6. Confirm the message is received and its link opens the RuffNeck Learn production domain.
7. Complete the confirmation. Confirm the callback redirects to `/free-course/claim` and then to `/student/dashboard`.
8. Confirm the free course appears under My Learning at 0% initially.
9. Open the course, complete one lesson, return to the dashboard and confirm progress changes.
10. Sign out and sign in again. Confirm the same course and saved progress remain visible.

## Important limits

- This is a source overlay for the existing Next.js project, not a remote deployment.
- SMTP credentials and DNS records must be configured in the user's provider and Supabase dashboard. They are not included in source files.
- Full repository build, live email delivery, callback and authenticated browser tests remain unverified until run against the connected Vercel and Supabase production projects.
