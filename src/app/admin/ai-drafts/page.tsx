import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import styles from "./ai-drafts.module.css";

type DraftStatus =
  | "draft"
  | "edited"
  | "submitted"
  | "revision_required"
  | "approved"
  | "converted";

type Draft = {
  id: string;
  title: string;
  output_type: string;
  language_code: string;
  audience: string;
  focus_instruction: string | null;
  status: DraftStatus;
  source_uploaded_at: string | null;
  created_at: string;
  updated_at: string;
  review_note: string | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
};

const OUTPUT_LABELS: Record<string, string> = {
  lesson: "Lesson",
  study_guide: "Study guide",
  lesson_plan: "Lesson plan",
  revision_notes: "Revision notes",
  quiz: "Quiz",
  flashcards: "Flashcards",
};

const LANGUAGE_LABELS: Record<string, string> = {
  en: "English",
  ha: "Hausa",
  yo: "Yoruba",
  ig: "Igbo",
  sw: "Swahili",
};

const AUDIENCE_LABELS: Record<string, string> = {
  general: "General",
  office: "Office",
  business: "Business",
  education: "Education",
  personal: "Personal",
};

const STATUS_LABELS: Record<DraftStatus, string> = {
  draft: "Draft",
  edited: "Edited",
  submitted: "Submitted for review",
  revision_required: "Revision required",
  approved: "Approved",
  converted: "Converted",
};

function formatDateTime(value: string | null): string {
  if (!value) return "Not available";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not available";

  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "Africa/Lagos",
  }).format(date);
}

function statusClass(status: DraftStatus): string {
  switch (status) {
    case "submitted":
      return styles.statusSubmitted;
    case "revision_required":
      return styles.statusRevision;
    case "approved":
      return styles.statusApproved;
    case "converted":
      return styles.statusConverted;
    default:
      return styles.statusDefault;
  }
}

