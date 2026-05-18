-- ============================================================
-- CodeKick Academy — Scheduling & Subscriptions Migration
-- Run this in your Supabase SQL Editor
-- Generated: 2026-03-09
-- ============================================================

-- ============================================================
-- TABLE: packages
-- ============================================================
CREATE TABLE IF NOT EXISTS public.packages (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title           TEXT NOT NULL,
    description     TEXT,
    price           NUMERIC DEFAULT 0,
    currency        TEXT DEFAULT 'EGP',
    duration_days   INTEGER DEFAULT 30,
    features        JSONB DEFAULT '[]'::jsonb,
    thumbnail_url   TEXT,
    is_active       BOOLEAN DEFAULT true,
    sort_order      INTEGER DEFAULT 0,
    created_at      TIMESTAMPTZ DEFAULT now(),
    updated_at      TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_packages_is_active ON public.packages(is_active);

ALTER TABLE public.packages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Packages are public readable" ON public.packages FOR SELECT USING (true);
CREATE POLICY "Admins can manage packages" ON public.packages FOR ALL
    USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));

-- ============================================================
-- TABLE: package_enrollments
-- ============================================================
CREATE TABLE IF NOT EXISTS public.package_enrollments (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id      UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    package_id      UUID NOT NULL REFERENCES public.packages(id) ON DELETE CASCADE,
    status          TEXT DEFAULT 'pending' CHECK (status IN ('pending','active','cancelled','expired')),
    receipt_url     TEXT,
    notes           TEXT,
    payment_method  TEXT,
    amount_paid     NUMERIC,
    activated_at    TIMESTAMPTZ,
    expires_at      TIMESTAMPTZ,
    created_at      TIMESTAMPTZ DEFAULT now(),
    updated_at      TIMESTAMPTZ DEFAULT now(),
    UNIQUE(student_id, package_id)
);

CREATE INDEX IF NOT EXISTS idx_pkg_enrollments_student ON public.package_enrollments(student_id);
CREATE INDEX IF NOT EXISTS idx_pkg_enrollments_package ON public.package_enrollments(package_id);
CREATE INDEX IF NOT EXISTS idx_pkg_enrollments_status ON public.package_enrollments(status);

ALTER TABLE public.package_enrollments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Students can view their own pkg enrollments" ON public.package_enrollments
    FOR SELECT USING (auth.uid() = student_id);
CREATE POLICY "Students can request pkg enrollment" ON public.package_enrollments
    FOR INSERT WITH CHECK (auth.uid() = student_id);
CREATE POLICY "Students can update their receipt" ON public.package_enrollments
    FOR UPDATE USING (auth.uid() = student_id AND status = 'pending');
CREATE POLICY "Admins can manage all pkg enrollments" ON public.package_enrollments
    FOR ALL USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "Instructors can view their students pkg enrollments" ON public.package_enrollments
    FOR SELECT USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'instructor'));

-- ============================================================
-- TABLE: timetable
-- ============================================================
CREATE TABLE IF NOT EXISTS public.timetable (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    package_id      UUID REFERENCES public.packages(id) ON DELETE CASCADE,
    instructor_id   UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    title           TEXT NOT NULL,
    description     TEXT,
    start_time      TIMESTAMPTZ NOT NULL,
    end_time        TIMESTAMPTZ NOT NULL,
    status          TEXT DEFAULT 'upcoming' CHECK (status IN ('upcoming','live','completed','cancelled')),
    livekit_room    TEXT,               -- LiveKit room name (set when session starts)
    is_recurring    BOOLEAN DEFAULT false,
    recurrence_rule TEXT,               -- e.g. 'WEEKLY' for cron-style future use
    max_attendees   INTEGER DEFAULT 100,
    created_at      TIMESTAMPTZ DEFAULT now(),
    updated_at      TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_timetable_package ON public.timetable(package_id);
CREATE INDEX IF NOT EXISTS idx_timetable_instructor ON public.timetable(instructor_id);
CREATE INDEX IF NOT EXISTS idx_timetable_start_time ON public.timetable(start_time);
CREATE INDEX IF NOT EXISTS idx_timetable_status ON public.timetable(status);

ALTER TABLE public.timetable ENABLE ROW LEVEL SECURITY;

-- Admin: full access
CREATE POLICY "Admins can manage timetable" ON public.timetable FOR ALL
    USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));

-- Instructors: can read sessions assigned to them
CREATE POLICY "Instructors can view their schedule" ON public.timetable FOR SELECT
    USING (instructor_id = auth.uid() OR EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));

