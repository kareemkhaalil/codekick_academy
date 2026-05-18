-- ============================================================
-- CodeKick Academy — FULL DATABASE EXPORT
-- Run this in a NEW Supabase project SQL Editor (in order)
-- Generated: 2026-03-09
-- ============================================================

-- ─── EXTENSIONS ──────────────────────────────────────────────
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ============================================================
-- TABLE 1: profiles (extends Supabase auth.users)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.profiles (
    id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email       TEXT,
    full_name   TEXT,
    avatar_url  TEXT,
    role        TEXT DEFAULT 'student' CHECK (role IN ('student', 'instructor', 'admin')),
    phone       TEXT,
    bio         TEXT,
    show_in_banner BOOLEAN DEFAULT false,
    display_order  INTEGER DEFAULT 0,
    created_at  TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Profiles are viewable by everyone" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Users can update their own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert their own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "Admins can manage all profiles" ON public.profiles FOR ALL
    USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'admin'));

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, email, full_name)
    VALUES (NEW.id, NEW.email, COALESCE(NEW.raw_user_meta_data->>'full_name', ''));
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================================
-- TABLE 2: platform_settings (site configuration)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.platform_settings (
    id                          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    -- Branding
    site_name                   TEXT DEFAULT 'CodeKick Academy',
    logo_url                    TEXT,
    favicon_url                 TEXT,
    -- Colors
    primary_color               TEXT DEFAULT '#00833e',
    secondary_color             TEXT DEFAULT '#121f3e',
    -- Header
    header_bg_color             TEXT DEFAULT '#ffffff',
    header_text_color           TEXT DEFAULT '#121f3e',
    -- Footer
    footer_bg_color             TEXT DEFAULT '#121f3e',
    footer_text_color           TEXT DEFAULT '#ffffff',
    footer_description          TEXT,
    copyright_text              TEXT DEFAULT '© 2025 CodeKick Academy. جميع الحقوق محفوظة',
    -- Navigation
    nav_links                   JSONB DEFAULT '[]'::jsonb,
    footer_links                JSONB DEFAULT '[]'::jsonb,
    footer_contact              JSONB DEFAULT '{}'::jsonb,
    -- Home Sections
    home_sections               JSONB DEFAULT '[]'::jsonb,
    -- Typography
    base_font_size              TEXT DEFAULT '16px',
    heading_font_size           TEXT DEFAULT '2.25rem',
    -- Logo options
    show_site_name_with_logo    BOOLEAN DEFAULT false,
    site_name_position          TEXT DEFAULT 'right',
    logo_height                 TEXT DEFAULT '48px',
    logo_bg_color               TEXT DEFAULT 'transparent',
    site_name_font_size         TEXT DEFAULT '1.5rem',
    -- WhatsApp
    show_whatsapp_button        BOOLEAN DEFAULT true,
    whatsapp_number             TEXT DEFAULT '201552748725',
    -- Certificates
    certificate_template_url    TEXT,
    certificate_text_color      TEXT DEFAULT '#194685',
    certificate_config          JSONB DEFAULT '{}'::jsonb,
    certificate_logo_url        TEXT,
    certificate_watermark_url   TEXT,
    certificate_width           INTEGER DEFAULT 1122,
    certificate_height          INTEGER DEFAULT 794,
    -- Contact Page
    contact_page_settings       JSONB DEFAULT '{}'::jsonb,
    -- Search
    search_categories           JSONB DEFAULT '[]'::jsonb,
    -- Tapes / Marquee
    tape_enabled                BOOLEAN DEFAULT true,
    tape_primary_color          TEXT DEFAULT '#00833e',
    tape_secondary_color        TEXT DEFAULT '#121f3e',
    tape_speed                  INTEGER DEFAULT 30,
    tape_items                  JSONB DEFAULT '["تعليم البرمجة للأطفال","مهارات التفكير","اللغة الإنجليزية","الذكاء الاصطناعي للأطفال","التفكير الإبداعي"]'::jsonb,
    -- ─── MODULE TOGGLES ───────────────────────────────────────
    module_courses_enabled      BOOLEAN DEFAULT true,   -- Courses/Enrollments module
    module_packages_enabled     BOOLEAN DEFAULT true,   -- Packages/Subscriptions module
    -- Page Builder extras
    about_page_content          TEXT,
    contact_page_content        TEXT,
    updated_at                  TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.platform_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Platform settings are public readable" ON public.platform_settings FOR SELECT USING (true);
CREATE POLICY "Only admins can update platform settings" ON public.platform_settings FOR ALL
    USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));

-- Insert default row
INSERT INTO public.platform_settings (id) VALUES (gen_random_uuid())
ON CONFLICT DO NOTHING;

