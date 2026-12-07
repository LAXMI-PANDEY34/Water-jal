"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Building2, User } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { toSafeErrorMessage } from "@/lib/errors";
import { getSafeRedirect } from "@/lib/redirect";
import { loginSchema, signupSchema } from "@/lib/validators";
import { useLocale } from "@/hooks/useLocale";
import type { SignupRole } from "@/types/database";
import { ErrorBanner } from "./ErrorBanner";

interface AuthFormProps {
  mode: "login" | "signup";
}

/**
 * Accessible email/password login and signup form with customer/supplier role selection.
 */
export function AuthForm({ mode }: AuthFormProps) {
  const { tr } = useLocale();
  const router = useRouter();
  const searchParams = useSearchParams();

  const initialRoleParam = searchParams.get("role");
  const initialRole: SignupRole = initialRoleParam === "supplier" ? "supplier" : "customer";
  const rawRedirect = searchParams.get("redirectTo");

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<SignupRole>(initialRole);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [infoMessage, setInfoMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFieldErrors({});
    setFormError("");
    setInfoMessage("");

    if (mode === "signup") {
      const parsed = signupSchema.safeParse({ fullName, email, password, role });
      if (!parsed.success) {
        const errors: Record<string, string> = {};
        for (const issue of parsed.error.issues) {
          const key = String(issue.path[0] ?? "form");
          if (!errors[key]) errors[key] = issue.message;
        }
        setFieldErrors(errors);
        return;
      }

      setSubmitting(true);
      try {
        const supabase = createClient();
        const { data, error } = await supabase.auth.signUp({
          email: parsed.data.email,
          password: parsed.data.password,
          options: {
            data: {
              full_name: parsed.data.fullName,
              role: parsed.data.role,
            },
          },
        });

        if (error) {
          setFormError(toSafeErrorMessage(error, "AuthForm.signup", tr("errorGeneric")));
          return;
        }

        if (!data.session) {
          setInfoMessage(tr("authCheckEmail"));
          return;
        }

        const defaultDest = parsed.data.role === "supplier" ? "/supplier/setup" : "/find";
        const dest = getSafeRedirect(rawRedirect, defaultDest);
        router.push(dest);
        router.refresh();
      } catch (err) {
        setFormError(toSafeErrorMessage(err, "AuthForm.signup", tr("errorGeneric")));
      } finally {
        setSubmitting(false);
      }
      return;
    }

    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      const errors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!errors[key]) errors[key] = issue.message;
      }
      setFieldErrors(errors);
      return;
    }

    setSubmitting(true);
    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.signInWithPassword({
        email: parsed.data.email,
        password: parsed.data.password,
      });

      if (error) {
        setFormError(toSafeErrorMessage(error, "AuthForm.login", tr("errorGeneric")));
        return;
      }

      let resolvedRole = data.user?.user_metadata?.role === "supplier" ? "supplier" : "customer";

      if (data.user && !data.user.user_metadata?.role) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", data.user.id)
          .maybeSingle();
        if (profile?.role === "supplier") {
          resolvedRole = "supplier";
        }
      }

      const defaultDest = resolvedRole === "supplier" ? "/supplier/dashboard" : "/find";
      const dest = getSafeRedirect(rawRedirect, defaultDest);
      router.push(dest);
      router.refresh();
    } catch (err) {
      setFormError(toSafeErrorMessage(err, "AuthForm.login", tr("errorGeneric")));
    } finally {
      setSubmitting(false);
    }
  };

  const isSignup = mode === "signup";

  return (
    <div className="mx-auto w-full max-w-md px-4 py-10 sm:py-14">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-bold text-slate-900">
          {isSignup ? tr("authSignupTitle") : tr("authLoginTitle")}
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          {isSignup ? tr("authSignupSubtitle") : tr("authLoginSubtitle")}
        </p>

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          {formError ? <ErrorBanner message={formError} /> : null}

          {infoMessage ? (
            <div
              role="status"
              aria-live="polite"
              className="rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900"
            >
              {infoMessage}
            </div>
          ) : null}

          {isSignup ? (
            <>
              <div>
                <label
                  htmlFor="auth-full-name"
                  className="block text-sm font-semibold text-slate-800"
                >
                  {tr("authFullName")}
                </label>
                <input
                  id="auth-full-name"
                  name="fullName"
                  type="text"
                  autoComplete="name"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  aria-invalid={Boolean(fieldErrors.fullName)}
                  aria-describedby={fieldErrors.fullName ? "err-full-name" : undefined}
                  className="mt-1.5 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900"
                />
                {fieldErrors.fullName ? (
                  <p id="err-full-name" className="mt-1 text-xs font-medium text-rose-700">
                    {fieldErrors.fullName}
                  </p>
                ) : null}
              </div>

              <fieldset>
                <legend className="block text-sm font-semibold text-slate-800">
                  {tr("authRoleLabel")}
                </legend>
                <div className="mt-2 grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setRole("customer")}
                    aria-pressed={role === "customer"}
                    className={`flex min-h-16 flex-col items-start rounded-xl border p-3 text-left transition ${
                      role === "customer"
                        ? "border-sky-700 bg-sky-50 text-sky-950 ring-1 ring-sky-700"
                        : "border-slate-300 bg-white text-slate-800 hover:bg-slate-50"
                    }`}
                  >
                    <User className="h-5 w-5 text-sky-700" aria-hidden="true" />
                    <span className="mt-1.5 text-sm font-bold">{tr("authRoleCustomer")}</span>
                    <span className="mt-0.5 text-xs text-slate-600">
                      {tr("authRoleCustomerDesc")}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setRole("supplier")}
                    aria-pressed={role === "supplier"}
                    className={`flex min-h-16 flex-col items-start rounded-xl border p-3 text-left transition ${
                      role === "supplier"
                        ? "border-sky-700 bg-sky-50 text-sky-950 ring-1 ring-sky-700"
                        : "border-slate-300 bg-white text-slate-800 hover:bg-slate-50"
                    }`}
                  >
                    <Building2 className="h-5 w-5 text-sky-700" aria-hidden="true" />
                    <span className="mt-1.5 text-sm font-bold">{tr("authRoleSupplier")}</span>
                    <span className="mt-0.5 text-xs text-slate-600">
                      {tr("authRoleSupplierDesc")}
                    </span>
                  </button>
                </div>
              </fieldset>
            </>
          ) : null}

          <div>
            <label htmlFor="auth-email" className="block text-sm font-semibold text-slate-800">
              {tr("authEmail")}
            </label>
            <input
              id="auth-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? "err-email" : undefined}
              className="mt-1.5 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900"
            />
            {fieldErrors.email ? (
              <p id="err-email" className="mt-1 text-xs font-medium text-rose-700">
                {fieldErrors.email}
              </p>
            ) : null}
          </div>

          <div>
            <label htmlFor="auth-password" className="block text-sm font-semibold text-slate-800">
              {tr("authPassword")}
            </label>
            <input
              id="auth-password"
              name="password"
              type="password"
              autoComplete={isSignup ? "new-password" : "current-password"}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-invalid={Boolean(fieldErrors.password)}
              aria-describedby={fieldErrors.password ? "err-password" : undefined}
              className="mt-1.5 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900"
            />
            {fieldErrors.password ? (
              <p id="err-password" className="mt-1 text-xs font-medium text-rose-700">
                {fieldErrors.password}
              </p>
            ) : null}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="min-h-12 w-full rounded-xl bg-sky-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-sky-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting
              ? isSignup
                ? tr("authSigningUp")
                : tr("authLoggingIn")
              : isSignup
                ? tr("authSignupBtn")
                : tr("authLoginBtn")}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          {isSignup ? tr("authHasAccount") : tr("authNoAccount")}{" "}
          <Link
            href={isSignup ? "/login" : "/signup"}
            className="font-semibold text-sky-800 underline underline-offset-2 hover:text-sky-950"
          >
            {isSignup ? tr("navLogin") : tr("navSignup")}
          </Link>
        </p>
      </div>
    </div>
  );
}
