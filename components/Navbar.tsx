"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Languages, LogOut, Menu, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useLocale } from "@/hooks/useLocale";
import type { UserRole } from "@/types/database";

interface AuthSnapshot {
  userId: string | null;
  role: UserRole | null;
  fullName: string | null;
}

/**
 * Responsive navigation bar with Water-Jal branding, role-aware links,
 * Hindi/English toggle, and authentication controls.
 */
export function Navbar() {
  const { tr, toggleLocale, locale } = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [auth, setAuth] = useState<AuthSnapshot>({
    userId: null,
    role: null,
    fullName: null,
  });

  useEffect(() => {
    let mounted = true;
    let unsubscribe: (() => void) | undefined;

    try {
      const supabase = createClient();

      const syncUser = async () => {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!mounted) return;
        if (!user) {
          setAuth({ userId: null, role: null, fullName: null });
          return;
        }

        const metaRole =
          user.user_metadata?.role === "supplier" || user.user_metadata?.role === "customer"
            ? (user.user_metadata.role as UserRole)
            : null;
        const metaName =
          typeof user.user_metadata?.full_name === "string" ? user.user_metadata.full_name : null;

        let resolvedRole = metaRole;
        let resolvedName = metaName;

        if (!resolvedRole) {
          const { data: profile } = await supabase
            .from("profiles")
            .select("role, full_name")
            .eq("id", user.id)
            .maybeSingle();
          if (profile) {
            resolvedRole = profile.role;
            resolvedName = profile.full_name ?? resolvedName;
          }
        }

        if (mounted) {
          setAuth({
            userId: user.id,
            role: resolvedRole ?? "customer",
            fullName: resolvedName,
          });
        }
      };

      void syncUser();

      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange(() => {
        void syncUser();
      });
      unsubscribe = () => subscription.unsubscribe();
    } catch {
      // Env vars may not be configured during initial setup.
    }

    return () => {
      mounted = false;
      unsubscribe?.();
    };
  }, []);

  const handleLogout = async () => {
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      setAuth({ userId: null, role: null, fullName: null });
      setMenuOpen(false);
      router.push("/");
      router.refresh();
    } catch {
      router.push("/");
    }
  };

  const navLinks =
    auth.role === "supplier"
      ? [
          { href: "/supplier/dashboard", label: tr("navSupplierDashboard") },
          { href: "/supplier/setup", label: tr("navSupplierSetup") },
        ]
      : [
          { href: "/find", label: tr("navFindWater") },
          ...(auth.userId ? [{ href: "/orders", label: tr("navMyOrders") }] : []),
        ];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link
          href="/"
          className="flex min-h-11 items-center gap-2.5 rounded-xl pr-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
        >
          <Image
            src="/images/water-jal-logo.svg"
            alt="Water-Jal droplet logo"
            width={36}
            height={36}
            className="h-9 w-9 rounded-lg"
            priority
          />
          <span className="text-lg font-bold tracking-tight text-slate-900">{tr("brandName")}</span>
        </Link>

        {/* Desktop navigation */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-2 md:flex">
          {navLinks.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex min-h-11 items-center rounded-xl px-3.5 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 ${
                  active
                    ? "bg-sky-50 text-sky-900"
                    : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                {item.label}
              </Link>
            );
          })}

          <button
            type="button"
            onClick={toggleLocale}
            aria-label={locale === "en" ? "Switch language to Hindi" : "Switch language to English"}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
          >
            <Languages className="h-4 w-4 text-sky-700" aria-hidden="true" />
            <span>{tr("langToggleLabel")}</span>
          </button>

          {auth.userId ? (
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 text-sm font-semibold text-slate-800 transition hover:bg-rose-50 hover:text-rose-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>{tr("navLogout")}</span>
            </button>
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex min-h-11 items-center rounded-xl px-3.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
              >
                {tr("navLogin")}
              </Link>
              <Link
                href="/signup"
                className="inline-flex min-h-11 items-center rounded-xl bg-sky-700 px-4 text-sm font-semibold text-white transition hover:bg-sky-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
              >
                {tr("navSignup")}
              </Link>
            </>
          )}
        </nav>

        {/* Mobile quick controls */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={toggleLocale}
            aria-label={locale === "en" ? "Switch language to Hindi" : "Switch language to English"}
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
          >
            {tr("langToggleLabel")}
          </button>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-menu"
            aria-label="Toggle navigation menu"
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-slate-300 bg-white text-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {menuOpen ? (
        <nav
          id="mobile-nav-menu"
          aria-label="Mobile navigation"
          className="border-t border-slate-200 bg-white px-4 py-3 md:hidden"
        >
          <div className="flex flex-col gap-1.5">
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="inline-flex min-h-11 items-center rounded-xl px-3 text-sm font-semibold text-slate-800 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
              >
                {item.label}
              </Link>
            ))}

            {auth.userId ? (
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl px-3 text-left text-sm font-semibold text-rose-800 hover:bg-rose-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span>{tr("navLogout")}</span>
              </button>
            ) : (
              <div className="mt-1 flex flex-col gap-2">
                <Link
                  href="/login"
                  onClick={() => setMenuOpen(false)}
                  className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-300 px-4 text-sm font-semibold text-slate-800"
                >
                  {tr("navLogin")}
                </Link>
                <Link
                  href="/signup"
                  onClick={() => setMenuOpen(false)}
                  className="inline-flex min-h-11 items-center justify-center rounded-xl bg-sky-700 px-4 text-sm font-semibold text-white"
                >
                  {tr("navSignup")}
                </Link>
              </div>
            )}
          </div>
        </nav>
      ) : null}
    </header>
  );
}
