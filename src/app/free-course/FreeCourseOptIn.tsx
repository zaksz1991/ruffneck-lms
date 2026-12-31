"use client";

import { type FormEvent, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import styles from "./free-course.module.css";

type Props = {
  courseSlug: string;
  courseTitle: string;
};

const TERMS_VERSION = "ruffneck-learn-free-course-2026-12-v1";
const RESEND_COOLDOWN_SECONDS = 60;

export default function FreeCourseOptIn({ courseSlug, courseTitle }: Props) {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [marketingConsent, setMarketingConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [confirmationPending, setConfirmationPending] = useState(false);
  const [confirmationEmail, setConfirmationEmail] = useState("");
  const [resendMessage, setResendMessage] = useState("");
  const [resendError, setResendError] = useState("");
  const [resendCooldown, setResendCooldown] = useState(0);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const claimPath = useMemo(
    () => `/free-course/claim?course=${encodeURIComponent(courseSlug)}`,
    [courseSlug]
  );

  const loginPath = useMemo(
    () => `/login?next=${encodeURIComponent(claimPath)}`,
    [claimPath]
  );

  const emailRedirectTo = useMemo(() => {
    if (typeof window === "undefined") return "";
    return `${window.location.origin}/auth/callback?next=${encodeURIComponent(claimPath)}`;
  }, [claimPath]);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = window.setTimeout(
      () => setResendCooldown((seconds) => Math.max(0, seconds - 1)),
      1000
    );
    return () => window.clearTimeout(timer);
  }, [resendCooldown]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    setResendError("");
    setResendMessage("");

    const cleanName = fullName.trim().replace(/\s+/g, " ");
    const cleanEmail = email.trim().toLowerCase();

    if (cleanName.length < 2 || cleanName.length > 120) {
      setError("Enter your full name (2–120 characters).");
      return;
    }
    if (password.length < 8) {
      setError("Use a password with at least 8 characters.");
      return;
    }
    if (!termsAccepted) {
      setError("Accept the course access terms and privacy notice to continue.");
      return;
    }

    setSubmitting(true);

    try {
      const supabase = createClient();
      const now = new Date().toISOString();

      const { data, error: signUpError } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: {
          data: {
            full_name: cleanName,
            lead_source: "ruffneck_learn_free_course",
            lead_magnet: "free_course_certificate",
            lead_magnet_course_slug: courseSlug,
            lead_magnet_course_title: courseTitle,
            terms_accepted: true,
            terms_accepted_at: now,
            terms_version: TERMS_VERSION,
            marketing_consent: marketingConsent,
            marketing_consent_at: marketingConsent ? now : null,
            marketing_consent_source: marketingConsent ? "free_course_opt_in" : null,
          },
          emailRedirectTo,
        },
      });

      if (signUpError) {
        setError(signUpError.message);
        return;
      }

      if (data.session) {
        router.replace(claimPath);
        router.refresh();
        return;
      }

      // No session means the learner is not enrolled yet. Supabase may also
      // return an empty identities array for an address that already exists.
      // In either case, offer resend and sign-in rather than implying delivery.
      setConfirmationEmail(cleanEmail);
      setConfirmationPending(true);
      setPassword("");
      setNotice(
        data.user?.identities?.length === 0
          ? "An account may already be registered with this email address. Sign in to continue, or request a new confirmation message if the account is still unconfirmed."
          : "Your account request was accepted. Email delivery has not been verified. Your free-course enrolment will activate after you confirm your email and sign in."
      );
    } catch (cause: unknown) {
      setError(
        cause instanceof Error
          ? cause.message
          : "We could not create your account. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleResendConfirmation() {
    const cleanEmail = confirmationEmail.trim().toLowerCase();
    if (!cleanEmail || resending || resendCooldown > 0) return;

    setResendError("");
    setResendMessage("");
    setResending(true);

    try {
      const supabase = createClient();
      const { error: resendErrorResult } = await supabase.auth.resend({
        type: "signup",
        email: cleanEmail,
        options: { emailRedirectTo },
      });

      if (resendErrorResult) {
        setResendError(resendErrorResult.message);
        return;
      }

      setResendMessage(
        "Supabase accepted the resend request. This does not confirm inbox delivery. Check your inbox and spam folder. If nothing arrives, the project's SMTP delivery settings need to be checked."
      );
      setResendCooldown(RESEND_COOLDOWN_SECONDS);
    } catch (cause: unknown) {
      setResendError(
        cause instanceof Error
          ? cause.message
          : "The confirmation request could not be submitted. Try again later."
      );
    } finally {
      setResending(false);
    }
  }

  if (confirmationPending) {
    return (
      <section className={styles.confirmationPanel} aria-labelledby="confirmation-title">
        <div className={styles.confirmationIcon} aria-hidden="true">@</div>
        <span className={styles.confirmationEyebrow}>ACCOUNT SETUP · EMAIL CONFIRMATION</span>
        <h3 id="confirmation-title">Your next step is to confirm your email</h3>
        <p className={styles.confirmationLead}>
          Registration was submitted for <strong>{confirmationEmail}</strong>.
        </p>
        <p className={styles.confirmationCopy}>
          Your course has not been activated yet, so it will not appear in My Learning until your email is confirmed and you sign in. We cannot confirm that an email reached your inbox.
        </p>

        {notice ? <p className={styles.notice} role="status">{notice}</p> : null}
        {resendError ? <p className={styles.error} role="alert">{resendError}</p> : null}
        {resendMessage ? <p className={styles.notice} role="status">{resendMessage}</p> : null}

        <button
          className={styles.submit}
          type="button"
          onClick={handleResendConfirmation}
          disabled={resending || resendCooldown > 0}
        >
          {resending
            ? "Requesting confirmation…"
            : resendCooldown > 0
              ? `Resend available in ${resendCooldown}s`
              : "Resend confirmation email"}
          <span aria-hidden="true">↻</span>
        </button>

        <Link href={loginPath} className={styles.confirmationLogin}>
          Already confirmed or already have an account? <strong>Sign in to access your course</strong>
        </Link>
        <button
          type="button"
          className={styles.changeEmail}
          onClick={() => {
            setConfirmationPending(false);
            setEmail(confirmationEmail);
            setPassword("");
            setNotice("");
            setResendError("");
            setResendMessage("");
          }}
        >
          Change email address or correct a registration detail
        </button>
        <p className={styles.confirmationHelp}>
          Still not receiving messages? Contact <a href="mailto:ruffneckhassan@gmail.com">RuffNeck Learn support</a>. Do not submit another registration with a different email address.
        </p>
      </section>
    );
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <div className={styles.field}>
        <label htmlFor="free-course-full-name">Full name <span>*</span></label>
        <input
          id="free-course-full-name"
          name="name"
          type="text"
          autoComplete="name"
          placeholder="Enter your full name"
          value={fullName}
          onChange={(event) => setFullName(event.target.value)}
          maxLength={120}
          required
          disabled={submitting}
        />
      </div>

      <div className={styles.field}>
        <label htmlFor="free-course-email">Email address <span>*</span></label>
        <input
          id="free-course-email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          maxLength={254}
          required
          disabled={submitting}
        />
      </div>

      <div className={styles.field}>
        <div className={styles.passwordLabel}>
          <label htmlFor="free-course-password">Create a password <span>*</span></label>
          <button
            type="button"
            className={styles.showPassword}
            onClick={() => setShowPassword((value) => !value)}
            disabled={submitting}
          >
            {showPassword ? "Hide" : "Show"}
          </button>
        </div>
        <input
          id="free-course-password"
          name="password"
          type={showPassword ? "text" : "password"}
          autoComplete="new-password"
          placeholder="At least 8 characters"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          minLength={8}
          maxLength={128}
          required
          disabled={submitting}
        />
        <small className={styles.hint}>This password secures your RuffNeck Learn account.</small>
      </div>

      <label className={styles.checkboxRow}>
        <input
          type="checkbox"
          checked={termsAccepted}
          onChange={(event) => setTermsAccepted(event.target.checked)}
          disabled={submitting}
          required
        />
        <span>
          I agree that RuffNeck Learn may create my learner account and use my
          name and email to provide course access, account support, learning
          updates and certificate-related messages. I have read the
          <a href="https://ruffneck-entertainment.vercel.app/" target="_blank" rel="noreferrer"> RuffNeck privacy and terms information</a>.
          <strong> Required.</strong>
        </span>
      </label>

      <label className={styles.checkboxRow}>
        <input
          type="checkbox"
          checked={marketingConsent}
          onChange={(event) => setMarketingConsent(event.target.checked)}
          disabled={submitting}
        />
        <span>
          Send me occasional RuffNeck learning resources, product news and
          offers by email. I can unsubscribe at any time.
          <strong> Optional.</strong>
        </span>
      </label>

      {error ? <p className={styles.error} role="alert">{error}</p> : null}
      {notice ? <p className={styles.notice} role="status">{notice}</p> : null}

      <button className={styles.submit} type="submit" disabled={submitting}>
        {submitting ? "Creating your free access…" : "Get my free course access"}
        <span aria-hidden="true">→</span>
      </button>
      <p className={styles.noPayment}>No payment details. No course fee. Email confirmation may be required.</p>
    </form>
  );
}
