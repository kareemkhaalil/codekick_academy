-- Add search_categories column to platform_settings table
ALTER TABLE platform_settings ADD COLUMN IF NOT EXISTS search_categories JSONB DEFAULT '[]'::jsonb;
