-- Migration to add missing redesign columns to courses table
ALTER TABLE public.courses 
ADD COLUMN IF NOT EXISTS short_desc TEXT,
ADD COLUMN IF NOT EXISTS type TEXT DEFAULT 'course',
ADD COLUMN IF NOT EXISTS cta_text TEXT DEFAULT 'اشترك الآن',
ADD COLUMN IF NOT EXISTS cta_url TEXT,
ADD COLUMN IF NOT EXISTS is_recommended BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS videos_count INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS display_order INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS original_price NUMERIC DEFAULT 0;

-- Adjust enrollments columns for better tracking
ALTER TABLE public.enrollments
ADD COLUMN IF NOT EXISTS completed_lectures INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS is_completed BOOLEAN DEFAULT false;
