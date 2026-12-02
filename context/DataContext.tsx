"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { 
  Track, 
  Enrollment, 
  UserProgress, 
  Certificate, 
  TRACKS, 
  MODULES 
} from "@/data/curriculum";
import { SupabaseUser, supabase } from "@/lib/supabase";
import { generateVerificationId } from "@/lib/utils";

interface DataContextType {
  enrollments: Enrollment[];
  progress: Record<string, UserProgress>;
  certificates: Certificate[];
  careerApplications: CareerApplicationSummary[];
  isLoading: boolean;
  activeCheckoutTrack: Track | null;
  setActiveCheckoutTrack: (track: Track | null) => void;
  closeCheckout: () => void;
  isEnrolled: (trackId: string) => boolean;
  isModuleUnlocked: (trackId: string, moduleId: string) => boolean;
  isModuleCompleted: (trackId: string, moduleId: string) => boolean;
  getTrackProgress: (trackId: string) => { completedCount: number; totalCount: number; percentage: number };
  getCertificateByTrackId: (trackId: string) => Certificate | null;
  enrollTrack: (track: Track, transactionRef: string) => Promise<void>;
  addCareerApplication: (app: CareerApplicationSummary) => void;
  withdrawCareerApplication: (applicationId: string) => Promise<void>;
  recordQuizAttempt: (trackSlug: string, moduleId: string, scorePercentage: number, passed: boolean) => Promise<{ unlockedNext: boolean }>;
  refetch: () => Promise<void>;
  refreshUserData: () => Promise<void>;
}

const DataContext = createContext<DataContextType | null>(null);

