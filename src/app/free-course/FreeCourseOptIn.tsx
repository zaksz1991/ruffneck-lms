"use client";

import { type FormEvent, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import styles from "./free-course.module.css";

type Props = {
  courseSlug: string;
  courseTitle: string;
};

const TERMS_VERSION = "ruffneck-learn-free-course-2026-12-v2";
export default function FreeCourseOptIn({ courseSlug, courseTitle }: Props) {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [marketingConsent, setMarketingConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const claimPath = useMemo(
    () => `/free-course/claim?course=${encodeURIComponent(courseSlug)}`,
    [courseSlug]
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");

    const cleanName = fullName.trim().replace(/\s+/g, " ");
    const cleanEmail = email.trim().toLowerCase();
    if (cleanName.length < 2 || cleanName.length > 120) {
      setError("Enter your full name (2–120 characters). ");
      return;
    }
    if (password.length < 8) {
      setError("Use a password with at least 8 characters.");
      return;
    }
    if (!termsAccepted) {
      setError("Accept the course terms and acknowledge the privacy notice to continue.");
      return;
    }

    setSubmitting(true);
    try {
      const supabase = createClient();
      const now = new Date().toISOString();
      const emailRedirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(claimPath)}`;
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
            privacy_notice_version: "ruffneck-learn-privacy-2026-12-v1",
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
      setPassword("");
      setNotice(
        "Registration received. Check your email and confirm your address. Your free enrollment will activate when you open the confirmation link. If you already have a RuffNeck Learn account, use the sign-in link above the form."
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
          I agree to the <a href="/terms" target="_blank" rel="noopener noreferrer">Course Terms</a> and acknowledge the <a href="/privacy" target="_blank" rel="noopener noreferrer">Privacy Notice</a>. RuffNeck Learn will use my name and email to create my account and provide course access, account support, learning updates and certificate-related messages.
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
          offers by email. I can withdraw this permission at any time using
          the contact details in the Privacy Notice.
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
