-- Evaluation Test System Tables

-- 1. Evaluations Table (Templates/Tests)
CREATE TABLE IF NOT EXISTS public.evaluations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT,
    is_active BOOLEAN DEFAULT true,
    levels JSONB DEFAULT '[]'::jsonb, -- Array of { id, name, questions: [] }
    trigger_type TEXT CHECK (trigger_type IN ('before', 'during', 'after')),
    trigger_time INT,
    target_lecture_id UUID,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Evaluation Submissions (Student Results)
CREATE TABLE IF NOT EXISTS public.evaluation_submissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    evaluation_id UUID REFERENCES public.evaluations(id) ON DELETE CASCADE,
    student_name TEXT,
    student_phone TEXT,
    student_age INT,
    answers JSONB DEFAULT '{}'::jsonb, -- Map of question_id -> answer
    score INT DEFAULT 0,
    total_questions INT DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.evaluations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.evaluation_submissions ENABLE ROW LEVEL SECURITY;

-- Policies (Allow public to read active evaluations and submit answers)
CREATE POLICY "Allow public read active evaluations" ON public.evaluations
    FOR SELECT USING (is_active = true);

CREATE POLICY "Allow public insert submissions" ON public.evaluation_submissions
    FOR INSERT WITH CHECK (true);

-- Admin Policies (Full access for authenticated admins - usually handled by service role or specific roles)
-- For now, we assume service role for admin operations or simple public if development.
-- In production, we should restrict evaluations table to authed admins for write.
