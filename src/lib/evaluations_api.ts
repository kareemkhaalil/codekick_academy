import { createClient } from "@/lib/supabase/client";

export type EvaluationQuestionType = 'text' | 'number' | 'choice';

export interface EvaluationQuestion {
    id: string;
    type: EvaluationQuestionType;
    question: string;
    options?: string[]; // For 'choice'
    correct_answer?: string; // For grading
    is_required?: boolean;
    is_data_collection?: boolean; // Name, Phone, etc.
    jump_to_level_id?: Record<string, string>; // Map option text to Level ID
}

export interface DataCollectionField {
    id: string;
    label: string;
    type: 'text' | 'number' | 'tel';
    required: boolean;
    storage_key?: 'student_name' | 'student_phone' | 'student_age';
}

export interface EvaluationSettings {
    welcome_title?: string;
    welcome_description?: string;
    welcome_emoji?: string;
    welcome_image?: string;
    primary_color?: string;
    button_text?: string;
    result_title?: string;
    result_description?: string;
    data_fields?: DataCollectionField[];
}

export interface EvaluationLevel {
    id: string;
    name: string;
    questions: EvaluationQuestion[];
}

export interface Evaluation {
    id: string;
    title: string;
    description?: string;
    is_active: boolean;
    levels: EvaluationLevel[];
    settings?: EvaluationSettings;
    created_at?: string;
    trigger_type?: 'before' | 'during' | 'after' | 'general';
    trigger_time?: number;
    target_lecture_id?: string;
}

export interface EvaluationSubmission {
    id?: string;
    evaluation_id: string;
    student_name: string;
    student_phone: string;
    student_age: number;
    answers: Record<string, string>;
    score: number;
    total_questions: number;
}

const supabase = createClient();

export async function getEvaluations(activeOnly = true) {
    let query = supabase.from('evaluations').select('*').order('created_at', { ascending: false });
    if (activeOnly) {
        query = query.eq('is_active', true);
    }
    const { data, error } = await query;
    if (error) {
        console.error('Error fetching evaluations:', error);
        return [];
    }
    return data as Evaluation[];
}

export async function getEvaluationById(id: string) {
    const { data, error } = await supabase.from('evaluations').select('*').eq('id', id).single();
    if (error) {
        console.error('Error fetching evaluation:', error);
        return null;
    }
    return data as Evaluation;
}

export async function upsertEvaluation(evaluation: Partial<Evaluation>) {
    const { data, error } = await supabase.from('evaluations').upsert(evaluation).select().single();
    if (error) {
        console.error('Error saving evaluation:', error.message, error.details, error.hint, error.code);
        throw error;
    }
    return data as Evaluation;
}

export async function deleteEvaluation(id: string) {
    const { error } = await supabase.from('evaluations').delete().eq('id', id);
    if (error) {
        console.error('Error deleting evaluation:', error);
        throw error;
    }
}

export async function submitEvaluation(submission: EvaluationSubmission) {
    const { data, error } = await supabase.from('evaluation_submissions').insert(submission).select().single();
    if (error) {
        console.error('Error submitting evaluation:', error);
        throw error;
    }
    return data;
}

export async function getEvaluationSubmissions(evaluationId?: string) {
    let query = supabase.from('evaluation_submissions').select('*').order('created_at', { ascending: false });
    if (evaluationId) {
        query = query.eq('evaluation_id', evaluationId);
    }
    const { data, error } = await query;
    if (error) {
        console.error('Error fetching submissions:', error);
        return [];
    }
    return data;
}
