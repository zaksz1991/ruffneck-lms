import Link from "next/link";
import type { CSSProperties } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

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

type PageSearchParams = {
  q?: string | string[];
  status?: string | string[];
  consent?: string | string[];
  page?: string | string[];
};

const PAGE_SIZE = 25;
const inputStyle: CSSProperties = {
  width: "100%",
  minHeight: 44,
  padding: "10px 12px",
  border: "1px solid #cbd5e1",
  borderRadius: 9,
  background: "#fff",
  color: "#0b1e3a",
  font: "inherit",
};

function first(value: string | string[] | undefined): string {
  return Array.isArray(value) ? value[0] ?? "" : value ?? "";
}

function dateLabel(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Africa/Lagos",
  }).format(date);
}

function safeSearchTerm(value: string): string {
  // Keep PostgREST filter syntax characters out of the user-supplied OR filter.
  return value
    .replace(/[^a-zA-Z0-9@._+\-\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 80);
}

function countLabel(value: number): string {
  return new Intl.NumberFormat("en-NG").format(value);
}

export default async function FreeCourseLeadsPage({
  searchParams,
}: {
  searchParams?: Promise<PageSearchParams>;
}) {
  const params = searchParams ? await searchParams : {};
  const search = safeSearchTerm(first(params.q));
  const requestedStatus = first(params.status);
  const status = ["confirmed", "unconfirmed"].includes(requestedStatus)
    ? requestedStatus
    : "all";
  const requestedConsent = first(params.consent);
  const consent = ["yes", "no"].includes(requestedConsent)
    ? requestedConsent
    : "all";
  const requestedPage = Math.max(1, Number.parseInt(first(params.page) || "1", 10) || 1);

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login?next=/admin/free-course-leads");

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError || profile?.role !== "admin") {
    redirect("/student/dashboard");
  }

  const admin = createAdminClient();

  const [totalResult, verifiedResult, optedInResult] = await Promise.all([
    admin.from("free_course_leads").select("id", { count: "exact", head: true }),
    admin
      .from("free_course_leads")
      .select("id", { count: "exact", head: true })
      .eq("email_verified", true),
    admin
      .from("free_course_leads")
      .select("id", { count: "exact", head: true })
      .eq("email_verified", true)
      .eq("marketing_consent", true),
  ]);

  if (totalResult.error || verifiedResult.error || optedInResult.error) {
    console.error("Free-course lead metrics query failed:", {
      total: totalResult.error,
      verified: verifiedResult.error,
      optedIn: optedInResult.error,
    });
    throw new Error("Unable to load free-course lead metrics.");
  }

  async function loadPage(pageNumber: number) {
    let query = admin
      .from("free_course_leads")
      .select(
        "id, full_name, email, course_slug, course_title, email_verified, marketing_consent, created_at",
        { count: "exact" }
      )
      .order("created_at", { ascending: false });

    if (search) {
      query = query.or(
        `full_name.ilike.%${search}%,email.ilike.%${search}%`
      );
    }
    if (status === "confirmed") query = query.eq("email_verified", true);
    if (status === "unconfirmed") query = query.eq("email_verified", false);
    if (consent === "yes") query = query.eq("marketing_consent", true);
    if (consent === "no") query = query.eq("marketing_consent", false);

    const from = (pageNumber - 1) * PAGE_SIZE;
    return query.range(from, from + PAGE_SIZE - 1);
  }

  let leadsResult = await loadPage(requestedPage);
  if (leadsResult.error) {
    console.error("Free-course leads query failed:", leadsResult.error);
    throw new Error("Unable to load free-course leads. Confirm the lead-capture migration has been applied.");
  }

  const filteredCount = leadsResult.count ?? 0;
  const pageCount = Math.max(1, Math.ceil(filteredCount / PAGE_SIZE));
  const currentPage = Math.min(requestedPage, pageCount);

  if (currentPage !== requestedPage) {
    leadsResult = await loadPage(currentPage);
    if (leadsResult.error) {
      console.error("Free-course leads page query failed:", leadsResult.error);
      throw new Error("Unable to load this page of free-course leads.");
    }
  }

  const leads = (leadsResult.data ?? []) as Lead[];
  const fromRow = filteredCount === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
  const toRow = Math.min(currentPage * PAGE_SIZE, filteredCount);

  function pageHref(pageNumber: number): string {
    const query = new URLSearchParams();
    if (search) query.set("q", search);
    if (status !== "all") query.set("status", status);
    if (consent !== "all") query.set("consent", consent);
    query.set("page", String(pageNumber));
    return `/admin/free-course-leads?${query.toString()}`;
  }

  const metricCards = [
    { label: "Total captured", value: totalResult.count ?? 0, detail: "All recorded registrations" },
    { label: "Email confirmed", value: verifiedResult.count ?? 0, detail: "Across all registrations" },
    { label: "Verified marketing opt-ins", value: optedInResult.count ?? 0, detail: "Confirmed email + explicit consent" },
  ];

  return (
    <main
      className="container"
      style={{ maxWidth: 1240, paddingTop: 32, paddingBottom: 56 }}
    >
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          flexWrap: "wrap",
          gap: 18,
          marginBottom: 24,
        }}
      >
        <div>
          <p
            style={{
              margin: "0 0 7px",
              color: "#008da9",
              fontSize: 11,
              fontWeight: 900,
              letterSpacing: ".14em",
            }}
          >
            RUFFNECK LEARN · ADMIN
          </p>
          <h1 style={{ margin: 0, color: "#0b1e3a", fontSize: 32 }}>
            Free-course leads
          </h1>
          <p style={{ margin: "8px 0 0", color: "#64748b", maxWidth: 650 }}>
            Review registrations for AI Literacy for Nigerian Professionals,
            verify consent and export your lead records.
          </p>
        </div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <Link href="/admin/lms" className="button secondary">
            LMS Admin
          </Link>
          <a href="/api/admin/free-course-leads/export" className="button primary">
            Export all leads (CSV)
          </a>
        </div>
      </header>

      <section
        aria-label="Lead statistics"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(210px,1fr))",
          gap: 14,
          marginBottom: 22,
        }}
      >
        {metricCards.map((metric) => (
          <article
            key={metric.label}
            className="card"
            style={{ padding: 20, minHeight: 112 }}
          >
            <p style={{ margin: 0, color: "#64748b", fontSize: 13, fontWeight: 700 }}>
              {metric.label}
            </p>
            <p style={{ margin: "7px 0 3px", color: "#0b1e3a", fontSize: 30, fontWeight: 850 }}>
              {countLabel(metric.value)}
            </p>
            <small style={{ color: "#64748b" }}>{metric.detail}</small>
          </article>
        ))}
      </section>

      <section className="card" style={{ padding: 18, marginBottom: 18 }}>
        <form
          method="get"
          action="/admin/free-course-leads"
          style={{
            display: "grid",
            gridTemplateColumns: "minmax(220px,2fr) repeat(2,minmax(160px,1fr)) auto auto",
            gap: 12,
            alignItems: "end",
          }}
        >
          <label style={{ display: "grid", gap: 6, color: "#334155", fontSize: 13, fontWeight: 750 }}>
            Search name or email
            <input
              name="q"
              type="search"
              defaultValue={search}
              placeholder="e.g. name@example.com"
              maxLength={80}
              style={inputStyle}
            />
          </label>
          <label style={{ display: "grid", gap: 6, color: "#334155", fontSize: 13, fontWeight: 750 }}>
            Email status
            <select name="status" defaultValue={status} style={inputStyle}>
              <option value="all">All statuses</option>
              <option value="confirmed">Confirmed</option>
              <option value="unconfirmed">Unconfirmed</option>
            </select>
          </label>
          <label style={{ display: "grid", gap: 6, color: "#334155", fontSize: 13, fontWeight: 750 }}>
            Marketing consent
            <select name="consent" defaultValue={consent} style={inputStyle}>
              <option value="all">All consent states</option>
              <option value="yes">Opted in</option>
              <option value="no">Not opted in</option>
            </select>
          </label>
          <button type="submit" className="button primary" style={{ minHeight: 44 }}>
            Apply filters
          </button>
          <Link href="/admin/free-course-leads" className="button secondary" style={{ minHeight: 44, display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
            Clear
          </Link>
        </form>
      </section>

      <section className="card" style={{ overflow: "hidden" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 12,
            padding: "18px 18px 14px",
          }}
        >
          <div>
            <h2 style={{ margin: 0, color: "#0b1e3a", fontSize: 18 }}>
              Registration records
            </h2>
            <p style={{ margin: "5px 0 0", color: "#64748b", fontSize: 12 }}>
              {countLabel(filteredCount)} matching records · {PAGE_SIZE} per page
            </p>
          </div>
          <span style={{ color: "#64748b", fontSize: 12 }}>
            Showing {countLabel(fromRow)}–{countLabel(toRow)} of {countLabel(filteredCount)}
          </span>
        </div>

        {leads.length === 0 ? (
          <div style={{ padding: 28, borderTop: "1px solid #e2e8f0" }}>
            <strong style={{ color: "#0b1e3a" }}>No matching registrations</strong>
            <p style={{ margin: "6px 0 0", color: "#64748b" }}>
              Change or clear the filters to view other lead records.
            </p>
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", minWidth: 850, borderCollapse: "collapse", fontSize: 13 }}>
              <thead>
                <tr style={{ color: "#64748b", textAlign: "left", borderTop: "1px solid #e2e8f0", borderBottom: "1px solid #dce5ef", background: "#f8fafc" }}>
                  <th scope="col" style={{ padding: "12px 14px" }}>Name</th>
                  <th scope="col" style={{ padding: "12px 14px" }}>Email</th>
                  <th scope="col" style={{ padding: "12px 14px" }}>Course</th>
                  <th scope="col" style={{ padding: "12px 14px" }}>Email status</th>
                  <th scope="col" style={{ padding: "12px 14px" }}>Marketing consent</th>
                  <th scope="col" style={{ padding: "12px 14px" }}>Registered (WAT)</th>
                </tr>
              </thead>
              <tbody>
                {leads.map((lead) => (
                  <tr key={lead.id} style={{ borderBottom: "1px solid #edf1f5" }}>
                    <td style={{ padding: "13px 14px", color: "#0b1e3a", fontWeight: 750 }}>
                      {lead.full_name}
                    </td>
                    <td style={{ padding: "13px 14px" }}>
                      <a href={`mailto:${lead.email}`} style={{ color: "#007f9a", overflowWrap: "anywhere" }}>
                        {lead.email}
                      </a>
                    </td>
                    <td style={{ padding: "13px 14px", color: "#41546a" }}>
                      {lead.course_title || lead.course_slug}
                    </td>
                    <td style={{ padding: "13px 14px" }}>
                      <span
                        style={{
                          display: "inline-block",
                          padding: "4px 8px",
                          borderRadius: 999,
                          background: lead.email_verified ? "#dcfce7" : "#fef3c7",
                          color: lead.email_verified ? "#166534" : "#92400e",
                          fontWeight: 750,
                          fontSize: 11,
                        }}
                      >
                        {lead.email_verified ? "Confirmed" : "Unconfirmed"}
                      </span>
                    </td>
                    <td style={{ padding: "13px 14px", color: lead.marketing_consent ? "#166534" : "#64748b", fontWeight: 650 }}>
                      {lead.marketing_consent ? "Opted in" : "Not opted in"}
                    </td>
                    <td style={{ padding: "13px 14px", color: "#64748b", whiteSpace: "nowrap" }}>
                      {dateLabel(lead.created_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <nav
          aria-label="Lead records pagination"
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 12,
            flexWrap: "wrap",
            padding: 16,
            borderTop: "1px solid #e2e8f0",
          }}
        >
          <span style={{ color: "#64748b", fontSize: 12 }}>
            Page {currentPage} of {pageCount}
          </span>
          <div style={{ display: "flex", gap: 8 }}>
            {currentPage > 1 ? (
              <Link href={pageHref(currentPage - 1)} className="button secondary">
                Previous
              </Link>
            ) : (
              <span aria-disabled="true" className="button secondary" style={{ opacity: 0.45, pointerEvents: "none" }}>
                Previous
              </span>
            )}
            {currentPage < pageCount ? (
              <Link href={pageHref(currentPage + 1)} className="button secondary">
                Next
              </Link>
            ) : (
              <span aria-disabled="true" className="button secondary" style={{ opacity: 0.45, pointerEvents: "none" }}>
                Next
              </span>
            )}
          </div>
        </nav>
      </section>

      <p style={{ margin: "12px 2px 0", color: "#64748b", fontSize: 12, lineHeight: 1.6 }}>
        Lead metrics show all captured records. Search and filters affect the
        registration table only. CSV export includes all records and consent
        fields; marketing messages must only be sent to people with recorded
        marketing consent.
      </p>
    </main>
  );
}
