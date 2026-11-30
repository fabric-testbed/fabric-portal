"use client";
import React, { useSyncExternalStore } from "react";
import { Sun, Moon, Monitor } from "lucide-react";
import { useTheme } from "@/lib/theme/ThemeContext";
import checkPortalType from "@/lib/permissions/checkPortalType";

const NEXT = { light: "dark", dark: "system", system: "light" };
const ICONS = { light: Sun, dark: Moon, system: Monitor };
const LABELS = { light: "Light theme", dark: "Dark theme", system: "System theme" };

// Dark mode is still partial (inline component colors are not themed yet),
// so the toggle is only offered on alpha and local development.
function isToggleEnabled() {
  const { hostname, href } = window.location;
  return checkPortalType(href) === "alpha" || hostname === "localhost" || hostname === "127.0.0.1";
}

const noopSubscribe = () => () => {};

export default function ThemeToggle({ className = "topbar-theme-toggle", showLabel = false }) {
  const { theme, setTheme } = useTheme();
  const enabled = useSyncExternalStore(noopSubscribe, isToggleEnabled, () => false);
  if (!enabled) return null;

  const Icon = ICONS[theme];
  const nextLabel = LABELS[NEXT[theme]];

  return (
    <button
      type="button"
      className={className}
      onClick={() => setTheme(NEXT[theme])}
      title={`${LABELS[theme]} (switch to ${nextLabel.toLowerCase()})`}
      aria-label={`${LABELS[theme]}. Switch to ${nextLabel.toLowerCase()}`}
    >
      <Icon size={showLabel ? 14 : 16} />
      {showLabel && <span>{LABELS[theme]}</span>}
    </button>
  );
}
