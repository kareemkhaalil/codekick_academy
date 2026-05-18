import { createClient } from "@/lib/supabase/client";

// ─── Types ─────────────────────────────────────────────────────────────────────

export type Package = {
    id: string;
    title: string;
    description: string | null;
    price: number;
    currency: string;
    duration_days: number;
    features: string[];
    thumbnail_url: string | null;
    is_active: boolean;
    module_courses_enabled: boolean;
    module_live_enabled: boolean;
    sort_order: number;
    created_at: string;
    updated_at: string;
};

export type PackageEnrollmentStatus = 'pending' | 'active' | 'cancelled' | 'expired';

export type PackageEnrollment = {
    id: string;
    student_id: string;
    package_id: string;
    status: PackageEnrollmentStatus;
    receipt_url: string | null;
    notes: string | null;
    payment_method: string | null;
    amount_paid: number | null;
    activated_at: string | null;
    expires_at: string | null;
    created_at: string;
    updated_at: string;
    // joined
    package?: Package;
    student?: { id: string; full_name: string | null; email: string | null; avatar_url: string | null };
};

export type TimetableStatus = 'upcoming' | 'live' | 'completed' | 'cancelled';

export type TimetableSession = {
    id: string;
    package_id: string | null;
    instructor_id: string | null;
    title: string;
    description: string | null;
    start_time: string;
    end_time: string;
    status: TimetableStatus;
    livekit_room: string | null;
    is_recurring: boolean;
    recurrence_rule: string | null;
    max_attendees: number;
    created_at: string;
    updated_at: string;
    // joined
    package?: Pick<Package, 'id' | 'title'>;
    instructor?: { id: string; full_name: string | null; avatar_url: string | null };
};

export type MaterialType = 'link' | 'file' | 'video' | 'pdf';

export type Material = {
    id: string;
    package_id: string | null;
    timetable_id: string | null;
    title: string;
    description: string | null;
    url: string;
    type: MaterialType;
    sort_order: number;
    created_at: string;
    uploaded_by: string | null;
    // joined
    uploader?: { full_name: string | null };
};

export type NotificationType = 'session_reminder' | 'enrollment' | 'general' | 'payment';

export type Notification = {
    id: string;
    user_id: string;
    title: string;
    body: string | null;
    type: NotificationType;
    is_read: boolean;
    link: string | null;
    scheduled_for: string | null;
    created_at: string;
};

export type PaymentMethod = {
    id: string;
    title: string;
    description: string | null;
    instructions: string | null;
    image_url: string | null;
    type: 'manual' | 'gateway';
    gateway_provider: string | null;
    is_active: boolean;
    display_order: number;
    created_at: string;
    updated_at: string;
};

export type PackageLevel = {
    id: string;
    package_id: string;
    title: string;
    description: string | null;
    sort_order: number;
    created_at: string;
};

export type InstructorAccess = {
    id: string;
    instructor_id: string;
    package_id: string | null;
    level_id: string | null;
    course_id: string | null;
    access_type: 'full' | 'view_only';
    granted_at: string;
    // joined
    instructor?: { full_name: string | null; avatar_url: string | null };
    package?: { title: string };
    level?: { title: string };
    course?: { title: string };
};

export type StudentReport = {
    id: string;
    student_id: string;
    instructor_id: string;
    package_id: string | null;
    report_type: 'monthly' | 'evaluation' | 'final';
    content: string;
    rating: number | null;
    metadata: any | null;
    created_at: string;
    // joined
    student?: { full_name: string | null };
};


// ─── Packages API ──────────────────────────────────────────────────────────────

export async function getPackages(activeOnly = false): Promise<Package[]> {
    const supabase = createClient();
    let query = supabase.from('packages').select('*').order('sort_order', { ascending: true });
    if (activeOnly) query = query.eq('is_active', true);
    const { data } = await query;
    return (data as Package[]) || [];
}

