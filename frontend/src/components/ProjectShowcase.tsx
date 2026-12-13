"use client";

import React, { useMemo, useState } from "react";
import { ArrowUpRight, Play } from "lucide-react";
import { PORTFOLIO_PROJECTS, type PortfolioProject, type ProjectCategory } from "@/data/projects";
import { ProjectModal } from "./ProjectModal";

const TABS: ("All" | ProjectCategory)[] = [
  "All",
  "Full-Stack Web",
  "Machine Learning",
  "Deep Learning",
];

export function ProjectShowcase() {
  const [activeTab, setActiveTab] = useState<"All" | ProjectCategory>("All");
  const [selectedProject, setSelectedProject] = useState<PortfolioProject | null>(null);

  const visibleProjects = useMemo(() => {
    if (activeTab === "All") return PORTFOLIO_PROJECTS;
    return PORTFOLIO_PROJECTS.filter((p) => p.category === activeTab);
  }, [activeTab]);

  return (
    <section id="projects" className="border-b border-slate-200/80 py-16 dark:border-slate-800/80 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <span className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
              Engineering Portfolio
            </span>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Full-Stack Web, Machine Learning &amp; Deep Learning Projects
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
              Real-world web applications paired with interactive Python FastAPI sandboxes for tabular ML pipelines and PyTorch Deep Learning models.
            </p>
          </div>
          <div className="font-mono text-xs text-slate-500">
            Showing {visibleProjects.length} of {PORTFOLIO_PROJECTS.length} projects
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="mt-7 flex flex-wrap gap-2">
          {TABS.map((tab) => {
            const count =
              tab === "All"
                ? PORTFOLIO_PROJECTS.length
                : PORTFOLIO_PROJECTS.filter((p) => p.category === tab).length;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                  activeTab === tab
                    ? "bg-emerald-500 text-slate-950 shadow-sm"
                    : "border border-slate-300 bg-white text-slate-700 hover:border-emerald-500/60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                }`}
              >
                {tab} <span className="ml-1 opacity-75">({count})</span>
              </button>
            );
          })}
        </div>

        {/* Project Grid */}
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {visibleProjects.map((project) => (
            <article
              key={project.id}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-500/60 dark:border-slate-800 dark:bg-slate-900/75"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-cyan-500/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-cyan-700 dark:text-cyan-300">
                    {project.category}
                  </span>
                  {project.sandboxType !== "architecture-only" && (
                    <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                      Interactive
                    </span>
                  )}
                </div>

                <h3 className="mt-3 text-lg font-bold text-slate-900 transition group-hover:text-emerald-500 dark:text-white">
                  {project.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {project.tagline}
                </p>

                <div className="mt-4 grid grid-cols-2 gap-2">
                  {project.metrics.slice(0, 4).map((m) => (
                    <div
                      key={m.label}
                      className="rounded-lg border border-slate-200/80 bg-slate-50 px-2.5 py-1.5 dark:border-slate-800 dark:bg-slate-950/60"
                    >
                      <div className="text-[10px] text-slate-500">{m.label}</div>
                      <div className="font-mono text-xs font-bold text-slate-900 dark:text-slate-100">
                        {m.value}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {project.techStack.slice(0, 5).map((t) => (
                    <span
                      key={t}
                      className="rounded bg-slate-100 px-2 py-0.5 font-mono text-[10px] text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-5 flex items-center justify-end gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
                {project.repoUrl && (
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-emerald-500 dark:border-slate-700 dark:text-slate-300"
                  >
                    <span>GitHub</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setSelectedProject(project)}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-500 hover:text-slate-950 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
                >
                  {project.sandboxType === "architecture-only" ? (
                    <>
                      <span>View Details</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </>
                  ) : (
                    <>
                      <Play className="h-3 w-3" />
                      <span>Live Demo</span>
                    </>
                  )}
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>

      <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} />
    </section>
  );
}
