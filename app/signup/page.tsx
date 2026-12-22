"use client";

import React, { useRef, useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Mail, Lock, User, ArrowRight, ShieldCheck } from "lucide-react";
import { Turnstile, type TurnstileInstance } from "@marsidev/react-turnstile";
import { useAuth } from "@/context/AuthContext";

const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

export default function SignupPage() {
  const router = useRouter();
  const { signup, loginWithGoogle } = useAuth();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const turnstileRef = useRef<TurnstileInstance>(null);

  const [redirectTo, setRedirectTo] = useState("/dashboard");
  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    setRedirectTo(searchParams.get("redirectTo") || "/dashboard");
  }, []);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!TURNSTILE_SITE_KEY) {
      setError("Security verification is not configured. Please try again later.");
      return;
    }
    if (!turnstileToken) {
      setError("Please complete the verification check.");
      return;
    }
    setLoading(true);
    try {
      await signup(email, password, fullName, turnstileToken);
      router.push(redirectTo);
    } catch (err: any) {
      setError(err?.message || "Sign up failed.");
      setTurnstileToken(null);
      turnstileRef.current?.reset();
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setError(null);
    setLoading(true);
    try {
      await loginWithGoogle();
    } catch {
      setError("OAuth sign-in failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[82vh] flex items-center justify-center px-4 py-12">
      <div className="gloss-card w-full max-w-md p-6 sm:p-8 space-y-6">
        <div className="text-center space-y-2.5">
          <div className="inline-flex rounded-2xl p-[2.5px] bg-gradient-to-br from-sky-400 via-cyan-300 to-emerald-400 shadow-gloss-md">
            <Image
              src="/eduvoxpro-mark.svg"
              alt="EduVoxPro Logo"
              width={48}
              height={48}
              className="w-12 h-12 rounded-[13px] block"
              priority
            />
          </div>
          <h1 className="text-2xl font-extrabold text-ink tracking-tight">
            Create Your EduVox<span className="text-accent">Pro</span> Account
          </h1>
          <p className="text-xs sm:text-sm text-ink-muted">
            Access 2 completely free tracks and professional certifications.
          </p>
        </div>

        <button
          type="button"
          onClick={handleGoogle}
          disabled={loading}
          className="gloss-btn-secondary w-full py-2.5 px-4 text-xs sm:text-sm"
        >
          <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
          </svg>
          <span>Continue with Google</span>
        </button>

        <div className="flex items-center gap-3">
          <div className="h-[1px] flex-1 bg-border" />
          <span className="text-[11px] font-mono font-bold uppercase text-ink-subtle">or register with email</span>
          <div className="h-[1px] flex-1 bg-border" />
        </div>

        <form onSubmit={handleSignup} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-ink mb-1.5">
              Full Legal Name (For Certificate)
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-ink-subtle absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                required
                placeholder="e.g. Alex Rivera"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                autoComplete="name"
                className="gloss-input pl-10 pr-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-ink mb-1.5">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-ink-subtle absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="email"
                required
                placeholder="alex.rivera@engineer.dev"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                className="gloss-input pl-10 pr-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-ink mb-1.5">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-ink-subtle absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="password"
                required
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
                className="gloss-input pl-10 pr-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          {TURNSTILE_SITE_KEY ? (
            <div className="flex justify-center overflow-x-auto max-w-full">
              <Turnstile
                ref={turnstileRef}
                siteKey={TURNSTILE_SITE_KEY}
                options={{ action: "signup" }}
                onSuccess={(token) => setTurnstileToken(token)}
                onExpire={() => setTurnstileToken(null)}
                onError={() => setTurnstileToken(null)}
              />
            </div>
          ) : (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs">
              Security verification is not configured. Set <code className="font-mono">NEXT_PUBLIC_TURNSTILE_SITE_KEY</code>.
            </div>
          )}

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || !turnstileToken || !TURNSTILE_SITE_KEY}
            className="gloss-btn-primary w-full py-3 px-4 text-sm"
          >
            <span>{loading ? "Verifying..." : "Create Account & Start Learning"}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="text-center text-xs sm:text-sm text-ink-muted pt-1">
          Already have an account?{" "}
          <Link href="/login" className="text-accent hover:underline font-bold">
            Sign In
          </Link>
        </div>

        <div className="pt-4 border-t border-border flex items-center justify-center gap-1.5 text-[11px] text-ink-subtle font-mono">
          <ShieldCheck className="w-3.5 h-3.5 text-success" />
          <span>Protected by verification &amp; rate limiting</span>
        </div>
      </div>
    </div>
  );
}
