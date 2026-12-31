import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

function csvCell(value: unknown): string {
  let text = value === null || value === undefined ? "" : String(value);
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError || profile?.role !== "admin") {
    return NextResponse.json({ error: "Administrator access required." }, { status: 403 });
  }

  const admin = createAdminClient();
  const { data, error } = await admin
    .from("free_course_leads")
    .select("full_name, email, course_slug, course_title, email_verified, marketing_consent, marketing_consent_at, created_at")
    .order("created_at", { ascending: false })
    .limit(10000);

  if (error) {
    console.error("Free course lead export failed:", error);
    return NextResponse.json({ error: "Unable to export leads." }, { status: 500 });
  }

  const columns = [
    "full_name",
    "email",
    "course_slug",
    "course_title",
    "email_verified",
    "marketing_consent",
    "marketing_consent_at",
    "created_at",
  ] as const;

  const lines = [
    columns.map(csvCell).join(","),
    ...(data ?? []).map((row) => columns.map((column) => csvCell(row[column])).join(",")),
  ];

  return new NextResponse(`\uFEFF${lines.join("\r\n")}`, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="ruffneck-free-course-leads.csv"',
      "Cache-Control": "no-store",
    },
  });
}
