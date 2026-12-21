"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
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

    // Supabase handles OAuth code exchange internally via cookies on its /auth/v1/callback
    // endpoint, then redirects here. Just check if a session now exists.
    supabase.auth.getSession().then(({ data: { session }, error: sessionError }) => {
      if (sessionError || !session) {
        router.replace("/login?error=No authorization code received");
        return;
      }
      router.replace(redirectTo);
    });
  }, [router]);

  return (
    <div className="callback-page" role="status" aria-live="polite">
      <div className="callback-card">
        <span className="callback-mark" aria-hidden="true">
          <ShieldCheck className="h-6 w-6" />
        </span>
        <LoaderCircle className="callback-spinner h-5 w-5" aria-hidden="true" />
        <h1>Securing your sign-in</h1>
        <p>Finishing account verification and preparing your learning space.</p>
      </div>
    </div>
  );
}