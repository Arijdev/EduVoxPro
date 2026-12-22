"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { LoaderCircle, ShieldCheck } from "lucide-react";
import { supabase } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export default function AuthCallback() {
  const router = useRouter();

  useEffect(() => {
    if (typeof window === "undefined") return;

    const params = new URLSearchParams(window.location.search);
    const error = params.get("error");
    const errorDescription = params.get("error_description");
    const redirectTo = params.get("redirect_to") || "/dashboard";

    if (error) {
      router.replace(`/login?error=${encodeURIComponent(errorDescription || error)}`);
      return;
    }

    supabase.auth.getSession().then(({ data: { session }, error: sessionError }) => {
      if (sessionError || !session) {
        router.replace("/login?error=No authorization code received");
        return;
      }
      router.replace(redirectTo);
    });
  }, [router]);

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-16" role="status" aria-live="polite">
      <div className="gloss-card max-w-sm w-full p-8 text-center space-y-4">
        <div className="inline-flex rounded-2xl p-[2.5px] bg-gradient-to-br from-sky-400 via-cyan-300 to-emerald-400 shadow-gloss-md">
          <Image
            src="/eduvoxpro-mark.svg"
            alt="EduVoxPro Logo"
            width={44}
            height={44}
            className="w-11 h-11 rounded-[13px] block"
          />
        </div>
        <div className="flex items-center justify-center gap-2 text-accent">
          <LoaderCircle className="h-5 w-5 animate-spin" aria-hidden="true" />
          <span className="text-xs font-mono font-bold uppercase tracking-wider">Verifying session</span>
        </div>
        <h1 className="text-xl font-extrabold text-ink tracking-tight">Securing your sign-in</h1>
        <p className="text-sm text-ink-muted">
          Finishing account verification and preparing your learning dashboard.
        </p>
        <div className="pt-2 flex items-center justify-center gap-1.5 text-[11px] font-mono text-success font-semibold">
          <ShieldCheck className="w-4 h-4" />
          <span>Protected by Supabase Auth</span>
        </div>
      </div>
    </div>
  );
}