export default async function AdminAiDraftsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/admin/ai-drafts");
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (
    profileError ||
    !profile ||
    (profile.role !== "admin" && profile.role !== "instructor")
  ) {
    redirect("/student/dashboard");
  }

  const { data: drafts, error: draftsError } = await supabase
    .from("ai_learning_drafts")
    .select(
      `
        id,
        title,
        output_type,
        language_code,
        audience,
        focus_instruction,
        status,
        source_uploaded_at,
        created_at,
        updated_at,
        review_note,
        reviewed_by,
        reviewed_at
      `,
    )
    .in("status", ["submitted", "revision_required", "approved", "converted"])
    .order("updated_at", { ascending: false });

  if (draftsError) {
    console.error("Admin AI drafts queue error:", draftsError);
  }

  const reviewQueue = (drafts ?? []) as Draft[];
  const submittedCount = reviewQueue.filter((draft) => draft.status === "submitted").length;
  const revisionCount = reviewQueue.filter((draft) => draft.status === "revision_required").length;
  const approvedCount = reviewQueue.filter((draft) => draft.status === "approved").length;
  const convertedCount = reviewQueue.filter((draft) => draft.status === "converted").length;

  return (
    <main id="main-content" className={styles.page}>
      <div className={styles.container}>
        <header className={styles.pageHeader}>
          <div className={styles.headingCopy}>
            <p className={styles.eyebrow}>Administration / Learning content</p>
            <h1>AI Draft Review</h1>
            <p className={styles.lead}>
              Review AI-generated learning material submitted by students before it
              enters the LMS conversion workflow.
            </p>
          </div>
          <nav className={styles.actions} aria-label="AI draft administration">
            <Link href="/admin/lms" className={`${styles.button} ${styles.buttonSecondary}`}>
              Back to Admin LMS
            </Link>
            <Link href="/student/ai-drafts" className={`${styles.button} ${styles.buttonPrimary}`}>
              Student Drafts
            </Link>
          </nav>
        </header>

        <section className={styles.statsGrid} aria-label="Draft status summary">
          <article className={styles.statCard}>
            <span className={`${styles.statIcon} ${styles.iconCyan}`} aria-hidden="true">01</span>
            <p className={styles.statLabel}>Awaiting review</p>
            <strong className={styles.statValue}>{submittedCount}</strong>
            <p className={styles.statHint}>Submitted drafts</p>
          </article>
          <article className={styles.statCard}>
            <span className={`${styles.statIcon} ${styles.iconGold}`} aria-hidden="true">02</span>
            <p className={styles.statLabel}>Revision required</p>
            <strong className={styles.statValue}>{revisionCount}</strong>
            <p className={styles.statHint}>Returned to students</p>
          </article>
          <article className={styles.statCard}>
            <span className={`${styles.statIcon} ${styles.iconGreen}`} aria-hidden="true">03</span>
            <p className={styles.statLabel}>Approved</p>
            <strong className={styles.statValue}>{approvedCount}</strong>
            <p className={styles.statHint}>Ready for conversion</p>
          </article>
          <article className={styles.statCard}>
            <span className={`${styles.statIcon} ${styles.iconNavy}`} aria-hidden="true">04</span>
            <p className={styles.statLabel}>Converted</p>
            <strong className={styles.statValue}>{convertedCount}</strong>
            <p className={styles.statHint}>Added to the LMS workflow</p>
          </article>
        </section>

        <section className={styles.queuePanel} aria-labelledby="draft-queue-heading">
          <div className={styles.panelHeader}>
            <div>
              <p className={styles.eyebrow}>Review queue</p>
              <h2 id="draft-queue-heading">AI-generated learning drafts</h2>
              <p className={styles.panelDescription}>
                Review submissions, request revisions, and approve material for conversion.
              </p>
            </div>
            <span className={styles.queueCount}>
              {reviewQueue.length} {reviewQueue.length === 1 ? "draft" : "drafts"}
            </span>
          </div>

          {draftsError ? (
            <div className={styles.errorState} role="alert">
              <strong>Unable to load the review queue.</strong>
              <p>Refresh the page. If the problem continues, check the LMS database connection and access policies.</p>
            </div>
          ) : reviewQueue.length === 0 ? (
            <div className={styles.emptyState}>
              <span className={styles.emptyIcon} aria-hidden="true">✓</span>
              <h3>No drafts are waiting in this workflow</h3>
              <p>Student submissions will appear here when they are submitted for review.</p>
              <Link href="/student/ai-drafts" className={`${styles.button} ${styles.buttonSecondary}`}>
                View student drafts
              </Link>
            </div>
          ) : (
            <div className={styles.draftList}>
              {reviewQueue.map((draft) => (
                <article key={draft.id} className={styles.draftCard}>
                  <div className={styles.draftTop}>
                    <div className={styles.draftTitleBlock}>
                      <div className={styles.badges}>
                        <span className={`${styles.statusBadge} ${statusClass(draft.status)}`}>
                          {STATUS_LABELS[draft.status] ?? draft.status}
                        </span>
                        <span className={styles.typeBadge}>
                          {OUTPUT_LABELS[draft.output_type] ?? draft.output_type}
                        </span>
                        <span className={styles.typeBadge}>
                          {LANGUAGE_LABELS[draft.language_code] ?? draft.language_code}
                        </span>
                      </div>
                      <h3>{draft.title}</h3>
                    </div>
                    <Link
                      href={`/admin/ai-drafts/${draft.id}`}
                      className={`${styles.button} ${styles.buttonPrimary} ${styles.reviewButton}`}
                    >
                      Review draft <span aria-hidden="true">→</span>
                    </Link>
                  </div>

                  <dl className={styles.metaGrid}>
                    <div className={styles.metaItem}>
                      <dt>Audience</dt>
                      <dd>{AUDIENCE_LABELS[draft.audience] ?? draft.audience}</dd>
                    </div>
                    <div className={styles.metaItem}>
                      <dt>Source uploaded</dt>
                      <dd>{formatDateTime(draft.source_uploaded_at ?? draft.created_at)}</dd>
                    </div>
                    <div className={styles.metaItem}>
                      <dt>Draft created</dt>
                      <dd>{formatDateTime(draft.created_at)}</dd>
                    </div>
                    <div className={styles.metaItem}>
                      <dt>Last updated</dt>
                      <dd>{formatDateTime(draft.updated_at)}</dd>
                    </div>
                    {draft.reviewed_at ? (
                      <div className={styles.metaItem}>
                        <dt>Reviewed</dt>
                        <dd>{formatDateTime(draft.reviewed_at)}</dd>
                      </div>
                    ) : null}
                  </dl>

                  {draft.focus_instruction ? (
                    <div className={styles.noteBox}>
                      <span>Additional instruction</span>
                      <p>{draft.focus_instruction}</p>
                    </div>
                  ) : null}
                  {draft.review_note ? (
                    <div className={styles.noteBox}>
                      <span>Review note</span>
                      <p>{draft.review_note}</p>
                    </div>
                  ) : null}
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
