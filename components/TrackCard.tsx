"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Track } from "@/data/curriculum";
import { useAuth } from "@/context/AuthContext";
import { useData } from "@/context/DataContext";
import { formatCurrency } from "@/lib/currency";
import { Clock, Layers, Award, ArrowRight, ArrowUpRight, CheckCircle2 } from "lucide-react";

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
    Beginner: "gloss-badge-green text-success",
    Intermediate: "gloss-badge-blue text-accent",
    Advanced: "gloss-badge text-ink font-semibold",
  } as const;

  // Fetch localized price on mount (backend logic preserved 100%)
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
    if (event.pointerType !== "mouse") return;
    const bounds = event.currentTarget.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    const x = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
    const y = Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height));
    event.currentTarget.style.setProperty("--card-tilt-x", `${(0.5 - y) * 5}deg`);
    event.currentTarget.style.setProperty("--card-tilt-y", `${(x - 0.5) * 5}deg`);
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
      className="gloss-card group flex flex-col justify-between min-w-0 w-full h-full"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      {/* Top glossy molded accent strip */}
      <div
        className={`h-2 w-full ${
          track.isFree
            ? "bg-gradient-to-r from-emerald-400 via-teal-400 to-sky-400"
            : "bg-gradient-to-r from-sky-500 via-cyan-400 to-emerald-400"
        }`}
        aria-hidden="true"
      />

      <div className="p-5 sm:p-6 flex flex-col flex-1 justify-between gap-5">
        <div className="space-y-4">
          {/* Badges Row */}
          <div className="flex items-start justify-between gap-2 flex-wrap">
            <span className="gloss-badge px-2.5 py-1 text-[11px] font-mono font-semibold uppercase tracking-[0.08em] text-ink-muted">
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: track.isFree ? "#10B981" : "#0284C7" }}
                aria-hidden="true"
              />
              {track.roleBadge}
            </span>
            <div className="flex items-center gap-1.5 flex-wrap">
              {track.isFree && (
                <span className="gloss-badge-green text-[11px] font-mono font-bold uppercase tracking-[0.06em] px-2.5 py-1">
                  Free
                </span>
              )}
              <span className={`text-[11px] font-semibold px-2.5 py-1 ${difficultyStyles[track.difficulty]}`}>
                {track.difficulty}
              </span>
            </div>
          </div>

          {/* Title & Tagline */}
          <div className="space-y-2">
            <h3 className="text-lg sm:text-[1.15rem] font-extrabold text-ink tracking-tight leading-snug group-hover:text-accent transition-colors break-words">
              {track.title}
            </h3>
            <p className="text-sm text-ink-muted leading-relaxed break-words">
              {track.tagline}
            </p>
          </div>

          {/* Key Meta Metrics */}
          <div className="grid grid-cols-2 gap-3 p-3 rounded-xl bg-surface-alt/80 border border-border text-xs">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-accent-soft text-accent flex items-center justify-center border border-accent/20 shrink-0">
                <Clock className="w-4 h-4" aria-hidden="true" />
              </div>
              <div className="leading-tight">
                <div className="font-mono font-bold text-ink text-sm">{track.estimatedHours}+ hrs</div>
                <div className="text-[11px] text-ink-subtle">Self-paced</div>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-success-soft text-success flex items-center justify-center border border-success/20 shrink-0">
                <Layers className="w-4 h-4" aria-hidden="true" />
              </div>
              <div className="leading-tight">
                <div className="font-mono font-bold text-ink text-sm">{track.modulesCount} Modules</div>
                <div className="text-[11px] text-ink-subtle">80% gate</div>
              </div>
            </div>
          </div>

          {/* Skills */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.08em] text-ink-subtle">
              <span>Skills covered</span>
              <span className="font-mono">{track.skillsCovered.length} total</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {visibleSkills.map((skill) => (
                <span
                  key={skill}
                  className="text-xs font-medium px-2.5 py-1 rounded-lg border border-border bg-surface text-ink-muted shadow-sm"
                >
                  {skill}
                </span>
              ))}
              {showCurriculumLink && track.skillsCovered.length > 3 && (
                <button
                  type="button"
                  className="text-xs font-bold px-2.5 py-1 rounded-lg border border-accent/30 bg-accent-soft text-accent hover:bg-accent hover:text-white transition-colors"
                  onClick={() => setShowAllSkills((showing) => !showing)}
                  aria-expanded={showAllSkills}
                >
                  {showAllSkills ? "Show less" : `+${remainingSkillCount} more`}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Footer CTA */}
        <div className="pt-4 border-t border-border space-y-3 mt-1">
          {enrolled ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-ink-muted inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-success" /> Enrolled
                </span>
                <span className="text-ink font-mono">
                  {progress.completedCount}/{progress.totalCount} ({progress.percentage}%)
                </span>
              </div>

              <div className="w-full h-2.5 rounded-full bg-surface-alt border border-border overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-sky-500 to-emerald-500 transition-all duration-500"
                  style={{ width: `${progress.percentage}%` }}
                />
              </div>

              <div className="flex items-center gap-2">
                <Link
                  href={`/learn/${track.slug}`}
                  className="gloss-btn-primary flex-1 py-2.5 px-4 text-sm"
                >
                  <span>Continue learning</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                {certificate && (
                  <Link
                    href={`/certificate/${certificate.id}`}
                    className="gloss-btn-secondary p-2.5 text-success"
                    title="View Certificate"
                  >
                    <Award className="w-5 h-5" />
                  </Link>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-[0.08em] text-ink-subtle">
                    {track.isFree ? "Enrollment Fee" : "One-time Tuition"}
                  </div>
                  <div className={`text-2xl font-extrabold font-mono tracking-tight ${track.isFree ? "text-success" : "text-ink"}`}>
                    {track.isFree ? (
                      "FREE"
                    ) : isLoadingPrice ? (
                      <span className="animate-pulse bg-surface-alt h-7 w-20 inline-block rounded-lg" />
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
                  className={`${track.isFree ? "gloss-btn-success" : "gloss-btn-primary"} py-2.5 px-5 text-sm shrink-0`}
                >
                  {enrolling ? (
                    <span className="inline-flex items-center gap-2">
                      <span className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                      <span>Enrolling…</span>
                    </span>
                  ) : isLoadingPrice ? (
                    <span className="inline-flex items-center gap-2">
                      <span className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                      <span>Loading…</span>
                    </span>
                  ) : (
                    <>
                      <span>{track.isFree ? "Start Free" : "Enroll Now"}</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>

              {showCurriculumLink && (
                <Link
                  href={`/learn/${track.slug}`}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-accent hover:text-accent-hover transition-colors"
                >
                  <span>Preview full curriculum</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
