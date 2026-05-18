-- Add advanced logo/branding customization fields to platform_settings
ALTER TABLE public.platform_settings 
ADD COLUMN IF NOT EXISTS show_site_name_with_logo BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS site_name_position TEXT DEFAULT 'right',
ADD COLUMN IF NOT EXISTS logo_height TEXT DEFAULT '48px',
ADD COLUMN IF NOT EXISTS logo_bg_color TEXT DEFAULT 'transparent',
ADD COLUMN IF NOT EXISTS site_name_font_size TEXT DEFAULT '1.5rem';
