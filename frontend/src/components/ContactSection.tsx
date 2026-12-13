"use client";

import React, { useState } from "react";
import { Check, Copy, FileText, Github, Linkedin, Mail, Phone } from "lucide-react";
import { DEVELOPER_PROFILE } from "@/data/profile";

export function ContactSection() {
  const [copiedField, setCopiedField] = useState<"email" | "phone" | null>(null);

  const copyValue = async (field: "email" | "phone", value: string) => {
    await navigator.clipboard.writeText(value);
    setCopiedField(field);
    window.setTimeout(() => setCopiedField(null), 2000);
  };

  const hasValidPhone = !DEVELOPER_PROFILE.phone.includes("X");
  const telHref = `tel:${DEVELOPER_PROFILE.phone.replace(/\s+/g, "")}`;

  return (
    <section id="contact" className="py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-2">
          <div>
            <span className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
              Let&apos;s Connect
            </span>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Open to Full-Stack &amp; AI Engineer Roles
            </h2>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Looking for an MSc.IT engineer who can own React/Next.js interfaces, build Express/Nest.js/FastAPI APIs with MySQL &amp; MongoDB, and ship practical AI/ML integrations? Reach out directly.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={DEVELOPER_PROFILE.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 transition hover:border-emerald-500 hover:text-emerald-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:text-emerald-400"
              >
                <Github className="h-4 w-4" /> GitHub
              </a>
              <a
                href={DEVELOPER_PROFILE.linkedinUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 transition hover:border-cyan-500 hover:text-cyan-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:text-cyan-400"
              >
                <Linkedin className="h-4 w-4" /> LinkedIn
              </a>
              <a
                href={DEVELOPER_PROFILE.resumeUrl}
                download
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 transition hover:border-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
              >
                <FileText className="h-4 w-4" /> Resume PDF
              </a>
            </div>
          </div>

          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/75">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Direct Contact Details
            </h3>

            <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-950/70">
              {hasValidPhone ? (
                <a
                  href={telHref}
                  className="flex min-w-0 items-center gap-3 text-sm font-semibold text-slate-900 transition hover:text-emerald-500 dark:text-slate-100"
                >
                  <Phone className="h-4 w-4 shrink-0 text-emerald-500" />
                  <span className="truncate font-mono">{DEVELOPER_PROFILE.phone}</span>
                </a>
              ) : (
                <div className="flex min-w-0 items-center gap-3 text-sm text-slate-600 dark:text-slate-300">
                  <Phone className="h-4 w-4 shrink-0 text-emerald-500" />
                  <span className="truncate font-mono">{DEVELOPER_PROFILE.phone}</span>
                </div>
              )}

              {hasValidPhone && (
                <button
                  type="button"
                  onClick={() => void copyValue("phone", DEVELOPER_PROFILE.phone)}
                  aria-label="Copy contact number"
                  className="inline-flex shrink-0 items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 transition hover:border-emerald-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                >
                  {copiedField === "phone" ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-500" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              )}
            </div>

            <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-950/70">
              <a
                href={`mailto:${DEVELOPER_PROFILE.email}`}
                className="flex min-w-0 items-center gap-3 text-sm font-semibold text-slate-900 transition hover:text-emerald-500 dark:text-slate-100"
              >
                <Mail className="h-4 w-4 shrink-0 text-cyan-500" />
                <span className="truncate font-mono">{DEVELOPER_PROFILE.email}</span>
              </a>
              <button
                type="button"
                onClick={() => void copyValue("email", DEVELOPER_PROFILE.email)}
                aria-label="Copy email address"
                className="inline-flex shrink-0 items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 transition hover:border-emerald-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
              >
                {copiedField === "email" ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-500" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        <footer className="mt-16 flex flex-col items-center justify-between gap-3 border-t border-slate-200 pt-8 text-xs text-slate-500 dark:border-slate-800 sm:flex-row">
          <p>
            &copy; {new Date().getFullYear()} {DEVELOPER_PROFILE.name} ({DEVELOPER_PROFILE.degree}) · Built with Next.js, TypeScript, Tailwind CSS &amp; FastAPI.
          </p>
          <div className="flex items-center gap-4">
            <a href="#top" className="hover:text-emerald-500">Back to top</a>
            <a href={DEVELOPER_PROFILE.githubUrl} target="_blank" rel="noreferrer" className="hover:text-emerald-500">GitHub</a>
            <a href={DEVELOPER_PROFILE.linkedinUrl} target="_blank" rel="noreferrer" className="hover:text-emerald-500">LinkedIn</a>
          </div>
        </footer>
      </div>
    </section>
  );
}
