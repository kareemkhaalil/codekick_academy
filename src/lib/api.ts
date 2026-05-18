import { createClient } from "@/lib/supabase/client"
import { issueCertificate } from "./certificates_api";

export type NavLinkChild = {
    id: string;
    label: string;
    href: string;
    visible: boolean;
};

export type NavLink = {
    id: string;
    label: string;
    href: string;
    visible: boolean;
    order: number;
    children: NavLinkChild[];
};

export type FooterLink = {
    id: string;
    label: string;
    href: string;
    visible: boolean;
    order: number;
};

export type FooterContact = {
    phone1?: string;
    phone2?: string;
    email?: string;
    whatsapp?: string;
    facebook?: string;
    instagram?: string;
    linkedin?: string;
    twitter?: string;
    youtube?: string;
    playStoreLink?: string;
    appStoreLink?: string;
};

export type HomeSectionItem = {
    id: string;
    label: string;
    href?: string;
    icon?: string;
    visible: boolean;
    imageUrl?: string;
};

export type HomeSection = {
    id: string;
    visible: boolean;
    order: number;
    title?: string;
    subtitle?: string;
    description?: string;
    buttonText?: string;
    buttonLink?: string;
    imageUrl?: string;
    items?: HomeSectionItem[];
};

export type ContactPageSettings = {
    title: string;
    subtitle: string;
    phones: string[];
    emails: string[];
    address: string;
    workingHours: string;
    mapIframe: string;
};

export type CertificateConfigItem = {
    top: string;
    left: string;
    fontSize?: string;
    color?: string;
    fontWeight?: string;
    textAlign?: "center" | "left" | "right";
    width?: string;
    opacity?: string;
    visible?: boolean;
};

export type CertificateConfig = {
    name?: CertificateConfigItem;
    course?: CertificateConfigItem;
    serial?: CertificateConfigItem;
    date?: CertificateConfigItem;
    logo?: CertificateConfigItem;
    watermark?: CertificateConfigItem;
};

export type PlatformSettings = {
    primary_color: string;
    secondary_color: string;
    logo_url: string | null;
    site_name: string;
    header_bg_color: string;
    header_text_color: string;
    footer_bg_color: string;
    footer_text_color: string;
    footer_description: string | null;
    copyright_text: string | null;
    nav_links: NavLink[] | null;
    footer_links: FooterLink[] | null;
    footer_contact: FooterContact | null;
    home_sections: HomeSection[] | null;
    contact_page_settings: ContactPageSettings | null;
    show_whatsapp_button?: boolean;
    whatsapp_number?: string;
    search_categories?: string[] | null;
    base_font_size?: string;
    heading_font_size?: string;
    copy_text?: unknown;
    // New Header Branding fields
    show_site_name_with_logo?: boolean;
    site_name_position?: 'right' | 'left';
    logo_height?: string;
    logo_bg_color?: string;
    site_name_font_size?: string;
    // Certificate Settings
    certificate_template_url?: string | null;
    certificate_text_color?: string | null;
    certificate_logo_url?: string | null;
    certificate_watermark_url?: string | null;
    certificate_config?: CertificateConfig | null;
    // Tape / Marquee Settings
    tape_enabled?: boolean;
    tape_primary_color?: string;
    tape_secondary_color?: string;
    tape_speed?: number;
    tape_items?: string[];
    // Module Toggles
    module_courses_enabled?: boolean;
    module_packages_enabled?: boolean;
    module_levels_enabled?: boolean;
    live_provider?: 'zoom' | 'livekit';
};