export async function getPackageById(id: string): Promise<Package | null> {
    const supabase = createClient();
    const { data } = await supabase.from('packages').select('*').eq('id', id).maybeSingle();
    return data as Package | null;
}

export async function upsertPackage(pkg: Partial<Package> & { id?: string }): Promise<{ data: Package | null; error: unknown }> {
    const supabase = createClient();
    const payload = { ...pkg, updated_at: new Date().toISOString() };
    if (pkg.id) {
        const { data, error } = await supabase.from('packages').update(payload).eq('id', pkg.id).select().single();
        return { data: data as Package | null, error };
    } else {
        const { data, error } = await supabase.from('packages').insert(payload).select().single();
        return { data: data as Package | null, error };
    }
}

export async function deletePackage(id: string): Promise<{ error: unknown }> {
    const supabase = createClient();
    const { error } = await supabase.from('packages').delete().eq('id', id);
    return { error };
}

export async function getPackageLinkedItems(packageId: string): Promise<any[]> {
    const supabase = createClient();
    const { data: junctions } = await supabase
        .from('hierarchy_junctions')
        .select('*')
        .eq('parent_id', packageId)
        .order('sort_order', { ascending: true });

    if (!junctions?.length) return [];

    const courseIds = junctions.filter(j => j.child_type === 'course').map(j => j.child_id);
    const lessonIds = junctions.filter(j => j.child_type === 'lesson').map(j => j.child_id);

    const fetches = [];
    if (courseIds.length) fetches.push(supabase.from('courses').select('id, title').in('id', courseIds).then(r => r.data?.map(i => ({ ...i, type: 'course' }))));
    if (lessonIds.length) fetches.push(supabase.from('lessons').select('id, title').in('id', lessonIds).then(r => r.data?.map(i => ({ ...i, type: 'lesson' }))));

    const results = await Promise.all(fetches);
    return results.flat().filter(Boolean);
}

// ─── Package Enrollments API ──────────────────────────────────────────────────

export async function requestPackageEnrollment(data: {
    student_id: string;
    package_id: string;
    receipt_url?: string;
    payment_method?: string;
    amount_paid?: number;
    notes?: string;
}): Promise<{ error: unknown }> {
    const supabase = createClient();
    const { error } = await supabase.from('package_enrollments').upsert(
        { ...data, status: 'pending' },
        { onConflict: 'student_id,package_id' }
    );
    return { error };
}

export async function getUserPackageEnrollments(studentId: string): Promise<PackageEnrollment[]> {
    const supabase = createClient();
    const { data } = await supabase
        .from('package_enrollments')
        .select('*, package:packages(*)')
        .eq('student_id', studentId)
        .order('created_at', { ascending: false });
    return (data as PackageEnrollment[]) || [];
}

export async function getActivePackageEnrollment(studentId: string): Promise<PackageEnrollment | null> {
    const supabase = createClient();
    const { data } = await supabase
        .from('package_enrollments')
        .select('*, package:packages(*)')
        .eq('student_id', studentId)
        .eq('status', 'active')
        .order('activated_at', { ascending: false })
        .maybeSingle();
    return data as PackageEnrollment | null;
}

export async function getAllPackageEnrollments(status?: PackageEnrollmentStatus): Promise<PackageEnrollment[]> {
    const supabase = createClient();
    let query = supabase
        .from('package_enrollments')
        .select(`
            *,
            package:packages(id, title, price),
            student:profiles!package_enrollments_student_id_fkey(id, full_name, email, avatar_url)
        `)
        .order('created_at', { ascending: false });
    if (status) query = query.eq('status', status);
    const { data } = await query;
    return (data as PackageEnrollment[]) || [];
}

export async function updatePackageEnrollmentStatus(
    id: string,
    status: PackageEnrollmentStatus,
    notes?: string
): Promise<{ error: unknown }> {
    const supabase = createClient();
    const { error } = await supabase
        .from('package_enrollments')
        .update({ status, notes, updated_at: new Date().toISOString() })
        .eq('id', id);
    return { error };
}

