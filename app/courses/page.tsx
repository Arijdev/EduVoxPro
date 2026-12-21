"use client";

import { useState } from "react";
import Link from "next/link";
import { TRACKS } from "@/data/curriculum";
import { TrackCard } from "@/components/TrackCard";
import {
  Award,
  ArrowRight,
  Gift,
  Filter,
  Layers,
  CheckCircle2,
  Sparkles,
  Search,
  SlidersHorizontal,
  ChevronDown,
  X,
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
    <div className="courses-page space-y-8 sm:space-y-10 pb-16 sm:pb-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full overflow-x-clip">
      <section className="catalog-page-title" aria-labelledby="courses-heading">
        <div>
          <span className="catalog-overline">Certification catalog</span>
          <h1 id="courses-heading">Courses</h1>
        </div>
        <p>
          <span>{TRACKS.length} tracks</span>
          <span aria-hidden="true">·</span>
          <span>{freeTrackTotal} free to start</span>
        </p>
      </section>

      <section className="catalog-controls" aria-label="Find a certification track">
        <div className="catalog-control-row">
          <label className="catalog-search">
            <span className="sr-only">Search tracks by role or skill</span>
            <Search className="catalog-search-icon" aria-hidden="true" />
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search a role, skill, or technology"
              aria-controls="course-results"
            />
            {searchQuery && (
              <button
                type="button"
                className="catalog-clear-search"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
              >
                <X aria-hidden="true" />
              </button>
            )}
          </label>

          <label className="catalog-select">
            <SlidersHorizontal aria-hidden="true" />
            <span className="sr-only">Sort tracks</span>
            <select
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value as CatalogSort)}
              aria-label="Sort tracks"
            >
              <option value="recommended">Recommended</option>
              <option value="shortest">Shortest first</option>
              <option value="modules">Most modules</option>
              <option value="price-low">Price: low to high</option>
              <option value="price-high">Price: high to low</option>
            </select>
            <ChevronDown className="catalog-select-chevron" aria-hidden="true" />
          </label>
        </div>

        <div className="catalog-control-row catalog-filter-row">
          <div className="catalog-filter-group" role="group" aria-label="Filter by price">
            <button
              type="button"
              onClick={() => setSelectedFilter("all")}
              className="catalog-filter-button"
              data-filter="all"
              aria-pressed={selectedFilter === "all"}
            >
              <Filter aria-hidden="true" />
              All <span>{matchingTracks.length}</span>
            </button>
            <button
              type="button"
              onClick={() => setSelectedFilter("free")}
              className="catalog-filter-button"
              data-filter="free"
              aria-pressed={selectedFilter === "free"}
            >
              <Gift aria-hidden="true" />
              Free <span>{freeCount}</span>
            </button>
            <button
              type="button"
              onClick={() => setSelectedFilter("paid")}
              className="catalog-filter-button"
              data-filter="paid"
              aria-pressed={selectedFilter === "paid"}
            >
              <Award aria-hidden="true" />
              Professional <span>{paidCount}</span>
            </button>
          </div>

          <label className="catalog-select catalog-level-select">
            <span className="catalog-select-caption">Level</span>
            <span className="sr-only">Filter by difficulty level</span>
            <select
              value={selectedDifficulty}
              onChange={(event) =>
                setSelectedDifficulty(event.target.value as DifficultyFilter)
              }
              aria-label="Filter by difficulty level"
            >
              <option value="all">All levels</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
            <ChevronDown className="catalog-select-chevron" aria-hidden="true" />
          </label>
        </div>
      </section>

      <section className="catalog-results" aria-labelledby="catalog-results-heading">
        <div className="catalog-results-heading">
          <div>
            <span className="catalog-overline">The catalog</span>
            <h2 id="catalog-results-heading">Explore all tracks</h2>
          </div>
          <div className="catalog-results-meta" aria-live="polite">
            <strong>{filteredTracks.length}</strong>
            <span>{filteredTracks.length === 1 ? "track" : "tracks"} to explore</span>
            {hasActiveFilters && (
              <button type="button" className="catalog-inline-reset" onClick={clearFilters}>
                Reset
              </button>
            )}
          </div>
        </div>

        <div
          id="course-results"
          className="catalog-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6"
        >
          {filteredTracks.map((track, index) => (
            <div
              key={track.id}
              className="catalog-card-wrap"
              style={{ animationDelay: `${Math.min(index, 8) * 45}ms` }}
            >
              <TrackCard track={track} showCurriculumLink />
            </div>
          ))}
        </div>

        {filteredTracks.length === 0 && (
          <div className="catalog-empty">
            <div className="catalog-empty-icon"><Search aria-hidden="true" /></div>
            <h3>No tracks match those filters</h3>
            <p>Try another skill or level, or reset the catalog to see every track.</p>
            <button type="button" className="catalog-reset-button" onClick={clearFilters}>
              Clear filters
            </button>
          </div>
        )}
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
        {[
          {
            title: "7–10 Modules",
            icon: Layers,
            color: "bg-indigo-50 border-indigo-200 text-accent-indigo",
            body: "Every track is broken into focused modules with reading, code, and a mastery quiz.",
          },
          {
            title: "5 MCQs Per Module",
            icon: CheckCircle2,
            color: "bg-emerald-50 border-emerald-200 text-accent-emerald",
            body: "Five deep questions per module. Score 80%+ to unlock the next chapter.",
          },
          {
            title: "Verifiable Certificate",
            icon: Award,
            color: "bg-sky-50 border-sky-200 text-accent-cyan",
            body: "Earn a print-ready diploma with a unique Verification ID and QR code.",
          },
        ].map(({ title, icon: Icon, color, body }) => {
          const [bgCls, borderCls, textCls] = color.split(" ");
          return (
            <div key={title} className={`rounded-2xl border p-6 bg-white shadow-sm ${bgCls} ${borderCls}`}>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 ${bgCls} ${textCls}`}>
                <Icon className="w-5 h-5" />
              </div>
              <h4 className="text-lg font-bold text-slate-900 mb-2">{title}</h4>
              <p className="text-sm text-slate-600 leading-relaxed">{body}</p>
            </div>
          );
        })}
      </section>

      <section className="rounded-2xl sm:rounded-3xl border border-emerald-200 bg-gradient-to-r from-emerald-50 via-white to-white p-5 sm:p-8 lg:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 sm:gap-8 shadow-card">
        <div className="space-y-3 max-w-xl">
          <span className="inline-block text-[11px] font-mono uppercase font-bold tracking-wider px-2.5 py-1 rounded-md bg-emerald-100 border border-emerald-300 text-emerald-800">
            START FOR FREE
          </span>
          <h3 className="text-xl sm:text-3xl font-black text-slate-900 break-words">
            100% Free Coursework. 100% Free Certificates.
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Foundations of Modern Web Technologies and AI Prompt Engineering & Ethics bypass payment
            entirely and issue permanent verifiable certificates upon passing the 80% threshold.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto shrink-0">
          <Link
            href="/learn/foundations-of-modern-web-technologies"
            className="py-3 px-5 rounded-xl bg-gradient-to-r from-accent-emerald to-teal-500 text-white font-bold text-xs sm:text-sm hover:scale-105 transition-all shadow-lg shadow-emerald-200 inline-flex items-center justify-center gap-2"
          >
            <Gift className="w-3.5 h-3.5 shrink-0" />
            <span>Web Technologies</span>
          </Link>
          <Link
            href="/learn/ai-prompt-engineering-ethics"
            className="py-3 px-5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs sm:text-sm transition-colors inline-flex items-center justify-center gap-2"
          >
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span>AI Ethics</span>
          </Link>
        </div>
      </section>

      <div className="text-center mt-12">
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-sm transition-colors"
        >
          <ArrowRight className="w-4 h-4 rotate-180" />
          <span>Return to Home</span>
        </Link>
      </div>
    </div>
  );
}
