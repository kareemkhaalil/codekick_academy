-- ============================================================
-- CodeKick Academy — Community Channels Migration
-- For Super Admin controlled messaging channels
-- ============================================================

-- 1. Channels Table
CREATE TABLE IF NOT EXISTS public.chat_channels (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    description TEXT,
    is_public BOOLEAN DEFAULT true,          -- True if all students can see it, false if restricted
    target_course_id UUID REFERENCES public.courses(id) ON DELETE SET NULL, -- Tie channel to a specific course optionally
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Channel Members (Enrollment in private channels / Instructor Assignments)
CREATE TABLE IF NOT EXISTS public.channel_members (
    channel_id UUID REFERENCES public.chat_channels(id) ON DELETE CASCADE,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    role TEXT DEFAULT 'student',             -- 'student', 'instructor', 'admin'
    joined_at TIMESTAMPTZ DEFAULT now(),
    PRIMARY KEY (channel_id, user_id)
);

-- 3. Messages Table
CREATE TABLE IF NOT EXISTS public.chat_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    channel_id UUID REFERENCES public.chat_channels(id) ON DELETE CASCADE,
    sender_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    attachments JSONB,                       -- Array of { url: string, type: 'image' | 'file' }
    created_at TIMESTAMPTZ DEFAULT now()
);

-- RLS Policies
ALTER TABLE public.chat_channels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.channel_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;

-- Channels: Admins can do all. Users can see public channels or channels they are members of.
CREATE POLICY "Admins manage channels" ON public.chat_channels
    FOR ALL USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));

CREATE POLICY "Users can view relevant channels" ON public.chat_channels
    FOR SELECT USING (
        is_public = true OR 
        EXISTS (SELECT 1 FROM public.channel_members WHERE channel_id = id AND user_id = auth.uid()) OR
        EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
    );

-- Members: Admins manage all. Users can see members of their channels.
CREATE POLICY "Admins manage members" ON public.channel_members
    FOR ALL USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));

CREATE POLICY "Users view channel members" ON public.channel_members
    FOR SELECT USING (
        EXISTS (SELECT 1 FROM public.channel_members cm WHERE cm.channel_id = channel_members.channel_id AND cm.user_id = auth.uid()) OR
        EXISTS (SELECT 1 FROM public.chat_channels c WHERE c.id = channel_id AND c.is_public = true) OR
        EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
    );

-- Messages: Admins can view all. Users can view/insert in channels they have access to.
CREATE POLICY "Admins view all messages" ON public.chat_messages
    FOR SELECT USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));

CREATE POLICY "Users view and insert messages in their channels" ON public.chat_messages
    FOR ALL USING (
        EXISTS (SELECT 1 FROM public.channel_members WHERE channel_id = chat_messages.channel_id AND user_id = auth.uid()) OR
        EXISTS (SELECT 1 FROM public.chat_channels WHERE id = chat_messages.channel_id AND is_public = true) OR
        EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
    )
    WITH CHECK (sender_id = auth.uid());