// ─── Timetable API ────────────────────────────────────────────────────────────

export async function getTimetable(filters?: {
    package_id?: string;
    instructor_id?: string;
    status?: TimetableStatus;
    from?: string;
    to?: string;
}): Promise<TimetableSession[]> {
    const supabase = createClient();
    let query = supabase
        .from('timetable')
        .select(`
            *,
            package:packages(id, title),
            instructor:profiles!timetable_instructor_id_fkey(id, full_name, avatar_url)
        `)
        .order('start_time', { ascending: true });

    if (filters?.package_id) query = query.eq('package_id', filters.package_id);
    if (filters?.instructor_id) query = query.eq('instructor_id', filters.instructor_id);
    if (filters?.status) query = query.eq('status', filters.status);
    if (filters?.from) query = query.gte('start_time', filters.from);
    if (filters?.to) query = query.lte('start_time', filters.to);

    const { data } = await query;
    return (data as TimetableSession[]) || [];
}

export async function getTimetableSession(id: string): Promise<TimetableSession | null> {
    const supabase = createClient();
    const { data } = await supabase
        .from('timetable')
        .select(`*, package:packages(id, title), instructor:profiles!timetable_instructor_id_fkey(id, full_name, avatar_url)`)
        .eq('id', id)
        .maybeSingle();
    return data as TimetableSession | null;
}

export async function upsertTimetableSession(session: Partial<TimetableSession> & { id?: string }): Promise<{ data: TimetableSession | null; error: unknown }> {
    const supabase = createClient();
    const payload = { ...session, updated_at: new Date().toISOString() };
    // Remove joined fields
    const { package: _, instructor: __, ...clean } = payload as Record<string, unknown>;
    if (session.id) {
        const { data, error } = await supabase.from('timetable').update(clean).eq('id', session.id).select().single();
        return { data: data as TimetableSession | null, error };
    } else {
        const { data, error } = await supabase.from('timetable').insert(clean).select().single();
        return { data: data as TimetableSession | null, error };
    }
}

export async function deleteTimetableSession(id: string): Promise<{ error: unknown }> {
    const supabase = createClient();
    const { error } = await supabase.from('timetable').delete().eq('id', id);
    return { error };
}

export async function updateSessionStatus(id: string, status: TimetableStatus, livekit_room?: string): Promise<{ error: unknown }> {
    const supabase = createClient();
    const update: Record<string, unknown> = { status, updated_at: new Date().toISOString() };
    if (livekit_room !== undefined) update.livekit_room = livekit_room;
    const { error } = await supabase.from('timetable').update(update).eq('id', id);
    return { error };
}

// ─── Materials API ────────────────────────────────────────────────────────────

export async function getMaterials(filters?: {
    package_id?: string;
    timetable_id?: string;
}): Promise<Material[]> {
    const supabase = createClient();
    let query = supabase
        .from('materials')
        .select('*, uploader:profiles!materials_uploaded_by_fkey(full_name)')
        .order('sort_order', { ascending: true });

    if (filters?.package_id) query = query.eq('package_id', filters.package_id);
    if (filters?.timetable_id) query = query.eq('timetable_id', filters.timetable_id);

    const { data } = await query;
    return (data as Material[]) || [];
}

export async function upsertMaterial(material: Partial<Material> & { id?: string }): Promise<{ data: Material | null; error: unknown }> {
    const supabase = createClient();
    const { uploader: _, ...clean } = material as Record<string, unknown>;
    if (material.id) {
        const { data, error } = await supabase.from('materials').update(clean).eq('id', material.id).select().single();
        return { data: data as Material | null, error };
    } else {
        const { data, error } = await supabase.from('materials').insert(clean).select().single();
        return { data: data as Material | null, error };
    }
}

export async function deleteMaterial(id: string): Promise<{ error: unknown }> {
    const supabase = createClient();
    const { error } = await supabase.from('materials').delete().eq('id', id);
    return { error };
}

// ─── Notifications API ────────────────────────────────────────────────────────

