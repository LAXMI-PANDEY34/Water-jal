"use client";

import { useEffect, useState } from "react";

/**
 * Debounces a rapidly changing value by the specified delay in milliseconds.
 *
 * @param value Value to debounce
 * @param delayMs Delay in milliseconds
 * @returns Debounced value
 */
export function useDebounce<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = useState<T>(value);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebounced(value);
    }, delayMs);

    return () => {
      window.clearTimeout(timer);
    };
  }, [value, delayMs]);

  return debounced;
}
