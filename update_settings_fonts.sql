-- Adding font size support to the platform_settings table
ALTER TABLE public.platform_settings 
ADD COLUMN IF NOT EXISTS base_font_size TEXT DEFAULT '16px',
ADD COLUMN IF NOT EXISTS heading_font_size TEXT DEFAULT '2.25rem';
