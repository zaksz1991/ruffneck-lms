import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import FreeCourseOptIn from "./FreeCourseOptIn";
import styles from "./free-course.module.css";

type FreeCourse = {
  id: string;
  title: string;
  slug: string;
  short_description: string | null;
  level: string | null;
  duration_minutes: number | null;
  price_ngn: number | null;
  is_free: boolean | null;
  learning_outcomes: string[] | null;
};

const PAGE_URL = "https://ruffneck-lms.vercel.app/free-course";
const SHARE_IMAGE =
  "https://ruffneck-lms.vercel.app/brand/ruffneck-learn-banner.png";
const PAGE_TITLE = "Free AI Literacy Course & Certificate | RuffNeck Learn";
const PAGE_DESCRIPTION =
  "Get free access to practical AI literacy training for Nigerian professionals. Learn at your own pace and earn a RuffNeck Learn certificate when you meet the course requirements.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: {
    canonical: PAGE_URL,
  },
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: PAGE_URL,
    siteName: "RuffNeck Learn",
    locale: "en_NG",
    type: "website",
    images: [
      {
        url: SHARE_IMAGE,
        width: 1200,
        height: 675,
        alt: "RuffNeck Learn — practical AI and digital skills training",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    images: [SHARE_IMAGE],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
    },
  },
};

export default async function FreeCoursePage({
  searchParams,
}: {
  searchParams: Promise<{ course?: string }>;
}) {
  const query = await searchParams;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("courses")
    .select(
      "id, title, slug, short_description, level, duration_minutes, price_ngn, is_free, learning_outcomes"
    )
    .eq("status", "published")
    .order("created_at", { ascending: true });

  if (error) {
    console.error("Free course lead magnet lookup failed:", error);
    throw new Error("Unable to load the free course offer.");
  }

  const freeCourses = ((data ?? []) as FreeCourse[]).filter(
    (course) => course.is_free === true || Number(course.price_ngn ?? 0) <= 0
  );

  if (freeCourses.length === 0) {
    return (
      <main className={styles.page}>
        <section className={styles.unavailable}>
          <span className={styles.eyebrow}>RUFFNECK LEARN</span>
          <h1>The free course offer is being updated.</h1>
          <p>
            There is no published free course available for registration at
            the moment. Existing learners can still access their courses.
          </p>
          <Link href="/courses" className={styles.secondaryButton}>
            Browse courses
          </Link>
        </section>
      </main>
    );
  }

  const requestedCourse = query.course
    ? freeCourses.find((course) => course.slug === query.course)
    : undefined;

  const featuredCourse =
    requestedCourse ??
    freeCourses.find(
      (course) =>
        course.slug === "ai-literacy" || /\bai literacy\b/i.test(course.title)
    ) ??
    freeCourses[0];

  const outcomes = (featuredCourse.learning_outcomes ?? [])
    .filter(
      (item): item is string =>
        typeof item === "string" && item.trim().length > 0
    )
    .slice(0, 4);

  return (
    <main className={styles.page}>
      <div className={styles.topline}>
        <Link href="/" className={styles.brand} aria-label="RuffNeck Learn home">
          <span className={styles.brandMark}>RN</span>
          <span>
            <strong>RUFFNECK</strong>
            <small>LEARN</small>
          </span>
        </Link>
        <Link
          href={`/login?next=${encodeURIComponent(`/free-course/claim?course=${featuredCourse.slug}`)}`}
          className={styles.signInLink}
        >
          Already have an account? <strong>Sign in</strong>
        </Link>
      </div>

      <section className={styles.hero}>
        <div className={styles.heroCopy}>
          <div className={styles.offerBadge}>
            <span aria-hidden="true">✦</span> FREE COURSE + CERTIFICATE
          </div>
          <p className={styles.eyebrow}>A PRACTICAL START WITH RUFFNECK LEARN</p>
          <h1>
            Build useful skills.
            <span>Prove what you learn.</span>
          </h1>
          <p className={styles.lead}>
            Get free access to <strong>{featuredCourse.title}</strong>, learn at
            your own pace, complete the required assessments and earn a
            RuffNeck Learn certificate when you meet the course completion
            requirements.
          </p>

          <div className={styles.valueList}>
            <div>
              <span>01</span>
              <p>
                <strong>Practical learning</strong>
                <small>Structured lessons focused on skills you can apply.</small>
              </p>
            </div>
            <div>
              <span>02</span>
              <p>
                <strong>Track your progress</strong>
                <small>
                  Your learning activity and course progress stay in your
                  account.
                </small>
              </p>
            </div>
            <div>
              <span>03</span>
              <p>
                <strong>Certificate eligibility</strong>
                <small>
                  Complete all required lessons, pass the assessment and meet
                  any course-specific capstone requirement.
                </small>
              </p>
            </div>
          </div>

          {outcomes.length > 0 ? (
            <div className={styles.outcomes}>
              <p>YOU WILL WORK TOWARDS</p>
              <ul>
                {outcomes.map((outcome) => (
                  <li key={outcome}>{outcome}</li>
                ))}
              </ul>
            </div>
          ) : null}

          <div className={styles.trustLine}>
            <span>₦0 course fee</span>
            <span>No card required</span>
            <span>Self-paced</span>
          </div>
        </div>

        <div className={styles.formColumn}>
          <div className={styles.formIntro}>
            <span className={styles.formStep}>START HERE · 2 MINUTES</span>
            <h2>Get your free course access</h2>
            <p>
              Enter your details to create your learner account and reserve
              your free place.
            </p>
          </div>
          <FreeCourseOptIn
            courseSlug={featuredCourse.slug}
            courseTitle={featuredCourse.title}
          />
          <p className={styles.formFootnote}>
            Your details are used to create your learning account and provide
            course, account and certificate communications. Marketing updates
            are optional and require separate consent.
          </p>
        </div>
      </section>

      <section className={styles.process}>
        <div>
          <span>01</span>
          <h3>Create your account</h3>
          <p>
            Provide your name, email and a password. Confirm your email address
            if prompted.
          </p>
        </div>
        <div>
          <span>02</span>
          <h3>Start learning</h3>
          <p>Your free enrollment is activated after account confirmation.</p>
        </div>
        <div>
          <span>03</span>
          <h3>Meet the requirements</h3>
          <p>
            Complete the published lessons, pass the assessment and finish any
            required capstone.
          </p>
        </div>
        <div>
          <span>04</span>
          <h3>Earn your certificate</h3>
          <p>
            Your certificate becomes available when the course&apos;s eligibility
            rules are satisfied.
          </p>
        </div>
      </section>

      <footer className={styles.footer}>
        <span>RUFFNECK LEARN</span>
        <span>Practical AI &amp; digital skills for real work.</span>
        <Link href="/courses">Explore all courses</Link>
      </footer>
    </main>
  );
}
