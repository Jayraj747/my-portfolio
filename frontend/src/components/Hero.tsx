"use client";

import React from "react";
import { ArrowRight, Download, Github, GraduationCap, Layers, Linkedin, Sparkles } from "lucide-react";
import { DEVELOPER_PROFILE } from "@/data/profile";

export function Hero() {
  return (
    <section id="top" className="relative overflow-hidden border-b border-slate-200/80 dark:border-slate-800/80">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-emerald-500/15 via-cyan-500/5 to-transparent" />

      <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="max-w-4xl">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-emerald-700 dark:text-emerald-300">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{DEVELOPER_PROFILE.experienceBadge}</span>
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-cyan-700 dark:text-cyan-300">
              <GraduationCap className="h-3.5 w-3.5" />
              <span>{DEVELOPER_PROFILE.degree}</span>
            </div>
          </div>

          <h1 className="mt-5 text-4xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-5xl lg:text-6xl">
            {DEVELOPER_PROFILE.name}
          </h1>

          <p className="mt-2 text-xl font-semibold text-emerald-600 dark:text-emerald-400 sm:text-2xl">
            {DEVELOPER_PROFILE.title}
          </p>

          <p className="mt-4 max-w-3xl text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
            {DEVELOPER_PROFILE.subheadline}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href="#projects"
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-5 py-3 text-sm font-semibold text-slate-950 shadow-sm transition hover:bg-emerald-400"
            >
              <span>Explore Projects</span>
              <ArrowRight className="h-4 w-4" />
            </a>

            <a
              href={DEVELOPER_PROFILE.resumeUrl}
              download
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 transition hover:border-cyan-500/60 hover:text-cyan-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:text-cyan-400"
            >
              <Download className="h-4 w-4" />
              <span>Download Resume</span>
            </a>

            <a
              href="#tech-stack"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-400 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-300 dark:hover:border-slate-600"
            >
              <Layers className="h-4 w-4" />
              <span>Tech Stack</span>
            </a>

            <div className="flex items-center gap-2 sm:ml-2">
              <a
                href={DEVELOPER_PROFILE.githubUrl}
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub Profile"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-3 text-sm font-medium text-slate-700 transition hover:border-emerald-500 hover:text-emerald-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:text-emerald-400"
              >
                <Github className="h-4 w-4" />
                <span className="hidden sm:inline">GitHub</span>
              </a>
              <a
                href={DEVELOPER_PROFILE.linkedinUrl}
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn Profile"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-3 text-sm font-medium text-slate-700 transition hover:border-cyan-500 hover:text-cyan-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:text-cyan-400"
              >
                <Linkedin className="h-4 w-4" />
                <span className="hidden sm:inline">LinkedIn</span>
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {DEVELOPER_PROFILE.metrics.map((m) => (
            <div
              key={m.label}
              className="rounded-xl border border-slate-200 bg-white/90 p-5 shadow-sm backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/75"
            >
              <div className="font-mono text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
                {m.value}
              </div>
              <div className="mt-1 text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                {m.label}
              </div>
              <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">{m.detail}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
