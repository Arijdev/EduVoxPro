-- ==========================================================
-- EduVoxPro — Complete Frontend Web Development Course Migration
-- Safe & Idempotent (does not reset existing tables)
-- ==========================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Seed Track 9: Complete Frontend Web Development
INSERT INTO public.tracks (
  id, slug, title, role_badge, difficulty, estimated_hours,
  price_inr, is_free, tagline, description, skills_covered,
  modules_count, target_audience
)
VALUES (
  'track-complete-frontend',
  'complete-frontend-web-development',
  'Complete Frontend Web Development',
  'Frontend Web Developer',
  'Beginner',
  64,
  89,
  FALSE,
  'Go from zero to job-ready Frontend Developer: HTML5, CSS3, Modern JavaScript, React.js, APIs, real-world projects, and interview mastery.',
  'A complete, industry-oriented frontend engineering certification taking you from how the web works to shipping production React.js applications. Master semantic HTML5, CSS3 Flexbox & Grid, JavaScript ES6+ & async Fetch, Git/GitHub, DevTools, React Hooks & Context API, 6 real-world projects, and technical interview preparation.',
  '["Web Architecture, HTTP & Browser DevTools", "Semantic HTML5, Forms & Accessibility (ARIA)", "CSS3: Box Model, Flexbox, Grid & Responsive Design", "JavaScript ES6+, DOM Manipulation & Async Fetch", "APIs, JSON, Web Storage & Performance/SEO", "React.js: Components, Hooks, Router & Context API", "Clean Code, Git Branching & Vercel/Netlify Deployment", "6 Real-World Projects & Frontend Interview Readiness"]'::jsonb,
  9,
  'Beginners, students, aspiring frontend developers, and individuals preparing for software development careers.'
)
ON CONFLICT (id) DO UPDATE SET price_inr = EXCLUDED.price_inr;

-- 2. Student Assignment Submissions Table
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
