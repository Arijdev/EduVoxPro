"use client";

import React, { createContext, useContext, useState, useEffect, useRef } from "react";
import { SupabaseUser, supabase } from "@/lib/supabase";

export interface CareerApplicationSummary {
  id: string;
  roleId: string;
  roleTitle: string;
  status: string;
  resumeFilename: string;
  createdAt: string;
}

interface AuthContextType {
  user: SupabaseUser | null;
  isAuthLoading: boolean;
  isAuthModalOpen: boolean;
  authModalMode: "login" | "signup";
  redirectTo: string | undefined;
  openAuthModal: (mode: "login" | "signup", redirectTo?: string) => void;
  closeAuthModal: () => void;
  login: (email: string, password: string, turnstileToken: string | null) => Promise<void>;
  signup: (email: string, password: string, fullName: string, turnstileToken: string | null) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

function clearLocalAuthCaches() {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem("EduVox_user");
    localStorage.removeItem("EduVox_enrollments");
    localStorage.removeItem("EduVox_progress");
    localStorage.removeItem("EduVox_career_applications");
  } catch {
    // ignore storage errors
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<SupabaseUser | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "signup">("login");
  const [redirectTo, setRedirectTo] = useState<string | undefined>();
  const redirectToRef = useRef<string | undefined>(undefined);

  useEffect(() => {
    redirectToRef.current = redirectTo;
  }, [redirectTo]);

  useEffect(() => {
    let active = true;

    const hydrateVerifiedUser = async (
      authUser: { id: string; email?: string; user_metadata?: Record<string, any> }
    ) => {
      const { data: profile } = await supabase
        .from("profiles")
        .select("full_name, avatar_url, role")
        .eq("id", authUser.id)
        .single();

      if (!active) return;
      const email = authUser.email || "";
      setUser({
        id: authUser.id,
        email,
        fullName:
          profile?.full_name ??
          authUser.user_metadata?.full_name ??
          email.split("@")[0] ??
          "Student",
        avatarUrl: profile?.avatar_url ?? authUser.user_metadata?.avatar_url,
        role: profile?.role ?? "student",
      });
    };

    const verifyInitialSession = async () => {
      try {
        // Strictly verify JWT against Supabase Auth server (do not trust cached getSession)
        const {
          data: { user: verifiedUser },
          error,
        } = await supabase.auth.getUser();

        if (!active) return;

        if (error || !verifiedUser) {
          await supabase.auth.signOut({ scope: "local" }).catch(() => {});
          clearLocalAuthCaches();
          setUser(null);
        } else {
          await hydrateVerifiedUser(verifiedUser);
        }
      } catch {
        if (!active) return;
        clearLocalAuthCaches();
        setUser(null);
      } finally {
        if (active) setIsAuthLoading(false);
      }
    };

    void verifyInitialSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (!active) return;

      if (event === "SIGNED_OUT" || !session?.user) {
        clearLocalAuthCaches();
        setUser(null);
        setIsAuthLoading(false);
        return;
      }

      if (event === "INITIAL_SESSION") {
        // Initial verification is handled by verifyInitialSession() via getUser()
        return;
      }

      if (
        event === "SIGNED_IN" ||
        event === "TOKEN_REFRESHED" ||
        event === "USER_UPDATED"
      ) {
        const {
          data: { user: verifiedUser },
          error,
        } = await supabase.auth.getUser();

        if (!active) return;

        if (error || !verifiedUser) {
          await supabase.auth.signOut({ scope: "local" }).catch(() => {});
          clearLocalAuthCaches();
          setUser(null);
          return;
        }

        await hydrateVerifiedUser(verifiedUser);

        if (event === "SIGNED_IN" && redirectToRef.current) {
          const target = redirectToRef.current;
          setRedirectTo(undefined);
          window.location.href = target;
        }
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const openAuthModal = (mode: "login" | "signup", targetRedirect?: string) => {
    setAuthMode(mode);
    setRedirectTo(targetRedirect);
    setIsAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setIsAuthModalOpen(false);
    setRedirectTo(undefined);
  };

  const login = async (email: string, password: string, turnstileToken: string | null) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
      options: { captchaToken: turnstileToken || undefined },
    });
    if (error) throw error;
  };

  const signup = async (email: string, password: string, fullName: string, turnstileToken: string | null) => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName },
        captchaToken: turnstileToken || undefined,
      },
    });
    if (error) throw error;
  };

  const loginWithGoogle = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback?redirect_to=${encodeURIComponent(
          redirectTo || "/dashboard"
        )}`,
      },
    });
    if (error) throw error;
  };

  const logout = async () => {
    clearLocalAuthCaches();
    setUser(null);
    await supabase.auth.signOut().catch(() => {});
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthLoading,
        isAuthModalOpen,
        authModalMode: authMode,
        redirectTo,
        openAuthModal,
        closeAuthModal,
        login,
        signup,
        loginWithGoogle,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    return {
      user: null,
      isAuthLoading: false,
      isAuthModalOpen: false,
      authModalMode: "login" as const,
      redirectTo: undefined,
      openAuthModal: () => {},
      closeAuthModal: () => {},
      login: async () => {},
      signup: async () => {},
      loginWithGoogle: async () => {},
      logout: async () => {},
    };
  }
  return ctx;
}
