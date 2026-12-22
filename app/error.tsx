"use client";

import Link from "next/link";
import { AlertCircle, Home, RefreshCw } from "lucide-react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-16">
      <div className="gloss-card max-w-md w-full p-8 text-center space-y-5">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-red-50 border border-red-200 text-red-600 flex items-center justify-center shadow-sm">
          <AlertCircle className="w-7 h-7" />
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl font-extrabold text-ink tracking-tight">Something went wrong</h1>
          <p className="text-sm text-ink-muted leading-relaxed">
            {error?.message || "An unexpected error occurred while loading this page."}
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button onClick={() => reset()} className="gloss-btn-primary px-5 py-2.5 text-sm">
            <RefreshCw className="w-4 h-4" />
            <span>Try Again</span>
          </button>
          <Link href="/" className="gloss-btn-secondary px-5 py-2.5 text-sm">
            <Home className="w-4 h-4" />
            <span>Go Home</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
