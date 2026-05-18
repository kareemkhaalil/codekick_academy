-- Migration to support Landing Page Builder and Course Collections
ALTER TABLE public.pages
ADD COLUMN IF NOT EXISTS template TEXT DEFAULT 'default',
ADD COLUMN IF NOT EXISTS settings JSONB DEFAULT '{}'::jsonb,
ADD COLUMN IF NOT EXISTS course_ids UUID[] DEFAULT '{}',
ADD COLUMN IF NOT EXISTS is_published BOOLEAN DEFAULT true;
