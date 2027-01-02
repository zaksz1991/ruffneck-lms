import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import styles from "./courses-page.module.css";

type Course = {
  id: string;
  title: string;
  slug: string;
  short_description: string | null;
  category: string | null;
  level: string | null;
  is_free: boolean;
  price_ngn: number;
  duration_minutes: number | null;
};

function formatDuration(minutes: number | null) {
  if (!minutes || minutes <= 0) return null;
  if (minutes < 60) return `${minutes} min`;

  const hours = Math.floor(minutes / 60);
  const remaining = minutes % 60;
  return remaining ? `${hours} hr ${remaining} min` : `${hours} hr`;
}

function formatPrice(amount: number) {
  return `₦${(amount || 0).toLocaleString("en-NG")}`;
}

export default async function CoursesPage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("courses")
    .select(
      [
        "id",
        "title",
        "slug",
        "short_description",
        "category",
        "level",
        "is_free",
        "price_ngn",
        "duration_minutes",
      ].join(", ")
    )
    .eq("status", "published")
    .order("published_at", { ascending: false });

  if (error) {
    console.error("Failed to load courses:", error);
  }

  const courses: Course[] = (data ?? []) as unknown as Course[];
  const featuredCourse =
    courses.find((course) => course.slug === "ai-literacy" && course.is_free) ??
    null;
  const catalogueCourses = courses.filter(
    (course) => course.id !== featuredCourse?.id
  );
  const featuredDuration = featuredCourse
    ? formatDuration(featuredCourse.duration_minutes)
    : null;

  return (
    <div className={`rn-courses-page ${styles.page}`}>
      <section className={styles.hero} aria-labelledby="courses-hero-title">
        <div className={styles.heroInner}>
          <div className={styles.heroCopy}>
            <span className={styles.eyebrow}>
              RUFFNECK LEARN <span aria-hidden="true">/</span> PRACTICAL PROFESSIONAL TRAINING
            </span>
            <h1 id="courses-hero-title">
              Build skills you can put to work.
            </h1>
            <p className={styles.heroLead}>
              Practical training in AI, data analysis, records management,
              digital marketing, teaching and workplace productivity—designed
              around the real tasks Nigerian professionals, educators,
              jobseekers and growing businesses need to handle.
            </p>
            <div className={styles.heroActions}>
              <Link href="#featured-free-course" className={styles.primaryAction}>
                Start with a free course <span aria-hidden="true">→</span>
              </Link>
              <Link href="#course-catalogue" className={styles.secondaryAction}>
                Browse all courses
              </Link>
            </div>
            <p className={styles.heroSupport}>
              Learn the skill. Practise the workflow. Apply it with confidence.
            </p>
          </div>

          <aside className={styles.heroPanel} aria-label="How RuffNeck Learn works">
            <span className={styles.panelKicker}>LEARNING WITH A CLEAR OUTCOME</span>
            <h2>Less theory for theory’s sake. More skills you can use.</h2>
            <p>
              Move through structured lessons, build understanding step by
              step, and check your progress as you learn.
            </p>
            <div className={styles.outcomeList}>
              <div className={styles.outcomeItem}>
                <span>01</span>
                <strong>Understand the tools</strong>
                <small>Learn concepts in clear, practical language.</small>
              </div>
              <div className={styles.outcomeItem}>
                <span>02</span>
                <strong>Practise the work</strong>
                <small>Connect lessons to real professional tasks.</small>
              </div>
              <div className={styles.outcomeItem}>
                <span>03</span>
                <strong>Track your progress</strong>
                <small>See what you have completed and what remains.</small>
              </div>
            </div>
          </aside>
        </div>
      </section>

      {featuredCourse ? (
        <section
          id="featured-free-course"
          className={styles.featuredSection}
          aria-labelledby="featured-course-title"
        >
          <div className={styles.sectionContainer}>
            <div className={styles.featuredCard}>
              <div className={styles.featuredCopy}>
                <div className={styles.featuredLabels}>
                  <span className={styles.featuredEyebrow}>START HERE</span>
                  <span className={styles.freeLabel}>100% FREE</span>
                </div>
                <h2 id="featured-course-title">{featuredCourse.title}</h2>
                <p>
                  {featuredCourse.short_description ||
                    "A beginner-friendly introduction to using AI tools for work and everyday professional tasks in Nigeria—no coding required."}
                </p>
                <div className={styles.featuredFacts}>
                  <span>Beginner friendly</span>
                  {featuredDuration ? <span>{featuredDuration}</span> : null}
                  <span>No coding required</span>
                  <span>Completion certificate</span>
                </div>
              </div>
              <div className={styles.featuredOffer}>
                <span className={styles.offerKicker}>ENROLMENT FEE</span>
                <strong>₦0</strong>
                <p>Learn at no cost. No payment details required to access this free course.</p>
                <Link
                  href={`/courses/${featuredCourse.slug}`}
                  className={styles.featuredAction}
                >
                  Enrol in the free course <span aria-hidden="true">→</span>
                </Link>
                <small>
                  Certificate eligibility is subject to completing the course requirements.
                </small>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      <section
        id="course-catalogue"
        className={styles.catalogueSection}
        aria-labelledby="catalogue-title"
      >
        <div className={styles.sectionContainer}>
          <div className={styles.catalogueHeading}>
            <div>
              <span className={styles.catalogueEyebrow}>THE COURSE CATALOGUE</span>
              <h2 id="catalogue-title">Choose what you need to learn next.</h2>
            </div>
            <p>
              Focused courses for building practical capability at work,
              strengthening your business, and developing in-demand digital skills.
            </p>
          </div>

          {catalogueCourses.length === 0 ? (
            <div className={styles.emptyState}>
              <strong>You have reached the end of the current catalogue.</strong>
              <p>The free AI Literacy course above is available to start now.</p>
            </div>
          ) : (
            <div className={styles.courseGrid}>
              {catalogueCourses.map((course) => {
                const duration = formatDuration(course.duration_minutes);
                return (
                  <article key={course.id} className={styles.courseCard}>
                    <div className={styles.cardTopline}>
                      <span className={styles.categoryPill}>
                        {course.category || "Professional Skills"}
                      </span>
                      <span
                        className={course.is_free ? styles.freePricePill : styles.pricePill}
                      >
                        {course.is_free ? "FREE" : formatPrice(course.price_ngn)}
                      </span>
                    </div>
                    <div className={styles.cardBody}>
                      <h3>
                        <Link
                          href={`/courses/${course.slug}`}
                          className={styles.courseTitleLink}
                        >
                          {course.title}
                        </Link>
                      </h3>
                      <p className={styles.courseDescription}>
                        {course.short_description ||
                          "Build practical capability through structured lessons and applied learning."}
                      </p>
                      <div className={styles.cardFooter}>
                        <div className={styles.courseDetails}>
                          {course.level ? (
                            <span>
                              <small>LEVEL</small>
                              <strong>{course.level}</strong>
                            </span>
                          ) : null}
                          {duration ? (
                            <span>
                              <small>DURATION</small>
                              <strong>{duration}</strong>
                            </span>
                          ) : null}
                        </div>
                        <Link
                          href={`/courses/${course.slug}`}
                          className={styles.cardAction}
                          aria-label={`View course: ${course.title}`}
                        >
                          <span>View course</span>
                          <span aria-hidden="true">→</span>
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