export async function getPlatformSettings(): Promise<PlatformSettings | null> {
    try {
        const supabase = createClient();
        const { data: rawData } = await supabase.from('platform_settings').select('*').maybeSingle();

        if (!rawData) return null;

        const data: PlatformSettings = rawData;

        // Parse nav_links if it's a string (for backward compatibility)
        if (data?.nav_links && typeof data.nav_links === 'string') {
            try {
                data.nav_links = JSON.parse(data.nav_links);
            } catch (e) {
                data.nav_links = [];
            }
        }

        // Ensure backwards compatibility with new certificate fields
        if (data && data.certificate_text_color === undefined) {
            data.certificate_text_color = '#194685';
        }

        // Default config if none exists
        if (data && !data.certificate_config) {
            data.certificate_config = {
                name: { top: "45%", left: "50%", fontSize: "56px", color: data.certificate_text_color || '#194685', fontWeight: "900", textAlign: "center", visible: true },
                course: { top: "62%", left: "50%", fontSize: "28px", color: data.certificate_text_color || '#194685', fontWeight: "700", textAlign: "center", visible: true },
                serial: { top: "85%", left: "20%", fontSize: "14px", color: data.certificate_text_color || '#194685', fontWeight: "700", textAlign: "left", visible: true },
                date: { top: "85%", left: "80%", fontSize: "14px", color: data.certificate_text_color || '#194685', fontWeight: "700", textAlign: "right", visible: true },
                logo: { top: "15%", left: "50%", width: "120px", opacity: "1", visible: true },
                watermark: { top: "50%", left: "50%", width: "400px", opacity: "0.1", visible: false }
            };
        }

        // Migration for existing configs that don't have logo/watermark
        if (data?.certificate_config && !data.certificate_config.logo) {
            data.certificate_config.logo = { top: "15%", left: "50%", width: "120px", opacity: "1", visible: true };
        }
        if (data?.certificate_config && !data.certificate_config.watermark) {
            data.certificate_config.watermark = { top: "50%", left: "50%", width: "400px", opacity: "0.1", visible: false };
        }

        return data as PlatformSettings | null;
    } catch (e) {
        console.warn("getPlatformSettings failed (likely due to missing env vars at build time):", e);
        return null;
    }
}

export async function updatePlatformSettings(updates: Partial<PlatformSettings>): Promise<{ error: string | null }> {
    const supabase = createClient();
    // Get existing row id first
    const { data: existing } = await supabase.from('platform_settings').select('id').maybeSingle();
    let error;
    if (existing?.id) {
        const { error: e } = await supabase.from('platform_settings').update(updates).eq('id', existing.id);
        error = e;
    } else {
        const { error: e } = await supabase.from('platform_settings').insert([updates]);
        error = e;
    }
    return { error: error?.message ?? null };
}



export type WhatYouLearnItem = { text: string };
export type MaterialItem = { title: string; url: string; type: 'pdf' | 'image' | 'video' | 'other' };
export type Lecture = {
    id: string;
    title: string;
    time: string;
    preview: boolean;
    video_url?: string;
    materials?: MaterialItem[];
};
export type Module = { title: string; lectures_count: number; duration: string; lectures: Lecture[] };
export type IncludeItem = { icon: string; text: string };
export type RequirementItem = { text: string };
export type WhyUsItem = { title: string; description: string };
export type AccreditationItem = { name: string; logo_url: string; link?: string };
export type ProgramTab = { title: string; course_slugs: string[] };
export type StatItem = { value: string; label: string };

export type CourseType = 'course' | 'diploma' | 'dba' | 'mba' | 'international_cert';

export type Course = {
    id: string;
    slug: string;
    title: string;
    subtitle?: string;
    description?: string;
    short_desc?: string;
    type: CourseType;
    evaluations?: any[];
    // Media
    thumbnail_url?: string;
    preview_video_url?: string;
    banner_image_url?: string;
    // Instructor (for courses)
    instructor_user_id?: string;
    instructor_name?: string;
    instructor_image_url?: string;
    instructor_bio?: string;
    instructor_title?: string;
    instructor_rating?: number;
    instructor_reviews_count?: number;
    instructor_students_count?: number;
    instructor_courses_count?: number;
    // Pricing
    price?: number;
    original_price?: number;
    currency: string;
    cta_url?: string;
    cta_text: string;
    // Stats
    rating: number;
    reviews_count: number;
    students_count: number;
    videos_count: number;
    duration_hours?: string;
    language: string;
    last_updated?: string;
    // Course content (JSONB)
    what_you_learn: WhatYouLearnItem[];
    modules: Module[];
    includes: IncludeItem[];
    // Certification fields (JSONB)
    about_text?: string;
    about_video_url?: string;
    requirements: RequirementItem[];
    why_us: WhyUsItem[];
    accreditations: AccreditationItem[];
    program_tabs: ProgramTab[];
    stats: StatItem[];
    // Category
    category?: string;
    tags?: string[];
    // Flags
    is_published: boolean;
    is_popular: boolean;
    is_recommended: boolean;
    show_in_banner: boolean;
    is_bestseller: boolean;
    is_new: boolean;
    display_order: number;
    created_at?: string;
    updated_at?: string;
};

