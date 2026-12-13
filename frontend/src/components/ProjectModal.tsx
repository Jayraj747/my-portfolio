"use client";

import React, { useEffect, useState } from "react";
import { X, Code2, Cpu, Terminal, CheckCircle2, ExternalLink } from "lucide-react";
import type { PortfolioProject } from "@/data/projects";
import { MlSandbox } from "./sandboxes/MlSandboxes";
import { DigitSandbox } from "./sandboxes/DigitSandbox";

interface ProjectModalProps {
  project: PortfolioProject | null;
  onClose: () => void;
}

interface ApiTrace {
  endpoint: string;
  method: string;
  request: unknown;
  response: unknown;
  status: number;
  latencyMs: number;
}

export function ProjectModal({ project, onClose }: ProjectModalProps) {
  const [activeTab, setActiveTab] = useState<"sandbox" | "breakdown" | "inspector">("sandbox");
  const [trace, setTrace] = useState<ApiTrace | null>(null);

  const hasInteractiveApi = project !== null && project.sandboxType !== "architecture-only";

  useEffect(() => {
    if (!project) return;
    setActiveTab(project.sandboxType === "architecture-only" ? "breakdown" : "sandbox");
    setTrace({
      endpoint: project.endpoint,
      method: project.method,
      request: project.samplePayload,
      response: { status: "Run the interactive sandbox to inspect live FastAPI JSON output." },
      status: 200,
      latencyMs: 0,
    });
  }, [project]);

  useEffect(() => {
    if (!project) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-3 backdrop-blur-sm sm:p-6"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <div>
            <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              {project.category}
            </span>
            <h3 id="project-modal-title" className="mt-1.5 text-xl font-bold text-slate-900 dark:text-white">
              {project.title}
            </h3>
            <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">{project.tagline}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close project details"
            className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:text-slate-900 dark:border-slate-800 dark:hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Sub-tabs */}
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 bg-slate-50 px-6 py-2.5 dark:border-slate-800 dark:bg-slate-950/60">
          {hasInteractiveApi && (
            <button
              type="button"
              onClick={() => setActiveTab("sandbox")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                activeTab === "sandbox"
                  ? "bg-emerald-500 text-slate-950"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              }`}
            >
              <Cpu className="h-3.5 w-3.5" /> Interactive Live Sandbox
            </button>
          )}
          <button
            type="button"
            onClick={() => setActiveTab("breakdown")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              activeTab === "breakdown"
                ? "bg-emerald-500 text-slate-950"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            }`}
          >
            <Code2 className="h-3.5 w-3.5" /> Engineering Breakdown
          </button>
          {hasInteractiveApi && (
            <button
              type="button"
              onClick={() => setActiveTab("inspector")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                activeTab === "inspector"
                  ? "bg-emerald-500 text-slate-950"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              }`}
            >
              <Terminal className="h-3.5 w-3.5" /> API Inspector
            </button>
          )}
        </div>

        {/* Body */}
        <div className="overflow-y-auto p-6">
          {activeTab === "sandbox" && hasInteractiveApi && (
            <div className="space-y-5">
              {project.sandboxType === "digit" && <DigitSandbox onApiTrace={setTrace} />}
              {["creditwise", "turnover", "iris", "house-price", "smartcart"].includes(
                project.sandboxType
              ) && <MlSandbox sandboxType={project.sandboxType} onApiTrace={setTrace} />}
            </div>
          )}

          {activeTab === "breakdown" && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {project.metrics.map((m) => (
                  <div
                    key={m.label}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950/70"
                  >
                    <div className="text-xs text-slate-500">{m.label}</div>
                    <div className="mt-0.5 font-mono text-base font-bold text-emerald-600 dark:text-emerald-400">
                      {m.value}
                    </div>
                  </div>
                ))}
              </div>

              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">Problem Statement</h4>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {project.problemStatement}
                </p>
              </div>

              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">Architecture &amp; Implementation</h4>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {project.algorithmSummary}
                </p>
              </div>

              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">Key Highlights</h4>
                <ul className="mt-2 space-y-2">
                  {project.architectureDetails.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-300">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-2">
                  {project.techStack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-md border border-slate-200 bg-slate-100 px-2.5 py-1 font-mono text-xs text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
                {project.repoUrl && (
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-500/20 dark:text-emerald-300"
                  >
                    <span>View GitHub Repo</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </div>
          )}

          {activeTab === "inspector" && hasInteractiveApi && trace && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 font-mono text-xs dark:border-slate-800 dark:bg-slate-950">
                <span className="rounded bg-emerald-500/20 px-2 py-0.5 font-bold text-emerald-600 dark:text-emerald-400">
                  {trace.method}
                </span>
                <span className="text-slate-800 dark:text-slate-200">{trace.endpoint}</span>
                <span className="ml-auto text-cyan-600 dark:text-cyan-400">
                  HTTP {trace.status} {trace.latencyMs > 0 ? `· ${trace.latencyMs}ms` : ""}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <div className="mb-1.5 font-mono text-xs font-semibold text-slate-500">Request JSON Payload</div>
                  <pre className="max-h-72 overflow-auto rounded-xl border border-slate-800 bg-slate-950 p-4 font-mono text-xs text-emerald-300">
                    {JSON.stringify(trace.request, null, 2)}
                  </pre>
                </div>
                <div>
                  <div className="mb-1.5 font-mono text-xs font-semibold text-slate-500">Response JSON Body</div>
                  <pre className="max-h-72 overflow-auto rounded-xl border border-slate-800 bg-slate-950 p-4 font-mono text-xs text-cyan-300">
                    {JSON.stringify(trace.response, null, 2)}
                  </pre>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
