"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

export async function login(prevState: unknown, formData: FormData) {
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    if (!email || !password) {
        return { error: "Please provide both email and password" };
    }

    const supabase = await createClient();

    const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
    });

    if (error) {
        // DEBUG: show real error
        return { error: `[DEBUG] ${error.message} (status: ${error.status})` };
    }

    const redirectParam = formData.get("redirect") as string | null;

    // Get user profile to determine role
    const { data: { user } } = await supabase.auth.getUser();
    let redirectUrl = redirectParam || "/dashboard";

    if (user && !redirectParam) {
        const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
        if (profile) {
            if (profile.role === "admin") redirectUrl = "/admin";
            else if (profile.role === "instructor") redirectUrl = "/dashboard/instructor";
        }
    }

    revalidatePath("/", "layout");
    redirect(redirectUrl);
}

export async function signup(prevState: unknown, formData: FormData) {
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;
    const name = formData.get("name") as string;
    const role = formData.get("role") as string || "student"; // Default to student

    if (!email || !password || !name) {
        return { error: "Please fill all fields" };
    }

    const supabase = await createClient();

    const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
            data: {
                full_name: name,
                role: role, // Pass role to be picked up by trigger if needed, or used later
            }
        }
    });

    const redirectParam = formData.get("redirect") as string | null;

    if (error) {
        return { error: error.message };
    }

    // After signup, redirect directly to login with the redirect param intact
    const message = encodeURIComponent("تم إنشاء الحساب بنجاح. يرجى تسجيل الدخول.");
    const nextUrl = redirectParam
        ? `/login?message=${message}&redirect=${encodeURIComponent(redirectParam)}`
        : `/login?message=${message}`;

    redirect(nextUrl);
}

export async function logout() {
    const supabase = await createClient();
    await supabase.auth.signOut();
    revalidatePath("/", "layout");
    redirect("/");
}