// ─── Course API Functions ─────────────────────────────────────────────────────

export async function getCourses(filters?: {
    is_popular?: boolean;
    show_in_banner?: boolean;
    is_published?: boolean;
    type?: CourseType;
    instructor_user_id?: string;
    category?: string;
}): Promise<Course[]> {
    const supabase = createClient();
    let query = supabase.from('courses').select('*').order('display_order', { ascending: true });
    if (filters?.is_published !== undefined) query = query.eq('is_published', filters.is_published);
    if (filters?.is_popular !== undefined) query = query.eq('is_popular', filters.is_popular);
    if (filters?.show_in_banner !== undefined) query = query.eq('show_in_banner', filters.show_in_banner);
    if (filters?.type) query = query.eq('type', filters.type);
    if (filters?.instructor_user_id) query = query.eq('instructor_user_id', filters.instructor_user_id);
    if (filters?.category) query = query.eq('category', filters.category);
    const { data } = await query;
    return (data as Course[]) || [];
}

export async function getUniqueCategories(): Promise<string[]> {
    const supabase = createClient();
    const { data } = await supabase.from('courses').select('category').not('category', 'is', null);
    if (!data) return [];
    const categories = Array.from(new Set(data.map(c => c.category as string)));
    return categories.sort();
}

export async function getCourseBySlug(slug: string): Promise<Course | null> {
    const supabase = createClient();
    const { data } = await supabase.from('courses').select('*').eq('slug', slug).maybeSingle();
    return data as Course | null;
}

export async function getCourseById(id: string): Promise<Course | null> {
    const supabase = createClient();
    const { data } = await supabase.from('courses').select('*').eq('id', id).maybeSingle();
    return data as Course | null;
}

export async function upsertCourse(course: Partial<Course> & { id?: string }): Promise<{ data: Course | null; error: unknown }> {
    const supabase = createClient();
    const payload = { ...course, updated_at: new Date().toISOString() };
    if (course.id) {
        const { data, error } = await supabase.from('courses').update(payload).eq('id', course.id).select().single();
        return { data: data as Course | null, error };
    } else {
        const { data, error } = await supabase.from('courses').insert(payload).select().single();
        return { data: data as Course | null, error };
    }
}

export async function deleteCourse(id: string): Promise<{ error: unknown }> {
    const supabase = createClient();
    const { error } = await supabase.from('courses').delete().eq('id', id);
    return { error };
}

export async function toggleCourseFlag(
    id: string,
    flag: 'is_published' | 'is_popular' | 'is_recommended' | 'show_in_banner' | 'is_bestseller' | 'is_new',
    value: boolean
): Promise<{ error: unknown }> {
    const supabase = createClient();
    const { error } = await supabase.from('courses').update({ [flag]: value, updated_at: new Date().toISOString() }).eq('id', id);
    return { error };
}

// ─── Profile / User Types ─────────────────────────────────────────────────────

export type UserRole = 'student' | 'instructor' | 'admin';

export type Profile = {
    id: string;
    full_name: string | null;
    avatar_url: string | null;
    role: UserRole;
    bio: string | null;
    show_in_banner: boolean;
    display_order: number;
    created_at: string;
};

