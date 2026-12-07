import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSafeRedirect } from "@/lib/redirect";
import type { Database, UserRole } from "@/types/database";

const CUSTOMER_PROTECTED_PREFIXES = ["/find", "/order", "/orders"];
const SUPPLIER_PROTECTED_PREFIXES = ["/supplier"];
const AUTH_PAGES = ["/login", "/signup"];

function matchesPrefix(pathname: string, prefixes: string[]): boolean {
  return prefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

/**
 * Refreshes the Supabase session cookie and enforces route-level authentication
 * and role-based redirects for customer and supplier routes.
 *
 * @param request Incoming Next.js request
 * @returns NextResponse with refreshed cookies or redirect
 */
export async function updateSession(request: NextRequest): Promise<NextResponse> {
  let supabaseResponse = NextResponse.next({ request });

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  // Fail closed on protected routes if env vars are not configured yet.
  const pathname = request.nextUrl.pathname;
  const isCustomerRoute = matchesPrefix(pathname, CUSTOMER_PROTECTED_PREFIXES);
  const isSupplierRoute = matchesPrefix(pathname, SUPPLIER_PROTECTED_PREFIXES);
  const isProtected = isCustomerRoute || isSupplierRoute;

  if (!supabaseUrl || !supabaseAnonKey) {
    if (isProtected) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = "/login";
      loginUrl.searchParams.set("redirectTo", getSafeRedirect(pathname, "/"));
      return NextResponse.redirect(loginUrl);
    }
    return supabaseResponse;
  }

  const supabase = createServerClient<Database>(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options)
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user && isProtected) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.searchParams.set("redirectTo", getSafeRedirect(pathname, "/"));
    return NextResponse.redirect(loginUrl);
  }

  if (user) {
    let role: UserRole | undefined =
      user.user_metadata?.role === "supplier" || user.user_metadata?.role === "customer"
        ? (user.user_metadata.role as UserRole)
        : undefined;

    if (!role) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .maybeSingle();
      role = profile?.role;
    }

    if (matchesPrefix(pathname, AUTH_PAGES)) {
      const defaultPath = role === "supplier" ? "/supplier/dashboard" : "/find";
      const safeTarget = getSafeRedirect(
        request.nextUrl.searchParams.get("redirectTo"),
        defaultPath
      );
      const dest = request.nextUrl.clone();
      dest.pathname = safeTarget;
      dest.search = "";
      return NextResponse.redirect(dest);
    }

    if (isSupplierRoute && role === "customer") {
      const dest = request.nextUrl.clone();
      dest.pathname = "/find";
      dest.search = "";
      return NextResponse.redirect(dest);
    }
  }

  return supabaseResponse;
}
