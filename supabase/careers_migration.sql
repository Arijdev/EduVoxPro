-- ==========================================================
-- EduVoxPro — Careers & Resume Upload Migration (Safe & Idempotent)
-- Run this in Supabase SQL Editor without resetting existing tables.
-- ==========================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Career Applications Table
CREATE TABLE IF NOT EXISTS public.career_applications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  role_id TEXT NOT NULL CHECK (
    role_id IN (
      'frontend-web-development',
      'agentic-ai-development',
      'content-writer',
      'technical-lead',
      'project-manager'
    )
  ),
  role_title TEXT NOT NULL,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  portfolio_url TEXT,
  experience_years INTEGER NOT NULL DEFAULT 0 CHECK (experience_years >= 0 AND experience_years <= 60),
  cover_letter TEXT NOT NULL,
  resume_path TEXT NOT NULL,
  resume_filename TEXT NOT NULL,
  resume_size_bytes INTEGER NOT NULL CHECK (resume_size_bytes > 0 AND resume_size_bytes <= 5242880),
  client_ip TEXT,
  cf_ray TEXT,
  turnstile_verified BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'submitted' CHECK (
    status IN ('submitted', 'reviewing', 'shortlisted', 'rejected', 'hired')
  ),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_career_applications_role_created
  ON public.career_applications (role_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_career_applications_email_role
  ON public.career_applications (email, role_id);

-- 2. Strict Row Level Security (Applicant PII is never publicly readable)
ALTER TABLE public.career_applications ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow verified career application submissions" ON public.career_applications;
CREATE POLICY "Allow verified career application submissions"
  ON public.career_applications
  FOR INSERT
  WITH CHECK (
    turnstile_verified = TRUE
    AND char_length(full_name) >= 2
    AND char_length(email) >= 5
    AND char_length(cover_letter) >= 20
  );

DROP POLICY IF EXISTS "Admins can view career applications" ON public.career_applications;
CREATE POLICY "Admins can view career applications"
  ON public.career_applications
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
    )
  );

-- 3. Private Storage Bucket for Resumes (max 5MB, PDF/DOC/DOCX only)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'career-resumes',
  'career-resumes',
  FALSE,
  5242880,
  ARRAY[
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ]
)
ON CONFLICT (id) DO UPDATE SET
  public = FALSE,
  file_size_limit = 5242880,
  allowed_mime_types = ARRAY[
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ];

-- 4. Storage RLS Policies for career-resumes
DROP POLICY IF EXISTS "Allow career resume uploads" ON storage.objects;
CREATE POLICY "Allow career resume uploads"
  ON storage.objects
  FOR INSERT
  WITH CHECK (
    bucket_id = 'career-resumes'
    AND (storage.foldername(name))[1] IN (
      'frontend-web-development',
      'agentic-ai-development',
      'content-writer',
      'technical-lead',
      'project-manager'
    )
  );