-- ============================================================
-- TABLE 3: courses
-- ============================================================
CREATE TABLE IF NOT EXISTS public.courses (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title                   TEXT NOT NULL,
    slug                    TEXT UNIQUE NOT NULL,
    subtitle                TEXT,
    description             TEXT,
    thumbnail_url           TEXT,
    video_preview_url       TEXT,
    price                   NUMERIC DEFAULT 0,
    currency                TEXT DEFAULT 'EGP',
    level                   TEXT DEFAULT 'beginner' CHECK (level IN ('beginner','intermediate','advanced')),
    language                TEXT DEFAULT 'ar',
    duration_hours          NUMERIC DEFAULT 0,
    lectures_count          INTEGER DEFAULT 0,
    -- Instructor
    instructor_user_id      UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    instructor_name         TEXT,
    instructor_image_url    TEXT,
    instructor_bio          TEXT,
    instructor_title        TEXT,
    instructor_rating       NUMERIC DEFAULT 0,
    instructor_reviews_count INTEGER DEFAULT 0,
    instructor_students_count INTEGER DEFAULT 0,
    instructor_courses_count INTEGER DEFAULT 0,
    -- Content (JSONB)
    what_you_learn          JSONB DEFAULT '[]'::jsonb,
    requirements            JSONB DEFAULT '[]'::jsonb,
    includes                JSONB DEFAULT '[]'::jsonb,
    modules                 JSONB DEFAULT '[]'::jsonb,
    why_us                  JSONB DEFAULT '[]'::jsonb,
    accreditations          JSONB DEFAULT '[]'::jsonb,
    program_tabs            JSONB DEFAULT '[]'::jsonb,
    stats                   JSONB DEFAULT '[]'::jsonb,
    -- Meta
    category                TEXT,
    tags                    JSONB DEFAULT '[]'::jsonb,
    about_text              TEXT,
    about_video_url         TEXT,
    rating                  NUMERIC DEFAULT 0,
    reviews_count           INTEGER DEFAULT 0,
    students_count          INTEGER DEFAULT 0,
    is_published            BOOLEAN DEFAULT false,
    is_featured             BOOLEAN DEFAULT false,
    is_popular              BOOLEAN DEFAULT false,
    show_in_banner          BOOLEAN DEFAULT false,
    is_bestseller           BOOLEAN DEFAULT false,
    is_new                  BOOLEAN DEFAULT false,
    created_at              TIMESTAMPTZ DEFAULT now(),
    updated_at              TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_courses_slug ON public.courses(slug);
CREATE INDEX IF NOT EXISTS idx_courses_is_published ON public.courses(is_published);
CREATE INDEX IF NOT EXISTS idx_courses_category ON public.courses(category);

ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Published courses are viewable by everyone" ON public.courses FOR SELECT USING (is_published = true OR EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('admin','instructor')));
CREATE POLICY "Admins and instructors can manage courses" ON public.courses FOR ALL
    USING (auth.uid() = instructor_user_id OR EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "Instructors can insert courses" ON public.courses FOR INSERT
    WITH CHECK (auth.uid() = instructor_user_id OR EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));

-- ============================================================
-- TABLE 4: enrollments
-- ============================================================
CREATE TABLE IF NOT EXISTS public.enrollments (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    course_id       UUID NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
    progress        NUMERIC DEFAULT 0,
    completed       BOOLEAN DEFAULT false,
    status          TEXT DEFAULT 'active' CHECK (status IN ('active','cancelled','pending')),
    status_reason   TEXT,
    enrolled_at     TIMESTAMPTZ DEFAULT now(),
    UNIQUE(user_id, course_id)
);

CREATE INDEX IF NOT EXISTS idx_enrollments_user_id ON public.enrollments(user_id);
CREATE INDEX IF NOT EXISTS idx_enrollments_course_id ON public.enrollments(course_id);

ALTER TABLE public.enrollments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view their own enrollments" ON public.enrollments FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own enrollments" ON public.enrollments FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admins can manage all enrollments" ON public.enrollments FOR ALL
    USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));

-- ============================================================
-- TABLE 5: payment_methods
-- ============================================================
CREATE TABLE IF NOT EXISTS public.payment_methods (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title           TEXT NOT NULL,
    description     TEXT,
    instructions    TEXT,
    image_url       TEXT,
    type            TEXT NOT NULL CHECK (type IN ('manual','gateway')),
    gateway_provider TEXT,
    is_active       BOOLEAN DEFAULT true,
    display_order   INTEGER DEFAULT 0,
    created_at      TIMESTAMPTZ DEFAULT now(),
    updated_at      TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.payment_methods ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Payment methods are viewable by everyone" ON public.payment_methods FOR SELECT USING (true);
CREATE POLICY "Admins can manage payment methods" ON public.payment_methods FOR ALL
    USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));

