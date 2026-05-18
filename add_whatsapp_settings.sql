-- Add WhatsApp floating button settings to platform_settings
ALTER TABLE platform_settings 
ADD COLUMN IF NOT EXISTS show_whatsapp_button BOOLEAN DEFAULT TRUE,
ADD COLUMN IF NOT EXISTS whatsapp_number TEXT DEFAULT '201234567890';
