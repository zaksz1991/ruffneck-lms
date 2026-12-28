import type { Metadata } from "next";
import Link from "next/link";
import styles from "../legal.module.css";

export const metadata: Metadata = {
  title: "Privacy Notice | RuffNeck Learn",
  description:
    "Learn how RuffNeck Learn collects and uses information for learner accounts, free-course access, learning support and optional marketing communications.",
  robots: { index: true, follow: true },
};

export default function PrivacyPage() {
  return (
    <main className={styles.page}>
      <div className={styles.topline}>
        <Link href="/" className={styles.brand} aria-label="RuffNeck Learn home">
          <span className={styles.brandMark}>RN</span>
          <span>RUFFNECK LEARN</span>
        </Link>
        <Link href="/free-course" className={styles.topLink}>
          Free course offer
        </Link>
      </div>

      <p className={styles.eyebrow}>RUFFNECK LEARN · PRIVACY</p>
      <h1 className={styles.title}>Privacy Notice</h1>
      <p className={styles.intro}>
        This notice explains what information RuffNeck Learn collects when you
        create a learner account or register for a course, why it is used, and
        how to contact us about your information.
      </p>
      <p className={styles.updated}>Version: December 2026 · Last updated: 28 December 2026</p>

      <div className={styles.content}>
        <section className={styles.section}>
          <h2>1. Who operates RuffNeck Learn?</h2>
          <p>
            RuffNeck Learn is the learning platform operated by RuffNeck
            Entertainment, based in Kano, Nigeria. References to “RuffNeck
            Learn”, “RuffNeck”, “we” or “us” in this notice mean the operator of
            the platform.
          </p>
        </section>

        <section className={styles.section}>
          <h2>2. Information collected</h2>
          <p>Depending on how you use the platform, we may collect:</p>
          <ul>
            <li>Your name and email address when you register.</li>
            <li>Account and authentication information needed to secure sign-in.</li>
            <li>Your course registrations, enrolments, learning progress, assessment and certificate-related records.</li>
            <li>Your required course-terms acknowledgement and the optional marketing choice, including the recorded consent timestamps where applicable.</li>
            <li>Messages or information you send to us when requesting support.</li>
          </ul>
          <p>
            The free-course registration form sends your password to the
            authentication service to create your account. Your password is
            not displayed in the free-course leads dashboard or included in
            its CSV export.
          </p>
        </section>

        <section className={styles.section}>
          <h2>3. How we use the information</h2>
          <ul>
            <li>Create and secure your learner account and verify your email address.</li>
            <li>Provide course access, maintain enrolment and learning records, and support assessment and certificate processes.</li>
            <li>Respond to account, course and technical-support requests.</li>
            <li>Maintain records of required course-term acceptance and optional marketing preferences.</li>
            <li>Send occasional learning resources, product news and offers only when you separately opt in to marketing.</li>
          </ul>
        </section>

        <section className={styles.section}>
          <h2>4. Optional marketing messages</h2>
          <p>
            The marketing checkbox on the free-course form is optional and is
            not selected by default. You can register for the course without
            agreeing to marketing messages. Where you opt in, you may withdraw
            that permission by emailing{" "}
            <a className={styles.inlineLink} href="mailto:ruffneckhassan@gmail.com">
              ruffneckhassan@gmail.com
            </a>{" "}
            with the subject “Withdraw marketing consent”. Your request does
            not affect essential messages needed to operate your account or
            provide course access.
          </p>
        </section>

        <section className={styles.section}>
          <h2>5. Service providers</h2>
          <p>
            RuffNeck Learn uses Supabase for authentication and database
            services and Vercel for application hosting and delivery. These
            providers process information as needed to operate the platform.
            We do not include learner passwords in the lead-management
            dashboard or lead export.
          </p>
        </section>

        <section className={styles.section}>
          <h2>6. Retention and account requests</h2>
          <p>
            We retain account, enrolment, learning and consent information for
            as long as it is needed to operate the service, maintain relevant
            learning records, respond to requests, protect the platform and
            meet applicable record-keeping obligations. Retention can vary by
            record type.
          </p>
          <p>
            To request access to, correction of, or deletion of information
            associated with your account, contact us using the address below.
            We may need to verify your identity before acting on a request, and
            some records may need to be retained where an applicable obligation
            or legitimate platform-security need requires it.
          </p>
        </section>

        <section className={styles.section}>
          <h2>7. Security</h2>
          <p>
            We use account authentication and access controls to help protect
            learner information. No internet-based service can guarantee that
            transmission or storage is completely secure. Keep your password
            confidential and contact us if you suspect unauthorised use of
            your account.
          </p>
        </section>

        <section className={styles.section}>
          <h2>8. Contact</h2>
          <p>
            For privacy questions, account-data requests or marketing-consent
            withdrawal, email{" "}
            <a className={styles.inlineLink} href="mailto:ruffneckhassan@gmail.com">
              ruffneckhassan@gmail.com
            </a>.
          </p>
        </section>
      </div>

      <nav className={styles.footerNav} aria-label="Legal pages">
        <Link href="/terms" className={styles.inlineLink}>Course Terms</Link>
        <Link href="/free-course" className={styles.inlineLink}>Free course registration</Link>
        <Link href="/" className={styles.inlineLink}>RuffNeck Learn home</Link>
      </nav>
    </main>
  );
}