export type Enrollment = {
    id: string;
    user_id: string;
    course_id: string;
    enrolled_at: string;
    progress: number;       // 0–100
    completed_lectures: number;
    is_completed: boolean;
    completed_at: string | null;
    status: 'active' | 'cancelled' | 'pending';
    status_reason?: string;
    // joined
    course?: Course;
    user?: Profile;
};

export type Message = {
    id: string;
    sender_id: string;
    receiver_id: string;
    course_id: string | null;
    content: string;
    is_read: boolean;
    created_at: string;
    // joined
    sender?: Profile;
    receiver?: Profile;
    course?: Pick<Course, 'id' | 'title' | 'slug' | 'thumbnail_url'>;
};

// ─── Profile API ──────────────────────────────────────────────────────────────

export async function getProfile(userId: string): Promise<Profile | null> {
    const supabase = createClient();
    const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle();
    if (error) {
        console.error("Error fetching profile:", error);
    }
    return data as Profile | null;
}

export async function upsertProfile(profile: Partial<Profile> & { id: string }): Promise<{ error: unknown }> {
    const supabase = createClient();
    const { error } = await supabase.from('profiles').upsert(profile, { onConflict: 'id' });
    return { error };
}

/** المحاضرون المميزون في بانر الرئيسية */
export async function getFeaturedInstructors(): Promise<Profile[]> {
    const supabase = createClient();
    const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('role', 'instructor')
        .eq('show_in_banner', true)
        .order('display_order', { ascending: true });
    return (data as Profile[]) || [];
}

/** كل المحاضرين (للأدمن) */
export async function getAllInstructors(): Promise<Profile[]> {
    const supabase = createClient();
    const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('role', 'instructor')
        .order('display_order', { ascending: true });
    return (data as Profile[]) || [];
}

// ─── Enrollment API ───────────────────────────────────────────────────────────

/** كورسات مستخدم معين */
export async function getUserEnrollments(userId: string, status?: Enrollment['status']): Promise<Enrollment[]> {
    const supabase = createClient();
    let query = supabase
        .from('enrollments')
        .select('*, course:courses(*)')
        .eq('user_id', userId);

    if (status) {
        query = query.eq('status', status);
    }

    const { data } = await query.order('enrolled_at', { ascending: false });
    return (data as Enrollment[]) || [];
}

/** طلاب كورس معين (للمحاضر) */
export async function getCourseEnrollments(courseId: string): Promise<Enrollment[]> {
    const supabase = createClient();
    const { data } = await supabase
        .from('enrollments')
        .select('*, student:profiles!enrollments_user_id_fkey(*)')
        .eq('course_id', courseId)
        .order('enrolled_at', { ascending: false });
    return (data as Enrollment[]) || [];
}

/** تحديث تقدم الطالب */
export async function updateProgress(
    userId: string,
    courseId: string,
    progress: number,
    completedLectures: number
): Promise<{ error: unknown }> {
    const supabase = createClient();
    const isCompleted = progress >= 100;
    const { error } = await supabase.from('enrollments').upsert({
        user_id: userId,
        course_id: courseId,
        progress,
        completed_lectures: completedLectures,
        is_completed: isCompleted,
        completed_at: isCompleted ? new Date().toISOString() : null,
    }, { onConflict: 'user_id,course_id' });

    // Auto-issue certificate if completed
    if (!error && isCompleted) {
        await issueCertificate({ userId, courseId });
    }

    return { error };
}

// ─── Messages API ─────────────────────────────────────────────────────────────

/** رسائل الوارد لمستخدم */
export async function getMessages(userId: string): Promise<Message[]> {
    const supabase = createClient();
    const { data } = await supabase
        .from('messages')
        .select('*, sender:profiles!messages_sender_id_fkey(*), course:courses(id,title,slug,thumbnail_url)')
        .or(`sender_id.eq.${userId},receiver_id.eq.${userId}`)
        .order('created_at', { ascending: false });
    return (data as Message[]) || [];
}

