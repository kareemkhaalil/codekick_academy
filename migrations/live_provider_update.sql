-- ============================================================
-- CodeKick Academy — Live Provider Setting Migration
-- Adds 'live_provider' to platform_settings to toggle between Zoom and LiveKit.
-- ============================================================

ALTER TABLE public.platform_settings 
ADD COLUMN IF NOT EXISTS live_provider TEXT DEFAULT 'zoom' CHECK (live_provider IN ('zoom', 'livekit'));

-- Add comment for documentation
COMMENT ON COLUMN public.platform_settings.live_provider IS 'Toggles the live meeting provider (zoom or livekit) for cohort group sessions.';
