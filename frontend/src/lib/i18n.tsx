"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

export type Locale = "zh" | "en";

interface LanguageContextValue {
  locale: Locale;
  isEn: boolean;
  setLocale: (next: Locale) => void;
  toggleLocale: () => void;
  pick: <T>(zh: T, en: T) => T;
}

const STORAGE_KEY = "signalingmap_locale_v1";

const LanguageContext = createContext<LanguageContextValue>({
  locale: "zh",
  isEn: false,
  setLocale: () => {},
  toggleLocale: () => {},
  pick: (zh) => zh,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("zh");

  useEffect(() => {
    let active = true;
    const hydrate = async () => {
      await Promise.resolve();
      if (!active || typeof window === "undefined") return;
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "en" || saved === "zh") {
        setLocaleState(saved);
      }
    };
    void hydrate();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = locale === "en" ? "en" : "zh-Hant";
    }
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(STORAGE_KEY, locale);
      } catch {
        // ignore storage quota errors
      }
    }
  }, [locale]);

  const setLocale = (next: Locale) => setLocaleState(next);
  const toggleLocale = () =>
    setLocaleState((prev) => (prev === "zh" ? "en" : "zh"));

  const value: LanguageContextValue = {
    locale,
    isEn: locale === "en",
    setLocale,
    toggleLocale,
    pick: <T,>(zh: T, en: T) => (locale === "en" ? en : zh),
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  return useContext(LanguageContext);
}
