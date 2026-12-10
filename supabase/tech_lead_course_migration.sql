-- ==========================================================
-- EduVoxPro — Technical Lead Development Program Migration
-- Safe & Idempotent (does not reset existing tables)
-- ==========================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Seed Track 10: Technical Lead Development Program
INSERT INTO public.tracks (
  id, slug, title, role_badge, difficulty, estimated_hours,
  price_inr, is_free, tagline, description, skills_covered,
  modules_count, target_audience
)
VALUES (
  'track-technical-lead',
  'technical-lead-development-program',
  'Technical Lead Development Program',
  'Technical Lead & Systems Architect',
  'Advanced',
  84,
  99,
  FALSE,
  'Master software architecture, system design, engineering decision-making, code quality, DevOps, team leadership, and production reliability.',
  'A comprehensive 14-module leadership and architecture program preparing software engineers to step into Technical Lead roles. Cover SOLID & design patterns, distributed system design, backend/frontend/database architecture, CI/CD & cloud rollbacks, code review & QA, agile delivery, incident response, and a full Technical Lead capstone.',
  '["Technical Leadership & Architectural Ownership", "SOLID, Design Patterns & Clean Refactoring", "Distributed System Design & Scalability", "Backend API Security, Auth & Rate Limiting", "Frontend & Database Architecture (SQL/NoSQL)", "DevOps, CI/CD, Docker & Rollback Strategies", "Code Reviews, Testing & Technical Debt Strategy", "Agile Delivery, Incident RCA & Capstone Execution"]'::jsonb,
  14,
  'Software Developers, Full-Stack Developers, Frontend/Backend Engineers, and Senior Engineers transitioning into Technical Lead and Architecture roles.'
)
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  price_inr = EXCLUDED.price_inr,
  modules_count = EXCLUDED.modules_count;

-- 2. Ensure assignment_submissions table & RLS exist
CREATE TABLE IF NOT EXISTS public.assignment_submissions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  track_id TEXT NOT NULL REFERENCES public.tracks(id) ON DELETE CASCADE,
  module_id TEXT NOT NULL,
  submission_url TEXT NOT NULL,
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'submitted' CHECK (status IN ('submitted', 'reviewed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, module_id)
);

CREATE INDEX IF NOT EXISTS idx_assignment_submissions_user_track
  ON public.assignment_submissions (user_id, track_id);

ALTER TABLE public.assignment_submissions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users view own assignment submissions" ON public.assignment_submissions;
CREATE POLICY "Users view own assignment submissions"
  ON public.assignment_submissions
  FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users upsert own assignment submissions" ON public.assignment_submissions;
CREATE POLICY "Users upsert own assignment submissions"
  ON public.assignment_submissions
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users update own assignment submissions" ON public.assignment_submissions;
CREATE POLICY "Users update own assignment submissions"
  ON public.assignment_submissions
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
