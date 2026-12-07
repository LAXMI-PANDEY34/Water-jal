"use client";

import { useSyncExternalStore } from "react";

const emptySubscribe = () => () => {};

interface FormattedDateProps {
  isoDate: string;
}

/**
 * Formats an ISO timestamp in the browser so server prerendering never invokes
 * locale- or time-dependent Date formatting.
 */
export function FormattedDate({ isoDate }: FormattedDateProps) {
  const formatted = useSyncExternalStore(
    emptySubscribe,
    () => {
      const date = new Date(isoDate);
      return Number.isNaN(date.getTime()) ? isoDate : date.toLocaleString("en-IN");
    },
    () => ""
  );

  return <time dateTime={isoDate}>{formatted || isoDate.slice(0, 10)}</time>;
}
