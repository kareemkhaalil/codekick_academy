import { createClient } from "@/lib/supabase/client"
import { Course, Profile } from "./api";

export type Certificate = {
    id: string;
    serial_number: string;
    user_id: string;
    course_id: string;
    issuer_id: string | null;
    issued_at: string;
    metadata?: Record<string, unknown>;
    custom_url?: string | null;
    // joined
    course?: Course;
    user?: Profile;
    issuer?: Profile;
};

export async function issueCertificate({
    userId,
    courseId,
    issuerId,
    customUrl
}: {
    userId: string;
    courseId: string;
    issuerId?: string;
    customUrl?: string | null;
}): Promise<{ data: Certificate | null; error: unknown }> {
    const supabase = createClient();

    // Check if one already exists
    const { data: existing } = await supabase
        .from('certificates')
        .select('*')
        .eq('user_id', userId)
        .eq('course_id', courseId)
        .maybeSingle();

    if (existing) {
        // If it exists but we are providing a customUrl, potentially update it?
        // Let's allow updating the custom_url if one is provided
        if (customUrl) {
            const { data, error } = await supabase
                .from('certificates')
                .update({ custom_url: customUrl })
                .eq('id', existing.id)
                .select()
                .single();
            return { data: data as Certificate | null, error };
        }
        return { data: existing as Certificate, error: null };
    }

    const { data, error } = await supabase
        .from('certificates')
        .insert({
            user_id: userId,
            course_id: courseId,
            issuer_id: issuerId || null,
            custom_url: customUrl || null
        })
        .select()
        .single();

    return { data: data as Certificate | null, error };
}

export async function getCertificateBySerial(serial: string): Promise<Certificate | null> {
    const supabase = createClient();
    const { data } = await supabase
        .from('certificates')
        .select('*, course:courses(*), user:profiles!certificates_user_id_fkey(*)')
        .eq('serial_number', serial)
        .maybeSingle();
    return data as Certificate | null;
}

export async function getUserCertificates(userId: string): Promise<Certificate[]> {
    const supabase = createClient();
    const { data } = await supabase
        .from('certificates')
        .select('*, course:courses(*)')
        .eq('user_id', userId)
        .order('issued_at', { ascending: false });
    return (data as Certificate[]) || [];
}

export async function getCourseCertificates(courseId: string): Promise<Certificate[]> {
    const supabase = createClient();
    const { data } = await supabase
        .from('certificates')
        .select('*, user:profiles!certificates_user_id_fkey(*)')
        .eq('course_id', courseId)
        .order('issued_at', { ascending: false });
    return (data as Certificate[]) || [];
}

export async function getAllCertificates(): Promise<Certificate[]> {
    const supabase = createClient();
    const { data } = await supabase
        .from('certificates')
        .select('*');
    return (data as Certificate[]) || [];
}
