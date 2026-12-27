"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Clock, MapPin, Code2, Cpu, PenTool, Layers, Briefcase, ShieldCheck } from "lucide-react";
import type { CareerRole } from "@/data/careers";
import { RoleApplySection } from "@/components/RoleApplySection";
import { useData } from "@/context/DataContext";

const ROLE_ICONS: Record<
  CareerRole["id"],
  React.ComponentType<{ className?: string }>
> = {
  "frontend-web-development": Code2,
  "agentic-ai-development": Cpu,
  "content-writer": PenTool,
  "technical-lead": Layers,
  "project-manager": Briefcase,
};

interface CareerRoleDetailClientProps {
  role: CareerRole;
  jobPostingJsonLd: object;
}

export function CareerRoleDetailClient({ role, jobPostingJsonLd }: CareerRoleDetailClientProps) {
  const { careerApplications } = useData();
  const hasApplied = careerApplications.some((app) => app.roleId === role.id);
  const existingApplication = careerApplications.find((app) => app.roleId === role.id);

  const Icon = ROLE_ICONS[role.id];

  if (hasApplied && existingApplication) {
    return (
      <div className="career-detail-page bg-canvas text-ink pb-20">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jobPostingJsonLd) }}
        />
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <Link
              href="/careers"
              className="inline-flex items-center gap-2 text-xs font-medium text-ink-muted hover:text-ink transition-colors self-start"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to all open positions</span>
            </Link>
          </div>

          <article className="gloss-card overflow-hidden">
            <div className="h-1.5 w-full bg-gradient-to-r from-sky-500 via-cyan-400 to-emerald-400" />
            <div className="p-6 sm:p-8 border-b border-border bg-surface-alt/60">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[11px] uppercase tracking-wider px-2 py-0.5 border border-accent/30 bg-accent-soft text-accent font-semibold">
                      {role.department}
                    </span>
                    <span className="font-mono text-[11px] px-2 py-0.5 border border-border bg-surface text-ink-muted">
                      {role.employmentType}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 border border-border-strong bg-surface flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5 text-accent" />
                    </div>
                    <h1 className="text-2xl sm:text-3xl font-bold text-ink">
                      {role.title}
                    </h1>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 text-xs text-ink-muted">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-border bg-surface">
                    <MapPin className="w-3.5 h-3.5 text-accent" />
                    {role.location}
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-border bg-surface">
                    <Clock className="w-3.5 h-3.5 text-ink-subtle" />
                    {role.experienceLevel}
                  </span>
                  <span className="font-mono font-semibold text-ink bg-surface border border-border px-2.5 py-1">
                    {role.compensationRange}
                  </span>
                </div>
              </div>
            </div>

            <p className="mt-4 text-xs sm:text-sm leading-relaxed text-accent bg-accent-soft/50 border-l-2 border-accent px-3 py-2.5">
              <strong>Preferred Certificate:</strong> A certificate from EduVoxPro in {role.preferredCertification} is an added advantage in hiring.
            </p>

            <div className="p-6 sm:p-8 space-y-6">
              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-6 h-6 text-emerald-700" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-emerald-900">Application Submitted Successfully</h2>
                    <p className="text-sm text-emerald-700">
                      Your application for <strong>{role.title}</strong> has been received and is under review.
                    </p>
                  </div>
                </div>

                <div className="bg-white border border-emerald-200 rounded-xl p-4 space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm text-emerald-700">Status</span>
                    <span className="font-mono text-sm font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-1 rounded">
                      {existingApplication.status.charAt(0).toUpperCase() + existingApplication.status.slice(1)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-emerald-700">Submitted On</span>
                    <span className="font-mono text-sm text-emerald-800">
                      {new Date(existingApplication.createdAt).toLocaleDateString("en-US", {
                        month: "long",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-emerald-700">Resume</span>
                    <span className="font-mono text-sm text-emerald-800 truncate max-w-xs">
                      {existingApplication.resumeFilename}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-emerald-700">Reference ID</span>
                    <span className="font-mono text-[11px] text-emerald-800 break-all">
                      {existingApplication.id}
                    </span>
                  </div>
                </div>

                <div className="pt-4 border-t border-emerald-200">
                  <p className="text-xs text-emerald-600 text-center">
                    You can view and manage this application in your{" "}
                    <Link href="/dashboard" className="underline hover:text-emerald-800 font-medium">
                      Dashboard
                    </Link>
                    {"."}
                  </p>
                </div>
              </div>
            </div>
          </article>
        </div>
      </div>
    );
  }

  return (
    <div className="career-detail-page bg-canvas text-ink pb-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jobPostingJsonLd) }}
      />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <Link
            href="/careers"
            className="inline-flex items-center gap-2 text-xs font-medium text-ink-muted hover:text-ink transition-colors self-start"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to all open positions</span>
          </Link>

          <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-success bg-success-soft border border-success/30 px-2.5 py-1 self-start sm:self-auto">
            <ShieldCheck className="w-3.5 h-3.5" />
            Cloudflare & Supabase Secured
          </span>
        </div>

        <article className="gloss-card overflow-hidden">
          <div className="h-1.5 w-full bg-gradient-to-r from-sky-500 via-cyan-400 to-emerald-400" />
          {/* Role Header */}
          <div className="p-6 sm:p-8 border-b border-border bg-surface-alt/60">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[11px] uppercase tracking-wider px-2 py-0.5 border border-accent/30 bg-accent-soft text-accent font-semibold">
                    {role.department}
                  </span>
                  <span className="font-mono text-[11px] px-2 py-0.5 border border-border bg-surface text-ink-muted">
                    {role.employmentType}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 border border-border-strong bg-surface flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5 text-accent" />
                  </div>
                  <h1 className="text-2xl sm:text-3xl font-bold text-ink">
                    {role.title}
                  </h1>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 text-xs text-ink-muted">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-border bg-surface">
                  <MapPin className="w-3.5 h-3.5 text-accent" />
                  {role.location}
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-border bg-surface">
                  <Clock className="w-3.5 h-3.5 text-ink-subtle" />
                  {role.experienceLevel}
                </span>
                <span className="font-mono font-semibold text-ink bg-surface border border-border px-2.5 py-1">
                  {role.compensationRange}
                </span>
              </div>
            </div>

            <p className="mt-5 text-sm sm:text-base text-ink-muted leading-relaxed">
              {role.summary}
            </p>

            <p className="mt-4 text-xs sm:text-sm leading-relaxed text-accent bg-accent-soft/50 border-l-2 border-accent px-3 py-2.5">
              <strong>Preferred Certificate:</strong> A certificate from EduVoxPro in {role.preferredCertification} is an added advantage in hiring.
            </p>
          </div>

          {/* Full Job Description & Apply Trigger */}
          <div className="p-6 sm:p-8 space-y-8">
            <div className="p-4 border-l-2 border-accent bg-accent-soft/50">
              <div className="text-[11px] font-mono uppercase tracking-wider text-accent font-semibold mb-1">
                Mission Impact
              </div>
              <p className="text-xs sm:text-sm text-ink leading-relaxed">
                {role.missionImpact}
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div>
                <h2 className="text-xs font-mono uppercase tracking-wider text-ink font-semibold mb-3">
                  Key Responsibilities
                </h2>
                <ul className="space-y-2.5">
                  {role.responsibilities.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-xs sm:text-sm text-ink-muted leading-relaxed"
                    >
                      <CheckCircle2 className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-6">
                <div>
                  <h2 className="text-xs font-mono uppercase tracking-wider text-ink font-semibold mb-3">
                    Required Qualifications
                  </h2>
                  <ul className="space-y-2">
                    {role.requirements.map((item, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 text-xs sm:text-sm text-ink-muted leading-relaxed"
                      >
                        <span className="font-mono text-accent font-bold mt-0.5">
                          ›
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h2 className="text-xs font-mono uppercase tracking-wider text-ink font-semibold mb-2.5">
                    Nice to Have
                  </h2>
                  <ul className="space-y-1.5">
                    {role.niceToHave.map((item, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2 text-xs text-ink-subtle leading-relaxed"
                      >
                        <span className="font-mono">+</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h2 className="text-xs font-mono uppercase tracking-wider text-ink font-semibold mb-2.5">
                    Core Stack & Tools
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {role.techStack.map((tech) => (
                      <span
                        key={tech}
                        className="font-mono text-[11px] px-2.5 py-1 border border-border bg-surface-alt text-ink"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Exclusive 'Apply' Button -> Triggers Cloudflare + Supabase Form */}
            <RoleApplySection role={role} />
          </div>
        </article>
      </div>
    </div>
  );
}