-- Instructors: can update status of their own sessions (e.g. go live)
CREATE POLICY "Instructors can update their sessions" ON public.timetable FOR UPDATE
    USING (instructor_id = auth.uid());

-- Students: can read timetable for packages they are enrolled in
CREATE POLICY "Students can view enrolled package timetable" ON public.timetable FOR SELECT
    USING (
        package_id IS NULL
        OR EXISTS (
            SELECT 1 FROM public.package_enrollments pe
            WHERE pe.package_id = timetable.package_id
              AND pe.student_id = auth.uid()
              AND pe.status = 'active'
        )
    );

-- ============================================================
-- TABLE: materials
-- ============================================================
CREATE TABLE IF NOT EXISTS public.materials (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    package_id      UUID REFERENCES public.packages(id) ON DELETE CASCADE,
    timetable_id    UUID REFERENCES public.timetable(id) ON DELETE SET NULL,
    title           TEXT NOT NULL,
    description     TEXT,
    url             TEXT NOT NULL,
    type            TEXT DEFAULT 'link' CHECK (type IN ('link','file','video','pdf')),
    sort_order      INTEGER DEFAULT 0,
    created_at      TIMESTAMPTZ DEFAULT now(),
    uploaded_by     UUID REFERENCES public.profiles(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_materials_package ON public.materials(package_id);
CREATE INDEX IF NOT EXISTS idx_materials_timetable ON public.materials(timetable_id);

ALTER TABLE public.materials ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins and instructors can manage materials" ON public.materials FOR ALL
    USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('admin','instructor')));

CREATE POLICY "Students can view materials for enrolled packages" ON public.materials FOR SELECT
    USING (
        package_id IS NULL
        OR EXISTS (
            SELECT 1 FROM public.package_enrollments pe
            WHERE pe.package_id = materials.package_id
              AND pe.student_id = auth.uid()
              AND pe.status = 'active'
        )
    );

-- ============================================================
-- TABLE: notifications
-- ============================================================
CREATE TABLE IF NOT EXISTS public.notifications (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    title           TEXT NOT NULL,
    body            TEXT,
    type            TEXT DEFAULT 'general' CHECK (type IN ('session_reminder','enrollment','general','payment')),
    is_read         BOOLEAN DEFAULT false,
    link            TEXT,
    scheduled_for   TIMESTAMPTZ,
    created_at      TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_notifications_user ON public.notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_read ON public.notifications(is_read);
CREATE INDEX IF NOT EXISTS idx_notifications_created ON public.notifications(created_at DESC);

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view their own notifications" ON public.notifications
    FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can mark their own notifications read" ON public.notifications
    FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Admins can insert notifications for anyone" ON public.notifications
    FOR INSERT WITH CHECK (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('admin','instructor')));
CREATE POLICY "System can insert notifications" ON public.notifications
    FOR INSERT WITH CHECK (true);  -- Allow server-side inserts via service role

-- ============================================================
-- FUNCTION: notify_upcoming_sessions
-- Designed to be called by a pg_cron job every 5 minutes.
-- Inserts a reminder notification for any session starting in 10-20 minutes.
-- ============================================================
CREATE OR REPLACE FUNCTION public.notify_upcoming_sessions()
RETURNS void AS $$
DECLARE
    sess RECORD;
    student RECORD;
BEGIN
    -- For each upcoming session starting in 10–20 minutes
    FOR sess IN
        SELECT t.id, t.title, t.package_id, t.instructor_id, t.start_time
        FROM public.timetable t
        WHERE t.status = 'upcoming'
          AND t.start_time BETWEEN (now() + interval '10 minutes') AND (now() + interval '20 minutes')
    LOOP
        -- Notify the instructor
        IF sess.instructor_id IS NOT NULL THEN
            INSERT INTO public.notifications (user_id, title, body, type, link)
            SELECT sess.instructor_id,
                   'حصتك على وشك تبدأ!',
                   'الحصة "' || sess.title || '" ستبدأ خلال 15 دقيقة.',
                   'session_reminder',
                   '/dashboard/instructor/schedule'
            WHERE NOT EXISTS (
                SELECT 1 FROM public.notifications n
                WHERE n.user_id = sess.instructor_id
                  AND n.type = 'session_reminder'
                  AND n.created_at > now() - interval '30 minutes'
                  AND n.body LIKE '%' || sess.title || '%'
            );
        END IF;

        -- Notify all active students in this package
        FOR student IN
            SELECT pe.student_id
            FROM public.package_enrollments pe
            WHERE pe.package_id = sess.package_id
              AND pe.status = 'active'
        LOOP
            INSERT INTO public.notifications (user_id, title, body, type, link)
            SELECT student.student_id,
                   'حصتك على وشك تبدأ!',
                   'الحصة "' || sess.title || '" ستبدأ خلال 15 دقيقة.',
                   'session_reminder',
                   '/dashboard/student/timetable'
            WHERE NOT EXISTS (
                SELECT 1 FROM public.notifications n
                WHERE n.user_id = student.student_id
                  AND n.type = 'session_reminder'
                  AND n.created_at > now() - interval '30 minutes'
                  AND n.body LIKE '%' || sess.title || '%'
            );
        END LOOP;
    END LOOP;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================
