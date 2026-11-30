"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useSyncExternalStore } from "react";
import { THEME_PREFERENCES, THEME_STORAGE_KEY } from "./themeScript";

const ThemeContext = createContext({
  theme: "light",
  resolvedTheme: "light",
  setTheme: () => {},
});

const DARK_QUERY = "(prefers-color-scheme: dark)";
const CHANGE_EVENT = "fabric-theme-change";

function readStoredTheme() {
  try {
    const value = localStorage.getItem(THEME_STORAGE_KEY);
    return THEME_PREFERENCES.includes(value) ? value : "light";
  } catch {
    return "light";
  }
}

// Re-read on this tab's changes, other tabs' changes, and OS theme changes.
function subscribe(onChange) {
  const media = window.matchMedia(DARK_QUERY);
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("storage", onChange);
  media.addEventListener("change", onChange);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
    media.removeEventListener("change", onChange);
  };
}

const getServerSnapshot = () => "light";
const getSystemDark = () => window.matchMedia(DARK_QUERY).matches;
const getServerSystemDark = () => false;

export function ThemeProvider({ children }) {
  const theme = useSyncExternalStore(subscribe, readStoredTheme, getServerSnapshot);
  const systemDark = useSyncExternalStore(subscribe, getSystemDark, getServerSystemDark);
  const resolvedTheme = theme === "system" ? (systemDark ? "dark" : "light") : theme;

  useEffect(() => {
    document.documentElement.setAttribute("data-bs-theme", resolvedTheme);
  }, [resolvedTheme]);

  const setTheme = useCallback((next) => {
    if (!THEME_PREFERENCES.includes(next)) return;
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Storage blocked (private mode): nothing to persist or re-read.
      document.documentElement.setAttribute("data-bs-theme", next === "dark" ? "dark" : "light");
    }
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }, []);

  const value = useMemo(() => ({ theme, resolvedTheme, setTheme }), [theme, resolvedTheme, setTheme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  return useContext(ThemeContext);
}
