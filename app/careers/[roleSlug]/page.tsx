import type { Metadata } from "next";
import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Code2,
  Cpu,
  Layers,
  MapPin,
  PenTool,
  ShieldCheck,
} from "lucide-react";
import { CAREER_ROLES, type CareerRole } from "@/data/careers";
import { RoleApplySection } from "@/components/RoleApplySection";

const ROLE_ICONS: Record<
  CareerRole["id"],
  React.ComponentType<{ className?: string }>
> = {
  "frontend-web-development": Code2,
  "agentic-ai-development": Cpu,
  "content-writer": PenTool,
  "technical-lead": Layers,
};

const EMPLOYMENT_TYPE_MAP: Record<string, string> = {
  "Full-Time": "FULL_TIME",
  "Part-Time": "PART_TIME",
  "Contract": "CONTRACTOR",
  "Internship": "INTERN",
};

function parseCompensationInr(range: string): { min: number; max: number } | null {
  const lakhs: number[] = [];
  const re = /(\d+)\s*L/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(range)) !== null) {
    lakhs.push(Number.parseInt(m[1], 10));
  }
  if (lakhs.length === 0) return null;
  const min = Math.min(...lakhs) * 100_000;
  const max = Math.max(...lakhs) * 100_000;
  return { min, max };
}

function buildJobPostingJsonLd(role: CareerRole) {
  const salary = parseCompensationInr(role.compensationRange);
  return {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: role.title,
    description: `${role.summary}\n\nKey Responsibilities:\n${role.responsibilities
      .map((r) => `• ${r}`)
      .join("\n")}\n\nRequired Qualifications:\n${role.requirements
      .map((r) => `• ${r}`)
      .join("\n")}`,
    identifier: {
      "@type": "PropertyValue",
      name: "EduVoxPro",
      value: role.id,
    },
    datePosted: "2026-11-01",
    validThrough: "2027-12-31T23:59:59+05:30",
    employmentType: EMPLOYMENT_TYPE_MAP[role.employmentType] ?? "FULL_TIME",
    hiringOrganization: {
      "@type": "Organization",
      name: "EduVoxPro",
      sameAs: "https://www.eduvoxpro.in",
      logo: "https://www.eduvoxpro.in/icon.svg",
    },
    jobLocationType: "TELECOMMUTE",
    applicantLocationRequirements: {
      "@type": "Country",
      name: "India",
    },
    jobLocation: {
      "@type": "Place",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Bengaluru",
        addressRegion: "KA",
        addressCountry: "IN",
      },
    },
    ...(salary
      ? {
          baseSalary: {
            "@type": "MonetaryAmount",
            currency: "INR",
            value: {
              "@type": "QuantitativeValue",
              minValue: salary.min,
              maxValue: salary.max,
              unitText: "YEAR",
            },
          },
        }
      : {}),
    skills: role.techStack.join(", "),
    industry: role.department,
    workHours: "Full-time",
  };
}

export function generateStaticParams() {
  return CAREER_ROLES.map((role) => ({
    roleSlug: role.id,
  }));
}

export function generateMetadata({
  params,
}: {
  params: { roleSlug: string };
}): Metadata {
  const role = CAREER_ROLES.find((r) => r.id === params.roleSlug);
  if (!role) {
    return {
      title: "Role Not Found | EduVoxPro Careers",
    };
  }
  return {
    title: `${role.title} | Careers at EduVoxPro`,
    description: `${role.summary} (${role.location} · ${role.experienceLevel} · ${role.compensationRange})`,
    alternates: {
      canonical: `https://www.eduvoxpro.in/careers/${role.id}`,
    },
    openGraph: {
      title: `${role.title} | Careers at EduVoxPro`,
      description: `${role.summary} (${role.location} · ${role.experienceLevel} · ${role.compensationRange})`,
      url: `https://www.eduvoxpro.in/careers/${role.id}`,
      siteName: "EduVoxPro",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: `${role.title} | EduVoxPro Careers`,
      description: `${role.experienceLevel} · ${role.location} · ${role.compensationRange}`,
    },
  };
}

export default function CareerRoleDetailPage({
  params,
}: {
  params: { roleSlug: string };
}) {
  const role = CAREER_ROLES.find((r) => r.id === params.roleSlug);
  if (!role) {
    notFound();
  }

  const Icon = ROLE_ICONS[role.id];
  const jobPostingJsonLd = buildJobPostingJsonLd(role);

  return (
    <div className="bg-canvas text-ink pb-20">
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

        <article className="border border-border bg-surface">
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
