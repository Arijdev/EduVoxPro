"use client";

import Link from "next/link";
import { TRACKS } from "@/data/curriculum";
import {
  BookOpen,
  Users,
  Globe,
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
  Gift,
  Download,
  Award,
  Layers,
} from "lucide-react";

export default function AboutPage() {
  const totalModules = TRACKS.reduce((sum, track) => sum + track.modulesCount, 0);
  const freeTrackCount = TRACKS.filter((track) => track.isFree).length;
  const moduleCounts = TRACKS.map((track) => track.modulesCount);
  const minModulesPerTrack = Math.min(...moduleCounts);
  const maxModulesPerTrack = Math.max(...moduleCounts);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-10 pb-20 space-y-14">
      {/* Compact Authoritative Header */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-border pb-6">
        <div className="space-y-2 max-w-2xl">
          <span className="gloss-badge-green px-3 py-1 text-[11px] font-mono font-bold uppercase tracking-[0.1em]">
            About EduVoxPro
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-ink tracking-tight leading-tight">
            Education for Mastery.{" "}
            <span className="text-brand-gradient">Credentials for Proof.</span>
          </h1>
        </div>
        <Link href="/courses" className="gloss-btn-primary px-5 py-2.5 text-sm shrink-0">
          <BookOpen className="w-4 h-4" aria-hidden="true" />
          <span>Explore Courses</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </header>

      {/* Mission & Approach */}
      <section className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
        <div className="space-y-5">
          <span className="gloss-badge-blue px-3 py-1 text-[11px] font-mono font-bold uppercase tracking-[0.1em]">
            Our Philosophy
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-ink tracking-tight">
            Mastery Over Memorization
          </h2>
          <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
            Most platforms teach you to passively watch videos. EduVoxPro teaches you to read, write,
            and reason like an engineer. Every track is built around focused documentation, architectural
            schematics, and real code patterns you can immediately ship.
          </p>
          <ul className="space-y-3">
            <li className="flex items-start gap-2.5 text-sm text-ink-muted">
              <CheckCircle2 className="w-4 h-4 text-success shrink-0 mt-0.5" />
              <span>{minModulesPerTrack}–{maxModulesPerTrack} structured modules per certification track ({totalModules}+ total modules)</span>
            </li>
            <li className="flex items-start gap-2.5 text-sm text-ink-muted">
              <CheckCircle2 className="w-4 h-4 text-success shrink-0 mt-0.5" />
              <span>5 MCQs per module with a strict 80% progression gate</span>
            </li>
            <li className="flex items-start gap-2.5 text-sm text-ink-muted">
              <CheckCircle2 className="w-4 h-4 text-success shrink-0 mt-0.5" />
              <span>Transparent, PPP-adjusted regional pricing via Razorpay Checkout</span>
            </li>
          </ul>
        </div>

        <div className="gloss-panel p-6 sm:p-8 space-y-4">
          {[
            {
              icon: Globe,
              tone: "blue",
              title: "Global Accessibility",
              desc: "Learn from anywhere, on any device, completely self-paced with no cohort pressure.",
            },
            {
              icon: ShieldCheck,
              tone: "green",
              title: "QR-Verifiable Credentials",
              desc: "Every certificate carries a unique Supabase-backed verification ID and public verification link.",
            },
            {
              icon: Users,
              tone: "blue",
              title: "Practitioner-Built Curricula",
              desc: "Tracks authored around real production engineering workflows and modern AI stacks.",
            },
          ].map(({ icon: Icon, tone, title, desc }) => (
            <div key={title} className="gloss-card p-4 flex items-start gap-4">
              <div
                className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 border ${
                  tone === "green"
                    ? "bg-success-soft text-success border-success/25"
                    : "bg-accent-soft text-accent border-accent/25"
                }`}
              >
                <Icon className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <div className="font-extrabold text-ink text-sm sm:text-base">{title}</div>
                <div className="text-xs sm:text-sm text-ink-muted leading-relaxed">{desc}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Value Props Strip */}
      <section className="grid sm:grid-cols-3 gap-6">
        <div className="gloss-card p-6 space-y-3">
          <div className="w-10 h-10 rounded-xl bg-success-soft text-success border border-success/25 flex items-center justify-center">
            <Gift className="w-5 h-5" />
          </div>
          <h3 className="text-lg font-extrabold text-ink">
            {freeTrackCount} Free Tracks
          </h3>
          <p className="text-sm text-ink-muted leading-relaxed">
            Foundations of Modern Web Technologies and AI Prompt Engineering &amp; Ethics are 100% free from enrollment to certificate.
          </p>
        </div>

        <div className="gloss-card p-6 space-y-3">
          <div className="w-10 h-10 rounded-xl bg-accent-soft text-accent border border-accent/25 flex items-center justify-center">
            <Award className="w-5 h-5" />
          </div>
          <h3 className="text-lg font-extrabold text-ink">80% Mastery Standard</h3>
          <p className="text-sm text-ink-muted leading-relaxed">
            No participation trophies—unlock every next chapter by proving real understanding at each checkpoint.
          </p>
        </div>

        <div className="gloss-card p-6 space-y-3">
          <div className="w-10 h-10 rounded-xl bg-success-soft text-success border border-success/25 flex items-center justify-center">
            <Download className="w-5 h-5" />
          </div>
          <h3 className="text-lg font-extrabold text-ink">Print-Ready Certificates</h3>
          <p className="text-sm text-ink-muted leading-relaxed">
            Download clean, high-resolution credentials designed for resumes, portfolios, and LinkedIn sharing.
          </p>
        </div>
      </section>

      {/* Web & App Development Services */}
      <section className="gloss-panel p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <span className="gloss-badge-blue px-3 py-1 text-[11px] font-mono font-bold uppercase tracking-[0.1em]">
            <Layers className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Client Solutions</span>
          </span>
          <h2 className="text-2xl font-extrabold text-ink tracking-tight">
            Web &amp; App Development Services
          </h2>
          <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
            Beyond engineering certifications, EduVoxPro builds responsive landing pages, business websites,
            e-commerce stores, and custom web and mobile applications with transparent starting prices.
          </p>
        </div>
        <Link href="/services" className="gloss-btn-secondary px-5 py-2.5 text-sm shrink-0 self-start md:self-auto">
          <span>View Services &amp; Pricing</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </section>

      {/* CTA Banner */}
      <section className="gloss-card p-8 sm:p-10 text-center space-y-4">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-ink tracking-tight">
          Ready to prove your engineering mastery?
        </h2>
        <p className="text-sm sm:text-base text-ink-muted max-w-xl mx-auto">
          Start with a free certification track today and earn your first verifiable credential.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link href="/courses" className="gloss-btn-primary px-6 py-3 text-sm">
            <span>Browse All Tracks</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link href="/careers" className="gloss-btn-secondary px-6 py-3 text-sm">
            Explore Careers
          </Link>
        </div>
      </section>
    </div>
  );
}
