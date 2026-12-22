"use client";

import React, { useState } from "react";
import Link from "next/link";
import { TRACKS } from "@/data/curriculum";
import { useAuth } from "@/context/AuthContext";
import { useData } from "@/context/DataContext";
import {
  Award,
  BookOpen,
  CheckCircle2,
  ArrowRight,
  Share2,
  Gift,
  Zap,
  Sparkles,
  Briefcase,
  FileText,
  X,
} from "lucide-react";

export default function DashboardPage() {
  const { user, openAuthModal } = useAuth();
  const {
    enrollments,
    certificates,
    careerApplications,
    getTrackProgress,
    withdrawCareerApplication,
  } = useData();
  const [activeTab, setActiveTab] = useState<"tracks" | "certificates" | "applications">("tracks");

  const handleWithdraw = async (applicationId: string) => {
    if (!confirm("Are you sure you want to withdraw this application? This action cannot be undone.")) {
      return;
    }
    try {
      await withdrawCareerApplication(applicationId);
      alert("Application withdrawn successfully.");
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to withdraw application.");
    }
  };

  if (!user) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <section className="gloss-card max-w-xl mx-auto p-8 sm:p-12 text-center space-y-5">
          <span className="gloss-badge-blue px-3 py-1 text-[11px] font-mono font-bold uppercase tracking-[0.12em]">
            Student Space
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-ink tracking-tight">
            Pick up where you left off.
          </h1>
          <p className="text-sm sm:text-base text-ink-muted">
            Sign in to view your enrolled tracks, module progress, earned certificates, and job applications.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button onClick={() => openAuthModal("login")} className="gloss-btn-primary px-6 py-3 text-sm">
              Sign in
            </button>
            <Link href="/courses" className="gloss-btn-secondary px-6 py-3 text-sm">
              <span>Browse courses</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </div>
    );
  }

  const enrolledTrackObjects = TRACKS.filter((track) =>
    enrollments.some((e) => e.trackId === track.id)
  );

  const totalCompletedModules = enrolledTrackObjects.reduce((acc, track) => {
    return acc + getTrackProgress(track.id).completedCount;
  }, 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8 min-h-[80vh]">
      {/* Profile & KPI Banner */}
      <div className="gloss-card p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="flex items-center gap-4 min-w-0">
          <div className="w-14 h-14 sm:w-16 sm:h-16 shrink-0 rounded-2xl bg-gradient-to-br from-sky-500 to-emerald-500 p-[2px] shadow-gloss-sm">
            <div className="w-full h-full bg-surface rounded-[14px] flex items-center justify-center font-extrabold text-xl sm:text-2xl text-accent">
              {user?.fullName ? user.fullName[0].toUpperCase() : "A"}
            </div>
          </div>
          <div className="min-w-0 space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-ink tracking-tight break-words">
                {user?.fullName || "Student"}
              </h1>
              <span className="gloss-badge-green text-[10px] font-mono uppercase px-2.5 py-0.5 font-bold">
                Verified Student
              </span>
            </div>
            <p className="text-xs sm:text-sm text-ink-subtle font-mono break-all">
              {user?.email}
            </p>
          </div>
        </div>

        {/* KPI Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 shrink-0">
          <div className="gloss-panel px-4 py-3 text-center">
            <div className="text-2xl font-extrabold text-ink font-mono">{enrolledTrackObjects.length}</div>
            <div className="text-[11px] text-ink-subtle font-bold uppercase tracking-wider">Enrolled</div>
          </div>
          <div className="gloss-panel px-4 py-3 text-center">
            <div className="text-2xl font-extrabold text-accent font-mono">{totalCompletedModules}</div>
            <div className="text-[11px] text-ink-subtle font-bold uppercase tracking-wider">Mastered</div>
          </div>
          <div className="gloss-panel px-4 py-3 text-center">
            <div className="text-2xl font-extrabold text-success font-mono">{certificates.length}</div>
            <div className="text-[11px] text-ink-subtle font-bold uppercase tracking-wider">Certificates</div>
          </div>
          <div className="gloss-panel px-4 py-3 text-center">
            <div className="text-2xl font-extrabold text-accent font-mono">{careerApplications.length}</div>
            <div className="text-[11px] text-ink-subtle font-bold uppercase tracking-wider">Applied</div>
          </div>
        </div>
      </div>

      {/* Tabs Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border pb-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setActiveTab("tracks")}
            className={`px-4 py-2 text-xs sm:text-sm font-bold inline-flex items-center gap-2 rounded-xl ${
              activeTab === "tracks" ? "gloss-btn-primary" : "gloss-btn-secondary"
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Enrolled Tracks ({enrolledTrackObjects.length})</span>
          </button>

          <button
            onClick={() => setActiveTab("certificates")}
            className={`px-4 py-2 text-xs sm:text-sm font-bold inline-flex items-center gap-2 rounded-xl ${
              activeTab === "certificates" ? "gloss-btn-success" : "gloss-btn-secondary"
            }`}
          >
            <Award className="w-4 h-4" />
            <span>My Certificates ({certificates.length})</span>
          </button>

          <button
            onClick={() => setActiveTab("applications")}
            className={`px-4 py-2 text-xs sm:text-sm font-bold inline-flex items-center gap-2 rounded-xl ${
              activeTab === "applications" ? "gloss-btn-primary" : "gloss-btn-secondary"
            }`}
          >
            <Briefcase className="w-4 h-4" />
            <span>Job Applications ({careerApplications.length})</span>
          </button>
        </div>

        <Link
          href="/courses"
          className="text-xs sm:text-sm font-bold text-accent hover:underline inline-flex items-center gap-1"
        >
          <span>Browse More Tracks</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Tab 1: Enrolled Tracks */}
      {activeTab === "tracks" && (
        <div className="space-y-6">
          {enrolledTrackObjects.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {enrolledTrackObjects.map((track) => {
                const progress = getTrackProgress(track.id);
                const cert = certificates.find((c) => c.trackId === track.id);
                const isFinished = progress.percentage === 100;

                return (
                  <div key={track.id} className="gloss-card flex flex-col justify-between">
                    <div
                      className={`h-1.5 w-full ${
                        isFinished
                          ? "bg-gradient-to-r from-emerald-500 to-teal-400"
                          : "bg-gradient-to-r from-sky-500 to-emerald-400"
                      }`}
                    />
                    <div className="p-6 flex flex-col flex-1 justify-between gap-5">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <span className="gloss-badge px-2.5 py-1 text-[11px] font-mono uppercase font-bold tracking-wider text-ink-muted">
                            {track.roleBadge}
                          </span>
                          {isFinished ? (
                            <span className="gloss-badge-green px-2.5 py-1 text-[11px] font-bold">
                              <CheckCircle2 className="w-3.5 h-3.5" /> Track Complete
                            </span>
                          ) : track.isFree ? (
                            <span className="gloss-badge-green px-2.5 py-1 text-[10px] font-mono font-bold">
                              Free Track
                            </span>
                          ) : (
                            <span className="text-xs text-ink-subtle font-mono font-semibold">
                              {track.estimatedHours}+ Hours
                            </span>
                          )}
                        </div>

                        <h3 className="text-xl font-extrabold text-ink tracking-tight">
                          {track.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-ink-muted line-clamp-2">
                          {track.tagline}
                        </p>
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-xs font-semibold">
                          <span className="text-ink-muted">Mastery Progress</span>
                          <span className="text-accent font-mono font-bold">
                            {progress.completedCount}/{progress.totalCount} ({progress.percentage}%)
                          </span>
                        </div>
                        <div className="w-full h-2.5 rounded-full bg-surface-alt overflow-hidden border border-border">
                          <div
                            className="h-full bg-gradient-to-r from-sky-500 to-emerald-500 rounded-full transition-all duration-500"
                            style={{ width: `${progress.percentage}%` }}
                          />
                        </div>
                      </div>

                      <div className="pt-4 border-t border-border flex flex-col sm:flex-row sm:items-center gap-3">
                        <Link
                          href={`/learn/${track.slug}`}
                          className="gloss-btn-primary flex-1 py-2.5 px-4 text-xs sm:text-sm"
                        >
                          <span>{isFinished ? "Review Curriculum" : "Continue Learning"}</span>
                          <ArrowRight className="w-4 h-4" />
                        </Link>

                        {cert && (
                          <Link
                            href={`/certificate/${cert.id}`}
                            className="gloss-btn-success py-2.5 px-4 text-xs sm:text-sm"
                          >
                            <Award className="w-4 h-4" />
                            <span>Certificate</span>
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="gloss-panel p-12 text-center space-y-4">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-accent-soft text-accent border border-accent/25 flex items-center justify-center shadow-sm">
                <BookOpen className="w-7 h-7" />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-extrabold text-ink">No Enrolled Tracks Yet</h3>
                <p className="text-xs sm:text-sm text-ink-muted max-w-md mx-auto">
                  Get started immediately with our two 100% free certification tracks or explore professional programs.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                <Link
                  href="/learn/foundations-of-modern-web-technologies"
                  className="gloss-btn-success px-5 py-2.5 text-xs sm:text-sm"
                >
                  <Gift className="w-4 h-4" />
                  <span>Start Free: Web Technologies</span>
                </Link>
                <Link href="/courses" className="gloss-btn-secondary px-5 py-2.5 text-xs sm:text-sm">
                  <Zap className="w-4 h-4" />
                  <span>Browse All Tracks</span>
                </Link>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab 2: My Certificates */}
      {activeTab === "certificates" && (
        <div className="space-y-6">
          {certificates.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {certificates.map((cert) => (
                <div key={cert.id} className="gloss-card flex flex-col justify-between">
                  <div className="h-1.5 w-full bg-gradient-to-r from-emerald-400 to-sky-400" />
                  <div className="p-6 flex flex-col flex-1 justify-between gap-5">
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <span className="gloss-badge-green text-[10px] font-mono uppercase px-2.5 py-0.5 font-bold">
                          Verified Credential
                        </span>
                        <span className="text-xs font-mono text-ink-subtle font-semibold">
                          {cert.issueDate}
                        </span>
                      </div>

                      <h3 className="text-xl font-extrabold text-ink tracking-tight">
                        {cert.trackTitle}
                      </h3>

                      <div className="text-xs font-mono text-accent font-semibold break-all">
                        ID: {cert.verificationId}
                      </div>

                      <p className="text-xs sm:text-sm text-ink-muted leading-relaxed pt-1">
                        Awarded to <strong className="text-ink">{cert.studentName}</strong> with an average mastery score of <strong className="text-success font-mono">{cert.scoreAverage}%</strong>.
                      </p>
                    </div>

                    <div className="pt-4 border-t border-border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                      <Link
                        href={`/certificate/${cert.id}`}
                        className="gloss-btn-success py-2.5 px-4 text-xs sm:text-sm"
                      >
                        <Award className="w-4 h-4" />
                        <span>View &amp; Print Certificate</span>
                      </Link>

                      <a
                        href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(`https://www.eduvoxpro.in/certificate/${cert.verificationId}`)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="gloss-btn-secondary py-2.5 px-3.5 text-xs"
                        title="Share to LinkedIn"
                      >
                        <Share2 className="w-4 h-4 text-accent" />
                        <span>LinkedIn</span>
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="gloss-panel p-12 text-center space-y-4">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-success-soft text-success border border-success/25 flex items-center justify-center shadow-sm">
                <Award className="w-7 h-7" />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-extrabold text-ink">No Certificates Earned Yet</h3>
                <p className="text-xs sm:text-sm text-ink-muted max-w-md mx-auto">
                  Complete all modules in an enrolled track and pass each module&apos;s 5-question MCQ checkpoint with ≥80% to generate your verifiable credential.
                </p>
              </div>
              {enrolledTrackObjects.length > 0 && (
                <Link
                  href={`/learn/${enrolledTrackObjects[0].slug}`}
                  className="gloss-btn-primary px-6 py-2.5 text-xs sm:text-sm"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Resume Learning</span>
                </Link>
              )}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Job Applications */}
      {activeTab === "applications" && (
        <div className="space-y-6">
          {careerApplications.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {careerApplications.map((app) => (
                <div key={app.id} className="gloss-card flex flex-col justify-between">
                  <div className="h-1.5 w-full bg-gradient-to-r from-sky-500 to-emerald-400" />
                  <div className="p-6 flex flex-col flex-1 justify-between gap-5">
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <span className="gloss-badge-green text-[10px] font-mono uppercase px-2.5 py-0.5 font-bold">
                          <CheckCircle2 className="w-3 h-3" />
                          Applied · {app.status}
                        </span>
                        <span className="text-xs font-mono text-ink-subtle font-semibold">
                          {new Date(app.createdAt).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </span>
                      </div>

                      <h3 className="text-xl font-extrabold text-ink">{app.roleTitle}</h3>

                      <p className="text-xs sm:text-sm font-semibold text-accent">
                        You applied for this job.
                      </p>

                      <div className="pt-1 space-y-1 text-xs text-ink-muted">
                        <div className="flex items-center gap-1.5">
                          <FileText className="w-3.5 h-3.5 text-ink-subtle shrink-0" />
                          <span className="truncate">Resume: {app.resumeFilename}</span>
                        </div>
                        <div className="font-mono text-[11px] text-ink-subtle break-all">
                          Ref ID: {app.id}
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-border flex items-center justify-between gap-3">
                      <Link
                        href={`/careers/${app.roleId}`}
                        className="gloss-btn-secondary py-2 px-4 text-xs"
                      >
                        <span>View Role Details</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                      <button
                        onClick={() => handleWithdraw(app.id)}
                        disabled={app.status !== "submitted"}
                        className="py-2 px-4 rounded-xl border border-red-300 bg-red-50 hover:bg-red-100 text-red-700 font-bold text-xs inline-flex items-center gap-1.5 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Withdraw</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="gloss-panel p-12 text-center space-y-4">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-accent-soft text-accent border border-accent/25 flex items-center justify-center shadow-sm">
                <Briefcase className="w-7 h-7" />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-extrabold text-ink">No Job Applications Yet</h3>
                <p className="text-xs sm:text-sm text-ink-muted max-w-md mx-auto">
                  Explore open remote engineering and content roles at EduVoxPro and track your submitted applications here.
                </p>
              </div>
              <Link href="/careers" className="gloss-btn-primary px-6 py-2.5 text-xs sm:text-sm">
                <Briefcase className="w-4 h-4" />
                <span>Browse Open Roles</span>
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
