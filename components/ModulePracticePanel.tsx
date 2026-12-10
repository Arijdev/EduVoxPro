"use client";

import React, { useEffect, useState } from "react";
import {
  CheckCircle2,
  Code2,
  Download,
  ExternalLink,
  FolderGit2,
  Send,
  AlertCircle,
} from "lucide-react";
import { FRONTEND_MODULE_EXTRAS, type DownloadableResource } from "@/data/frontendExtras";
import { TECH_LEAD_MODULE_EXTRAS } from "@/data/techLeadExtras";
import { CONTENT_WRITING_MODULE_EXTRAS } from "@/data/contentWritingExtras";
import { CodeBlock } from "@/components/CodeBlock";
import { supabase } from "@/lib/supabase";

interface ModulePracticePanelProps {
  trackId: string;
  moduleId: string;
}

interface SavedSubmission {
  id: string;
  submission_url: string;
  notes?: string | null;
  status: string;
  updated_at: string;
}

export const ModulePracticePanel: React.FC<ModulePracticePanelProps> = ({
  trackId,
  moduleId,
}) => {
  const extras =
    FRONTEND_MODULE_EXTRAS[moduleId] ||
    TECH_LEAD_MODULE_EXTRAS[moduleId] ||
    CONTENT_WRITING_MODULE_EXTRAS[moduleId];
  const [checkedItems, setCheckedItems] = useState<Record<number, boolean>>({});
  const [submissionUrl, setSubmissionUrl] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedSubmission, setSavedSubmission] = useState<SavedSubmission | null>(null);

  useEffect(() => {
    setCheckedItems({});
    setError(null);
    setSavedSubmission(null);
    setSubmissionUrl("");
    setNotes("");

    if (!extras?.assignmentPrompt) return;

    let cancelled = false;
    (async () => {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();
        if (!session?.access_token) return;
        const res = await fetch(`/api/assignments?trackId=${encodeURIComponent(trackId)}`, {
          headers: { Authorization: `Bearer ${session.access_token}` },
        });
        if (!res.ok || cancelled) return;
        const data = await res.json();
        const match = (data.submissions || []).find((s: any) => s.module_id === moduleId);
        if (match && !cancelled) {
          setSavedSubmission(match);
          setSubmissionUrl(match.submission_url || "");
          setNotes(match.notes || "");
        }
      } catch {
        // ignore fetch errors
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [trackId, moduleId, extras?.assignmentPrompt]);

  if (!extras) return null;

  const handleDownloadResource = (res: DownloadableResource) => {
    const blob = new Blob([res.content], { type: res.mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = res.filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleSubmitAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedUrl = submissionUrl.trim();
    if (!/^https?:\/\/.+/i.test(trimmedUrl)) {
      setError("Please enter a valid URL starting with https:// or http://.");
      return;
    }

    setSubmitting(true);
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session?.access_token) {
        throw new Error("Please sign in to submit your assignment.");
      }

      const res = await fetch("/api/assignments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          trackId,
          moduleId,
          submissionUrl: trimmedUrl,
          notes: notes.trim(),
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Failed to submit assignment.");
      }
      setSavedSubmission(data.submission);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to submit assignment.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="space-y-6 w-full max-w-full">
      {/* Downloadable Resources */}
      {extras.resources.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-accent-indigo font-bold">
            <Download className="w-4 h-4" />
            <span>Downloadable Resources</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {extras.resources.map((res) => (
              <button
                key={res.filename}
                type="button"
                onClick={() => handleDownloadResource(res)}
                className="text-left p-4 rounded-xl border border-slate-200 bg-slate-50 hover:bg-indigo-50/50 hover:border-indigo-300 transition-colors flex items-start justify-between gap-3"
              >
                <div className="min-w-0 space-y-1">
                  <div className="text-sm font-semibold text-slate-900 break-words">
                    {res.title}
                  </div>
                  <div className="text-xs text-slate-600 break-words">{res.description}</div>
                  <div className="text-[11px] font-mono text-slate-500">{res.filename}</div>
                </div>
                <Download className="w-4 h-4 text-accent-indigo shrink-0 mt-1" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Coding Exercise */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-accent-indigo font-bold">
          <Code2 className="w-4 h-4" />
          <span>Hands-On Coding Exercise</span>
        </div>
        <h3 className="text-base sm:text-lg font-bold text-slate-900">
          {extras.codingExercise.title}
        </h3>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          {extras.codingExercise.instructions}
        </p>

        <CodeBlock
          code={extras.codingExercise.starterCode}
          language="typescript"
          filename="starter-exercise"
        />

        <div className="space-y-2 pt-1">
          <div className="text-xs font-mono uppercase tracking-wider text-slate-500 font-semibold">
            Completion Checklist
          </div>
          {extras.codingExercise.checklist.map((item, idx) => (
            <label
              key={idx}
              className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 cursor-pointer"
            >
              <input
                type="checkbox"
                checked={!!checkedItems[idx]}
                onChange={(e) =>
                  setCheckedItems((prev) => ({ ...prev, [idx]: e.target.checked }))
                }
                className="mt-1 accent-indigo-600"
              />
              <span className={checkedItems[idx] ? "line-through text-slate-400" : ""}>
                {item}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Practical Assignment Submission */}
      {extras.assignmentPrompt && (
        <form
          onSubmit={handleSubmitAssignment}
          className="rounded-2xl border border-indigo-200 bg-indigo-50/40 p-5 sm:p-6 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-accent-indigo font-bold">
              <FolderGit2 className="w-4 h-4" />
              <span>Project Assignment Submission</span>
            </div>
            {savedSubmission && (
              <span className="inline-flex items-center gap-1 text-xs font-mono px-2.5 py-0.5 rounded bg-emerald-100 text-emerald-800 border border-emerald-300 font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Submitted
              </span>
            )}
          </div>

          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
            {extras.assignmentPrompt}
          </p>

          {error && (
            <div className="p-3 rounded-xl border border-red-300 bg-red-50 text-red-800 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-3">
            <div>
              <label
                htmlFor={`assignment-url-${moduleId}`}
                className="block text-xs font-semibold text-slate-800 mb-1"
              >
                GitHub Repo or Live Demo URL (Vercel / Netlify) *
              </label>
              <input
                id={`assignment-url-${moduleId}`}
                type="url"
                required
                value={submissionUrl}
                onChange={(e) => setSubmissionUrl(e.target.value)}
                placeholder="https://github.com/username/frontend-capstone"
                disabled={submitting}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-accent-indigo"
              />
            </div>

            <div>
              <label
                htmlFor={`assignment-notes-${moduleId}`}
                className="block text-xs font-semibold text-slate-800 mb-1"
              >
                Implementation Notes (Optional)
              </label>
              <textarea
                id={`assignment-notes-${moduleId}`}
                rows={2}
                maxLength={1500}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Briefly describe what you built and any trade-offs..."
                disabled={submitting}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-accent-indigo resize-y"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            {savedSubmission?.submission_url ? (
              <a
                href={savedSubmission.submission_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-accent-indigo hover:underline"
              >
                <span>View Submitted Link</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            ) : (
              <span className="text-xs text-slate-500">
                Stored securely in your EduVoxPro student profile.
              </span>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 rounded-xl bg-accent-indigo hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{submitting ? "Saving..." : savedSubmission ? "Update Submission" : "Submit Assignment"}</span>
            </button>
          </div>
        </form>
      )}
    </section>
  );
};
