import { NextRequest, NextResponse } from "next/server";
import { createServerClient, type CookieOptions } from "@supabase/ssr";

type CookieToSet = {
  name: string;
  value: string;
  options: CookieOptions;
};

function getSafeInternalPath(value: string | null, origin: string): string | null {
  if (!value || !value.startsWith("/")) return null;

  try {
    const target = new URL(value, origin);
    if (target.origin !== origin) return null;
    return `${target.pathname}${target.search}${target.hash}`;
  } catch {
    return null;
  }
}

function getLeadMagnetClaimPath(userMetadata: unknown): string | null {
  if (!userMetadata || typeof userMetadata !== "object") return null;

  const metadata = userMetadata as Record<string, unknown>;
  const slug = metadata.lead_magnet_course_slug;

  if (
    metadata.lead_source !== "ruffneck_learn_free_course" ||
    typeof slug !== "string" ||
    !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)
  ) {
    return null;
  }

  return `/free-course/claim?course=${encodeURIComponent(slug)}`;
}

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const requestedNext = getSafeInternalPath(
    requestUrl.searchParams.get("next"),
    requestUrl.origin
  );

  if (!code) {
    return NextResponse.redirect(
      new URL("/login?error=invalid_reset_link", requestUrl.origin)
    );
  }

  const cookiesToSet: CookieToSet[] = [];
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        // Explicit typing is required because this project's TypeScript
        // configuration does not contextually infer the Supabase callback type.
        setAll(cookies: CookieToSet[]) {
          cookiesToSet.push(...cookies);
        },
      },
    }
  );

  const { data, error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    console.error("Auth callback error:", error);
    return NextResponse.redirect(
      new URL(
        "/login?error=invalid_or_expired_reset_link",
        requestUrl.origin
      )
    );
  }

  // When Supabase falls back to the app root, use signup metadata to send
  // free-course registrants to the correct claim page after session exchange.
  const leadMagnetPath = getLeadMagnetClaimPath(
    data.session?.user.user_metadata
  );
  const destination =
    requestedNext || leadMagnetPath || "/student/dashboard";

  const response = NextResponse.redirect(
    new URL(destination, requestUrl.origin)
  );

  cookiesToSet.forEach(({ name, value, options }) => {
    response.cookies.set(name, value, options);
  });

  return response;
}
