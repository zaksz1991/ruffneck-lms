import Link from "next/link";
import styles from "./FreeCourseLeadMagnetBanner.module.css";

export default function FreeCourseLeadMagnetBanner() {
  return (
    <section className={styles.banner} aria-labelledby="free-course-banner-title">
      <div className={styles.copy}>
        <span className={styles.kicker}>FREE LEARNING OFFER · RUFFNECK LEARN</span>
        <h2 id="free-course-banner-title">
          Start with a free course.
          <span>Earn a certificate when you complete it.</span>
        </h2>
        <p>
          Build practical AI and digital skills through structured, self-paced
          learning. No course fee and no payment card required.
        </p>
      </div>
      <div className={styles.action}>
        <Link href="/free-course" className={styles.button}>
          Get free course access <span aria-hidden="true">→</span>
        </Link>
        <small>Register with your name and email.</small>
      </div>
    </section>
  );
}
