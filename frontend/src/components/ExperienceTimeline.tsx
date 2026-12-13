"use client";

import React from "react";
import { Briefcase, GraduationCap, CheckCircle2 } from "lucide-react";
import { EXPERIENCE_TIMELINE } from "@/data/profile";

export function ExperienceTimeline() {
  return (
    <section id="experience" className="border-b border-slate-200/80 py-16 dark:border-slate-800/80 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div>
          <span className="font-mono text-xs font-semibold uppercase tracking-widest text-cyan-600 dark:text-cyan-400">
            Background &amp; Education
          </span>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Experience, Training &amp; Education
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
            MSc.IT graduate combining 1+ year of production full-stack software delivery with 6 months of intensive engineering training across web APIs, databases, AI agents, and ML/DL.
          </p>
        </div>

        <div className="mt-10 space-y-6">
          {EXPERIENCE_TIMELINE.map((item) => {
            const isIndustry = item.type === "Industry Experience";
            return (
              <div
                key={item.role}
                className="relative rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/75 sm:p-8"
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                        isIndustry
                          ? "bg-emerald-500/15 text-emerald-500"
                          : "bg-cyan-500/15 text-cyan-500"
                      }`}
                    >
                      {isIndustry ? <Briefcase className="h-5 w-5" /> : <GraduationCap className="h-5 w-5" />}
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white">{item.role}</h3>
                      <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{item.organization}</p>
                    </div>
                  </div>
                  <span className="inline-flex w-fit rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                    {item.period}
                  </span>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{item.summary}</p>

                <ul className="mt-4 grid grid-cols-1 gap-2.5 md:grid-cols-2">
                  {item.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-5 flex flex-wrap gap-2">
                  {item.stack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-md bg-slate-100 px-2.5 py-1 font-mono text-[11px] font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
