"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import {
  Track,
  Enrollment,
  UserProgress,
  Certificate,
  TRACKS,
  MODULES,
} from "@/data/curriculum";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/context/AuthContext";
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
  recordQuizAttempt: (
    trackSlug: string,
    moduleId: string,
    scorePercentage: number,
    passed: boolean
  ) => Promise<{ unlockedNext: boolean; earnedCertificate?: Certificate }>;
  refetch: () => Promise<void>;
  refreshUserData: () => Promise<void>;
}

const DataContext = createContext<DataContextType | null>(null);

export function DataProvider({ children }: { children: React.ReactNode }) {
  const { user, isAuthLoading } = useAuth();
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [progress, setProgress] = useState<Record<string, UserProgress>>({});
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [careerApplications, setCareerApplications] = useState<CareerApplicationSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeCheckoutTrack, setActiveCheckoutTrack] = useState<Track | null>(null);

  const closeCheckout = () => setActiveCheckoutTrack(null);

  const clearDataState = useCallback(() => {
    setEnrollments([]);
    setProgress({});
    setCertificates([]);
    setCareerApplications([]);
    try {
      localStorage.removeItem("EduVox_career_applications");
    } catch {}
  }, []);

  const refetch = useCallback(async () => {
    const {
      data: { user: verifiedUser },
      error: userErr,
    } = await supabase.auth.getUser();

    if (userErr || !verifiedUser) {
      clearDataState();
      return;
    }

    const userId = verifiedUser.id;
    const email = verifiedUser.email ?? "";

    const [enrRes, progRes, certRes, appRes] = await Promise.all([
      supabase.from("enrollments").select("*").eq("user_id", userId),
      supabase.from("user_progress").select("*").eq("user_id", userId),
      supabase.from("certificates").select("*").eq("user_id", userId),
      email
        ? supabase
            .from("career_applications")
            .select("id, role_id, role_title, status, resume_filename, created_at")
            .eq("email", email)
            .order("created_at", { ascending: false })
        : Promise.resolve({ data: null }),
    ]);

    if (enrRes.data) {
      setEnrollments(
        enrRes.data.map((e) => ({
          id: e.id,
          userId: e.user_id,
          trackId: e.track_id,
          enrolledAt: e.enrolled_at,
          status: e.status,
          paymentReference: e.payment_reference,
          amountPaidINR: e.amount_paid_inr,
        }))
      );
    }

    if (progRes.data) {
      setProgress(
        Object.fromEntries(
          progRes.data.map((p) => [
            p.track_id,
            {
              userId: p.user_id,
              trackId: p.track_id,
              completedModuleIds: p.completed_module_ids ?? [],
              quizScores: p.quiz_scores ?? {},
              unlockedModuleIds: p.unlocked_module_ids ?? [],
              lastActiveModuleId: p.last_active_module_id ?? "",
            },
          ])
        )
      );
    }

    if (certRes.data) {
      setCertificates(
        certRes.data.map((c) => ({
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
        }))
      );
    }

    if (appRes.data) {
      setCareerApplications(
        appRes.data.map((r) => ({
          id: r.id,
          roleId: r.role_id,
          roleTitle: r.role_title,
          status: r.status,
          resumeFilename: r.resume_filename,
          createdAt: r.created_at,
        }))
      );
    }
  }, [clearDataState]);

  useEffect(() => {
    if (isAuthLoading) return;
    if (!user) {
      clearDataState();
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    refetch().finally(() => setIsLoading(false));
  }, [user, isAuthLoading, refetch, clearDataState]);

  const isEnrolled = (trackId: string) =>
    enrollments.some(
      (e) => e.trackId === trackId && (e.status === "active" || e.status === "completed")
    );

  const isModuleUnlocked = (trackId: string, moduleId: string): boolean => {
    if (!trackId || !moduleId) return false;
    const track = TRACKS.find((t) => t.id === trackId);
    const firstMod = track ? MODULES[track.slug]?.[0] : undefined;
    // Module 1 is always unlocked once enrolled in the track
    if (firstMod?.id === moduleId && isEnrolled(trackId)) {
      return true;
    }
    const trackProg = progress[trackId];
    if (!trackProg) return false;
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
    const total = TRACKS.find((t) => t.id === trackId)?.modulesCount ?? 0;
    if (!p) return { completedCount: 0, totalCount: total, percentage: 0 };
    const completed = p.completedModuleIds?.length ?? 0;
    return {
      completedCount: completed,
      totalCount: total,
      percentage: total > 0 ? Math.round((completed / total) * 100) : 0,
    };
  };

  const getCertificateByTrackId = (trackId: string) =>
    certificates.find((c) => c.trackId === trackId) ?? null;

  const enrollTrack = async (track: Track, transactionRef: string) => {
    const {
      data: { user: verifiedUser },
      error: authErr,
    } = await supabase.auth.getUser();
    if (authErr || !verifiedUser) throw new Error("Not authenticated");

    const { error } = await supabase.from("enrollments").insert({
      user_id: verifiedUser.id,
      track_id: track.id,
      status: "active",
      payment_reference: transactionRef,
      amount_paid_inr: track.isFree ? 0 : track.priceINR,
    });
    if (error) throw error;
    await refetch();
  };

  const addCareerApplication = (app: CareerApplicationSummary) => {
    setCareerApplications((prev) => {
      const next = [{ ...app }, ...prev.filter((a) => a.id !== app.id)];
      try {
        localStorage.setItem("EduVox_career_applications", JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const withdrawCareerApplication = async (applicationId: string) => {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session?.access_token) throw new Error("Not authenticated");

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

    setCareerApplications((prev) => prev.filter((app) => app.id !== applicationId));
  };

  const recordQuizAttempt = async (
    trackSlug: string,
    moduleId: string,
    scorePercentage: number,
    passed: boolean
  ): Promise<{ unlockedNext: boolean; earnedCertificate?: Certificate }> => {
    const {
      data: { user: verifiedUser },
      error: authErr,
    } = await supabase.auth.getUser();
    if (authErr || !verifiedUser) return { unlockedNext: false };

    const track = TRACKS.find((t) => t.slug === trackSlug);
    if (!track) return { unlockedNext: false };

    const trackModules = MODULES[trackSlug] || [];
    const currentModuleIndex = trackModules.findIndex((m) => m.id === moduleId);
    const existingProg = progress[track.id] || {
      userId: verifiedUser.id,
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

    const newCompleted = [...existingProg.completedModuleIds];
    const newUnlocked = [...existingProg.unlockedModuleIds];

    if (trackModules[0]?.id && !newUnlocked.includes(trackModules[0].id)) {
      newUnlocked.push(trackModules[0].id);
    }

    let unlockedNext = false;
    if (passed) {
      if (!newCompleted.includes(moduleId)) {
        newCompleted.push(moduleId);
      }
      const nextModule = trackModules[currentModuleIndex + 1];
      if (nextModule) {
        if (!newUnlocked.includes(nextModule.id)) {
          newUnlocked.push(nextModule.id);
        }
        unlockedNext = true;
      }
    }

    const updatedProgress: UserProgress = {
      userId: verifiedUser.id,
      trackId: track.id,
      completedModuleIds: newCompleted,
      quizScores: newScores,
      unlockedModuleIds: newUnlocked,
      lastActiveModuleId: moduleId,
    };

    // Update local React state immediately so "Next: Module X" unlocks without delay
    setProgress((prev) => ({
      ...prev,
      [track.id]: updatedProgress,
    }));

    // Persist to Supabase user_progress (without altering existing purchase/enrollment records)
    const { error } = await supabase
      .from("user_progress")
      .upsert(
        {
          user_id: verifiedUser.id,
          track_id: track.id,
          completed_module_ids: newCompleted,
          quiz_scores: newScores,
          unlocked_module_ids: newUnlocked,
          last_active_module_id: moduleId,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id,track_id" }
      );

    if (error) throw error;

    // Issue certificate when all modules in the track are completed
    let earnedCertificate: Certificate | undefined;
    if (passed && newCompleted.length >= trackModules.length && trackModules.length > 0) {
      const existingCert = certificates.find(
        (c) => c.trackId === track.id && c.userId === verifiedUser.id
      );
      if (!existingCert) {
        const scoreValues = Object.values(newScores);
        const avgScore =
          scoreValues.length > 0
            ? Math.round(scoreValues.reduce((a, b) => a + b, 0) / scoreValues.length)
            : 92;

        earnedCertificate = {
          id: `cert_${Date.now().toString(36)}`,
          verificationId: generateVerificationId(track.slug, verifiedUser.id),
          trackId: track.id,
          userId: verifiedUser.id,
          studentName: user?.fullName || verifiedUser.email?.split("@")[0] || "Master Developer",
          trackTitle: track.title,
          issueDate: new Date().toLocaleDateString("en-US", {
            month: "long",
            day: "numeric",
            year: "numeric",
          }),
          scoreAverage: avgScore,
          skillsCertified: track.skillsCovered,
          badgeRole: track.roleBadge,
          isFreeTrack: track.isFree,
        };

        const { error: certErr } = await supabase.from("certificates").insert({
          id: earnedCertificate.id,
          verification_id: earnedCertificate.verificationId,
          user_id: verifiedUser.id,
          track_id: track.id,
          student_name: earnedCertificate.studentName,
          track_title: earnedCertificate.trackTitle,
          badge_role: earnedCertificate.badgeRole,
          issue_date: earnedCertificate.issueDate,
          score_average: earnedCertificate.scoreAverage,
          skills_certified: earnedCertificate.skillsCertified,
          is_free_track: earnedCertificate.isFreeTrack ?? false,
        });

        if (!certErr) {
          setCertificates((prev) => [...prev, earnedCertificate!]);
        }
      }
    }

    return { unlockedNext, earnedCertificate };
  };

  return (
    <DataContext.Provider
      value={{
        enrollments,
        progress,
        certificates,
        careerApplications,
        isLoading,
        activeCheckoutTrack,
        setActiveCheckoutTrack,
        closeCheckout,
        isEnrolled,
        isModuleUnlocked,
        isModuleCompleted,
        getTrackProgress,
        getCertificateByTrackId,
        enrollTrack,
        addCareerApplication,
        withdrawCareerApplication,
        recordQuizAttempt,
        refetch,
        refreshUserData,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) {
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
      recordQuizAttempt: async (): Promise<{ unlockedNext: boolean; earnedCertificate?: Certificate }> => ({ unlockedNext: false }),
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
