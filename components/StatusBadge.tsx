"use client";

import type { OrderStatus } from "@/types/database";
import { t, type Locale, type TranslationKey } from "@/lib/i18n";

interface StatusBadgeProps {
  status: OrderStatus;
  locale?: Locale;
}

const STATUS_STYLE_MAP: Record<OrderStatus, { key: TranslationKey; classes: string }> = {
  placed: {
    key: "statusPlaced",
    classes: "bg-sky-100 text-sky-900 border-sky-300",
  },
  accepted: {
    key: "statusAccepted",
    classes: "bg-indigo-100 text-indigo-900 border-indigo-300",
  },
  out_for_delivery: {
    key: "statusOutForDelivery",
    classes: "bg-amber-100 text-amber-900 border-amber-300",
  },
  delivered: {
    key: "statusDelivered",
    classes: "bg-emerald-100 text-emerald-900 border-emerald-300",
  },
  cancelled: {
    key: "statusCancelled",
    classes: "bg-rose-100 text-rose-900 border-rose-300",
  },
};

/**
 * Displays a WCAG AA high-contrast status badge for an order lifecycle state.
 */
export function StatusBadge({ status, locale = "en" }: StatusBadgeProps) {
  const config = STATUS_STYLE_MAP[status] ?? STATUS_STYLE_MAP.placed;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold tracking-wide ${config.classes}`}
      data-status={status}
    >
      <span className="h-2 w-2 rounded-full bg-current" aria-hidden="true" />
      {t(locale, config.key)}
    </span>
  );
}
