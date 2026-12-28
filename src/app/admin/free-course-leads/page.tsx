import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import styles from "./FreeCourseLeads.module.css";

type SearchParam = string | string[] | undefined;
type SearchParams = {
  q?: SearchParam;
  emailStatus?: SearchParam;
  consent?: SearchParam;
  page?: SearchParam;
};

type EmailStatus = "all" | "verified" | "pending";
type ConsentStatus = "all" | "opted-in" | "not-opted-in";

type Lead = {
  id: string;
  full_name: string;
  email: string;
  course_slug: string;
  course_title: string | null;
  email_verified: boolean;
  marketing_consent: boolean;
  created_at: string;
};

const PAGE_SIZE = 25;

function firstParam(value: SearchParam): string {
  return Array.isArray(value) ? value[0] ?? "" : value ?? "";
}

function normaliseSearch(value: string): string {
  // Keep characters useful for names and email addresses while preventing
  // PostgREST filter syntax from being injected through the search box.
  return value
    .trim()
    .replace(/[^\p{L}\p{N}@.+_\-\s]/gu, "")
    .replace(/\s+/g, " ")
    .slice(0, 80);
}

function parseEmailStatus(value: string): EmailStatus {
  return value === "verified" || value === "pending" ? value : "all";
}

function parseConsentStatus(value: string): ConsentStatus {
  return value === "opted-in" || value === "not-opted-in" ? value : "all";
}

function parsePage(value: string): number {
  const parsed = Number.parseInt(value, 10);
  return Number.isSafeInteger(parsed) && parsed > 0
    ? Math.min(parsed, 100_000)
    : 1;
}

function buildPageHref(
  page: number,
  search: string,
  emailStatus: EmailStatus,
  consentStatus: ConsentStatus
): string {
  const params = new URLSearchParams();
  if (search) params.set("q", search);
  if (emailStatus !== "all") params.set("emailStatus", emailStatus);
  if (consentStatus !== "all") params.set("consent", consentStatus);
  params.set("page", String(page));
  return `/admin/free-course-leads?${params.toString()}`;
}

function formatWAT(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Africa/Lagos",
  }).format(date);
}