-- ============================================================
-- TABLE 6: payment_transactions
-- ============================================================
CREATE TABLE IF NOT EXISTS public.payment_transactions (
    id                      UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id                 UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    course_id               UUID NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
    payment_method_id       UUID REFERENCES public.payment_methods(id) ON DELETE SET NULL,
    amount                  NUMERIC NOT NULL,
    currency                TEXT DEFAULT 'EGP',
    status                  TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
    receipt_url             TEXT,
    gateway_transaction_id  TEXT,
    notes                   TEXT,
    created_at              TIMESTAMPTZ DEFAULT now(),
    updated_at              TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_transactions_user_id ON public.payment_transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_transactions_status ON public.payment_transactions(status);

ALTER TABLE public.payment_transactions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own transactions" ON public.payment_transactions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own transactions" ON public.payment_transactions FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admins can view all transactions" ON public.payment_transactions FOR SELECT
    USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "Admins can update transactions" ON public.payment_transactions FOR UPDATE
    USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));

-- ============================================================
-- TABLE 7: certificates
-- ============================================================
CREATE TABLE IF NOT EXISTS public.certificates (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    serial_number   TEXT UNIQUE NOT NULL,
    user_id         UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    course_id       UUID NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
    issuer_id       UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    custom_url      TEXT,
    metadata        JSONB DEFAULT '{}'::jsonb,
    issued_at       TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS certificates_user_id_idx ON public.certificates(user_id);
CREATE INDEX IF NOT EXISTS certificates_course_id_idx ON public.certificates(course_id);
CREATE INDEX IF NOT EXISTS certificates_serial_number_idx ON public.certificates(serial_number);

ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can verify a certificate" ON public.certificates FOR SELECT USING (true);
CREATE POLICY "Admins and instructors can manage certificates" ON public.certificates FOR ALL
    USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('admin','instructor')));

CREATE OR REPLACE FUNCTION generate_certificate_serial()
RETURNS TRIGGER AS $$
DECLARE new_serial TEXT; done BOOLEAN DEFAULT FALSE;
BEGIN
    IF NEW.serial_number IS NULL OR NEW.serial_number = '' THEN
        WHILE NOT done LOOP
            new_serial := 'CERT-' || to_char(CURRENT_DATE, 'YYYYMMDD') || '-' || upper(substring(gen_random_uuid()::text, 1, 6));
            IF NOT EXISTS (SELECT 1 FROM public.certificates WHERE serial_number = new_serial) THEN
                NEW.serial_number := new_serial; done := TRUE;
            END IF;
        END LOOP;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_generate_certificate_serial ON public.certificates;
CREATE TRIGGER trigger_generate_certificate_serial
    BEFORE INSERT ON public.certificates
    FOR EACH ROW EXECUTE FUNCTION generate_certificate_serial();

-- ============================================================
-- TABLE 8: pages (dynamic CMS pages)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.pages (
    slug            TEXT PRIMARY KEY,
    title           TEXT NOT NULL,
    content         TEXT NOT NULL,
    meta_description TEXT,
    updated_at      TIMESTAMPTZ DEFAULT now()
);

INSERT INTO public.pages (slug, title, content, meta_description) VALUES
('about',   'من نحن',           '<div><p>من نحن...</p></div>',                'معلومات عن الأكاديمية'),
('faq',     'الأسئلة الشائعة',  '<div><p>الأسئلة المتكررة...</p></div>',      'إجابات على الأسئلة الشائعة'),
('privacy', 'سياسة الخصوصية',   '<div><p>نلتزم بحماية بياناتك...</p></div>', 'سياسة الخصوصية'),
('terms',   'الشروط والأحكام',  '<div><p>شروط الاستخدام...</p></div>',        'الشروط والأحكام')
ON CONFLICT (slug) DO NOTHING;

-- ============================================================
-- TABLE 9: branches
-- ============================================================
CREATE TABLE IF NOT EXISTS public.branches (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name        TEXT NOT NULL,
    address     TEXT,
    city        TEXT,
    phone       TEXT,
    email       TEXT,
    hours       TEXT,
    map_url     TEXT,
    image_url   TEXT,
    is_active   BOOLEAN DEFAULT true,
    sort_order  INT DEFAULT 0,
    created_at  TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.branches ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Branches are public readable" ON public.branches FOR SELECT USING (true);
CREATE POLICY "Admin can manage branches" ON public.branches FOR ALL
    USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));