/** رسائل طالب معين على كورس معين (للمحاضر) */
export async function getCourseMessages(courseId: string, instructorId: string): Promise<Message[]> {
    const supabase = createClient();
    const { data } = await supabase
        .from('messages')
        .select('*, sender:profiles!messages_sender_id_fkey(*)')
        .eq('course_id', courseId)
        .or(`receiver_id.eq.${instructorId},sender_id.eq.${instructorId}`)
        .order('created_at', { ascending: false });
    return (data as Message[]) || [];
}

/** إرسال رسالة */
export async function sendMessage(msg: {
    sender_id: string;
    receiver_id: string;
    course_id?: string;
    content: string;
}): Promise<{ error: unknown }> {
    const supabase = createClient();
    const { error } = await supabase.from('messages').insert(msg);
    return { error };
}

export async function markMessagesRead(userId: string, senderId: string): Promise<void> {
    const supabase = createClient();
    await supabase.from('messages')
        .update({ is_read: true })
        .eq('receiver_id', userId)
        .eq('sender_id', senderId);
}

// ─── Payment Methods API ──────────────────────────────────────────────────────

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

export async function getPaymentMethods(activeOnly = false): Promise<PaymentMethod[]> {
    const supabase = createClient();
    let query = supabase.from('payment_methods').select('*').order('display_order', { ascending: true });
    if (activeOnly) {
        query = query.eq('is_active', true);
    }
    const { data } = await query;
    return (data as PaymentMethod[]) || [];
}

export async function upsertPaymentMethod(method: Partial<PaymentMethod> & { id?: string }): Promise<{ error: unknown }> {
    const supabase = createClient();
    const payload = { ...method, updated_at: new Date().toISOString() };
    if (method.id) {
        const { error } = await supabase.from('payment_methods').update(payload).eq('id', method.id);
        return { error };
    } else {
        const { error } = await supabase.from('payment_methods').insert(payload);
        return { error };
    }
}

export async function deletePaymentMethod(id: string): Promise<{ error: unknown }> {
    const supabase = createClient();
    const { error } = await supabase.from('payment_methods').delete().eq('id', id);
    return { error };
}

// ─── Payment Transactions API ──────────────────────────────────────────────────

export type PaymentTransactionStatus = 'pending' | 'approved' | 'rejected';

export type PaymentTransaction = {
    id: string;
    user_id: string;
    course_id: string;
    payment_method_id: string | null;
    amount: number;
    currency: string;
    status: PaymentTransactionStatus;
    receipt_url: string | null;
    gateway_transaction_id: string | null;
    notes: string | null;
    created_at: string;
    updated_at: string;
    // joined
    course?: Pick<Course, 'title' | 'thumbnail_url'>;
    payment_method?: Pick<PaymentMethod, 'title' | 'type'>;
    user?: Pick<Profile, 'full_name' | 'avatar_url'>;
};

export async function getTransactions(): Promise<PaymentTransaction[]> {
    const supabase = createClient();
    const { data } = await supabase
        .from('payment_transactions')
        .select(`
            *,
            course:courses("title","thumbnail_url"),
            payment_method:payment_methods("title","type"),
            user:profiles!payment_transactions_user_id_fkey("full_name","avatar_url")
        `)
        .order('created_at', { ascending: false });
    return (data as PaymentTransaction[]) || [];
}

export async function getUserTransactions(userId: string): Promise<PaymentTransaction[]> {
    const supabase = createClient();
    const { data } = await supabase
        .from('payment_transactions')
        .select(`
            *,
            course:courses("title","thumbnail_url"),
            payment_method:payment_methods("title","type")
        `)
        .eq('user_id', userId)
        .order('created_at', { ascending: false });
    return (data as PaymentTransaction[]) || [];
}

export async function createTransaction(txn: {
    user_id: string;
    course_id: string;
    payment_method_id?: string;
    amount: number;
    currency?: string;
    receipt_url?: string;
    status?: PaymentTransactionStatus;
}): Promise<{ error: unknown }> {
    const supabase = createClient();
    const { error } = await supabase.from('payment_transactions').insert(txn);
    return { error };
}

