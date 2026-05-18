-- ==========================================
-- مسار التحديث: إضافة الحقول المفقودة لجدول الكورسات (Courses)
-- ==========================================

-- إضافة حقلرابط المحاضر في جدول profiles (إن لم يكن موجوداً)
ALTER TABLE public.courses
ADD COLUMN IF NOT EXISTS instructor_user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
ADD COLUMN IF NOT EXISTS instructor_name TEXT,
ADD COLUMN IF NOT EXISTS instructor_image_url TEXT,
ADD COLUMN IF NOT EXISTS instructor_bio TEXT,
ADD COLUMN IF NOT EXISTS instructor_title TEXT,
ADD COLUMN IF NOT EXISTS instructor_rating NUMERIC DEFAULT 0,
ADD COLUMN IF NOT EXISTS instructor_reviews_count INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS instructor_students_count INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS instructor_courses_count INTEGER DEFAULT 0;

-- إضافة حقول الشهادات والدبلومات
ALTER TABLE public.courses
ADD COLUMN IF NOT EXISTS about_text TEXT,
ADD COLUMN IF NOT EXISTS about_video_url TEXT,
ADD COLUMN IF NOT EXISTS requirements JSONB DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS why_us JSONB DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS accreditations JSONB DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS program_tabs JSONB DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS stats JSONB DEFAULT '[]'::jsonb;

-- إضافة حقول العرض (Flags)
ALTER TABLE public.courses
ADD COLUMN IF NOT EXISTS show_in_banner BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS is_bestseller BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS is_new BOOLEAN DEFAULT false;

-- تحديث حقل الـ RLS ليسمح للمحاضرين بإدارة كورساتهم والكورسات الجديدة
DROP POLICY IF EXISTS "Instructors can manage their own courses" ON public.courses;
CREATE POLICY "Instructors can manage their own courses"
  ON public.courses
  FOR ALL
  USING (
    auth.uid() = instructor_user_id OR 
    EXISTS (SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
  );

-- سياسة لتمكين إدخال الكورسات الجديدة للمحاضر الذي ينشئها
DROP POLICY IF EXISTS "Instructors can insert courses" ON public.courses;
CREATE POLICY "Instructors can insert courses"
  ON public.courses
  FOR INSERT
  WITH CHECK (
    auth.uid() = instructor_user_id OR 
    EXISTS (SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
  );

-- ==========================================
-- يرجى تشغيل هذا السكربت في Supabase SQL Editor
-- ==========================================
