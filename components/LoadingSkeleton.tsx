import React from "react";

interface LoadingSkeletonProps {
  count?: number;
  label?: string;
}

/**
 * Accessible loading skeleton cards displayed while async data loads.
 */
export function LoadingSkeleton({ count = 3, label = "Loading" }: LoadingSkeletonProps) {
  return (
    <div
      className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
      role="status"
      aria-live="polite"
      aria-label={label}
    >
      <span className="sr-only">{label}</span>
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="animate-pulse rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
        >
          <div className="h-5 w-2/3 rounded bg-slate-200" />
          <div className="mt-3 h-4 w-full rounded bg-slate-100" />
          <div className="mt-2 h-4 w-4/5 rounded bg-slate-100" />
          <div className="mt-5 flex items-center justify-between">
            <div className="h-6 w-20 rounded bg-slate-200" />
            <div className="h-11 w-28 rounded-xl bg-sky-100" />
          </div>
        </div>
      ))}
    </div>
  );
}
