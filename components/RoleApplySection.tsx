"use client";

import React, { useRef, useState } from "react";
import { Lock, LogIn, Send } from "lucide-react";
import type { CareerRole } from "@/data/careers";
import { useAuth } from "@/context/AuthContext";
import { CareerApplicationForm } from "@/components/CareerApplicationForm";

interface RoleApplySectionProps {
  role: CareerRole;
}

export const RoleApplySection: React.FC<RoleApplySectionProps> = ({ role }) => {
  const { user, openAuthModal } = useAuth();
  const [showForm, setShowForm] = useState(false);
  const formContainerRef = useRef<HTMLDivElement>(null);

  const handleOpenForm = () => {
    if (!user) {
      openAuthModal("login", window.location.href);
      return;
    }
    setShowForm(true);
    requestAnimationFrame(() => {
      formContainerRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
  };

  return (
    <div className="space-y-6">
      <div className="pt-6 border-t border-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-xs text-ink-muted">
          <Lock className="w-4 h-4 text-success shrink-0" />
          <span>
            {user
              ? "Applications are transmitted securely to Supabase and protected by Cloudflare Turnstile."
              : "Sign in to your EduVoxPro account to apply for this position."}
          </span>
        </div>

        {!user ? (
          <button
            type="button"
            onClick={() => openAuthModal("login", window.location.href)}
            className="px-6 py-3 bg-accent hover:bg-accent-hover text-accent-contrast text-sm font-semibold border border-accent inline-flex items-center justify-center gap-2 transition-colors shrink-0"
          >
            <LogIn className="w-4 h-4" />
            <span>Sign in to Apply</span>
          </button>
        ) : !showForm ? (
          <button
            type="button"
            onClick={handleOpenForm}
            className="px-6 py-3 bg-accent hover:bg-accent-hover text-accent-contrast text-sm font-semibold border border-accent inline-flex items-center justify-center gap-2 transition-colors shrink-0"
          >
            <Send className="w-4 h-4" />
            <span>Apply for {role.title}</span>
          </button>
        ) : null}
      </div>

      {user && showForm && (
        <div ref={formContainerRef} className="scroll-mt-24">
          <CareerApplicationForm role={role} />
        </div>
      )}
    </div>
  );
};
