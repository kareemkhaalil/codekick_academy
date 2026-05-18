-- Fix Evaluation Permissions & Constraints

-- 1. Update trigger_type check constraint to include 'general'
ALTER TABLE public.evaluations DROP CONSTRAINT IF EXISTS evaluations_trigger_type_check;
ALTER TABLE public.evaluations ADD CONSTRAINT evaluations_trigger_type_check 
    CHECK (trigger_type IN ('before', 'during', 'after', 'general'));

-- 2. Add RLS Policies for Evaluations
DROP POLICY IF EXISTS "Allow admin/instructor manage evaluations" ON public.evaluations;
CREATE POLICY "Allow admin/instructor manage evaluations" ON public.evaluations
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.profiles 
            WHERE id = auth.uid() AND role IN ('admin', 'instructor')
        )
    );

-- 3. Update Submission Policies
DROP POLICY IF EXISTS "Allow admin/instructor view submissions" ON public.evaluation_submissions;
CREATE POLICY "Allow admin/instructor view submissions" ON public.evaluation_submissions
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.profiles 
            WHERE id = auth.uid() AND role IN ('admin', 'instructor')
        )
    );

-- 4. Enable RLS on both tables (just in case they weren't)
ALTER TABLE public.evaluations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.evaluation_submissions ENABLE ROW LEVEL SECURITY;
