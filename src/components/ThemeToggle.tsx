"use client";

import { useEffect, useState } from "react";

type Theme = "light" | "dark";

// Keep the browser-chrome color (mobile address bar) in sync with the theme.
const THEME_COLOR: Record<Theme, string> = {
  light: "#f4f6f9",
  dark: "#12151a",
};

export default function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>("light");

  // On mount, read whatever the no-flash script already applied to <html>.
  useEffect(() => {
    const current =
      (document.documentElement.getAttribute("data-theme") as Theme) || "light";
    setTheme(current);
  }, []);

  function toggle() {
    const next: Theme = theme === "light" ? "dark" : "light";
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem("cd-theme", next);
    } catch {
      /* private mode / storage disabled — theme still applies for this session */
    }
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", THEME_COLOR[next]);
  }

  const nextLabel = theme === "light" ? "dark" : "light";

  return (
    <button
      className="theme-toggle"
      onClick={toggle}
      aria-label={`Switch to ${nextLabel} mode`}
      title={`Switch to ${nextLabel} mode`}
    >
      <span aria-hidden="true">{theme === "light" ? "☾" : "☀"}</span>
    </button>
  );
}
