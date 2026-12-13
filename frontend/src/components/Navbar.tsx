"use client";

import React, { useEffect, useState } from "react";
import { Cpu, Menu, Moon, Sun, Terminal, X } from "lucide-react";
import { useTheme } from "./ThemeProvider";
import { callMlApi } from "@/lib/api";

const NAV_LINKS = [
  { href: "#projects", label: "Projects" },
  { href: "#tech-stack", label: "Tech Stack" },
  { href: "#experience", label: "Experience & Education" },
  { href: "#contact", label: "Contact" },
];

export function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const [apiOnline, setApiOnline] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    callMlApi<{ status: string }>("/api/ml/health", "GET")
      .then((res) => setApiOnline(res.status === "ok"))
      .catch(() => setApiOnline(false));
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-950/90">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <a href="#top" className="flex items-center gap-2.5 font-semibold tracking-tight">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-500 to-cyan-500 text-slate-950 shadow-sm">
            <Terminal className="h-5 w-5" />
          </span>
          <span className="text-base text-slate-900 dark:text-white">
            Jayraj Rathod<span className="text-emerald-500">.dev</span>
          </span>
        </a>

        <nav aria-label="Primary navigation" className="hidden items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300 md:flex">
          {NAV_LINKS.map((link) => (
            <a key={link.href} href={link.href} className="transition hover:text-emerald-500">
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          {apiOnline && (
            <div
              title="FastAPI ML/DL inference backend connected"
              className="hidden items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-300 sm:flex"
            >
              <Cpu className="h-3.5 w-3.5" />
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <span>API Live</span>
            </div>
          )}

          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle color theme"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-100 text-slate-700 transition hover:border-emerald-500/60 hover:text-emerald-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-100 text-slate-700 transition hover:border-emerald-500/60 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 md:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-950 md:hidden"
        >
          <div className="flex flex-col gap-2">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 hover:text-emerald-600 dark:text-slate-300 dark:hover:bg-slate-900 dark:hover:text-emerald-400"
              >
                {link.label}
              </a>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
