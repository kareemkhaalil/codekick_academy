-- ============================================================
-- CodeKick Academy — Groups / Cohort System Migration (التسكين)
-- Run this in your Supabase SQL Editor
-- Generated: 2026-05-19
-- ============================================================

-- ============================================================
-- TABLE: groups (المجموعات الدراسية)
-- Each group links to an optional course/package/level and
-- a mandatory instructor. One persistent Zoom link per group.
-- ============================================================
CREATE TABLE IF NOT EXISTS public.groups (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name            TEXT NOT NULL,
    course_id       UUID REFERENCES public.courses(id) ON DELETE SET NULL,
    package_id      UUID REFERENCES public.packages(id) ON DELETE SET NULL,
    level_id        UUID REFERENCES public.package_levels(id) ON DELETE SET NULL,
    instructor_id   UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    max_capacity    INTEGER NOT NULL DEFAULT 20,
    status          TEXT DEFAULT 'pending' CHECK (status IN ('pending','active','completed')),
    zoom_meeting_id TEXT,
    zoom_join_url   TEXT,
    created_at      TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_groups_instructor ON public.groups(instructor_id);
CREATE INDEX IF NOT EXISTS idx_groups_course ON public.groups(course_id);
CREATE INDEX IF NOT EXISTS idx_groups_package ON public.groups(package_id);
CREATE INDEX IF NOT EXISTS idx_groups_status ON public.groups(status);

ALTER TABLE public.groups ENABLE ROW LEVEL SECURITY;

-- Admin: full access
CREATE POLICY "Admins can manage groups" ON public.groups FOR ALL
    USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));

-- Instructors: can see groups they teach
CREATE POLICY "Instructors can view their groups" ON public.groups FOR SELECT
    USING (instructor_id = auth.uid());

-- Students: can see groups they are enrolled in
CREATE POLICY "Students can view enrolled groups" ON public.groups FOR SELECT
    USING (EXISTS (
        SELECT 1 FROM public.group_students gs
        WHERE gs.group_id = groups.id AND gs.student_id = auth.uid()
    ));

-- ============================================================
-- TABLE: group_schedules (مواعيد المجموعات المتكررة)
-- Defines recurring day/time slots for each group.
-- day_of_week: 0=Sunday, 1=Monday, ... 6=Saturday
-- ============================================================
CREATE TABLE IF NOT EXISTS public.group_schedules (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    group_id    UUID NOT NULL REFERENCES public.groups(id) ON DELETE CASCADE,
    day_of_week INTEGER NOT NULL CHECK (day_of_week >= 0 AND day_of_week <= 6),
    start_time  TIME NOT NULL,
    end_time    TIME NOT NULL,
    start_date  DATE NOT NULL DEFAULT CURRENT_DATE,
    end_date    DATE,
    created_at  TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_group_schedules_group ON public.group_schedules(group_id);
CREATE INDEX IF NOT EXISTS idx_group_schedules_day ON public.group_schedules(day_of_week);

ALTER TABLE public.group_schedules ENABLE ROW LEVEL SECURITY;

-- Admin: full access
CREATE POLICY "Admins can manage group schedules" ON public.group_schedules FOR ALL
    USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));

-- Instructors: can see schedules for their groups
CREATE POLICY "Instructors can view their group schedules" ON public.group_schedules FOR SELECT
    USING (EXISTS (
        SELECT 1 FROM public.groups g
        WHERE g.id = group_schedules.group_id AND g.instructor_id = auth.uid()
    ));

-- Students: can see schedules for their enrolled groups
CREATE POLICY "Students can view enrolled group schedules" ON public.group_schedules FOR SELECT
    USING (EXISTS (
        SELECT 1 FROM public.group_students gs
        WHERE gs.group_id = group_schedules.group_id AND gs.student_id = auth.uid()
    ));

-- ============================================================
-- TABLE: group_students (تسكين الطلاب في المجموعات)
-- Many-to-Many: assigns students to groups
-- ============================================================
CREATE TABLE IF NOT EXISTS public.group_students (
    group_id    UUID NOT NULL REFERENCES public.groups(id) ON DELETE CASCADE,
    student_id  UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    joined_at   TIMESTAMPTZ DEFAULT now(),
    PRIMARY KEY (group_id, student_id)
);

CREATE INDEX IF NOT EXISTS idx_group_students_student ON public.group_students(student_id);
CREATE INDEX IF NOT EXISTS idx_group_students_group ON public.group_students(group_id);

ALTER TABLE public.group_students ENABLE ROW LEVEL SECURITY;

-- Admin: full access
CREATE POLICY "Admins can manage group students" ON public.group_students FOR ALL
    USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));

-- Instructors: can see students in their groups
CREATE POLICY "Instructors can view their group students" ON public.group_students FOR SELECT
    USING (EXISTS (
        SELECT 1 FROM public.groups g
        WHERE g.id = group_students.group_id AND g.instructor_id = auth.uid()
    ));

-- Students: can see their own assignments
CREATE POLICY "Students can view their own group assignments" ON public.group_students FOR SELECT
    USING (student_id = auth.uid());

-- ============================================================
-- GRANTS for authenticated users
-- ============================================================
GRANT SELECT ON public.groups TO authenticated;
GRANT SELECT ON public.group_schedules TO authenticated;
GRANT SELECT ON public.group_students TO authenticated;

-- Admin service_role needs full access (handled by RLS bypass)
GRANT ALL ON public.groups TO service_role;
GRANT ALL ON public.group_schedules TO service_role;
GRANT ALL ON public.group_students TO service_role;
