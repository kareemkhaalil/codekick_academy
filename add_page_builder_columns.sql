-- Add new columns for the custom page builder to public.pages

ALTER TABLE public.pages
ADD COLUMN IF NOT EXISTS "template" TEXT DEFAULT 'default',
ADD COLUMN IF NOT EXISTS "settings" JSONB DEFAULT '{}'::jsonb,
ADD COLUMN IF NOT EXISTS "course_ids" JSONB DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS "is_published" BOOLEAN DEFAULT true;