-- ============================================================
-- TABLE 10: sessions (live classes)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.sessions (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    course_id       UUID REFERENCES public.courses(id) ON DELETE SET NULL,
    title           TEXT NOT NULL,
    description     TEXT,
    platform        TEXT DEFAULT 'zoom',
    meeting_url     TEXT NOT NULL,
    meeting_id      TEXT,
    meeting_password TEXT,
    instructor_id   UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    starts_at       TIMESTAMPTZ NOT NULL,
    duration_mins   INT DEFAULT 60,
    max_attendees   INT,
    is_recorded     BOOLEAN DEFAULT false,
    recording_url   TEXT,
    status          TEXT DEFAULT 'scheduled' CHECK (status IN ('scheduled','live','ended','cancelled')),
    created_at      TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_sessions_course_id ON public.sessions(course_id);
CREATE INDEX IF NOT EXISTS idx_sessions_starts_at ON public.sessions(starts_at);

ALTER TABLE public.sessions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin/Instructor can manage sessions" ON public.sessions FOR ALL
    USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('admin','instructor')));
CREATE POLICY "Enrolled students can view sessions" ON public.sessions FOR SELECT
    USING (course_id IS NULL OR EXISTS (SELECT 1 FROM public.enrollments e WHERE e.course_id = sessions.course_id AND e.user_id = auth.uid() AND e.status = 'active') OR EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('admin','instructor')));

-- ============================================================
-- TABLE 11: accounting_entries
-- ============================================================
CREATE TABLE IF NOT EXISTS public.accounting_entries (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    type        TEXT NOT NULL CHECK (type IN ('income','expense')),
    category    TEXT NOT NULL,
    amount      NUMERIC(12,2) NOT NULL,
    currency    TEXT DEFAULT 'EGP',
    description TEXT,
    reference   TEXT,
    entry_date  DATE NOT NULL DEFAULT CURRENT_DATE,
    created_by  UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at  TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_accounting_type ON public.accounting_entries(type);
CREATE INDEX IF NOT EXISTS idx_accounting_date ON public.accounting_entries(entry_date);

ALTER TABLE public.accounting_entries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Only admins can access accounting" ON public.accounting_entries FOR ALL
    USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));

-- Auto-income trigger on enrollment approval
CREATE OR REPLACE FUNCTION record_enrollment_income()
RETURNS TRIGGER AS $$
DECLARE course_price NUMERIC; course_title TEXT;
BEGIN
    IF NEW.status = 'active' AND (OLD.status IS NULL OR OLD.status != 'active') THEN
        SELECT price, title INTO course_price, course_title FROM public.courses WHERE id = NEW.course_id;
        IF course_price IS NOT NULL AND course_price > 0 THEN
            INSERT INTO public.accounting_entries (type, category, amount, description, reference, entry_date)
            VALUES ('income', 'enrollment', course_price, 'تسجيل في كورس: ' || course_title, NEW.id::text, CURRENT_DATE);
        END IF;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_enrollment_income ON public.enrollments;
CREATE TRIGGER on_enrollment_income
    AFTER INSERT OR UPDATE ON public.enrollments
    FOR EACH ROW EXECUTE FUNCTION record_enrollment_income();

-- ============================================================
-- STORAGE BUCKETS (run these manually in Supabase Dashboard)
-- ============================================================
-- INSERT INTO storage.buckets (id, name, public) VALUES ('media', 'media', true) ON CONFLICT DO NOTHING;
-- CREATE POLICY "Anyone can view media" ON storage.objects FOR SELECT USING (bucket_id = 'media');
-- CREATE POLICY "Auth users can upload media" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'media' AND auth.role() = 'authenticated');
-- CREATE POLICY "Auth users can update their media" ON storage.objects FOR UPDATE USING (bucket_id = 'media' AND auth.uid() = owner);
-- CREATE POLICY "Admin can delete media" ON storage.objects FOR DELETE USING (bucket_id = 'media');

-- ============================================================
-- DASHBOARD STATS VIEW (optional helper)
-- ============================================================
CREATE OR REPLACE VIEW public.dashboard_stats AS
SELECT
    (SELECT COUNT(*) FROM public.courses WHERE is_published = true)::int AS total_courses,
    (SELECT COUNT(*) FROM public.profiles WHERE role = 'student')::int AS active_students,
    (SELECT COALESCE(SUM(amount), 0) FROM public.payment_transactions WHERE status = 'approved') AS total_revenue,
    (SELECT COUNT(*) FROM public.payment_transactions WHERE status = 'pending')::int AS pending_transactions;

GRANT SELECT ON public.dashboard_stats TO authenticated;
