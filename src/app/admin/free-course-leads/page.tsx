import Link from "next/link";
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

function dateLabel(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export default async function FreeCourseLeadsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login?next=/admin/free-course-leads");

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError || profile?.role !== "admin") redirect("/student/dashboard");

  const admin = createAdminClient();
  const { data, error, count } = await admin
    .from("free_course_leads")
    .select(
      "id, full_name, email, course_slug, course_title, email_verified, marketing_consent, created_at",
      { count: "exact" }
    )
    .order("created_at", { ascending: false })
    .limit(250);

  if (error) {
    console.error("Free course leads query failed:", error);
    throw new Error("Unable to load free-course leads. Confirm the lead-capture migration has been applied.");
  }

  const leads = (data ?? []) as Lead[];
  const verifiedCount = leads.filter((lead) => lead.email_verified).length;
  const consentCount = leads.filter((lead) => lead.marketing_consent && lead.email_verified).length;

  return (
    <main className="container" style={{ maxWidth: 1180, paddingTop: 32, paddingBottom: 56 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 18, marginBottom: 24 }}>
        <div>
          <p style={{ margin: "0 0 7px", color: "#008da9", fontSize: 11, fontWeight: 900, letterSpacing: ".14em" }}>RUFFNECK LEARN · ADMIN</p>
          <h1 style={{ margin: 0, color: "#0b1e3a", fontSize: 32 }}>Free-course leads</h1>
          <p style={{ margin: "8px 0 0", color: "#64748b" }}>Registrations captured through the free course and certificate offer.</p>
        </div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <Link href="/admin/lms" className="button secondary">LMS Admin</Link>
          <a href="/api/admin/free-course-leads/export" className="button primary">Export CSV</a>
        </div>
      </div>

      <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 14, marginBottom: 22 }}>
        <article className="card"><small>Total captured</small><h2 style={{ margin: "8px 0 0", color: "#0b1e3a" }}>{count ?? leads.length}</h2></article>
        <article className="card"><small>Confirmed in latest 250</small><h2 style={{ margin: "8px 0 0", color: "#0b1e3a" }}>{verifiedCount}</h2></article>
        <article className="card"><small>Verified marketing opt-ins (latest 250)</small><h2 style={{ margin: "8px 0 0", color: "#0b1e3a" }}>{consentCount}</h2></article>
      </section>

      <section className="card" style={{ overflowX: "auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "center", marginBottom: 16 }}>
          <h2 style={{ margin: 0, color: "#0b1e3a", fontSize: 18 }}>Recent registrations</h2>
          <span style={{ color: "#64748b", fontSize: 12 }}>Showing up to 250 · newest first</span>
        </div>
        {leads.length === 0 ? (
          <p style={{ color: "#64748b" }}>No free-course registrations have been captured yet.</p>
        ) : (
          <table style={{ width: "100%", minWidth: 780, borderCollapse: "collapse", fontSize: 13 }}>
            <thead><tr style={{ color: "#64748b", textAlign: "left", borderBottom: "1px solid #dce5ef" }}>
              <th style={{ padding: "12px 10px" }}>Name</th>
              <th style={{ padding: "12px 10px" }}>Email</th>
              <th style={{ padding: "12px 10px" }}>Course</th>
              <th style={{ padding: "12px 10px" }}>Email status</th>
              <th style={{ padding: "12px 10px" }}>Marketing consent</th>
              <th style={{ padding: "12px 10px" }}>Registered</th>
            </tr></thead>
            <tbody>
              {leads.map((lead) => (
                <tr key={lead.id} style={{ borderBottom: "1px solid #edf1f5" }}>
                  <td style={{ padding: "13px 10px", color: "#0b1e3a", fontWeight: 750 }}>{lead.full_name}</td>
                  <td style={{ padding: "13px 10px" }}><a href={`mailto:${lead.email}`} style={{ color: "#007f9a" }}>{lead.email}</a></td>
                  <td style={{ padding: "13px 10px", color: "#41546a" }}>{lead.course_title || lead.course_slug}</td>
                  <td style={{ padding: "13px 10px", color: lead.email_verified ? "#17633c" : "#98600b", fontWeight: 750 }}>{lead.email_verified ? "Confirmed" : "Unconfirmed"}</td>
                  <td style={{ padding: "13px 10px", color: lead.marketing_consent ? "#17633c" : "#64748b" }}>{lead.marketing_consent ? "Opted in" : "Not opted in"}</td>
                  <td style={{ padding: "13px 10px", color: "#64748b", whiteSpace: "nowrap" }}>{dateLabel(lead.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </main>
  );
}
