"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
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

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<SupabaseUser | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "signup">("login");
  const [redirectTo, setRedirectTo] = useState<string | undefined>();

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === "SIGNED_IN" && session?.user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("full_name, avatar_url, role")
          .eq("id", session.user.id)
          .single();
        setUser({
          id: session.user.id,
          email: session.user.email!,
          fullName: profile?.full_name ?? session.user.user_metadata?.full_name ?? session.user.email!.split("@")[0],
          avatarUrl: profile?.avatar_url ?? session.user.user_metadata?.avatar_url,
          role: profile?.role ?? "student",
        });
        // Redirect after successful sign-in if redirectTo is set
        if (redirectTo) {
          window.location.href = redirectTo;
        }
      } else if (event === "SIGNED_OUT") {
        setUser(null);
      }
    });
    return () => subscription.unsubscribe();
  }, [redirectTo]);

  const openAuthModal = (mode: "login" | "signup", redirectTo?: string) => {
    setAuthMode(mode);
    setRedirectTo(redirectTo);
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
      options: { redirectTo: `${window.location.origin}/auth/callback?redirect_to=${encodeURIComponent(redirectTo || "/dashboard")}` },
    });
    if (error) throw error;
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{
      user, isAuthModalOpen, authModalMode: authMode, redirectTo, openAuthModal, closeAuthModal,
      login, signup, loginWithGoogle, logout
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    // Return safe defaults for SSR/SSG
    return {
      user: null,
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