export async function updateTransactionStatus(id: string, status: PaymentTransactionStatus, notes?: string): Promise<{ error: unknown }> {
    const supabase = createClient();
    const { error } = await supabase.from('payment_transactions').update({ status, notes, updated_at: new Date().toISOString() }).eq('id', id);
    return { error };
}

// ─── Dynamic Pages API ────────────────────────────────────────────────────────

export type DynamicPage = {
    slug: string;
    title: string;
    content: string;
    meta_description?: string;
    template?: string;
    settings?: Record<string, unknown>;
    course_ids?: string[];
    is_published?: boolean;
    updated_at?: string;
};

export async function getPageBySlug(slug: string): Promise<DynamicPage | null> {
    const supabase = createClient();
    const { data } = await supabase.from('pages').select('*').eq('slug', slug).maybeSingle();
    return data as DynamicPage | null;
}

export async function getPages(): Promise<DynamicPage[]> {
    const supabase = createClient();
    const { data } = await supabase.from('pages').select('*').order('updated_at', { ascending: false });
    return (data as DynamicPage[]) || [];
}

const cleanPayload = (payload: Record<string, unknown>) => {
    const cleaned = { ...payload };
    Object.keys(cleaned).forEach(key => {
        if (cleaned[key] === undefined) {
            delete cleaned[key];
        }
    });
    return cleaned;
};

export async function updatePage(slug: string, updates: Partial<DynamicPage>): Promise<{ error: unknown }> {
    const supabase = createClient();
    const payload = cleanPayload({ ...updates, updated_at: new Date().toISOString() });
    const { error } = await supabase.from('pages').update(payload).eq('slug', slug);
    return { error };
}

export async function createPage(page: DynamicPage): Promise<{ error: unknown }> {
    const supabase = createClient();
    const payload = cleanPayload({ ...page, updated_at: new Date().toISOString() });
    const { error } = await supabase.from('pages').insert(payload);
    return { error };
}

export async function deletePage(slug: string): Promise<{ error: unknown }> {
    const supabase = createClient();
    const { error } = await supabase.from('pages').delete().eq('slug', slug);
    return { error };
}

// ─── Dashboard Stats API ──────────────────────────────────────────────────────

export type DashboardStats = {
    totalCourses: number;
    activeStudents: number;
    totalRevenue: number;
    pendingTransactions: number;
};

export async function getDashboardStats(): Promise<DashboardStats> {
    const supabase = createClient();

    // 1. Total Courses
    const { count: totalCourses } = await supabase
        .from('courses')
        .select('*', { count: 'exact', head: true });

    // 2. Active Students (Profiles with role = student)
    const { count: activeStudents } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true })
        .eq('role', 'student');

    // 3. Pending Transactions count
    const { count: pendingTransactions } = await supabase
        .from('payment_transactions')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'pending');

    // 4. Total Revenue (sum of all 'approved' transactions)
    const { data: approvedTransactions } = await supabase
        .from('payment_transactions')
        .select('amount')
        .eq('status', 'approved');

    let totalRevenue = 0;
    if (approvedTransactions) {
        totalRevenue = approvedTransactions.reduce((sum, txn) => sum + (txn.amount || 0), 0);
    }

    return {
        totalCourses: totalCourses || 0,
        activeStudents: activeStudents || 0,
        totalRevenue,
        pendingTransactions: pendingTransactions || 0,
    };
}

export async function getAllEnrollments(): Promise<Enrollment[]> {
    const supabase = createClient();
    const { data } = await supabase
        .from('enrollments')
        .select('*, course:courses(*), user:profiles(*)')
        .order('enrolled_at', { ascending: false });
    return (data as Enrollment[]) || [];
}

export async function updateEnrollmentStatus(id: string, status: Enrollment['status'], reason?: string) {
    const supabase = createClient();
    const { error } = await supabase
        .from('enrollments')
        .update({ status, status_reason: reason })
        .eq('id', id);
    return { error };
}

export * from './packages_api';
export * from './evaluations_api';
