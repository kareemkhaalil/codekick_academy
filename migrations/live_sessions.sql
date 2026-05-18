-- ============================================================
-- Live Sessions Module — SQL Migration
-- Run in Supabase SQL Editor
-- ============================================================

-- جدول جلسات البث المباشر
CREATE TABLE IF NOT EXISTS public.live_sessions (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title           TEXT NOT NULL,
    description     TEXT,
    instructor_id   UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    channel_name    TEXT UNIQUE NOT NULL,  -- LiveKit room name
    thumbnail_url   TEXT,
    scheduled_at    TIMESTAMPTZ,
    started_at      TIMESTAMPTZ,
    ended_at        TIMESTAMPTZ,
    status          TEXT DEFAULT 'scheduled' CHECK (status IN ('scheduled','live','ended','cancelled')),
    max_attendees   INT DEFAULT 500,
    is_recorded     BOOLEAN DEFAULT false,
    package_required BOOLEAN DEFAULT false, -- هل محتاج باقة للدخول
    created_at      TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_live_sessions_status ON public.live_sessions(status);
CREATE INDEX IF NOT EXISTS idx_live_sessions_scheduled ON public.live_sessions(scheduled_at);

ALTER TABLE public.live_sessions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Live sessions are public readable" ON public.live_sessions FOR SELECT USING (true);
CREATE POLICY "Admin/Instructor can manage live sessions" ON public.live_sessions FOR ALL
    USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('admin','instructor')));

-- جدول التفاعلات أثناء البث (شات، رفع اليد، تفاعلات)
CREATE TABLE IF NOT EXISTS public.live_interactions (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id  UUID NOT NULL REFERENCES public.live_sessions(id) ON DELETE CASCADE,
    user_id     UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    type        TEXT NOT NULL CHECK (type IN ('chat','raise_hand','reaction','answer','question')),
    content     TEXT,
    is_answered BOOLEAN DEFAULT false,
    created_at  TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_live_interactions_session ON public.live_interactions(session_id);
CREATE INDEX IF NOT EXISTS idx_live_interactions_created ON public.live_interactions(created_at);

ALTER TABLE public.live_interactions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated users can interact" ON public.live_interactions FOR INSERT
    WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Session participants can view interactions" ON public.live_interactions FOR SELECT
    USING (auth.uid() IS NOT NULL);
CREATE POLICY "Admin/Instructor can manage interactions" ON public.live_interactions FOR ALL
    USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('admin','instructor')));

-- جدول الدرجات والنقاط (المحاضر يدي نقاط للطلاب)
CREATE TABLE IF NOT EXISTS public.live_grades (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id  UUID NOT NULL REFERENCES public.live_sessions(id) ON DELETE CASCADE,
    student_id  UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    instructor_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    points      INT NOT NULL DEFAULT 0,
    reason      TEXT,
    granted_at  TIMESTAMPTZ DEFAULT now(),
    UNIQUE (session_id, student_id)
);

ALTER TABLE public.live_grades ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Students can view their own grades" ON public.live_grades FOR SELECT
    USING (auth.uid() = student_id);
CREATE POLICY "Instructor can manage grades" ON public.live_grades FOR ALL
    USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('admin','instructor')));

-- جدول الحضور
CREATE TABLE IF NOT EXISTS public.live_attendance (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id  UUID NOT NULL REFERENCES public.live_sessions(id) ON DELETE CASCADE,
    user_id     UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    joined_at   TIMESTAMPTZ DEFAULT now(),
    left_at     TIMESTAMPTZ,
    UNIQUE (session_id, user_id)
);

ALTER TABLE public.live_attendance ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage their own attendance" ON public.live_attendance FOR ALL
    USING (auth.uid() = user_id);
CREATE POLICY "Instructor can view attendance" ON public.live_attendance FOR SELECT
    USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('admin','instructor')));