-- FUNCTION: activate_package_enrollment
-- Called when admin approves a package enrollment.
-- Sets activated_at and calculates expires_at based on package duration_days.
-- ============================================================
CREATE OR REPLACE FUNCTION public.activate_package_enrollment()
RETURNS TRIGGER AS $$
DECLARE
    pkg_duration INTEGER;
BEGIN
    IF NEW.status = 'active' AND (OLD.status IS NULL OR OLD.status != 'active') THEN
        SELECT duration_days INTO pkg_duration
        FROM public.packages WHERE id = NEW.package_id;

        NEW.activated_at := now();
        NEW.expires_at := now() + (COALESCE(pkg_duration, 30) || ' days')::interval;

        -- Create a notification for the student
        INSERT INTO public.notifications (user_id, title, body, type, link)
        VALUES (
            NEW.student_id,
            'تم تفعيل اشتراكك!',
            'تم قبول اشتراكك وتفعيله. يمكنك الآن الوصول لجدولك ومواد الباقة.',
            'enrollment',
            '/dashboard/student/timetable'
        );
    END IF;

    IF NEW.status = 'cancelled' AND (OLD.status IS NULL OR OLD.status != 'cancelled') THEN
        INSERT INTO public.notifications (user_id, title, body, type, link)
        VALUES (
            NEW.student_id,
            'تم رفض طلب الاشتراك',
            'نأسف، تم رفض طلب اشتراكك. يرجى التواصل مع الدعم.',
            'enrollment',
            '/packages'
        );
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_package_enrollment_status_change ON public.package_enrollments;
CREATE TRIGGER on_package_enrollment_status_change
    BEFORE UPDATE ON public.package_enrollments
    FOR EACH ROW EXECUTE FUNCTION public.activate_package_enrollment();

-- Grant access to authenticated users for realtime
GRANT SELECT ON public.notifications TO authenticated;
GRANT SELECT ON public.timetable TO authenticated;
GRANT SELECT ON public.packages TO authenticated;
GRANT SELECT ON public.package_enrollments TO authenticated;
GRANT SELECT ON public.materials TO authenticated;

-- ============================================================
-- TABLE: payment_methods
-- ============================================================
CREATE TABLE IF NOT EXISTS public.payment_methods (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title           TEXT NOT NULL,
    description     TEXT,             -- Short description
    instructions    TEXT,             -- Detailed instructions
    image_url       TEXT,
    type            TEXT NOT NULL DEFAULT 'manual' CHECK (type IN ('manual','gateway')),
    gateway_provider TEXT,
    is_active       BOOLEAN DEFAULT true,
    display_order   INTEGER DEFAULT 0,
    created_at      TIMESTAMPTZ DEFAULT now(),
    updated_at      TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.payment_methods ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Payment methods are public readable" ON public.payment_methods FOR SELECT USING (true);
CREATE POLICY "Admins can manage payment methods" ON public.payment_methods FOR ALL
    USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));

-- Insert default payment methods
INSERT INTO public.payment_methods (title, instructions, display_order, type)
VALUES 
    ('فودافون كاش', 'برجاء التحويل على رقم 010xxxxxxxx وكتابة رقم الهاتف المحول منه في الملاحظات.', 1, 'manual'),
    ('تحويل بنكي', 'رقم الحساب: xxxx-xxxx-xxxx-xxxx البنك الأهلي المصري.', 2, 'manual')
ON CONFLICT DO NOTHING;

GRANT SELECT ON public.payment_methods TO authenticated;
GRANT SELECT ON public.payment_methods TO anon;

-- Fix for profiles table (missing columns for instructors)
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS show_in_banner BOOLEAN DEFAULT false;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS display_order INTEGER DEFAULT 0;