export default async function FreeCourseLeadsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const search = normaliseSearch(firstParam(params.q));
  const emailStatus = parseEmailStatus(firstParam(params.emailStatus));
  const consentStatus = parseConsentStatus(firstParam(params.consent));
  const requestedPage = parsePage(firstParam(params.page));

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/admin/free-course-leads");
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError || profile?.role !== "admin") {
    redirect("/student/dashboard");
  }

  const admin = createAdminClient();
  const [
    totalResult,
    verifiedResult,
    pendingResult,
    optedInResult,
  ] = await Promise.all([
    admin.from("free_course_leads").select("id", { count: "exact", head: true }),
    admin
      .from("free_course_leads")
      .select("id", { count: "exact", head: true })
      .eq("email_verified", true),
    admin
      .from("free_course_leads")
      .select("id", { count: "exact", head: true })
      .eq("email_verified", false),
    admin
      .from("free_course_leads")
      .select("id", { count: "exact", head: true })
      .eq("marketing_consent", true),
  ]);

  const countErrors = [
    totalResult.error,
    verifiedResult.error,
    pendingResult.error,
    optedInResult.error,
  ].filter(Boolean);

  if (countErrors.length) {
    console.error("Free-course lead statistics query failed:", countErrors);
    throw new Error("Unable to load free-course lead statistics.");
  }

  const totalLeads = totalResult.count ?? 0;
  const verifiedLeads = verifiedResult.count ?? 0;
  const pendingLeads = pendingResult.count ?? 0;
  const marketingOptIns = optedInResult.count ?? 0;

  let leadsQuery = admin
    .from("free_course_leads")
    .select(
      "id, full_name, email, course_slug, course_title, email_verified, marketing_consent, created_at",
      { count: "exact" }
    )
    .order("created_at", { ascending: false })
    .order("id", { ascending: false });

  if (emailStatus === "verified") {
    leadsQuery = leadsQuery.eq("email_verified", true);
  } else if (emailStatus === "pending") {
    leadsQuery = leadsQuery.eq("email_verified", false);
  }

  if (consentStatus === "opted-in") {
    leadsQuery = leadsQuery.eq("marketing_consent", true);
  } else if (consentStatus === "not-opted-in") {
    leadsQuery = leadsQuery.eq("marketing_consent", false);
  }

  if (search) {
    const pattern = `%${search}%`;
    leadsQuery = leadsQuery.or(
      `full_name.ilike.${pattern},email.ilike.${pattern}`
    );
  }

  const { data, error: leadsError, count: filteredCount } = await leadsQuery.range(
    (requestedPage - 1) * PAGE_SIZE,
    requestedPage * PAGE_SIZE - 1
  );

  if (leadsError) {
    console.error("Free-course leads query failed:", leadsError);
    throw new Error("Unable to load free-course leads.");
  }

  const totalFiltered = filteredCount ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalFiltered / PAGE_SIZE));

  if (requestedPage > totalPages) {
    redirect(
      buildPageHref(totalPages, search, emailStatus, consentStatus)
    );
  }

  const leads = (data ?? []) as Lead[];
  const firstRecord = totalFiltered === 0 ? 0 : (requestedPage - 1) * PAGE_SIZE + 1;
  const lastRecord = Math.min(requestedPage * PAGE_SIZE, totalFiltered);
  const hasFilters = Boolean(search) || emailStatus !== "all" || consentStatus !== "all";

  return (
    <main className={`container ${styles.page}`}>
      <header className={styles.header}>
        <div>
          <p className={styles.eyebrow}>RUFFNECK LEARN · ADMINISTRATION</p>
          <h1 className={styles.title}>Free-course leads</h1>
          <p className={styles.subtitle}>
            Review registrations, confirmation status and marketing permissions
            for the AI Literacy free-course offer.
          </p>
        </div>
        <div className={styles.headerActions}>
          <Link href="/admin/lms" className={styles.secondaryButton}>
            LMS Admin
          </Link>
          <a
            href="/api/admin/free-course-leads/export"
            className={styles.primaryButton}
          >
            Export all CSV
          </a>
        </div>
      </header>

      <section className={styles.statsGrid} aria-label="Lead statistics">
        <article className={styles.statCard}>
          <span className={styles.statLabel}>Total captured</span>
          <strong className={styles.statValue}>{totalLeads.toLocaleString("en-NG")}</strong>
          <span className={styles.statHint}>All registrations</span>
        </article>
        <article className={styles.statCard}>
          <span className={styles.statLabel}>Email confirmed</span>
          <strong className={styles.statValue}>{verifiedLeads.toLocaleString("en-NG")}</strong>
          <span className={styles.statHint}>All-time confirmed leads</span>
        </article>
        <article className={styles.statCard}>
          <span className={styles.statLabel}>Awaiting confirmation</span>
          <strong className={styles.statValue}>{pendingLeads.toLocaleString("en-NG")}</strong>
          <span className={styles.statHint}>Email not yet confirmed</span>
        </article>
        <article className={styles.statCard}>
          <span className={styles.statLabel}>Marketing opt-ins</span>
          <strong className={styles.statValue}>{marketingOptIns.toLocaleString("en-NG")}</strong>
          <span className={styles.statHint}>Explicit consent recorded</span>
        </article>
      </section>

      <section className={styles.filterCard} aria-label="Filter leads">
        <form method="get" className={styles.filterForm}>
          <label className={styles.field}>
            <span>Search name or email</span>
            <input
              className={styles.input}
              type="search"
              name="q"
              maxLength={80}
              defaultValue={search}
              placeholder="Search captured leads"
            />
          </label>
          <label className={styles.field}>
            <span>Email status</span>
            <select
              className={styles.select}
              name="emailStatus"
              defaultValue={emailStatus}
            >
              <option value="all">All statuses</option>
              <option value="verified">Confirmed</option>
              <option value="pending">Unconfirmed</option>
            </select>
          </label>
          <label className={styles.field}>
            <span>Marketing permission</span>
            <select
              className={styles.select}
              name="consent"
              defaultValue={consentStatus}
            >
              <option value="all">All permissions</option>
              <option value="opted-in">Opted in</option>
              <option value="not-opted-in">Not opted in</option>
            </select>
          </label>
          <div className={styles.filterActions}>
            <button type="submit" className={styles.primaryButton}>
              Apply filters
            </button>
            {hasFilters ? (
              <Link href="/admin/free-course-leads" className={styles.clearLink}>
                Clear
              </Link>
            ) : null}
          </div>
        </form>
      </section>

      <section className={styles.tableCard}>
        <div className={styles.tableHeader}>
          <div>
            <h2 className={styles.tableTitle}>Captured registrations</h2>
            <p className={styles.tableDescription}>
              {totalFiltered.toLocaleString("en-NG")} matching records · newest first
            </p>
          </div>
          <span className={styles.rangeLabel}>
            Showing {firstRecord.toLocaleString("en-NG")}–{lastRecord.toLocaleString("en-NG")}
          </span>
        </div>

        {leads.length === 0 ? (
          <div className={styles.emptyState}>
            <strong>No matching registrations</strong>
            <p>Change the search or filters to see other captured leads.</p>
          </div>
        ) : (
          <div className={styles.tableScroll}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th scope="col">Name</th>
                  <th scope="col">Email</th>
                  <th scope="col">Course</th>
                  <th scope="col">Email status</th>
                  <th scope="col">Marketing consent</th>
                  <th scope="col">Registered (WAT)</th>
                </tr>
              </thead>
              <tbody>
                {leads.map((lead) => (
                  <tr key={lead.id}>
                    <td className={styles.nameCell}>{lead.full_name}</td>
                    <td>
                      <a className={styles.emailLink} href={`mailto:${lead.email}`}>
                        {lead.email}
                      </a>
                    </td>
                    <td>{lead.course_title || lead.course_slug}</td>
                    <td>
                      <span
                        className={`${styles.badge} ${
                          lead.email_verified ? styles.badgeVerified : styles.badgePending
                        }`}
                      >
                        {lead.email_verified ? "Confirmed" : "Unconfirmed"}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`${styles.badge} ${
                          lead.marketing_consent ? styles.badgeOptIn : styles.badgeNoOptIn
                        }`}
                      >
                        {lead.marketing_consent ? "Opted in" : "Not opted in"}
                      </span>
                    </td>
                    <td className={styles.dateCell}>{formatWAT(lead.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <footer className={styles.pagination}>
          <span className={styles.pageInfo}>
            Page {requestedPage} of {totalPages}
          </span>
          <div className={styles.pageButtons}>
            {requestedPage > 1 ? (
              <Link
                href={buildPageHref(requestedPage - 1, search, emailStatus, consentStatus)}
                className={styles.pageButton}
              >
                Previous
              </Link>
            ) : (
              <span className={`${styles.pageButton} ${styles.pageButtonDisabled}`}>
                Previous
              </span>
            )}
            {requestedPage < totalPages ? (
              <Link
                href={buildPageHref(requestedPage + 1, search, emailStatus, consentStatus)}
                className={styles.pageButton}
              >
                Next
              </Link>
            ) : (
              <span className={`${styles.pageButton} ${styles.pageButtonDisabled}`}>
                Next
              </span>
            )}
          </div>
        </footer>
      </section>
      <p className={styles.privacyNote}>
        Lead records are visible only to authenticated administrators. Marketing
        consent is separate from course access and is not inferred from email confirmation.
      </p>
    </main>
  );
}
