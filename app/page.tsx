"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { TRACKS } from "@/data/curriculum";
import { TrackCard } from "@/components/TrackCard";
import {
  ArrowRight,
  ShieldCheck,
  BookOpen,
  FileCheck,
  Award,
  CheckCircle2,
  Briefcase,
  Sparkles,
  GraduationCap,
  Zap,
} from "lucide-react";

export default function HomePage() {
  const [selectedFilter, setSelectedFilter] = useState<"all" | "free" | "paid">("all");
  const totalModules = TRACKS.reduce((sum, track) => sum + track.modulesCount, 0);
  const freeTrackCount = TRACKS.filter((track) => track.isFree).length;
  const paidTrackCount = TRACKS.length - freeTrackCount;
  const moduleCounts = TRACKS.map((track) => track.modulesCount);
  const minModulesPerTrack = Math.min(...moduleCounts);
  const maxModulesPerTrack = Math.max(...moduleCounts);

  const heroCertRef = useRef<HTMLDivElement | null>(null);
  const [heroCertWidth, setHeroCertWidth] = useState(800);
  const heroCertScale = heroCertWidth / 800;

  useEffect(() => {
    const el = heroCertRef.current;
    if (!el) return;
    const update = () => setHeroCertWidth(el.clientWidth || 800);
    update();
    const ro = new ResizeObserver(() => update());
    ro.observe(el);
    window.addEventListener("resize", update);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", update);
    };
  }, []);

  const filteredTracks = TRACKS.filter((track) => {
    if (selectedFilter === "free") return track.isFree;
    if (selectedFilter === "paid") return !track.isFree;
    return true;
  });

  const scrollToCatalog = (filter: "all" | "free" | "paid") => {
    setSelectedFilter(filter);
    const el = document.getElementById("catalog");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const jsonLdData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "EducationalOrganization",
        name: "EduVoxPro",
        url: "https://www.eduvoxpro.in",
        description:
          "Structured engineering certification tracks with rigorous assessments and verifiable credentials.",
      },
      ...TRACKS.map((track) => ({
        "@type": "Course",
        name: track.title,
        description: track.description,
        url: `https://www.eduvoxpro.in/learn/${track.slug}`,
        provider: {
          "@type": "EducationalOrganization",
          name: "EduVoxPro",
          sameAs: "https://www.eduvoxpro.in",
        },
        offers: {
          "@type": "Offer",
          price: track.isFree ? "0" : track.priceINR.toString(),
          priceCurrency: "INR",
          availability: "https://schema.org/InStock",
          url: `https://www.eduvoxpro.in/learn/${track.slug}`,
        },
        educationalCredentialAwarded: {
          "@type": "EducationalOccupationalCredential",
          name: `${track.title} Certificate of Mastery`,
          credentialCategory: "Certificate",
        },
        hasCourseInstance: {
          "@type": "CourseInstance",
          courseMode: "online",
          courseWorkload: `PT${track.estimatedHours}H`,
        },
      })),
    ],
  };

  return (
    <div className="pb-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdData) }}
      />

      {/* ─── Compact Academic Trust Strip ─── */}
      <div className="bg-gradient-to-r from-sky-600 via-teal-600 to-emerald-600 text-white py-2 px-4 text-center text-xs sm:text-sm font-semibold shadow-sm">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
          <span className="inline-flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-sky-100" />
            <span>{freeTrackCount} Free Certification Tracks Open Now</span>
          </span>
          <span className="hidden sm:inline opacity-60">•</span>
          <Link
            href="/courses"
            className="underline underline-offset-4 hover:text-sky-100 font-bold"
          >
            Browse All {TRACKS.length} Tracks →
          </Link>
        </div>
      </div>

      {/* ─── Authoritative Hero Section ─── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 pb-12 sm:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left: High-Contrast Copy & CTAs */}
          <div className="lg:col-span-6 space-y-6">
            <div className="gloss-badge-green px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.1em]">
              <GraduationCap className="w-4 h-4 shrink-0" />
              <span>Structured Engineering Certifications • Self-Paced</span>
            </div>

            <div className="space-y-4">
              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-ink leading-[1.08]">
                Master Real Skills.{" "}
                <span className="text-brand-gradient">Earn Verified Credentials.</span>
              </h1>
              <p className="text-base sm:text-lg text-ink-muted leading-relaxed max-w-xl">
                Clear, role-aligned engineering tracks built around focused technical modules and an 80% mastery assessment—no endless video fluff. Start free and graduate with a QR-verifiable certificate.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                onClick={() => scrollToCatalog("all")}
                className="gloss-btn-primary px-6 py-3.5 text-sm sm:text-base"
              >
                <span>Explore All Tracks</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => scrollToCatalog("free")}
                className="gloss-btn-success px-6 py-3.5 text-sm sm:text-base"
              >
                <span>Start Free Track</span>
              </button>
            </div>

            {/* Crisp Key Trust Metrics */}
            <div className="grid grid-cols-3 gap-3 pt-4">
              <div className="gloss-panel p-3 sm:p-4 text-center">
                <div className="text-xl sm:text-2xl font-extrabold font-mono text-accent">
                  {totalModules}+
                </div>
                <div className="text-[11px] sm:text-xs font-semibold text-ink-muted mt-0.5">
                  Modules
                </div>
              </div>
              <div className="gloss-panel p-3 sm:p-4 text-center">
                <div className="text-xl sm:text-2xl font-extrabold font-mono text-success">
                  80%
                </div>
                <div className="text-[11px] sm:text-xs font-semibold text-ink-muted mt-0.5">
                  Pass Gate
                </div>
              </div>
              <div className="gloss-panel p-3 sm:p-4 text-center">
                <div className="text-xl sm:text-2xl font-extrabold font-mono text-accent">
                  {freeTrackCount}
                </div>
                <div className="text-[11px] sm:text-xs font-semibold text-ink-muted mt-0.5">
                  Free Tracks
                </div>
              </div>
            </div>
          </div>

          {/* Right: Glossy Molded Credential Preview */}
          <div className="lg:col-span-6">
            <div className="gloss-card p-3 sm:p-5">
              <div className="flex items-center justify-between gap-2 mb-3 px-1">
                <span className="text-[11px] font-mono font-bold uppercase tracking-[0.12em] text-ink-subtle">
                  Official Credential Preview
                </span>
                <span className="gloss-badge-green text-[11px] font-bold px-2.5 py-1">
                  <ShieldCheck className="w-3.5 h-3.5" /> QR Verified
                </span>
              </div>

              <div
                ref={heroCertRef}
                className="certificate-paper relative w-full aspect-[1.414/1] overflow-hidden rounded-xl bg-white border-2 border-sky-200 shadow-inner"
              >
                <div
                  className="bg-white text-[#0B2233]"
                  style={{
                    width: "800px",
                    height: "566px",
                    transform: `scale(${heroCertScale})`,
                    transformOrigin: "top left",
                  }}
                >
                  <div className="flex h-full w-full flex-col justify-between border-[3px] border-sky-500/30 p-3 box-border">
                    <div className="flex h-full w-full flex-col justify-between border border-dashed border-emerald-500/40 px-10 py-8 box-border text-center bg-gradient-to-br from-white via-[#F7FCFC] to-[#F2FBF6]">
                      {/* Header */}
                      <div className="flex flex-col gap-3">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex items-center gap-3 text-left">
                            <Image
                              src="/eduvoxpro-mark.svg"
                              alt="EduVoxPro Logo"
                              width={44}
                              height={44}
                              className="w-11 h-11 shrink-0 rounded-lg"
                            />
                            <div className="leading-tight">
                              <div className="text-[18px] font-extrabold tracking-tight text-[#0B2233]">
                                EduVox<span className="text-[#0284C7]">Pro</span>
                              </div>
                              <div className="text-[9px] font-mono uppercase tracking-[0.14em] text-[#475569] mt-1">
                                Institute of Technical Mastery
                              </div>
                            </div>
                          </div>
                          <span className="text-[9px] font-mono font-bold uppercase tracking-[0.12em] text-[#047857] border border-emerald-300 bg-emerald-50 px-3 py-1.5 rounded-full leading-none shrink-0">
                            Verifiable Credential
                          </span>
                        </div>

                        <div className="flex flex-col items-center gap-1.5 pt-1">
                          <div className="text-[31px] font-extrabold tracking-[0.14em] uppercase text-[#0B2233] leading-tight">
                            Certificate of Mastery
                          </div>
                          <p className="text-[12px] uppercase tracking-[0.14em] text-[#475569] font-semibold leading-tight">
                            This is to certify that
                          </p>
                        </div>
                      </div>

                      {/* Middle */}
                      <div className="flex flex-1 flex-col items-center justify-center gap-2.5 py-2">
                        <p className="text-[46px] font-extrabold tracking-tight text-[#0B2233] underline decoration-sky-400 underline-offset-[8px] decoration-[3px] leading-tight max-w-[700px]">
                          Alex Rivera
                        </p>
                        <p className="text-[13px] text-[#334155] leading-[1.7] max-w-[580px]">
                          has successfully completed the curriculum and met the 80% assessment requirement for
                        </p>
                        <p className="text-[18px] font-bold text-[#0284C7] border border-sky-200 bg-sky-50 px-6 py-2 rounded-xl leading-snug max-w-[640px]">
                          Agentic AI Systems Architect
                        </p>
                        <p className="text-[11px] text-[#475569] font-mono font-semibold leading-tight pt-1">
                          Sample&nbsp;&nbsp;•&nbsp;&nbsp;Modules: 10/10&nbsp;&nbsp;•&nbsp;&nbsp;Score: 94%
                        </p>
                      </div>

                      {/* Bottom */}
                      <div className="grid grid-cols-3 items-end gap-6 pt-3 border-t border-slate-200">
                        <div className="flex flex-col items-start text-left gap-1">
                          <div className="w-[160px] border-b border-slate-300 pb-1 mb-1">
                            <Image
                              src="/signature-arij.svg"
                              alt="Arij signature"
                              width={160}
                              height={40}
                              className="h-[28px] w-auto"
                            />
                          </div>
                          <div className="text-[10px] font-mono font-bold uppercase tracking-[0.06em] text-[#0B2233] leading-snug">
                            Arij Chowdhury
                          </div>
                          <div className="text-[9px] text-[#475569] leading-snug">Founder &amp; Program Director</div>
                          <div className="text-[8px] text-[#475569] leading-snug">EduVoxPro</div>
                        </div>

                        <div className="flex flex-col items-center justify-end gap-1.5 pb-1">
                          <div className="w-12 h-12 rounded-full border-2 border-emerald-400 bg-emerald-50 flex items-center justify-center">
                            <ShieldCheck className="w-6 h-6 text-[#047857]" />
                          </div>
                          <div className="text-[9px] font-mono font-bold uppercase tracking-[0.1em] text-[#047857] leading-none">
                            Verified
                          </div>
                        </div>

                        <div className="flex flex-col items-end justify-end text-right gap-1.5 pb-1">
                          <div className="p-1 bg-white border border-slate-200 rounded">
                            <img
                              src="https://api.qrserver.com/v1/create-qr-code/?size=64x64&data=https://www.eduvoxpro.in/certificate/EDV-2026-AIA-8F3K2Q"
                              alt="Sample EduVoxPro credential verification QR code"
                              className="w-[60px] h-[60px] block"
                            />
                          </div>
                          <div className="text-[9px] font-mono font-semibold text-[#334155] leading-snug">
                            ID: EDV-2026-AIA-8F3K2Q
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Certification Tracks Catalog ─── */}
      <section id="catalog" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2">
            <span className="gloss-badge-blue px-3 py-1 text-[11px] font-mono font-bold uppercase tracking-[0.1em]">
              Curriculum Catalog
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-ink">
              Popular Certification Tracks
            </h2>
            <p className="text-sm sm:text-base text-ink-muted max-w-2xl">
              {minModulesPerTrack}–{maxModulesPerTrack} module programs with mandatory 80% MCQ checkpoints and QR-verifiable certificates.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
            <button
              onClick={() => setSelectedFilter("all")}
              aria-pressed={selectedFilter === "all"}
              className={`px-4 py-2 text-sm font-bold rounded-xl transition-all ${
                selectedFilter === "all"
                  ? "gloss-btn-primary"
                  : "gloss-btn-secondary"
              }`}
            >
              All ({TRACKS.length})
            </button>
            <button
              onClick={() => setSelectedFilter("free")}
              aria-pressed={selectedFilter === "free"}
              className={`px-4 py-2 text-sm font-bold rounded-xl transition-all ${
                selectedFilter === "free"
                  ? "gloss-btn-success"
                  : "gloss-btn-secondary"
              }`}
            >
              Free ({freeTrackCount})
            </button>
            <button
              onClick={() => setSelectedFilter("paid")}
              aria-pressed={selectedFilter === "paid"}
              className={`px-4 py-2 text-sm font-bold rounded-xl transition-all ${
                selectedFilter === "paid"
                  ? "gloss-btn-primary"
                  : "gloss-btn-secondary"
              }`}
            >
              Professional ({paidTrackCount})
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {(selectedFilter === "all" ? filteredTracks.slice(0, 6) : filteredTracks).map((track) => (
            <TrackCard key={track.id} track={track} showCurriculumLink />
          ))}
        </div>

        <div className="flex justify-center pt-2">
          <Link
            href="/courses"
            className="gloss-btn-secondary px-7 py-3 text-sm sm:text-base"
          >
            <span>View Full Course Catalog</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* ─── How It Works (4-Step Pathway) ─── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-10">
          <span className="gloss-badge-green px-3 py-1 text-[11px] font-mono font-bold uppercase tracking-[0.1em]">
            Structured Pathway
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-ink">
            How You Earn Your Credential
          </h2>
          <p className="text-sm sm:text-base text-ink-muted">
            A disciplined, transparent 4-step journey built for students and working engineers.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              step: "01",
              title: "Choose a Track",
              body: "Pick a role-aligned curriculum mapped to real engineering competencies.",
              icon: BookOpen,
              tone: "accent",
            },
            {
              step: "02",
              title: "Enroll & Learn",
              body: "Start free tracks instantly or unlock professional tracks with secure checkout.",
              icon: Zap,
              tone: "success",
            },
            {
              step: "03",
              title: "Pass 80% Checkpoints",
              body: "Clear focused MCQ assessments after each module to unlock the next chapter.",
              icon: FileCheck,
              tone: "accent",
            },
            {
              step: "04",
              title: "Verify & Share",
              body: "Download your print-ready certificate with a unique public QR verification ID.",
              icon: Award,
              tone: "success",
            },
          ].map(({ step, title, body, icon: Icon, tone }) => (
            <div key={step} className="gloss-card p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center border shadow-sm ${
                    tone === "success"
                      ? "bg-success-soft text-success border-success/25"
                      : "bg-accent-soft text-accent border-accent/25"
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <span className="font-mono font-extrabold text-2xl text-ink-subtle/40">
                  {step}
                </span>
              </div>
              <h3 className="text-lg font-extrabold text-ink tracking-tight">{title}</h3>
              <p className="text-sm text-ink-muted leading-relaxed">{body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ─── Why EduVoxPro Trust Grid ─── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="gloss-panel p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-3">
            <span className="gloss-badge-blue px-3 py-1 text-[11px] font-mono font-bold uppercase tracking-[0.1em]">
              Why Students Trust Us
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-ink tracking-tight">
              Built for Serious Outcomes, Not Passive Watching
            </h2>
            <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
              Every EduVoxPro track gives you structured documentation, real architectural patterns, and verified proof employers can check in seconds.
            </p>
          </div>
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { title: "Zero-Fluff Reading First", desc: "Learn faster with concise engineering docs, code snippets, and architecture diagrams." },
              { title: "Strict 80% Mastery Gate", desc: "Every certificate actually means something because learners earn every module unlock." },
              { title: "Accessible Local Pricing", desc: "2 tracks are completely free; professional tracks use PPP-adjusted regional pricing." },
              { title: "Instant Public Verification", desc: "Every certificate carries a Supabase-backed ID and QR code recruiters can validate." },
            ].map((item) => (
              <div key={item.title} className="gloss-card p-4 sm:p-5 space-y-1.5">
                <div className="flex items-center gap-2 text-ink font-bold text-sm">
                  <CheckCircle2 className="w-4 h-4 text-success shrink-0" />
                  <span>{item.title}</span>
                </div>
                <p className="text-xs sm:text-sm text-ink-muted leading-relaxed pl-6">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Careers CTA Banner ─── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-8">
        <div className="gloss-card p-6 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6 border-2 border-sky-200/80 bg-gradient-to-r from-sky-500/10 via-teal-500/10 to-emerald-500/10">
          <div className="space-y-2 max-w-2xl">
            <div className="gloss-badge-blue px-3 py-1 text-[11px] font-mono font-bold uppercase tracking-[0.1em]">
              <Briefcase className="w-3.5 h-3.5" /> We&apos;re Hiring
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-ink tracking-tight">
              Launch Your Career with EduVoxPro
            </h2>
            <p className="text-sm sm:text-base text-ink-muted">
              Explore remote fresher-to-2-year roles in Frontend, Agentic AI, Content Writing, and Technical Leadership (₹6L–₹10L LPA).
            </p>
          </div>
          <Link href="/careers" className="gloss-btn-primary px-6 py-3.5 text-sm sm:text-base shrink-0">
            <span>View Open Roles</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
