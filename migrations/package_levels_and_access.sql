-- ============================================================
-- CodeKick Academy — Package Levels & Advanced Instructor Access
-- ============================================================

-- 1. Table for Package Levels
CREATE TABLE IF NOT EXISTS public.package_levels (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    package_id      UUID NOT NULL REFERENCES public.packages(id) ON DELETE CASCADE,
    title           TEXT NOT NULL, -- e.g. "المستوى الأول", "Advanced"
    description     TEXT,
    sort_order      INTEGER DEFAULT 0,
    created_at      TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.package_levels ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Package levels are public readable" ON public.package_levels FOR SELECT USING (true);
CREATE POLICY "Admins can manage package levels" ON public.package_levels FOR ALL
    USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));

-- 2. Update package_enrollments to include level
ALTER TABLE public.package_enrollments ADD COLUMN IF NOT EXISTS level_id UUID REFERENCES public.package_levels(id) ON DELETE SET NULL;

-- 3. Instructor Access Control Table
-- This determines which instructor manages which package/level/course
CREATE TABLE IF NOT EXISTS public.instructor_access (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    instructor_id   UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    package_id      UUID REFERENCES public.packages(id) ON DELETE CASCADE,
    level_id        UUID REFERENCES public.package_levels(id) ON DELETE CASCADE, -- NULL means all levels in the package
    course_id       UUID REFERENCES public.courses(id) ON DELETE CASCADE,
    access_type     TEXT DEFAULT 'view_only' CHECK (access_type IN ('full', 'view_only')),
    granted_at      TIMESTAMPTZ DEFAULT now(),
    UNIQUE(instructor_id, package_id, level_id, course_id)
);

ALTER TABLE public.instructor_access ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can manage instructor access" ON public.instructor_access FOR ALL
    USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "Instructors can view their own access" ON public.instructor_access FOR SELECT
    USING (instructor_id = auth.uid());

-- 4. Student Reports / Evaluations
-- Table for instructors to write reports about students
CREATE TABLE IF NOT EXISTS public.student_reports (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id      UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    instructor_id   UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    package_id      UUID REFERENCES public.packages(id) ON DELETE CASCADE,
    report_type     TEXT DEFAULT 'monthly' CHECK (report_type IN ('monthly', 'evaluation', 'final')),
    content         TEXT NOT NULL,
    rating          INTEGER CHECK (rating >= 1 AND rating <= 5),
    metadata        JSONB DEFAULT '{}',
    created_at      TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.student_reports ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Students can view their own reports" ON public.student_reports FOR SELECT
    USING (student_id = auth.uid());
CREATE POLICY "Instructors can manage reports they wrote" ON public.student_reports FOR ALL
    USING (instructor_id = auth.uid());
CREATE POLICY "Admins can view all reports" ON public.student_reports FOR SELECT
    USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));

-- Grant permissions
GRANT SELECT ON public.package_levels TO authenticated;
GRANT SELECT ON public.instructor_access TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.student_reports TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.student_reports TO service_role;
