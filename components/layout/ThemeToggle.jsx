"use client";
import React from "react";
import { Sun, Moon, Monitor } from "lucide-react";
import { useTheme } from "@/lib/theme/ThemeContext";

const NEXT = { light: "dark", dark: "system", system: "light" };
const ICONS = { light: Sun, dark: Moon, system: Monitor };
const LABELS = { light: "Light theme", dark: "Dark theme", system: "System theme" };

export default function ThemeToggle({ className = "topbar-theme-toggle", showLabel = false }) {
  const { theme, setTheme } = useTheme();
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
