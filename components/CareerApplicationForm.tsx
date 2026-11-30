"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { Turnstile, type TurnstileInstance } from "@marsidev/react-turnstile";
import {
  Send,
  Upload,
  FileText,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  X,
  Mail,
} from "lucide-react";
import type { CareerRole } from "@/data/careers";
import { useAuth } from "@/context/AuthContext";
import { useData } from "@/context/DataContext";
import { supabase } from "@/lib/supabase";

const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB
const CLIENT_COOLDOWN_MS = 30_000;

interface CareerApplicationFormProps {
  role: CareerRole;
}

function sanitizeClientText(value: string, max: number): string {
  return value
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/[<>]/g, "")
    .trim()
    .slice(0, max);
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const CareerApplicationForm: React.FC<CareerApplicationFormProps> = ({
  role,
}) => {
  const { user, openAuthModal } = useAuth();
  const { addCareerApplication } = useData();
  const [fullName, setFullName] = useState(user?.fullName ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [phone, setPhone] = useState("");
  const [portfolioUrl, setPortfolioUrl] = useState("");
  const [experienceYears, setExperienceYears] = useState("2");
  const [coverLetter, setCoverLetter] = useState("");
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [honeypot, setHoneypot] = useState("");
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const lastSubmitAt = useRef<number>(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const turnstileRef = useRef<TurnstileInstance>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const file = e.target.files?.[0] ?? null;
    if (!file) {
      setResumeFile(null);
      return;
    }

    const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
    if (!["pdf", "doc", "docx"].includes(ext)) {
      setError("Only PDF, DOC, and DOCX resume files are accepted.");
      e.target.value = "";
      setResumeFile(null);
      return;
    }

    if (file.size <= 0 || file.size > MAX_FILE_BYTES) {
      setError("Resume file size must be under 5 MB.");
      e.target.value = "";
      setResumeFile(null);
      return;
    }

    setResumeFile(file);
  };

  const clearFile = () => {
    setResumeFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Honeypot trap
    if (honeypot.trim().length > 0) {
      setSubmittedRef("REF-OK");
      return;
    }

    // Client-side rate-limit cooldown
    const now = Date.now();
    if (now - lastSubmitAt.current < CLIENT_COOLDOWN_MS) {
      setError("Please wait 30 seconds before submitting another application.");
      return;
    }

    const cleanName = sanitizeClientText(fullName, 100);
    const cleanEmail = sanitizeClientText(email, 120).toLowerCase();
    const cleanPhone = sanitizeClientText(phone, 24);
    const cleanPortfolio = sanitizeClientText(portfolioUrl, 300);
    const cleanCover = coverLetter.replace(/[<>]/g, "").trim().slice(0, 3000);
    const expNum = Number.parseInt(experienceYears || "0", 10);

    if (cleanName.length < 2) {
      setError("Please enter your full name (at least 2 characters).");
      return;
    }
    if (!isValidEmail(cleanEmail)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (cleanPhone && !/^[+\d\s().-]{7,20}$/.test(cleanPhone)) {
      setError("Please enter a valid phone number.");
      return;
    }
    if (cleanPortfolio) {
      try {
        const parsed = new URL(cleanPortfolio);
        if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
          setError("Portfolio / LinkedIn URL must start with https:// or http://.");
          return;
        }
      } catch {
        setError("Please enter a valid URL for your portfolio or LinkedIn.");
        return;
      }
    }
    if (Number.isNaN(expNum) || expNum < 0 || expNum > 60) {
      setError("Please enter valid years of experience (0–60).");
      return;
    }
    if (cleanCover.length < 20) {
      setError("Please write at least 20 characters explaining your fit for this role.");
      return;
    }
    if (!resumeFile) {
      setError("Please attach your resume (PDF, DOC, or DOCX, max 5 MB).");
      return;
    }
    if (!TURNSTILE_SITE_KEY) {
      setError("Cloudflare Turnstile is not configured. Set NEXT_PUBLIC_TURNSTILE_SITE_KEY.");
      return;
    }
    if (!turnstileToken) {
      setError("Please complete the Cloudflare security verification before submitting.");
      return;
    }

    setSubmitting(true);
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session?.access_token) {
        openAuthModal("login");
        throw new Error("Please sign in to submit your application.");
      }

      const payload = new FormData();
      payload.append("roleId", role.id);
      payload.append("fullName", cleanName);
      payload.append("email", cleanEmail);
      payload.append("phone", cleanPhone);
      payload.append("portfolioUrl", cleanPortfolio);
      payload.append("experienceYears", String(expNum));
      payload.append("coverLetter", cleanCover);
      payload.append("resume", resumeFile);
      payload.append("turnstileToken", turnstileToken);
      payload.append("website", honeypot);

      const res = await fetch("/api/careers", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
        body: payload,
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Unable to submit application. Please try again.");
      }

      lastSubmitAt.current = Date.now();
      if (data.application) {
        addCareerApplication(data.application);
      } else {
        addCareerApplication({
          id: data.applicationId || `app_${Date.now()}`,
          roleId: role.id,
          roleTitle: role.title,
          status: "submitted",
          resumeFilename: resumeFile.name,
          createdAt: new Date().toISOString(),
        });
      }
      setSubmittedRef(data.applicationId || "RECEIVED");
      setFullName("");
      setEmail("");
      setPhone("");
      setPortfolioUrl("");
      setExperienceYears("2");
      setCoverLetter("");
      clearFile();
      setTurnstileToken(null);
      turnstileRef.current?.reset();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unexpected error while submitting your application."
      );
      setTurnstileToken(null);
      turnstileRef.current?.reset();
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedRef) {
    return (
      <div className="bg-canvas min-h-[60vh] flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-2xl">
          {/* Success Animation */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-success-soft border border-success/30 mb-6">
              <CheckCircle2 className="w-10 h-10 text-success" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-ink mb-3">
              Application Submitted Successfully
            </h2>
            <p className="text-lg text-ink-muted leading-relaxed">
              Thank you for applying to <span className="font-semibold text-ink">{role.title}</span>
            </p>
          </div>

          {/* Confirmation Card */}
          <div className="border border-border bg-surface rounded-2xl p-6 sm:p-8 space-y-5">
            <div className="flex items-center gap-3 p-4 bg-success-soft border border-success/30 rounded-xl">
              <Mail className="w-5 h-5 text-success shrink-0" />
              <div className="space-y-1">
                <p className="text-sm font-semibold text-success">What happens next?</p>
                <p className="text-sm text-ink-muted leading-relaxed">
                  Our hiring team will review your application and resume within <span className="font-semibold text-ink">3–5 business days</span>.
                  If your profile matches our requirements, we will reach out via email to schedule the next steps.
                </p>
              </div>
            </div>

            {/* Reference ID */}
            <div className="flex items-center justify-between p-4 bg-surface-alt border border-border rounded-xl">
              <div className="space-y-1">
                <p className="text-xs font-mono uppercase tracking-wider text-ink-muted">Application Reference ID</p>
                <p className="font-mono text-lg font-semibold text-ink">{submittedRef}</p>
              </div>
              <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-1 bg-success-soft text-success border border-success/30 rounded">
                Submitted
              </span>
            </div>

            {/* Timeline */}
            <div className="space-y-3">
              <p className="text-xs font-mono uppercase tracking-wider text-accent font-semibold">Application Timeline</p>
              <div className="space-y-3">
                {[
                  { step: "1", title: "Application Received", desc: "Your application has been securely stored in our hiring pipeline.", time: "Now" },
                  { step: "2", title: "Shortlisting", desc: "Our team reviews all applications within 15 days.", time: "Within 15 days" },
                  { step: "3", title: "Technical Interview", desc: "Shortlisted candidates are invited for a technical interview.", time: "Within 7 days of shortlisting" },
                  { step: "4", title: "HR Round", desc: "Final conversation about role, culture, and offer.", time: "Within 7 days of interview" },
                ].map((item) => (
                  <div key={item.step} className="flex items-start gap-4">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-accent-soft border border-accent/30 flex items-center justify-center">
                      <span className="font-mono text-sm font-bold text-accent">{item.step}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-ink">{item.title}</p>
                      <p className="text-xs text-ink-muted">{item.desc}</p>
                    </div>
                    <span className="text-[10px] font-mono uppercase tracking-wider text-ink-muted whitespace-nowrap">{item.time}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-border">
              <Link
                href="/dashboard"
                className="flex-1 py-3 px-4 bg-accent hover:bg-accent-hover text-accent-contrast font-semibold text-sm text-center rounded-xl border border-accent transition-colors"
              >
                View Application in Dashboard
              </Link>
              <button
                type="button"
                onClick={() => setSubmittedRef(null)}
                className="flex-1 py-3 px-4 border border-border bg-surface hover:bg-surface-alt text-sm font-semibold text-ink rounded-xl transition-colors"
              >
                Apply for Another Role
              </button>
            </div>
          </div>

          {/* Footer Note */}
          <p className="text-center text-xs text-ink-muted mt-6 max-w-md mx-auto">
            We appreciate your interest in joining EduVoxPro. Every application is reviewed by our engineering team — no automated rejections.
          </p>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="border border-border bg-surface-alt p-5 sm:p-6 space-y-4"
      noValidate
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-border">
        <div>
          <h4 className="text-sm font-semibold text-ink">
            Apply for {role.title}
          </h4>
          <p className="text-xs text-ink-muted">
            Direct encrypted upload to EduVoxPro Supabase backend
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-success bg-success-soft border border-success/30 px-2.5 py-1 self-start sm:self-auto">
          <ShieldCheck className="w-3.5 h-3.5" />
          Cloudflare Protected
        </span>
      </div>

      {/* Honeypot field — hidden from human users */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor={`website-${role.id}`}>Website</label>
        <input
          id={`website-${role.id}`}
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 p-3 border border-red-300 bg-red-50 text-red-800 text-xs"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor={`fullName-${role.id}`}
            className="block text-xs font-medium text-ink mb-1.5"
          >
            Full Name <span className="text-red-600">*</span>
          </label>
          <input
            id={`fullName-${role.id}`}
            type="text"
            required
            maxLength={100}
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Aarav Sharma"
            disabled={submitting}
            className="w-full px-3 py-2 bg-surface border border-border text-sm text-ink placeholder:text-ink-subtle focus:outline-none focus:border-accent"
          />
        </div>

        <div>
          <label
            htmlFor={`email-${role.id}`}
            className="block text-xs font-medium text-ink mb-1.5"
          >
            Email Address <span className="text-red-600">*</span>
          </label>
          <input
            id={`email-${role.id}`}
            type="email"
            required
            maxLength={120}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="aarav@example.com"
            disabled={submitting}
            className="w-full px-3 py-2 bg-surface border border-border text-sm text-ink placeholder:text-ink-subtle focus:outline-none focus:border-accent"
          />
        </div>

        <div>
          <label
            htmlFor={`phone-${role.id}`}
            className="block text-xs font-medium text-ink mb-1.5"
          >
            Phone Number
          </label>
          <input
            id={`phone-${role.id}`}
            type="tel"
            maxLength={24}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98765 43210"
            disabled={submitting}
            className="w-full px-3 py-2 bg-surface border border-border text-sm text-ink placeholder:text-ink-subtle focus:outline-none focus:border-accent"
          />
        </div>

        <div>
          <label
            htmlFor={`experience-${role.id}`}
            className="block text-xs font-medium text-ink mb-1.5"
          >
            Years of Experience <span className="text-red-600">*</span>
          </label>
          <input
            id={`experience-${role.id}`}
            type="number"
            min={0}
            max={60}
            required
            value={experienceYears}
            onChange={(e) => setExperienceYears(e.target.value)}
            disabled={submitting}
            className="w-full px-3 py-2 bg-surface border border-border text-sm text-ink focus:outline-none focus:border-accent"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor={`portfolio-${role.id}`}
          className="block text-xs font-medium text-ink mb-1.5"
        >
          GitHub / Portfolio / LinkedIn URL
        </label>
        <input
          id={`portfolio-${role.id}`}
          type="url"
          maxLength={300}
          value={portfolioUrl}
          onChange={(e) => setPortfolioUrl(e.target.value)}
          placeholder="https://github.com/username"
          disabled={submitting}
          className="w-full px-3 py-2 bg-surface border border-border text-sm text-ink placeholder:text-ink-subtle focus:outline-none focus:border-accent"
        />
      </div>

      <div>
        <label
          htmlFor={`cover-${role.id}`}
          className="block text-xs font-medium text-ink mb-1.5"
        >
          Why EduVoxPro & Relevant Work <span className="text-red-600">*</span>
        </label>
        <textarea
          id={`cover-${role.id}`}
          required
          rows={4}
          maxLength={3000}
          value={coverLetter}
          onChange={(e) => setCoverLetter(e.target.value)}
          placeholder={`Share 2–3 projects or systems you've shipped that relate to ${role.title}...`}
          disabled={submitting}
          className="w-full px-3 py-2 bg-surface border border-border text-sm text-ink placeholder:text-ink-subtle focus:outline-none focus:border-accent resize-y"
        />
      </div>

      <div>
        <label
          htmlFor={`resume-${role.id}`}
          className="block text-xs font-medium text-ink mb-1.5"
        >
          Resume / CV (PDF, DOC, DOCX — max 5 MB){" "}
          <span className="text-red-600">*</span>
        </label>

        {resumeFile ? (
          <div className="flex items-center justify-between gap-3 px-3 py-2.5 bg-surface border border-border-strong">
            <div className="flex items-center gap-2.5 min-w-0">
              <FileText className="w-4 h-4 text-accent shrink-0" />
              <div className="min-w-0">
                <p className="text-xs font-medium text-ink truncate">
                  {resumeFile.name}
                </p>
                <p className="text-[11px] font-mono text-ink-subtle">
                  {formatBytes(resumeFile.size)}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={clearFile}
              disabled={submitting}
              aria-label="Remove selected resume"
              className="p-1 text-ink-muted hover:text-ink border border-border hover:border-border-strong"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <label
            htmlFor={`resume-${role.id}`}
            className="flex items-center justify-center gap-2.5 px-4 py-4 bg-surface border border-dashed border-border-strong hover:border-accent cursor-pointer transition-colors text-xs text-ink-muted"
          >
            <Upload className="w-4 h-4 text-accent" />
            <span>
              Click to upload resume (<span className="font-mono">.pdf, .doc, .docx</span>)
            </span>
          </label>
        )}

        <input
          ref={fileInputRef}
          id={`resume-${role.id}`}
          type="file"
          accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          onChange={handleFileChange}
          disabled={submitting}
          className="sr-only"
        />
      </div>

      {/* Cloudflare Turnstile */}
      {TURNSTILE_SITE_KEY ? (
        <div className="pt-1 overflow-x-auto">
          <Turnstile
            ref={turnstileRef}
            siteKey={TURNSTILE_SITE_KEY}
            options={{ action: "career_apply", theme: "light" }}
            onSuccess={(token) => setTurnstileToken(token)}
            onExpire={() => setTurnstileToken(null)}
            onError={() => setTurnstileToken(null)}
          />
        </div>
      ) : (
        <div className="p-2.5 bg-amber-50 border border-amber-200 text-amber-800 text-xs">
          Cloudflare Turnstile is not configured. Set{" "}
          <code className="font-mono">NEXT_PUBLIC_TURNSTILE_SITE_KEY</code> to enable submissions.
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
        <p className="text-[11px] text-ink-subtle leading-relaxed">
          Protected by Cloudflare Turnstile, strict input validation, and IP rate limiting.
        </p>
        <button
          type="submit"
          disabled={submitting}
          className="px-5 py-2.5 bg-accent hover:bg-accent-hover text-accent-contrast font-semibold text-sm inline-flex items-center justify-center gap-2 border border-accent transition-colors disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
        >
          {submitting ? (
            <>
              <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              <span>Submitting...</span>
            </>
          ) : (
            <>
              <Send className="w-4 h-4" />
              <span>Submit Application</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
};
