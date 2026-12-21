"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Track } from "@/data/curriculum";
import { useAuth } from "@/context/AuthContext";
import { useData } from "@/context/DataContext";
import { formatCurrency } from "@/lib/currency";
import { Clock, Layers, Award, ArrowRight, ArrowUpRight } from "lucide-react";

interface TrackCardProps {
  track: Track;
  showCurriculumLink?: boolean;
}

export const TrackCard: React.FC<TrackCardProps> = ({
  track,
  showCurriculumLink = false,
}) => {
  const { user, openAuthModal } = useAuth();
  const { isEnrolled, getTrackProgress, getCertificateByTrackId, enrollTrack } = useData();
  const router = useRouter();
  const [enrolling, setEnrolling] = useState(false);
  const [localizedPrice, setLocalizedPrice] = useState<{
    displayPrice: string;
    currency: string;
    symbol: string;
  } | null>(null);
  const [isLoadingPrice, setIsLoadingPrice] = useState(true);
  const [showAllSkills, setShowAllSkills] = useState(false);

  const difficultyStyles = {
    Beginner: "text-success border-success/30 bg-success-soft",
    Intermediate: "text-accent border-accent/30 bg-accent-soft",
    Advanced: "text-ink border-border-strong bg-surface-alt",
  } as const;

  // Fetch localized price on mount
  useEffect(() => {
    const fetchLocalizedPrice = async () => {
      if (!track || track.isFree) {
        setLocalizedPrice(null);
        setIsLoadingPrice(false);
        return;
      }
      try {
        const res = await fetch(`/api/localized-price?trackId=${track.id}`);
        if (res.ok) {
          const data = await res.json();
          if (!data.free) {
            setLocalizedPrice({
              displayPrice: data.displayPrice,
              currency: data.currency,
              symbol: data.symbol,
            });
          }
        }
      } catch (err) {
        console.error("Failed to fetch localized price:", err);
      } finally {
        setIsLoadingPrice(false);
      }
    };
    fetchLocalizedPrice();
  }, [track]);

  const enrolled = isEnrolled(track.id);
  const progress = getTrackProgress(track.id);
  const certificate = getCertificateByTrackId(track.id);
  const visibleSkills = showCurriculumLink && !showAllSkills
    ? track.skillsCovered.slice(0, 3)
    : track.skillsCovered;
  const remainingSkillCount = track.skillsCovered.length - visibleSkills.length;

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!showCurriculumLink || event.pointerType !== "mouse") return;

    const bounds = event.currentTarget.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;

    const x = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
    const y = Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height));
    event.currentTarget.style.setProperty("--card-tilt-x", `${(0.5 - y) * 7}deg`);
    event.currentTarget.style.setProperty("--card-tilt-y", `${(x - 0.5) * 7}deg`);
    event.currentTarget.style.setProperty("--card-glow-x", `${x * 100}%`);
    event.currentTarget.style.setProperty("--card-glow-y", `${y * 100}%`);
  };

  const handlePointerLeave = (event: React.PointerEvent<HTMLDivElement>) => {
    event.currentTarget.style.removeProperty("--card-tilt-x");
    event.currentTarget.style.removeProperty("--card-tilt-y");
    event.currentTarget.style.removeProperty("--card-glow-x");
    event.currentTarget.style.removeProperty("--card-glow-y");
  };

  const handleEnroll = async () => {
    if (!user) {
      openAuthModal("signup");
      return;
    }

    if (track.isFree || track.priceINR === 0) {
      setEnrolling(true);
      try {
        await enrollTrack(track, "100%_FREE_ENROLLMENT");
      } finally {
        setEnrolling(false);
      }
      return;
    }

    router.push(`/checkout/${track.slug}`);
  };

  return (
    <div
      className="course-card group border border-border bg-surface p-5 sm:p-6 flex flex-col justify-between min-w-0 w-full transition-colors duration-200 hover:border-border-strong"
      onPointerMove={showCurriculumLink ? handlePointerMove : undefined}
      onPointerLeave={showCurriculumLink ? handlePointerLeave : undefined}
    >
      <span
        className="course-card-accent"
        style={{ backgroundColor: track.colorTheme.accent }}
        aria-hidden="true"
      />

      <div className="course-card-content space-y-5">
        <div className="course-card-topline flex items-start justify-between gap-3 flex-wrap">
          <span className="course-card-role-badge text-[11px] font-mono font-medium uppercase tracking-[0.12em] px-2 py-1 border border-border text-ink-muted bg-surface-alt">
            <span
              className="course-card-role-dot"
              style={{ backgroundColor: track.colorTheme.accent }}
              aria-hidden="true"
            />
            {track.roleBadge}
          </span>
          <div className="course-card-badges flex items-center gap-1.5">
            {track.isFree && (
              <span className="course-card-free-badge text-[11px] font-mono font-medium uppercase tracking-[0.08em] px-2 py-1 border border-success/30 bg-success-soft text-success">
                Free
              </span>
            )}
            <span className={`course-card-level-badge text-[11px] font-medium px-2 py-1 border ${difficultyStyles[track.difficulty]}`}>
              {track.difficulty}
            </span>
          </div>
        </div>

        <div className="course-card-title-block space-y-2">
          <h3 className="text-lg font-semibold text-ink tracking-tight leading-snug group-hover:text-accent transition-colors break-words">
            {track.title}
          </h3>
          <p className="text-sm text-ink-muted leading-relaxed break-words">
            {track.tagline}
          </p>
        </div>

        <div className="course-card-meta grid grid-cols-2 gap-3 py-3 border-y border-border text-xs text-ink-muted">
          <div className="course-card-meta-item flex items-center gap-2">
            <span className="course-card-meta-icon"><Clock className="w-3.5 h-3.5" aria-hidden="true" /></span>
            <span className="course-card-meta-copy flex flex-col leading-tight">
              <strong className="font-mono text-ink">{track.estimatedHours}+</strong>
              <small className="text-[10px] text-ink-subtle">hours</small>
            </span>
          </div>
          <div className="course-card-meta-item flex items-center gap-2">
            <span className="course-card-meta-icon"><Layers className="w-3.5 h-3.5" aria-hidden="true" /></span>
            <span className="course-card-meta-copy flex flex-col leading-tight">
              <strong className="font-mono text-ink">{track.modulesCount}</strong>
              <small className="text-[10px] text-ink-subtle">modules</small>
            </span>
          </div>
        </div>

        <div className="course-card-skills">
          <div className="course-card-section-heading text-[11px] font-mono uppercase tracking-[0.12em] text-ink-subtle">
            <span>Skills you&apos;ll build</span>
            <span>{track.skillsCovered.length} skills</span>
          </div>
          <div className="course-card-skill-list flex flex-wrap gap-1.5">
            {visibleSkills.map((skill) => (
              <span
                key={skill}
                className="course-card-skill-chip text-xs px-2 py-1 border border-border bg-surface-alt text-ink-muted"
              >
                {skill}
              </span>
            ))}
            {showCurriculumLink && track.skillsCovered.length > 3 && (
              <button
                type="button"
                className="course-card-skill-toggle"
                onClick={() => setShowAllSkills((showing) => !showing)}
                aria-expanded={showAllSkills}
                aria-label={
                  showAllSkills
                    ? "Show fewer skills"
                    : `Show ${remainingSkillCount} more skills`
                }
              >
                {showAllSkills ? "Show less" : `+${remainingSkillCount} more`}
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="course-card-footer pt-6 mt-6 border-t border-border space-y-3">
        {enrolled ? (
          <div className="course-card-progress space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="text-ink-muted">Progress</span>
              <span className="text-ink font-mono">
                {progress.completedCount}/{progress.totalCount} ({progress.percentage}%)
              </span>
            </div>

            <div className="w-full h-2 bg-surface-alt border border-border">
              <div
                className="h-full bg-accent transition-all duration-300"
                style={{ width: `${progress.percentage}%` }}
              />
            </div>

            <div className="flex items-center gap-2">
              <Link
                href={`/learn/${track.slug}`}
                className="flex-1 py-2.5 px-4 bg-accent hover:bg-accent-hover text-accent-contrast font-semibold text-sm text-center inline-flex items-center justify-center gap-2 border border-accent transition-colors"
              >
                <span>Continue learning</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              {certificate && (
                <Link
                  href={`/certificate/${certificate.id}`}
                  className="p-2.5 border border-border bg-surface hover:border-border-strong text-ink transition-colors"
                  title="View Certificate"
                >
                  <Award className="w-4 h-4" />
                </Link>
              )}
            </div>
          </div>
        ) : (
          <div className="course-card-enrollment">
            <div className="course-card-enroll-row flex flex-wrap items-end justify-between gap-3">
              <div className="course-card-price space-y-0.5">
                <div className="text-[11px] text-ink-subtle uppercase font-mono tracking-[0.12em]">
                  {track.isFree ? "Enrollment" : "Tuition"}
                </div>
                <div className="text-xl font-semibold font-mono text-ink">
                  {track.isFree ? (
                    "Free"
                  ) : isLoadingPrice ? (
                    <span className="animate-pulse bg-slate-200 h-8 w-20 inline-block rounded" />
                  ) : localizedPrice ? (
                    localizedPrice.displayPrice
                  ) : (
                    formatCurrency(track.priceINR, "INR")
                  )}
                </div>
              </div>

              <button
                onClick={handleEnroll}
                disabled={enrolling || isLoadingPrice}
                className="course-card-enroll-button py-2.5 px-4 bg-accent hover:bg-accent-hover text-accent-contrast font-semibold text-sm inline-flex items-center gap-2 border border-accent transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {enrolling ? (
                  <span className="inline-flex items-center gap-2">
                    <span className="w-3.5 h-3.5 border-2 border-accent-contrast/30 border-t-accent-contrast rounded-full animate-spin" />
                    <span>Enrolling…</span>
                  </span>
                ) : isLoadingPrice ? (
                  <span className="inline-flex items-center gap-2">
                    <span className="w-3.5 h-3.5 border-2 border-accent-contrast/30 border-t-accent-contrast rounded-full animate-spin" />
                    <span>Loading price…</span>
                  </span>
                ) : (
                  <span>{track.isFree ? "Enroll free" : "Enroll"}</span>
                )}
              </button>
            </div>

            {showCurriculumLink && (
              <Link href={`/learn/${track.slug}`} className="course-card-preview-link">
                <span>Preview curriculum</span>
                <ArrowUpRight aria-hidden="true" />
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  );
};