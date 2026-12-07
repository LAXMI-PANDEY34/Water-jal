"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Droplets, MapPin, Truck } from "lucide-react";
import { useLocale } from "@/hooks/useLocale";

/**
 * Bilingual landing page with hero, 3-step explanation, and Customer / Supplier CTAs.
 */
export function LandingContent() {
  const { tr } = useLocale();

  const steps = [
    {
      icon: <MapPin className="h-6 w-6 text-sky-700" aria-hidden="true" />,
      title: tr("step1Title"),
      desc: tr("step1Desc"),
    },
    {
      icon: <Droplets className="h-6 w-6 text-sky-700" aria-hidden="true" />,
      title: tr("step2Title"),
      desc: tr("step2Desc"),
    },
    {
      icon: <Truck className="h-6 w-6 text-sky-700" aria-hidden="true" />,
      title: tr("step3Title"),
      desc: tr("step3Desc"),
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-16">
      {/* Hero section */}
      <section className="grid items-center gap-10 rounded-3xl border border-sky-100 bg-white p-6 shadow-sm sm:p-10 lg:grid-cols-2">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-sky-50 px-3.5 py-1 text-xs font-semibold text-sky-900">
            <CheckCircle2 className="h-4 w-4 text-sky-700" aria-hidden="true" />
            {tr("heroBadge")}
          </span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
            {tr("heroTitle")}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
            {tr("heroSubtitle")}
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/find"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-sky-700 px-6 py-3 text-base font-semibold text-white shadow-xs transition hover:bg-sky-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
            >
              <span>{tr("ctaCustomer")}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/signup?role=supplier"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3 text-base font-semibold text-slate-900 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
            >
              <span>{tr("ctaSupplier")}</span>
            </Link>
          </div>
        </div>

        <div className="flex justify-center">
          <Image
            src="/images/water-can-hero.svg"
            alt="20L pure RO water can ready for fast delivery"
            width={420}
            height={340}
            priority
            className="h-auto w-full max-w-md rounded-2xl"
          />
        </div>
      </section>

      {/* How it works */}
      <section aria-labelledby="how-it-works-heading" className="mt-14">
        <div className="text-center">
          <h2 id="how-it-works-heading" className="text-2xl font-bold text-slate-900 sm:text-3xl">
            {tr("howItWorksTitle")}
          </h2>
          <p className="mt-2 text-sm text-slate-600 sm:text-base">{tr("howItWorksSubtitle")}</p>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {steps.map((step) => (
            <article
              key={step.title}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-sky-50">
                {step.icon}
              </div>
              <h3 className="mt-4 text-lg font-bold text-slate-900">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{step.desc}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
