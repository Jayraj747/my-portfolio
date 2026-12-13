"use client";

import React, { useMemo, useState } from "react";
import { Search, CheckCircle2 } from "lucide-react";
import { SKILL_CATEGORIES } from "@/data/profile";

export function TechStackMatrix() {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [query, setQuery] = useState<string>("");

  const filteredCategories = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SKILL_CATEGORIES.filter((cat) => selectedCategory === "all" || cat.id === selectedCategory)
      .map((cat) => ({
        ...cat,
        items: cat.items.filter(
          (item) =>
            !q ||
            item.name.toLowerCase().includes(q) ||
            (item.highlight && item.highlight.toLowerCase().includes(q)) ||
            cat.label.toLowerCase().includes(q)
        ),
      }))
      .filter((cat) => cat.items.length > 0);
  }, [selectedCategory, query]);

  return (
    <section id="tech-stack" className="border-b border-slate-200/80 py-16 dark:border-slate-800/80 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <span className="font-mono text-xs font-semibold uppercase tracking-widest text-cyan-600 dark:text-cyan-400">
              Engineering Capabilities
            </span>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Interactive Tech Stack Matrix
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
              Full-stack web delivery paired with agentic orchestration (LangChain, LangGraph, LangSmith, MCP),
              ML/DL modeling, relational/NoSQL databases, and containerized CI/CD.
            </p>
          </div>

          <div className="relative w-full md:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter skills (e.g. LangGraph, Nest)..."
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 outline-none transition focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              selectedCategory === "all"
                ? "bg-emerald-500 text-slate-950"
                : "border border-slate-300 bg-white text-slate-700 hover:border-emerald-500/60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
            }`}
          >
            All Categories
          </button>
          {SKILL_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                selectedCategory === cat.id
                  ? "bg-emerald-500 text-slate-950"
                  : "border border-slate-300 bg-white text-slate-700 hover:border-emerald-500/60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {filteredCategories.map((cat) => (
            <div
              key={cat.id}
              className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/70"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">{cat.label}</h3>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{cat.description}</p>
                </div>
                <span className="rounded-md bg-slate-100 px-2.5 py-1 font-mono text-xs text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  {cat.items.length} skills
                </span>
              </div>

              <div className="mt-4 flex flex-wrap gap-2.5">
                {cat.items.map((item) => (
                  <div
                    key={item.name}
                    title={item.highlight || item.level}
                    className="group flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs transition hover:border-emerald-500/60 dark:border-slate-800 dark:bg-slate-950/70"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
                    <div>
                      <span className="font-semibold text-slate-900 dark:text-slate-100">{item.name}</span>
                      {item.highlight && (
                        <span className="ml-1.5 hidden text-[11px] text-slate-500 dark:text-slate-400 sm:inline">
                          · {item.highlight}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
