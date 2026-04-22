-- ============================================================
-- AceTracker — Supabase Schema
-- Run this entire file in: Supabase Dashboard → SQL Editor
-- ============================================================

-- Reports table
CREATE TABLE IF NOT EXISTS public.reports (
  id                      UUID        DEFAULT gen_random_uuid() PRIMARY KEY,
  sl_no                   SERIAL,
  assigned_date           DATE,
  employee_name           TEXT        NOT NULL,
  client_name             TEXT        NOT NULL,
  data_period             TEXT,
  client_type             TEXT        DEFAULT 'Ongoing',
  report_type             TEXT        DEFAULT 'Monthly',
  type                    TEXT        DEFAULT 'Standard',
  rls                     TEXT,
  attrition               TEXT        DEFAULT 'Non-Attrition',
  priority                TEXT        DEFAULT 'Medium',
  report_status           TEXT        DEFAULT 'Yet to Start',
  raw_data_status         TEXT        DEFAULT 'Pending',
  qc_date                 DATE,
  qc_node_checks          TEXT        DEFAULT 'N/A',
  internal_reporting_date DATE,
  client_reporting_date   DATE,
  inferencing_sent_date   DATE,
  inferencing_status      TEXT        DEFAULT 'Not Started',
  inferencing_done_date   DATE,
  qc_reviewer             TEXT,
  qc_remarks              TEXT,
  qc_confirmation_date    DATE,
  progress_pct            INTEGER     DEFAULT 0,
  overall_status          TEXT        DEFAULT 'Not Started',
  actual_sent_date        DATE,
  final_status            TEXT        DEFAULT 'Incomplete',
  on_time_delayed         TEXT        DEFAULT 'Pending',
  delay_reason            TEXT,
  notes_remarks           TEXT,
  month_year              TEXT,
  created_by              UUID        REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at              TIMESTAMPTZ DEFAULT NOW(),
  updated_at              TIMESTAMPTZ DEFAULT NOW()
);

-- Monthly summaries table
CREATE TABLE IF NOT EXISTS public.monthly_summaries (
  id                UUID        DEFAULT gen_random_uuid() PRIMARY KEY,
  month_year        TEXT        UNIQUE NOT NULL,
  total_reports     INTEGER     DEFAULT 0,
  completed         INTEGER     DEFAULT 0,
  delayed           INTEGER     DEFAULT 0,
  on_time           INTEGER     DEFAULT 0,
  pending           INTEGER     DEFAULT 0,
  avg_turnaround_days INTEGER   DEFAULT 0,
  completion_rate   INTEGER     DEFAULT 0,
  delay_rate        INTEGER     DEFAULT 0,
  by_employee       JSONB       DEFAULT '{}',
  by_client         JSONB       DEFAULT '{}',
  by_status         JSONB       DEFAULT '{}',
  generated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- User profiles (display name, role)
CREATE TABLE IF NOT EXISTS public.profiles (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name   TEXT,
  role        TEXT DEFAULT 'Member',
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)));
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS reports_updated_at ON public.reports;
CREATE TRIGGER reports_updated_at
  BEFORE UPDATE ON public.reports
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

-- ── Row Level Security ──────────────────────────────────────────
ALTER TABLE public.reports           ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.monthly_summaries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles          ENABLE ROW LEVEL SECURITY;

-- All authenticated users can read all reports (team-wide visibility)
CREATE POLICY "Team can read reports"
  ON public.reports FOR SELECT
  TO authenticated USING (true);

-- Any authenticated user can insert
CREATE POLICY "Team can insert reports"
  ON public.reports FOR INSERT
  TO authenticated WITH CHECK (auth.uid() IS NOT NULL);

-- Any authenticated user can update (team internal tool — trust the team)
CREATE POLICY "Team can update reports"
  ON public.reports FOR UPDATE
  TO authenticated USING (true);

-- Any authenticated user can delete
CREATE POLICY "Team can delete reports"
  ON public.reports FOR DELETE
  TO authenticated USING (true);

-- Summaries: all authenticated can read/write
CREATE POLICY "Team can read summaries"
  ON public.monthly_summaries FOR SELECT TO authenticated USING (true);
CREATE POLICY "Team can write summaries"
  ON public.monthly_summaries FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Profiles
CREATE POLICY "Users can read all profiles"
  ON public.profiles FOR SELECT TO authenticated USING (true);
CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = id);
