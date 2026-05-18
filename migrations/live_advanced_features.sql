-- ============================================================
-- Advanced Live Streaming Features — SQL Migration
-- ============================================================

-- 1. Support Private Messaging in interactions
ALTER TABLE public.live_interactions 
ADD COLUMN IF NOT EXISTS recipient_id UUID REFERENCES public.profiles(id);

-- 2. Global Room Settings (Permissions & Recording)
CREATE TABLE IF NOT EXISTS public.live_room_settings (
    session_id  UUID PRIMARY KEY, -- Can be live_session ID or timetable ID
    chat_enabled BOOLEAN DEFAULT true,
    mic_enabled  BOOLEAN DEFAULT true,
    cam_enabled  BOOLEAN DEFAULT true,
    recording_status TEXT DEFAULT 'inactive', -- 'inactive', 'active', 'paused'
    is_group_chat_locked BOOLEAN DEFAULT false,
    updated_at   TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS for settings
ALTER TABLE public.live_room_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view room settings" ON public.live_room_settings FOR SELECT USING (true);
CREATE POLICY "Instructors can manage room settings" ON public.live_room_settings FOR ALL
    USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('admin','instructor')));

-- 3. Individual Participant Permissions
CREATE TABLE IF NOT EXISTS public.live_participant_permissions (
    session_id  UUID NOT NULL,
    user_id     UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    can_chat    BOOLEAN DEFAULT true,
    can_mic     BOOLEAN DEFAULT true,
    can_cam     BOOLEAN DEFAULT true,
    is_blocked  BOOLEAN DEFAULT false,
    PRIMARY KEY (session_id, user_id)
);

-- Enable RLS for participant permissions
ALTER TABLE public.live_participant_permissions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view their own permissions" ON public.live_participant_permissions FOR SELECT 
    USING (auth.uid() = user_id);
CREATE POLICY "Instructors can view all permissions" ON public.live_participant_permissions FOR SELECT
    USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('admin','instructor')));
CREATE POLICY "Instructors can manage permissions" ON public.live_participant_permissions FOR ALL
    USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('admin','instructor')));

-- 4. Extend live_interactions types if needed
-- (The existing CHECK constraint might be tight, let's update it)
ALTER TABLE public.live_interactions DROP CONSTRAINT IF EXISTS live_interactions_type_check;
ALTER TABLE public.live_interactions ADD CONSTRAINT live_interactions_type_check 
CHECK (type IN ('chat','raise_hand','reaction','answer','question','private_chat','system_alert'));
