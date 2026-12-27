import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CAREER_ROLES, type CareerRole } from "@/data/careers";
import { CareerRoleDetailClient } from "@/components/CareerRoleDetailClient";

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
      .join("\n")}\n\nPreferred Certificate:\nA certificate from EduVoxPro in ${role.preferredCertification} is an added advantage in hiring. It is not mandatory.`,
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

import { Code2, Cpu, PenTool, Layers, Briefcase } from "lucide-react";

export default function CareerRoleDetailPage({
  params,
}: {
  params: { roleSlug: string };
}) {
  const role = CAREER_ROLES.find((r) => r.id === params.roleSlug);
  if (!role) {
    notFound();
  }

  const jobPostingJsonLd = buildJobPostingJsonLd(role);

  return <CareerRoleDetailClient role={role} jobPostingJsonLd={jobPostingJsonLd} />;
}