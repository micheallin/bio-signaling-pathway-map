"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type ThemeMode = "system" | "light" | "dark";
export type ResolvedTheme = "light" | "dark";

const STORAGE_KEY = "signalingmap_theme_mode";

interface ThemeContextValue {
  mode: ThemeMode;
  resolvedTheme: ResolvedTheme;
  setMode: (mode: ThemeMode) => void;
  cycleMode: () => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  mode: "light",
  resolvedTheme: "light",
  setMode: () => {},
  cycleMode: () => {},
});

function getSystemTheme(): ResolvedTheme {
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function readStoredMode(): ThemeMode {
  if (typeof window === "undefined") return "light";
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === "light" || raw === "dark" || raw === "system") {
      return raw;
    }
  } catch {
    // Ignore storage access errors
  }
  return "system";
}

function applyThemeToDom(resolved: ResolvedTheme) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.setAttribute("data-theme", resolved);
  root.style.colorScheme = resolved;
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>("light");
  const [systemTheme, setSystemTheme] = useState<ResolvedTheme>("light");

  const resolvedTheme: ResolvedTheme = mode === "system" ? systemTheme : mode;

  // Hydrate initial theme from localStorage and OS preference asynchronously
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const sync = () => {
      const nextMode = readStoredMode();
      const nextSys: ResolvedTheme = mq.matches ? "dark" : "light";
      setModeState(nextMode);
      setSystemTheme(nextSys);
      applyThemeToDom(nextMode === "system" ? nextSys : nextMode);
    };
    const raf = window.requestAnimationFrame(sync);
    const onMqChange = (e: MediaQueryListEvent) => {
      const nextSys: ResolvedTheme = e.matches ? "dark" : "light";
      setSystemTheme(nextSys);
      if (readStoredMode() === "system") {
        applyThemeToDom(nextSys);
      }
    };
    mq.addEventListener("change", onMqChange);
    return () => {
      window.cancelAnimationFrame(raf);
      mq.removeEventListener("change", onMqChange);
    };
  }, []);

  useEffect(() => {
    applyThemeToDom(resolvedTheme);
  }, [resolvedTheme]);

  const setMode = useCallback((nextMode: ThemeMode) => {
    setModeState(nextMode);
    try {
      window.localStorage.setItem(STORAGE_KEY, nextMode);
    } catch {
      // Ignore storage errors
    }
    const nextResolved = nextMode === "system" ? getSystemTheme() : nextMode;
    applyThemeToDom(nextResolved);
  }, []);

  const cycleMode = useCallback(() => {
    setMode(mode === "system" ? "light" : mode === "light" ? "dark" : "system");
  }, [mode, setMode]);

  const value = useMemo(
    () => ({ mode, resolvedTheme, setMode, cycleMode }),
    [mode, resolvedTheme, setMode, cycleMode]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  return useContext(ThemeContext);
}
