import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { internalSegment, isDutchOnlySegment, segmentsEn } from "@/lib/i18n";

/**
 * Two jobs:
 * 1. Language routing. Pages live under app/[lang]/ with Dutch segment names.
 *    Dutch URLs have no prefix (/diensten/x → /nl/diensten/x), English ones
 *    start with /en and use English segments (/en/services/x → /en/diensten/x).
 *    /nl/… and /en/<dutch segment>/… redirect to their one public URL.
 * 2. Admin: keeps the Supabase session fresh and sends visitors without a
 *    session to the login page. Only a convenience: every admin page and action
 *    checks the session and admin rights again (see lib/admin.ts).
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === "/admin" || pathname.startsWith("/admin/")) return admin(request);
  return language(request);
}

function language(request: NextRequest) {
  const url = request.nextUrl.clone();
  const parts = url.pathname.split("/").filter(Boolean);

  // /nl/... is the internal form of a Dutch URL: send visitors to the public one.
  if (parts[0] === "nl") {
    url.pathname = `/${parts.slice(1).join("/")}`;
    return NextResponse.redirect(url, 308);
  }

  if (parts[0] === "en") {
    // An English URL with a Dutch segment (/en/diensten/x): redirect to /en/services/x.
    if (parts.slice(1).some(isDutchOnlySegment)) {
      url.pathname = `/${["en", ...parts.slice(1).map((s) => segmentsEn[s] ?? s)].join("/")}`;
      return NextResponse.redirect(url, 308);
    }
    url.pathname = `/${["en", ...parts.slice(1).map(internalSegment)].join("/")}`;
    return NextResponse.rewrite(url);
  }

  url.pathname = `/${["nl", ...parts].join("/")}`;
  return NextResponse.rewrite(url);
}

async function admin(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return NextResponse.next();

  let response = NextResponse.next({ request });
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (toSet, headers) => {
        toSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        toSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        Object.entries(headers).forEach(([k, v]) => response.headers.set(k, v));
      },
    },
  });

  const { data } = await supabase.auth.getClaims();
  const isLogin = request.nextUrl.pathname === "/admin/login";
  if (!data?.claims && !isLogin) {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }
  return response;
}

export const config = {
  // Everything except Next's own files, files with an extension (photos,
  // icons, sitemap.xml, robots.txt) and the API.
  matcher: ["/((?!_next/|api/|.*\\.[\\w]+$).*)"],
};
