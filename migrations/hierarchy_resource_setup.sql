-- 1. Create Levels Table
CREATE TABLE IF NOT EXISTS levels (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT,
    is_active BOOLEAN DEFAULT true,
    sort_order INT DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Create Polymorphic Hierarchy Junctions Table
-- This handles Level -> Package/Course/Lesson and Package -> Course/Lesson
CREATE TABLE IF NOT EXISTS hierarchy_junctions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    parent_id UUID NOT NULL,
    parent_type TEXT NOT NULL CHECK (parent_type IN ('level', 'package', 'course')),
    child_id UUID NOT NULL,
    child_type TEXT NOT NULL CHECK (child_type IN ('package', 'course', 'lesson')),
    sort_order INT DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE(parent_id, child_id)
);

-- 3. Create Lessons Table (Standalone Lessons)
-- If it doesn't exist already, we need a base for lessons
CREATE TABLE IF NOT EXISTS lessons (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT,
    video_url TEXT,
    duration_minutes INT,
    is_preview BOOLEAN DEFAULT false,
    content TEXT, -- Markdown or JSON for interactive content
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- 4. Create Polymorphic Resources Table
CREATE TABLE IF NOT EXISTS resources (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    url TEXT NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('pdf', 'link', 'file', 'video')),
    target_id UUID NOT NULL,
    target_type TEXT NOT NULL CHECK (target_type IN ('lesson', 'course')),
    sort_order INT DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT now(),
    uploaded_by UUID REFERENCES auth.users(id)
);

-- 5. Add Manual Grading to Enrollments
DO $$ 
BEGIN 
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='enrollments' AND column_name='manual_grade') THEN
        ALTER TABLE enrollments ADD COLUMN manual_grade DECIMAL(5,2);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='enrollments' AND column_name='manual_feedback') THEN
        ALTER TABLE enrollments ADD COLUMN manual_feedback TEXT;
    END IF;
END $$;

-- 6. Add trigger support to evaluations
DO $$ 
BEGIN 
    -- Only run if the table actually exists
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name='evaluations') THEN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='evaluations' AND column_name='trigger_type') THEN
            ALTER TABLE evaluations ADD COLUMN trigger_type TEXT CHECK (trigger_type IN ('before', 'during', 'after'));
        END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='evaluations' AND column_name='trigger_time') THEN
            ALTER TABLE evaluations ADD COLUMN trigger_time INT; -- Timestamp in seconds for 'during'
        END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='evaluations' AND column_name='target_lecture_id') THEN
            ALTER TABLE evaluations ADD COLUMN target_lecture_id UUID;
        END IF;
    END IF;
END $$;
