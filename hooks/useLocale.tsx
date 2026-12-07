"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { t, type Locale, type TranslationKey } from "@/lib/i18n";

interface LocaleContextValue {
  locale: Locale;
  setLocale: (nextLocale: Locale) => void;
  toggleLocale: () => void;
  tr: (key: TranslationKey) => string;
}

const LocaleContext = createContext<LocaleContextValue | null>(null);
const STORAGE_KEY = "water-jal-locale";

/**
 * Provides bilingual English/Hindi state and translation lookup across the app.
 */
export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(() => {
    if (typeof window === "undefined") return "en";
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return stored === "hi" ? "hi" : "en";
  });

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const setLocale = useCallback((nextLocale: Locale) => {
    setLocaleState(nextLocale);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(STORAGE_KEY, nextLocale);
    }
  }, []);

  const toggleLocale = useCallback(() => {
    setLocale(locale === "en" ? "hi" : "en");
  }, [locale, setLocale]);

  const tr = useCallback((key: TranslationKey) => t(locale, key), [locale]);

  return (
    <LocaleContext.Provider value={{ locale, setLocale, toggleLocale, tr }}>
      {children}
    </LocaleContext.Provider>
  );
}

/**
 * Accesses the active locale and translation helper.
 *
 * @returns Locale state, setter, toggle, and `tr` lookup function
 */
export function useLocale(): LocaleContextValue {
  const ctx = useContext(LocaleContext);
  if (!ctx) {
    return {
      locale: "en",
      setLocale: () => undefined,
      toggleLocale: () => undefined,
      tr: (key: TranslationKey) => t("en", key),
    };
  }
  return ctx;
}