export function DataProvider({ children }: { children: React.ReactNode }) {
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [progress, setProgress] = useState<Record<string, UserProgress>>({});
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [careerApplications, setCareerApplications] = useState<CareerApplicationSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeCheckoutTrack, setActiveCheckoutTrack] = useState<Track | null>(null);

  const closeCheckout = () => setActiveCheckoutTrack(null);

  const refetch = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.user) return;

    const userId = session.user.id;

    const [enrRes, progRes, certRes, appRes] = await Promise.all([
      supabase.from("enrollments").select("*").eq("user_id", userId),
      supabase.from("user_progress").select("*").eq("user_id", userId),
      supabase.from("certificates").select("*").eq("user_id", userId),
      supabase.from("career_applications").select("id, role_id, role_title, status, resume_filename, created_at").eq("email", session.user.email!).order("created_at", { ascending: false }),
    ]);

    if (enrRes.data) setEnrollments(enrRes.data.map(e => ({
      id: e.id,
      userId: e.user_id,
      trackId: e.track_id,
      enrolledAt: e.enrolled_at,
      status: e.status,
      paymentReference: e.payment_reference,
      amountPaidINR: e.amount_paid_inr,
    })));
    if (progRes.data) setProgress(Object.fromEntries(progRes.data.map(p => [p.track_id, {
      userId: p.user_id,
      trackId: p.track_id,
      completedModuleIds: p.completed_module_ids ?? [],
      quizScores: p.quiz_scores ?? {},
      unlockedModuleIds: p.unlocked_module_ids ?? [],
      lastActiveModuleId: p.last_active_module_id ?? "",
    }])));
    if (certRes.data) setCertificates(certRes.data.map(c => ({
      id: c.id,
      verificationId: c.verification_id,
      trackId: c.track_id,
      userId: c.user_id,
      studentName: c.student_name,
      trackTitle: c.track_title,
      issueDate: c.issue_date,
      scoreAverage: c.score_average ?? 0,
      skillsCertified: c.skills_certified ?? [],
      badgeRole: c.badge_role ?? "Certified Specialist",
      isFreeTrack: c.is_free_track ?? false,
    })));
    if (appRes.data) setCareerApplications(appRes.data.map(r => ({
      id: r.id,
      roleId: r.role_id,
      roleTitle: r.role_title,
      status: r.status,
      resumeFilename: r.resume_filename,
      createdAt: r.created_at,
    })));
  };

  useEffect(() => {
    refetch().finally(() => setIsLoading(false));
  }, []);

  const isEnrolled = (trackId: string) => enrollments.some(e => e.trackId === trackId && e.status === "active");

  const isModuleUnlocked = (trackId: string, moduleId: string): boolean => {
    if (!trackId || !moduleId) return false;
    const trackProg = progress[trackId];
    if (!trackProg) return false;
    const track = TRACKS.find(t => t.id === trackId);
    if (track && isEnrolled(trackId)) {
      const firstMod = MODULES[track.slug]?.[0];
      return firstMod?.id === moduleId;
    }
    return trackProg.unlockedModuleIds?.includes(moduleId) || false;
  };

  const isModuleCompleted = (trackId: string, moduleId: string): boolean => {
    return progress[trackId]?.completedModuleIds?.includes(moduleId) || false;
  };

  const refreshUserData = async () => {
    await refetch();
  };

  const getTrackProgress = (trackId: string) => {
    const p = progress[trackId];
    if (!p) return { completedCount: 0, totalCount: 0, percentage: 0 };
    const total = TRACKS.find(t => t.id === trackId)?.modulesCount ?? 0;
    return { completedCount: p.completedModuleIds?.length ?? 0, totalCount: total, percentage: total > 0 ? Math.round((p.completedModuleIds?.length ?? 0) / total * 100) : 0 };
  };

  const getCertificateByTrackId = (trackId: string) => certificates.find(c => c.trackId === trackId) ?? null;

  const enrollTrack = async (track: Track, transactionRef: string) => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.user) throw new Error("Not authenticated");
    const { error } = await supabase.from("enrollments").insert({
      user_id: session.user.id,
      track_id: track.id,
      status: "active",
      payment_reference: transactionRef,
      amount_paid_inr: track.isFree ? 0 : track.priceINR,
    });
    if (error) throw error;
    await refetch();
  };

  const addCareerApplication = (app: CareerApplicationSummary) => {
    setCareerApplications(prev => {
      const next = [{ ...app }, ...prev.filter(a => a.id !== app.id)];
      try { localStorage.setItem("EduVox_career_applications", JSON.stringify(next)); } catch {}
      return next;
    });
  };

  const withdrawCareerApplication = async (applicationId: string) => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.user) throw new Error("Not authenticated");

    const res = await fetch(`/api/careers?id=${applicationId}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${session.access_token}`,
      },
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.error || "Failed to withdraw application");
    }

    // Remove from local state
    setCareerApplications(prev => prev.filter(app => app.id !== applicationId));
  };

  const recordQuizAttempt = async (
    trackSlug: string,
    moduleId: string,
    scorePercentage: number,
    passed: boolean
  ) => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.user) return { unlockedNext: false };

    const track = TRACKS.find(t => t.slug === trackSlug);
    if (!track) return { unlockedNext: false };

    const trackModules = MODULES[trackSlug] || [];
    const currentModuleIndex = trackModules.findIndex(m => m.id === moduleId);
    const existingProg = progress[track.id] || {
      userId: session.user.id,
      trackId: track.id,
      completedModuleIds: [],
      quizScores: {},
      unlockedModuleIds: [trackModules[0]?.id || ""],
      lastActiveModuleId: moduleId,
    };

    const newScores = {
      ...existingProg.quizScores,
      [moduleId]: scorePercentage,
    };

    let newCompleted = [...existingProg.completedModuleIds];
    let newUnlocked = [...existingProg.unlockedModuleIds];

    if (passed) {
      if (!newCompleted.includes(moduleId)) {
        newCompleted.push(moduleId);
      }
      const nextModule = trackModules[currentModuleIndex + 1];
      if (nextModule && !newUnlocked.includes(nextModule.id)) {
        newUnlocked.push(nextModule.id);
      }
    }

    const { error } = await supabase
      .from("user_progress")
      .upsert({
        user_id: session.user.id,
        track_id: track.id,
        completed_module_ids: newCompleted,
        quiz_scores: newScores,
        unlocked_module_ids: newUnlocked,
        last_active_module_id: moduleId,
        updated_at: new Date().toISOString(),
      });

    if (error) throw error;
    await refetch();
    return { unlockedNext: passed && !!trackModules[currentModuleIndex + 1] };
  };

  return (
    <DataContext.Provider value={{
      enrollments, progress, certificates, careerApplications, isLoading,
      activeCheckoutTrack, setActiveCheckoutTrack, closeCheckout,
      isEnrolled, isModuleUnlocked, isModuleCompleted, getTrackProgress, getCertificateByTrackId, enrollTrack, addCareerApplication, withdrawCareerApplication, recordQuizAttempt, refetch, refreshUserData
    }}>
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) {
    // Return safe defaults for SSR/SSG
    return {
      enrollments: [],
      progress: {},
      certificates: [],
      careerApplications: [],
      isLoading: true,
      activeCheckoutTrack: null,
      setActiveCheckoutTrack: () => {},
      closeCheckout: () => {},
      isEnrolled: () => false,
      isModuleUnlocked: () => false,
      isModuleCompleted: () => false,
      getTrackProgress: () => ({ completedCount: 0, totalCount: 0, percentage: 0 }),
      getCertificateByTrackId: () => null,
      enrollTrack: async () => {},
      addCareerApplication: () => {},
      withdrawCareerApplication: async () => {},
      recordQuizAttempt: async () => ({ unlockedNext: false }),
      refetch: async () => {},
      refreshUserData: async () => {},
    };
  }
  return ctx;
}

export interface CareerApplicationSummary {
  id: string;
  roleId: string;
  roleTitle: string;
  status: string;
  resumeFilename: string;
  createdAt: string;
}