export async function getNotifications(userId: string, limit = 20): Promise<Notification[]> {
    const supabase = createClient();
    const { data } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(limit);
    return (data as Notification[]) || [];
}

export async function getUnreadCount(userId: string): Promise<number> {
    const supabase = createClient();
    const { count } = await supabase
        .from('notifications')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId)
        .eq('is_read', false);
    return count || 0;
}

export async function markNotificationRead(id: string): Promise<{ error: unknown }> {
    const supabase = createClient();
    const { error } = await supabase.from('notifications').update({ is_read: true }).eq('id', id);
    return { error };
}

export async function markAllNotificationsRead(userId: string): Promise<{ error: unknown }> {
    const supabase = createClient();
    const { error } = await supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('user_id', userId)
        .eq('is_read', false);
    return { error };
}

// ─── Payment Methods API ──────────────────────────────────────────────────────

export async function getPaymentMethods(activeOnly = false): Promise<PaymentMethod[]> {
    const supabase = createClient();
    let query = supabase.from('payment_methods').select('*').order('display_order', { ascending: true });
    if (activeOnly) query = query.eq('is_active', true);
    const { data } = await query;
    return (data as PaymentMethod[]) || [];
}

export async function upsertPaymentMethod(method: Partial<PaymentMethod> & { id?: string }): Promise<{ data: PaymentMethod | null; error: unknown }> {
    const supabase = createClient();
    const payload = { ...method, updated_at: new Date().toISOString() };
    if (method.id) {
        const { data, error } = await supabase.from('payment_methods').update(payload).eq('id', method.id).select().single();
        return { data: data as PaymentMethod | null, error };
    } else {
        const { data, error } = await supabase.from('payment_methods').insert(payload).select().single();
        return { data: data as PaymentMethod | null, error };
    }
}

