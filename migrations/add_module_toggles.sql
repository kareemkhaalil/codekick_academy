-- ============================================================
-- Migration for EXISTING Supabase projects (already have tables)
-- Add module toggle columns to platform_settings
-- ============================================================

ALTER TABLE public.platform_settings
    ADD COLUMN IF NOT EXISTS module_courses_enabled  BOOLEAN DEFAULT true,
    ADD COLUMN IF NOT EXISTS module_packages_enabled BOOLEAN DEFAULT true;

-- Update existing row to have defaults
UPDATE public.platform_settings
SET
    module_courses_enabled  = COALESCE(module_courses_enabled, true),
    module_packages_enabled = COALESCE(module_packages_enabled, true);
