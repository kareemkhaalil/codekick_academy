-- ============================================================
-- CodeKick Academy — New Modules SQL Migration
-- Run this in Supabase SQL Editor
-- ============================================================

-- ─── 1. BRANCHES ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS branches (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name        TEXT NOT NULL,
    address     TEXT,
    city        TEXT,
    phone       TEXT,
    email       TEXT,
    hours       TEXT,                    -- e.g. "السبت-الخميس: 9ص-5م"
    map_url     TEXT,                    -- Google Maps link
    image_url   TEXT,
    is_active   BOOLEAN DEFAULT true,
    sort_order  INT DEFAULT 0,
    created_at  TIMESTAMPTZ DEFAULT now()
);

-- RLS
ALTER TABLE branches ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Branches are public readable" ON branches FOR SELECT USING (true);
CREATE POLICY "Admin can manage branches" ON branches
    FOR ALL USING (
        EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
    );

-- ─── 2. SESSIONS (Live Classes) ──────────────────────────────
CREATE TABLE IF NOT EXISTS sessions (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    course_id       UUID REFERENCES courses(id) ON DELETE SET NULL,
    title           TEXT NOT NULL,
    description     TEXT,
    platform        TEXT DEFAULT 'zoom',   -- zoom | meet | whereby | teams | other
    meeting_url     TEXT NOT NULL,
    meeting_id      TEXT,
    meeting_password TEXT,
    instructor_id   UUID REFERENCES profiles(id) ON DELETE SET NULL,
    starts_at       TIMESTAMPTZ NOT NULL,
    duration_mins   INT DEFAULT 60,
    max_attendees   INT,
    is_recorded     BOOLEAN DEFAULT false,
    recording_url   TEXT,
    status          TEXT DEFAULT 'scheduled',  -- scheduled | live | ended | cancelled
    created_at      TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_sessions_course_id ON sessions(course_id);
CREATE INDEX IF NOT EXISTS idx_sessions_starts_at ON sessions(starts_at);
CREATE INDEX IF NOT EXISTS idx_sessions_status ON sessions(status);

ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Students can view sessions for enrolled courses" ON sessions
    FOR SELECT USING (
        course_id IS NULL OR
        EXISTS (
            SELECT 1 FROM enrollments e
            WHERE e.course_id = sessions.course_id
              AND e.user_id = auth.uid()
              AND e.status = 'active'
        ) OR
        EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'instructor'))
    );
CREATE POLICY "Admin/Instructor can manage sessions" ON sessions
    FOR ALL USING (
        EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'instructor'))
    );

-- ─── 3. ACCOUNTING ───────────────────────────────────────────
CREATE TABLE IF NOT EXISTS accounting_entries (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    type        TEXT NOT NULL CHECK (type IN ('income', 'expense')),
    category    TEXT NOT NULL,           -- e.g. 'enrollment', 'salary', 'rent', 'utilities', 'marketing'
    amount      NUMERIC(12,2) NOT NULL,
    currency    TEXT DEFAULT 'EGP',
    description TEXT,
    reference   TEXT,                    -- e.g. enrollment ID or invoice number
    entry_date  DATE NOT NULL DEFAULT CURRENT_DATE,
    created_by  UUID REFERENCES profiles(id) ON DELETE SET NULL,
    created_at  TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_accounting_type ON accounting_entries(type);
CREATE INDEX IF NOT EXISTS idx_accounting_date ON accounting_entries(entry_date);
CREATE INDEX IF NOT EXISTS idx_accounting_category ON accounting_entries(category);

ALTER TABLE accounting_entries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Only admins can access accounting" ON accounting_entries
    FOR ALL USING (
        EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
    );

-- ─── 4. AUTO-CREATE INCOME ENTRY ON ENROLLMENT ───────────────
-- Optional trigger: auto-record income when a paid enrollment is approved
CREATE OR REPLACE FUNCTION record_enrollment_income()
RETURNS TRIGGER AS $$
DECLARE
    course_price NUMERIC;
    course_title TEXT;
BEGIN
    IF NEW.status = 'active' AND (OLD.status IS NULL OR OLD.status != 'active') THEN
        SELECT price, title INTO course_price, course_title
        FROM courses WHERE id = NEW.course_id;

        IF course_price IS NOT NULL AND course_price > 0 THEN
            INSERT INTO accounting_entries (type, category, amount, description, reference, entry_date)
            VALUES (
                'income',
                'enrollment',
                course_price,
                'تسجيل في كورس: ' || course_title,
                NEW.id::text,
                CURRENT_DATE
            );
        END IF;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_enrollment_income ON enrollments;
CREATE TRIGGER on_enrollment_income
    AFTER INSERT OR UPDATE ON enrollments
    FOR EACH ROW EXECUTE FUNCTION record_enrollment_income();
