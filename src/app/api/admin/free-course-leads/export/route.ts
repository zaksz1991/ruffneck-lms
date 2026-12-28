import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

const BATCH_SIZE = 1_000;
const MAX_EXPORT_ROWS = 100_000;

const COLUMNS = [
  "full_name",
  "email",
  "course_slug",
  "course_title",
  "email_verified",
  "terms_accepted",
  "marketing_consent",
  "marketing_consent_at",
  "created_at",
] as const;

type ExportColumn = (typeof COLUMNS)[number];

function csvCell(value: unknown): string {
  let text = value === null || value === undefined ? "" : String(value);

  // Neutralise spreadsheet formulas even when a dangerous character is
  // preceded by tabs, line breaks, spaces or a BOM.
  const withoutLeadingControls = text.replace(/^[\s\u0000-\u001f\u007f-\u009f\u00a0\u200b\ufeff]+/, "");
  if (/^[=+\-@]/.test(withoutLeadingControls)) {
    text = `'${text}`;
  }

  return `"${text.replace(/"/g, '""')}"`;
}

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError || profile?.role !== "admin") {
    return NextResponse.json(
      { error: "Administrator access required." },
      { status: 403, headers: { "Cache-Control": "no-store" } }
    );
  }

  const admin = createAdminClient();
  const rows: Record<ExportColumn, unknown>[] = [];

  for (let from = 0; ; from += BATCH_SIZE) {
    const to = from + BATCH_SIZE - 1;
    const { data, error } = await admin
      .from("free_course_leads")
      .select("full_name, email, course_slug, course_title, email_verified, terms_accepted, marketing_consent, marketing_consent_at, created_at")
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .range(from, to);

    if (error) {
      console.error("Free-course lead export query failed:", error);
      return NextResponse.json(
        { error: "Unable to export leads." },
        { status: 500, headers: { "Cache-Control": "no-store" } }
      );
    }

    const batch = (data ?? []) as unknown as Record<ExportColumn, unknown>[];
    rows.push(...batch);

    if (rows.length > MAX_EXPORT_ROWS) {
      return NextResponse.json(
        {
          error: `Export exceeds the ${MAX_EXPORT_ROWS.toLocaleString("en-NG")} row safety limit. Export a filtered subset or contact the system administrator.`,
        },
        { status: 413, headers: { "Cache-Control": "no-store" } }
      );
    }

    if (batch.length < BATCH_SIZE) break;
  }

  const lines = [
    COLUMNS.map(csvCell).join(","),
    ...rows.map((row) => COLUMNS.map((column) => csvCell(row[column])).join(",")),
  ];

  return new NextResponse(`\uFEFF${lines.join("\r\n")}`, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="ruffneck-free-course-leads.csv"',
      "Cache-Control": "no-store, max-age=0",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
