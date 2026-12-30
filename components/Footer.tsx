"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ShieldCheck, Gift, CheckCircle2, ArrowRight } from "lucide-react";

export const Footer: React.FC = () => {
  return (
    <footer className="site-footer border-t border-border bg-surface text-ink-muted pt-14 pb-10 px-4 sm:px-6 lg:px-8 text-sm print:hidden">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
        {/* Brand Column */}
        <div className="space-y-4">
          <Link href="/" className="inline-flex items-center gap-2.5 group">
            <div className="rounded-xl p-[2px] bg-gradient-to-br from-sky-400 via-cyan-300 to-emerald-400 shadow-gloss-sm">
              <Image
                src="/eduvoxpro-mark.svg"
                alt="EduVoxPro Logo"
                width={34}
                height={34}
                className="w-8 h-8 rounded-[10px] block"
              />
            </div>
            <div className="leading-tight">
              <span className="font-extrabold text-ink text-lg tracking-tight">
                EduVox<span className="text-accent">Pro</span>
              </span>
              <p className="text-[10px] font-mono uppercase tracking-[0.12em] text-ink-subtle">
                Engineering Certifications
              </p>
            </div>
          </Link>
          <p className="text-xs text-ink-muted leading-relaxed">
            Structured, assessment-backed engineering certification tracks designed for real-world mastery and instant employer verification.
          </p>
          <div className="gloss-badge-green px-3 py-1.5 text-xs font-semibold">
            <Gift className="w-3.5 h-3.5 shrink-0" />
            <span>2 Free Certification Tracks</span>
          </div>
        </div>

        {/* Courses Column */}
        <div>
          <h4 className="font-bold text-ink text-xs tracking-[0.12em] uppercase mb-4">
            Free Certifications
          </h4>
          <ul className="space-y-2.5 text-xs">
            <li>
              <Link
                href="/learn/foundations-of-modern-web-technologies"
                className="text-ink-muted hover:text-accent transition-colors inline-flex items-center gap-2 font-medium"
              >
                <span>Modern Web Technologies</span>
                <span className="gloss-badge-green text-[10px] font-mono font-bold px-2 py-0.5">
                  FREE
                </span>
              </Link>
            </li>
            <li>
              <Link
                href="/learn/ai-prompt-engineering-ethics"
                className="text-ink-muted hover:text-accent transition-colors inline-flex items-center gap-2 font-medium"
              >
                <span>AI Prompt Engineering &amp; Ethics</span>
                <span className="gloss-badge-green text-[10px] font-mono font-bold px-2 py-0.5">
                  FREE
                </span>
              </Link>
            </li>
          </ul>

          <h4 className="font-bold text-ink text-xs tracking-[0.12em] uppercase mt-6 mb-3">
            Professional Tracks
          </h4>
          <ul className="space-y-2 text-xs">
            <li>
              <Link href="/learn/agentic-ai-developer" className="text-ink-muted hover:text-accent font-medium transition-colors">
                Agentic AI Developer (₹99)
              </Link>
            </li>
            <li>
              <Link href="/learn/generative-ai-specialist" className="text-ink-muted hover:text-accent font-medium transition-colors">
                Generative AI Specialist (₹89)
              </Link>
            </li>
            <li>
              <Link href="/learn/modern-fullstack-architect" className="text-ink-muted hover:text-accent font-medium transition-colors">
                Modern Full-Stack Architect (₹79)
              </Link>
            </li>
          </ul>
        </div>

        {/* Standards Column */}
        <div>
          <h4 className="font-bold text-ink text-xs tracking-[0.12em] uppercase mb-4">
            Learning Standards
          </h4>
          <ul className="space-y-2.5 text-xs">
            <li className="flex items-start gap-2 text-ink-muted">
              <CheckCircle2 className="w-4 h-4 text-success shrink-0 mt-0.5" />
              <span>7 to 14 structured modules per track</span>
            </li>
            <li className="flex items-start gap-2 text-ink-muted">
              <CheckCircle2 className="w-4 h-4 text-success shrink-0 mt-0.5" />
              <span>80% passing gate on every checkpoint</span>
            </li>
            <li className="flex items-start gap-2 text-ink-muted">
              <CheckCircle2 className="w-4 h-4 text-success shrink-0 mt-0.5" />
              <span>Zero hidden fees on free enrollments</span>
            </li>
            <li className="flex items-start gap-2 text-ink-muted">
              <CheckCircle2 className="w-4 h-4 text-success shrink-0 mt-0.5" />
              <span>QR-verifiable, print-ready certificates</span>
            </li>
          </ul>
        </div>

        {/* Platform Card */}
        <div>
          <h4 className="font-bold text-ink text-xs tracking-[0.12em] uppercase mb-4">
            Trusted Platform
          </h4>
          <div className="gloss-panel p-4 space-y-2.5 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-ink-subtle">Database</span>
              <span className="font-mono font-semibold text-ink">Supabase Postgres</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-ink-subtle">Security</span>
              <span className="font-mono font-semibold text-ink">Row Level Security</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-ink-subtle">Payments</span>
              <span className="font-mono font-semibold text-ink">Razorpay Checkout</span>
            </div>
            <div className="pt-3 mt-1 border-t border-border flex flex-wrap items-center gap-x-4 gap-y-2 font-semibold">
              <Link href="/courses" className="text-ink-muted hover:text-accent transition-colors">Courses</Link>
              <Link href="/services" className="text-ink-muted hover:text-accent transition-colors">Services</Link>
              <Link href="/careers" className="text-accent hover:text-accent-hover transition-colors inline-flex items-center gap-1">
                Careers <ArrowRight className="w-3 h-3" />
              </Link>
              <Link href="/about" className="text-ink-muted hover:text-accent transition-colors">About</Link>
              <Link href="/contact" className="text-ink-muted hover:text-accent transition-colors">Contact</Link>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto pt-6 border-t border-border flex flex-col sm:flex-row sm:items-center justify-between text-xs text-ink-subtle gap-4 text-center sm:text-left">
        <div>
          © {new Date().getFullYear()} EduVoxPro. Structured engineering certifications with verifiable credentials.
        </div>
        <div className="flex items-center justify-center sm:justify-end gap-2 font-semibold text-success">
          <ShieldCheck className="w-4 h-4" />
          <span>Supabase-backed verification</span>
        </div>
      </div>
    </footer>
  );
};
