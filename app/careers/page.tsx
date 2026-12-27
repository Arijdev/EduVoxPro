import type { Metadata } from "next";
import React from "react";
import Link from "next/link";
import { ArrowRight, Clock, MapPin, Briefcase, Award } from "lucide-react";
import { CAREER_ROLES } from "@/data/careers";

export const metadata: Metadata = {
  title: "Careers at EduVoxPro | Remote Engineering & Curriculum Roles",
  description:
    "Explore remote, fresher-to-2-year opportunities at EduVoxPro across Frontend Web Development, Agentic AI Development, Content Writing, Technical Leadership, and Project Management.",
  keywords: [
    "EduVoxPro careers",
    "remote developer jobs India",
    "fresher software jobs",
    "Next.js jobs",
    "AI engineer jobs remote",
    "technical content writer jobs",
    "technical lead remote",
    "project manager remote",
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-10 pb-20 space-y-12">
      {/* Compact Header — straight to open roles */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-border pb-6">
          <div className="space-y-2">
            <span className="gloss-badge-blue px-3 py-1 text-[11px] font-mono font-bold uppercase tracking-[0.1em]">
              <Briefcase className="w-3.5 h-3.5" /> Open Positions ({CAREER_ROLES.length})
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-ink">
              Explore Open Roles
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono font-semibold">
            <span className="gloss-badge px-3 py-1.5 text-ink">Remote</span>
            <span className="gloss-badge px-3 py-1.5 text-ink-muted">Fresher – 2 Years</span>
            <span className="gloss-badge-green px-3 py-1.5">₹6L – ₹10L LPA · 10% Project Share</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {CAREER_ROLES.map((role) => (
            <article key={role.id} className="gloss-card flex flex-col justify-between h-full">
              <div className="h-1.5 w-full bg-gradient-to-r from-sky-500 via-cyan-400 to-emerald-400" aria-hidden="true" />
              <div className="p-6 flex flex-col flex-1 justify-between gap-6">
                <div className="space-y-3">
                  <h2 className="text-xl font-extrabold text-ink tracking-tight">{role.title}</h2>
                  <p className="text-sm text-ink-muted leading-relaxed">
                    {role.summary}
                  </p>
                  <div className="flex items-start gap-2 p-3 rounded-xl bg-accent-soft/70 border border-accent/25 text-xs text-ink">
                    <Award className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                    <p className="leading-relaxed">
                      <strong className="text-accent">Preferred Certificate:</strong>{" "}
                      A certificate from EduVoxPro in {role.preferredCertification} is an added advantage in hiring.
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-border space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex flex-wrap items-center gap-3 text-ink-muted font-medium">
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-accent" />
                        {role.location}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-success" />
                        {role.experienceLevel}
                      </span>
                    </div>
                    <span className="gloss-badge-green font-mono font-bold px-3 py-1">
                      {role.compensationRange}
                    </span>
                  </div>

                  <div className="flex justify-end">
                    <Link
                      href={`/careers/${role.id}`}
                      className="gloss-btn-primary px-5 py-2.5 text-xs sm:text-sm"
                    >
                      <span>View Role &amp; Apply</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Application Process */}
      <section className="space-y-6">
        <div className="border-b border-border pb-4 space-y-1.5">
          <span className="gloss-badge-green px-3 py-1 text-[11px] font-mono font-bold uppercase tracking-[0.1em]">
            How It Works
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-ink tracking-tight">
            Application Process
          </h2>
        </div>

        <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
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
            <li key={item.step} className="gloss-card p-5 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-2xl font-extrabold text-accent">
                  {item.step}
                </span>
                <span className="gloss-badge font-mono text-[11px] font-bold uppercase tracking-wider text-ink-muted px-2.5 py-0.5">
                  {item.duration}
                </span>
              </div>
              <h3 className="text-base font-extrabold text-ink">{item.title}</h3>
              <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">
                {item.detail}
              </p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