export async function deletePaymentMethod(id: string): Promise<{ error: unknown }> {
    const supabase = createClient();
    const { error } = await supabase.from('payment_methods').delete().eq('id', id);
    return { error };
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Returns true if a session can be joined right now (live or within 15 min of start) */
export function canJoinSession(session: TimetableSession): boolean {
    if (session.status === 'live') return true;
    if (session.status !== 'upcoming') return false;
    const start = new Date(session.start_time).getTime();
    const now = Date.now();
    const diffMinutes = (start - now) / 60000;
    return diffMinutes <= 15 && diffMinutes > -120; // allow up to 2hrs after start
}

/** Format duration */
export function formatDuration(startTime: string, endTime: string): string {
    const start = new Date(startTime);
    const end = new Date(endTime);
    const diffMs = end.getTime() - start.getTime();
    const mins = Math.round(diffMs / 60000);
    if (mins < 60) return `${mins} دقيقة`;
    const hrs = Math.floor(mins / 60);
    const rem = mins % 60;
    return rem > 0 ? `${hrs} ساعة و ${rem} دقيقة` : `${hrs} ساعة`;
}

// ─── Package Levels API ───────────────────────────────────────────────────────

export async function getPackageLevels(packageId: string): Promise<PackageLevel[]> {
    const supabase = createClient();
    const { data } = await supabase
        .from('package_levels')
        .select('*')
        .eq('package_id', packageId)
        .order('sort_order', { ascending: true });
    return (data as PackageLevel[]) || [];
}

export async function upsertPackageLevel(level: Partial<PackageLevel>): Promise<{ data: PackageLevel | null; error: unknown }> {
    const supabase = createClient();
    if (level.id) {
        const { data, error } = await supabase.from('package_levels').update(level).eq('id', level.id).select().single();
        return { data: data as PackageLevel | null, error };
    } else {
        const { data, error } = await supabase.from('package_levels').insert(level).select().single();
        return { data: data as PackageLevel | null, error };
    }
}

export async function deletePackageLevel(id: string): Promise<{ error: unknown }> {
    const supabase = createClient();
    const { error } = await supabase.from('package_levels').delete().eq('id', id);
    return { error };
}

// ─── Instructor Access API ─────────────────────────────────────────────────────

export async function getInstructorAccess(filters?: { 
    instructor_id?: string;
    package_id?: string;
    course_id?: string;
}): Promise<InstructorAccess[]> {
    const supabase = createClient();
    let query = supabase.from('instructor_access').select(`
        *,
        instructor:profiles!instructor_access_instructor_id_fkey(full_name, avatar_url),
        package:packages(title),
        level:package_levels(title),
        course:courses(title)
    `);

    if (filters?.instructor_id) query = query.eq('instructor_id', filters.instructor_id);
    if (filters?.package_id) query = query.eq('package_id', filters.package_id);
    if (filters?.course_id) query = query.eq('course_id', filters.course_id);

    const { data } = await query;
    return (data as InstructorAccess[]) || [];
}

export async function grantInstructorAccess(access: Partial<InstructorAccess>): Promise<{ data: InstructorAccess | null; error: unknown }> {
    const supabase = createClient();
    const { data, error } = await supabase.from('instructor_access').insert(access).select().single();
    return { data: data as InstructorAccess | null, error };
}

export async function revokeInstructorAccess(id: string): Promise<{ error: unknown }> {
    const supabase = createClient();
    const { error } = await supabase.from('instructor_access').delete().eq('id', id);
    return { error };
}

// ─── Student Reports API ───────────────────────────────────────────────────────

export async function getStudentReports(filters?: {
    student_id?: string;
    instructor_id?: string;
    package_id?: string;
}): Promise<StudentReport[]> {
    const supabase = createClient();
    let query = supabase.from('student_reports').select(`
        *,
        student:profiles!student_reports_student_id_fkey(full_name, avatar_url),
        instructor:profiles!student_reports_instructor_id_fkey(full_name, avatar_url),
        package:packages(title)
    `).order('created_at', { ascending: false });

    if (filters?.student_id) query = query.eq('student_id', filters.student_id);
    if (filters?.instructor_id) query = query.eq('instructor_id', filters.instructor_id);
    if (filters?.package_id) query = query.eq('package_id', filters.package_id);

    const { data } = await query;
    return (data as any[]) || [];
}

export async function upsertStudentReport(report: Partial<StudentReport>): Promise<{ data: StudentReport | null; error: unknown }> {
    const supabase = createClient();
    if (report.id) {
        const { data, error } = await supabase.from('student_reports').update(report).eq('id', report.id).select().single();
        return { data: data as StudentReport | null, error };
    } else {
        const { data, error } = await supabase.from('student_reports').insert(report).select().single();
        return { data: data as StudentReport | null, error };
    }
}

export async function getInstructorAssignedStudents(instructorId: string): Promise<any[]> {
    const supabase = createClient();
    
    // 1. Get access
    const { data: accesses } = await supabase
        .from('instructor_access')
        .select('*')
        .eq('instructor_id', instructorId);
        
    if (!accesses || accesses.length === 0) return [];
    
    // 2. Build queries for students in those packages/levels
    const allStudents: any[] = [];
    
    for (const acc of accesses) {
        let query = supabase
            .from('package_enrollments')
            .select(`
                *,
                student:profiles!package_enrollments_student_id_fkey(id, full_name, email, avatar_url),
                package:packages(title),
                level:package_levels(title)
            `)
            .eq('package_id', acc.package_id)
            .eq('status', 'active');
            
        if (acc.level_id) {
            query = query.eq('level_id', acc.level_id);
        }
        
        const { data: enr } = await query;
        if (enr) {
            // Add access info to enrollment
            const enriched = enr.map(e => ({ ...e, instructor_access_type: acc.access_type }));
            allStudents.push(...enriched);
        }
    }
    
    // De-duplicate (if student is in multiple levels/packages assigned to same instructor)
    const uniqueStudents = Array.from(new Map(allStudents.map(s => [s.student_id + s.package_id + (s.level_id || 'all'), s])).values());
    
    return uniqueStudents;
}

