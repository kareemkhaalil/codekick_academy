"use server";

import { createClient as createServiceClient } from "@supabase/supabase-js";

// ── Admin user management server actions ──────────────────────────────────────
// These require SUPABASE_SERVICE_ROLE_KEY in your .env.local

function getAdminClient() {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!serviceKey) {
        throw new Error("SUPABASE_SERVICE_ROLE_KEY is not set. Add it to your .env.local file from Supabase → Settings → API → service_role key.");
    }
    return createServiceClient(url, serviceKey, {
        auth: { autoRefreshToken: false, persistSession: false }
    });
}

export type CreateUserInput = {
    email: string;
    password: string;
    full_name: string;
    role: "student" | "instructor" | "admin";
    bio?: string;
    avatar_url?: string;
};

/** Create a new auth user + profile */
export async function adminCreateUser(input: CreateUserInput): Promise<{ error?: string }> {
    try {
        const admin = getAdminClient();

        // 1. Try to create auth user
        const { data, error: authErr } = await admin.auth.admin.createUser({
            email: input.email,
            password: input.password,
            email_confirm: true,
            user_metadata: { full_name: input.full_name },
        });

        let userId: string | null = data?.user?.id ?? null;

        // If auth creation failed with a DB error, the trigger may have failed
        // but the auth user might still have been created. Look it up by email.
        if (authErr) {
            // Check if user already exists (email duplicate)
            if (authErr.message?.toLowerCase().includes("already") ||
                authErr.message?.toLowerCase().includes("exists") ||
                authErr.message?.toLowerCase().includes("duplicate")) {
                return { error: "البريد الإلكتروني مستخدم بالفعل" };
            }

            // If it's a DB error (trigger failure), try to find the created user
            if (authErr.message?.toLowerCase().includes("database") ||
                authErr.message?.toLowerCase().includes("db")) {
                const { data: listData } = await admin.auth.admin.listUsers();
                const found = listData?.users?.find(u => u.email === input.email);
                if (found) {
                    userId = found.id;
                    // User was created in auth, just profile failed - continue below
                } else {
                    return { error: authErr.message };
                }
            } else {
                return { error: authErr.message };
            }
        }

        if (!userId) {
            return { error: "فشل إنشاء المستخدم — لم يُعثر على معرّف المستخدم" };
        }

        // 2. Upsert profile manually using service role (bypasses RLS & trigger)
        const { error: profErr } = await admin.from("profiles").upsert({
            id: userId,
            full_name: input.full_name,
            role: input.role,
            bio: input.bio || null,
            avatar_url: input.avatar_url || null,
        }, { onConflict: "id" });

        if (profErr) {
            // Profile table might not exist yet — return helpful message
            if (profErr.message?.includes("does not exist") || profErr.message?.includes("relation")) {
                return { error: "جدول profiles غير موجود — شغّل الـ SQL أولاً من Supabase" };
            }
            return { error: `خطأ في إنشاء الملف الشخصي: ${profErr.message}` };
        }

        return {};
    } catch (e: unknown) {
        return { error: e instanceof Error ? e.message : "خطأ غير متوقع" };
    }
}

/** Update profile role/bio/name */
export async function adminUpdateProfile(
    id: string,
    updates: Partial<{ full_name: string; role: string; bio: string; avatar_url: string; show_in_banner: boolean; display_order: number }>
): Promise<{ error?: string }> {
    try {
        const admin = getAdminClient();
        const { error } = await admin.from("profiles").update(updates).eq("id", id);
        return { error: error?.message };
    } catch (e: unknown) {
        return { error: e instanceof Error ? e.message : "خطأ غير متوقع" };
    }
}

/** Delete user completely (auth + profile cascade) */
export async function adminDeleteUser(id: string): Promise<{ error?: string }> {
    try {
        const admin = getAdminClient();
        const { error } = await admin.auth.admin.deleteUser(id);
        return { error: error?.message };
    } catch (e: unknown) {
        return { error: e instanceof Error ? e.message : "خطأ غير متوقع" };
    }
}

/** List all profiles */
export async function adminGetAllProfiles(): Promise<{ data?: unknown[]; error?: string }> {
    try {
        const admin = getAdminClient();
        const { data, error } = await admin.from("profiles").select("*").order("created_at", { ascending: false });
        return { data: data || [], error: error?.message };
    } catch (e: unknown) {
        return { error: e instanceof Error ? e.message : "خطأ غير متوقع" };
    }
}

/** Get all instructors using service role (bypasses RLS) */
export async function adminGetInstructors(): Promise<{ data?: any[]; error?: string }> {
    try {
        const admin = getAdminClient();
        const { data, error } = await admin
            .from("profiles")
            .select("*")
            .eq("role", "instructor")
            .order("display_order", { ascending: true });
        return { data: data || [], error: error?.message };
    } catch (e: unknown) {
        return { error: e instanceof Error ? e.message : "خطأ غير متوقع" };
    }
}
