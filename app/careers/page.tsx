import type { Metadata } from "next";
import React from "react";
import Link from "next/link";
import { ArrowRight, Clock, MapPin } from "lucide-react";
import { CAREER_ROLES } from "@/data/careers";

export const metadata: Metadata = {
  title: "Careers at EduVoxPro | Remote Engineering & Curriculum Roles",
  description:
    "Explore remote, fresher-to-2-year opportunities at EduVoxPro across Frontend Web Development, Agentic AI Development, Content Writing, and Technical Leadership (₹6L–₹10L LPA).",
  keywords: [
    "EduVoxPro careers",
    "remote developer jobs India",
    "fresher software jobs",
    "Next.js jobs",
    "AI engineer jobs remote",
    "technical content writer jobs",
    "technical lead remote",
  ],
  alternates: { canonical: "https://www.eduvoxpro.in/careers" },
  openGraph: {
    title: "Careers at EduVoxPro | Remote Engineering & Curriculum Roles",
    description:
      "Remote, fresher-to-2-year roles across Frontend, Agentic AI, Content Writing, and Technical Leadership (₹6L–₹10L LPA).",
    url: "https://www.eduvoxpro.in/careers",
    siteName: "EduVoxPro",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Careers at EduVoxPro",
    description: "Remote engineering & curriculum roles (₹6L–₹10L LPA).",
  },
};

export default function CareersPage() {
  return (
    <div className="careers-page bg-canvas text-ink pb-20">
      {/* ─── Open Positions ─── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-border pb-4">
          <div>
            <span className="text-xs font-mono uppercase tracking-[0.14em] text-accent font-semibold">
              Open Positions ({CAREER_ROLES.length})
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold text-ink mt-1">
              Explore Open Roles
            </h1>
          </div>
          <p className="text-xs font-mono text-ink-muted">
            Remote · Fresher – 2 Years · ₹6L – ₹10L LPA
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {CAREER_ROLES.map((role) => (
            <article
              key={role.id}
              className="career-opening border border-border bg-surface hover:border-border-strong p-6 flex flex-col justify-between gap-6 transition-colors"
            >
              <div className="space-y-3">
                <h2 className="text-xl font-bold text-ink">{role.title}</h2>
                <p className="text-sm text-ink-muted leading-relaxed">
                  {role.summary}
                </p>
                <p className="text-xs leading-relaxed text-accent">
                  <strong>Preferred Certificate:</strong> A certificate from EduVoxPro in {role.preferredCertification} is an added advantage in hiring.
                </p>
              </div>

              <div className="pt-4 border-t border-border space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex flex-wrap items-center gap-3 text-ink-muted">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-accent" />
                      {role.location}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-ink-subtle" />
                      {role.experienceLevel}
                    </span>
                  </div>
                  <span className="font-mono font-semibold text-ink bg-surface-alt border border-border px-2.5 py-1">
                    {role.compensationRange}
                  </span>
                </div>

                <div className="flex justify-end">
                  <Link
                    href={`/careers/${role.id}`}
                    className="px-4 py-2 bg-accent hover:bg-accent-hover text-accent-contrast text-xs font-semibold border border-accent inline-flex items-center gap-2 transition-colors"
                  >
                    <span>View Details</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* ─── Application Process ─── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14">
        <div className="border-b border-border pb-4">
          <span className="text-xs font-mono uppercase tracking-[0.14em] text-accent font-semibold">
            How It Works
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-ink mt-1">
            Application Process
          </h2>
        </div>

        <ol className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              step: "01",
              title: "Shortlisting",
              duration: "15 days",
              detail:
                "Our team reviews every application and shortlists candidates within 15 days of submission.",
            },
            {
              step: "02",
              title: "Technical Interview",
              duration: "Within 7 days",
              detail:
                "Shortlisted candidates are invited to a technical interview within 7 days of shortlisting.",
            },
            {
              step: "03",
              title: "HR Round",
              duration: "Within 7 days",
              detail:
                "An HR conversation follows within the subsequent 7 days to align on role, culture, and offer.",
            },
            {
              step: "04",
              title: "Joining",
              duration: "Final step",
              detail:
                "Successful candidates receive the offer and complete onboarding to join the team.",
            },
          ].map((item) => (
            <li
              key={item.step}
              className="border border-border bg-surface p-5 flex flex-col gap-3"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-2xl font-black text-accent">
                  {item.step}
                </span>
                <span className="font-mono text-[11px] uppercase tracking-wider text-ink-muted bg-surface-alt border border-border px-2 py-0.5">
                  {item.duration}
                </span>
              </div>
              <h3 className="text-base font-bold text-ink">{item.title}</h3>
              <p className="text-xs text-ink-muted leading-relaxed">
                {item.detail}
              </p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}