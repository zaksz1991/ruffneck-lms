import type { Metadata } from "next";
import Link from "next/link";
import styles from "../legal.module.css";

export const metadata: Metadata = {
  title: "Course Terms | RuffNeck Learn",
  description:
    "Read the account, course-access, learning-content and certificate terms for RuffNeck Learn.",
  robots: { index: true, follow: true },
};

export default function TermsPage() {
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

      <p className={styles.eyebrow}>RUFFNECK LEARN · COURSE ACCESS</p>
      <h1 className={styles.title}>Course Terms</h1>
      <p className={styles.intro}>
        These terms explain the basic conditions for creating an account and
        using courses and learning materials on RuffNeck Learn.
      </p>
      <p className={styles.updated}>Version: December 2026 · Last updated: 28 December 2026</p>

      <div className={styles.content}>
        <section className={styles.section}>
          <h2>1. Your learner account</h2>
          <p>
            Provide accurate registration details, keep your sign-in credentials
            confidential and use your own account. You are responsible for
            activity carried out through your account. Contact RuffNeck Learn
            promptly if you believe someone else has accessed it.
          </p>
        </section>

        <section className={styles.section}>
          <h2>2. Free-course access</h2>
          <p>
            A course presented as free through the free-course offer is made
            available without a course fee at the point of registration. The
            offer applies only to the course identified on the registration
            page. Do not assume that other courses, paid services or future
            offerings are included.
          </p>
        </section>

        <section className={styles.section}>
          <h2>3. Learning content and acceptable use</h2>
          <p>
            Course materials are provided for your personal learning and
            professional development. Do not resell, republish, redistribute,
            misrepresent ownership of, or use platform content in a way that
            infringes the rights of RuffNeck Entertainment or another rights
            holder. Do not attempt to disrupt, damage or gain unauthorised
            access to the platform or another learner’s account or records.
          </p>
        </section>

        <section className={styles.section}>
          <h2>4. Assessments and certificates</h2>
          <p>
            Creating an account or enrolling in a free course does not by itself
            earn a certificate. Certificate eligibility depends on completing
            the required lessons, passing the required assessment and meeting
            any course-specific capstone or other completion requirements shown
            in the course.
          </p>
          <p>
            Learners must complete their own required learning and assessment
            activities. False identity information, assessment manipulation or
            other dishonest conduct may lead to review of course completion or
            certificate eligibility.
          </p>
        </section>

        <section className={styles.section}>
          <h2>5. Platform availability and support</h2>
          <p>
            We work to keep RuffNeck Learn available and accurate, but online
            services may occasionally be interrupted for maintenance, security,
            updates or circumstances outside our control. For account or course
            access problems, contact{" "}
            <a className={styles.inlineLink} href="mailto:ruffneckhassan@gmail.com">
              ruffneckhassan@gmail.com
            </a>.
          </p>
        </section>

        <section className={styles.section}>
          <h2>6. Privacy</h2>
          <p>
            Use of personal information is explained in the{" "}
            <Link href="/privacy" className={styles.inlineLink}>RuffNeck Learn Privacy Notice</Link>.
            The marketing checkbox is optional. Declining marketing does not
            prevent you from registering for an advertised free course.
          </p>
        </section>

        <section className={styles.section}>
          <h2>7. Updates to these terms</h2>
          <p>
            We may update these terms when the platform or its courses change.
            The version and last-updated date are shown at the top of this page.
            Where an update materially changes the conditions for a new
            registration, the applicable terms will be presented during that
            registration process.
          </p>
        </section>
      </div>

      <nav className={styles.footerNav} aria-label="Legal pages">
        <Link href="/privacy" className={styles.inlineLink}>Privacy Notice</Link>
        <Link href="/free-course" className={styles.inlineLink}>Free course registration</Link>
        <Link href="/" className={styles.inlineLink}>RuffNeck Learn home</Link>
      </nav>
    </main>
  );
}
