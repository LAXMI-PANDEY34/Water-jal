"use client";

import React from "react";
import Link from "next/link";
import { MapPin, Star, Truck } from "lucide-react";
import { formatCurrency, formatDistance } from "@/lib/format";
import { t, type Locale } from "@/lib/i18n";
import type { NearbySupplierResult } from "@/types/database";

interface SupplierCardProps {
  supplier: NearbySupplierResult;
  locale?: Locale;
}

/**
 * Memoized card showing a nearby verified 20L water can supplier with distance,
 * per-can price, delivery fee, rating, and an Order Now CTA.
 */
export const SupplierCard = React.memo(function SupplierCard({
  supplier,
  locale = "en",
}: SupplierCardProps) {
  const hasReviews = supplier.rating_count > 0;
  const ratingText = hasReviews
    ? `${Number(supplier.rating_avg).toFixed(1)} (${supplier.rating_count} ${t(locale, "reviewsCount")})`
    : t(locale, "noReviewsYet");

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-sky-300 hover:shadow-sm">
      <div>
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-lg font-bold text-slate-900">{supplier.name}</h2>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-sky-50 px-2.5 py-1 text-xs font-semibold text-sky-900">
            <MapPin className="h-3.5 w-3.5 text-sky-700" aria-hidden="true" />
            <span>
              {formatDistance(supplier.distance_km)} {t(locale, "away")}
            </span>
          </span>
        </div>

        <p className="mt-1.5 text-sm text-slate-600">{supplier.address}</p>

        <div className="mt-3 flex items-center gap-1.5 text-sm text-slate-800">
          <Star className="h-4 w-4 fill-amber-400 text-amber-500" aria-hidden="true" />
          <span className="font-semibold">{ratingText}</span>
        </div>
      </div>

      <div className="mt-5 flex items-end justify-between gap-3 border-t border-slate-100 pt-4">
        <div>
          <p className="text-xl font-extrabold text-slate-900">
            {formatCurrency(supplier.can_price)}
            <span className="ml-1 text-xs font-medium text-slate-600">{t(locale, "perCan")}</span>
          </p>
          <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-600">
            <Truck className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
            <span>
              {supplier.delivery_fee === 0
                ? t(locale, "freeDelivery")
                : `${t(locale, "deliveryFeeLabel")}: ${formatCurrency(supplier.delivery_fee)}`}
            </span>
          </p>
        </div>

        <Link
          href={`/order/${supplier.id}`}
          className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl bg-sky-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-sky-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
        >
          {t(locale, "orderNow")}
        </Link>
      </div>
    </article>
  );
});
