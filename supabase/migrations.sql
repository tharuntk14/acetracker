-- ============================================================
-- AceNgage — Schema Migrations
-- Run in: Supabase Dashboard → SQL Editor
-- ============================================================

-- 1. Add report_format column to reports
ALTER TABLE public.reports ADD COLUMN IF NOT EXISTS report_format TEXT DEFAULT 'Draft';

-- 2. Add profile columns
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS date_of_birth DATE;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS avatar_url TEXT;

-- 3. Update default role values (rename old 'Member' to new role name)
UPDATE public.profiles SET role = 'Analytics Team Member' WHERE role = 'Member' OR role IS NULL;

-- 4. Allow profile insert (needed for onboarding upsert)
DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = id);

-- 5. Role-based report visibility
--    Team Lead: sees all reports
--    Team Member: sees only their own reports
DROP POLICY IF EXISTS "Team can read reports" ON public.reports;
CREATE POLICY "Role-based read reports"
  ON public.reports FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'Analytics Team Lead'
    )
    OR created_by = auth.uid()
  );

-- 6. Create avatars storage bucket (run once)
INSERT INTO storage.buckets (id, name, public)
VALUES ('avatars', 'avatars', true)
ON CONFLICT (id) DO NOTHING;

-- Allow authenticated users to upload their own avatar
DROP POLICY IF EXISTS "Avatar upload" ON storage.objects;
CREATE POLICY "Avatar upload"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text);

DROP POLICY IF EXISTS "Avatar read" ON storage.objects;
CREATE POLICY "Avatar read"
  ON storage.objects FOR SELECT TO public
  USING (bucket_id = 'avatars');

DROP POLICY IF EXISTS "Avatar update" ON storage.objects;
CREATE POLICY "Avatar update"
  ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text);
