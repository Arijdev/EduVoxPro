"use client";

import { useState } from "react";
import Link from "next/link";
import { TRACKS } from "@/data/curriculum";
import { TrackCard } from "@/components/TrackCard";
import {
  Search,
  SlidersHorizontal,
  X,
  BookOpen,
  RotateCcw,
} from "lucide-react";

type CatalogFilter = "all" | "free" | "paid";
type DifficultyFilter = "all" | "Beginner" | "Intermediate" | "Advanced";
type CatalogSort = "recommended" | "shortest" | "modules" | "price-low" | "price-high";

export default function CoursesPage() {
  const [selectedFilter, setSelectedFilter] = useState<CatalogFilter>("all");
  const [selectedDifficulty, setSelectedDifficulty] = useState<DifficultyFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<CatalogSort>("recommended");

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const matchingTracks = TRACKS.filter((track) => {
    const matchesDifficulty =
      selectedDifficulty === "all" || track.difficulty === selectedDifficulty;
    const searchableContent = [
      track.title,
      track.roleBadge,
      track.tagline,
      track.difficulty,
      ...track.skillsCovered,
    ]
      .join(" ")
      .toLowerCase();
    const matchesSearch =
      !normalizedQuery || searchableContent.includes(normalizedQuery);

    return matchesDifficulty && matchesSearch;
  });

  const filteredTracks = matchingTracks
    .filter((track) => {
      if (selectedFilter === "free") return track.isFree;
      if (selectedFilter === "paid") return !track.isFree;
      return true;
    })
    .sort((a, b) => {
      if (sortBy === "shortest") return a.estimatedHours - b.estimatedHours;
      if (sortBy === "modules") return b.modulesCount - a.modulesCount;
      if (sortBy === "price-low") return a.priceINR - b.priceINR;
      if (sortBy === "price-high") return b.priceINR - a.priceINR;
      return 0;
    });

  const freeCount = matchingTracks.filter((track) => track.isFree).length;
  const paidCount = matchingTracks.length - freeCount;
  const freeTrackTotal = TRACKS.filter((track) => track.isFree).length;
  const hasActiveFilters =
    selectedFilter !== "all" ||
    selectedDifficulty !== "all" ||
    searchQuery.trim().length > 0;

  const clearFilters = () => {
    setSelectedFilter("all");
    setSelectedDifficulty("all");
    setSearchQuery("");
    setSortBy("recommended");
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-10 pb-20 space-y-8">
      {/* Compact Header — straight to the courses */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-border pb-6">
        <div className="space-y-2">
          <span className="gloss-badge-blue px-3 py-1 text-[11px] font-mono font-bold uppercase tracking-[0.1em]">
            <BookOpen className="w-3.5 h-3.5" /> Certification Catalog
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-ink">
            All Certification Tracks
          </h1>
        </div>
        <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-ink-muted">
          <span className="gloss-badge px-3 py-1.5 font-mono text-ink">{TRACKS.length} tracks</span>
          <span className="gloss-badge-green px-3 py-1.5 font-mono">{freeTrackTotal} free to start</span>
        </div>
      </div>

      {/* Glossy Search & Filter Controls */}
      <section className="gloss-panel p-4 sm:p-5 space-y-4" aria-label="Find a certification track">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-ink-subtle absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search by role, skill, or technology (e.g. AI, React, Writing)..."
              aria-controls="course-results"
              className="gloss-input pl-10 pr-10 py-2.5 text-sm font-medium"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full text-ink-subtle hover:text-ink hover:bg-surface-alt"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="relative md:w-56 shrink-0">
            <SlidersHorizontal className="w-4 h-4 text-ink-subtle absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
            <select
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value as CatalogSort)}
              aria-label="Sort tracks"
              className="gloss-input pl-10 pr-4 py-2.5 text-sm font-semibold cursor-pointer"
            >
              <option value="recommended">Sort: Recommended</option>
              <option value="shortest">Shortest First</option>
              <option value="modules">Most Modules</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          {/* Fee Type Pills */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedFilter("all")}
              className={`px-3.5 py-1.5 text-xs sm:text-sm font-bold rounded-xl ${
                selectedFilter === "all" ? "gloss-btn-primary" : "gloss-btn-secondary"
              }`}
            >
              All ({matchingTracks.length})
            </button>
            <button
              type="button"
              onClick={() => setSelectedFilter("free")}
              className={`px-3.5 py-1.5 text-xs sm:text-sm font-bold rounded-xl ${
                selectedFilter === "free" ? "gloss-btn-success" : "gloss-btn-secondary"
              }`}
            >
              Free ({freeCount})
            </button>
            <button
              type="button"
              onClick={() => setSelectedFilter("paid")}
              className={`px-3.5 py-1.5 text-xs sm:text-sm font-bold rounded-xl ${
                selectedFilter === "paid" ? "gloss-btn-primary" : "gloss-btn-secondary"
              }`}
            >
              Professional ({paidCount})
            </button>
          </div>

          {/* Difficulty Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            {(["all", "Beginner", "Intermediate", "Advanced"] as DifficultyFilter[]).map((level) => (
              <button
                key={level}
                type="button"
                onClick={() => setSelectedDifficulty(level)}
                className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-all ${
                  selectedDifficulty === level
                    ? "bg-accent-soft text-accent border border-accent/40 shadow-sm"
                    : "text-ink-muted hover:text-ink border border-transparent hover:bg-surface-alt"
                }`}
              >
                {level === "all" ? "All Levels" : level}
              </button>
            ))}

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="ml-1 inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold text-ink-muted hover:text-accent transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Results Grid */}
      <section id="course-results" aria-live="polite">
        {filteredTracks.length === 0 ? (
          <div className="gloss-panel p-12 text-center space-y-4">
            <h2 className="text-xl font-extrabold text-ink">No matching tracks found</h2>
            <p className="text-sm text-ink-muted max-w-md mx-auto">
              Try adjusting your search keywords or clearing your active filters to view all available certification tracks.
            </p>
            <button onClick={clearFilters} className="gloss-btn-primary px-5 py-2.5 text-sm">
              Show All Tracks
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTracks.map((track) => (
              <TrackCard key={track.id} track={track} showCurriculumLink />
            ))}
          </div>
        )}
      </section>

      {/* Subtle Bottom Helper */}
      <div className="gloss-panel p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <p className="text-sm text-ink-muted">
          <strong className="text-ink">Not sure where to start?</strong> Begin with our free Modern Web Technologies or AI Prompt Engineering tracks—no card required.
        </p>
        <Link href="/contact" className="gloss-btn-secondary px-4 py-2 text-xs sm:text-sm shrink-0">
          Ask Our Team
        </Link>
      </div>
    </div>
  );
}
