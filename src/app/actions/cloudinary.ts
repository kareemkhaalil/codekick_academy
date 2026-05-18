"use server";

import { getCloudinarySignature } from "@/lib/cloudinary.server";
import { createClient } from "@/lib/supabase/server";

export async function getUploadSignature() {
    // Ensure the user is an admin before giving them a signature
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        throw new Error("Unauthorized");
    }

    const { data: profile } = await supabase
        .from("users")
        .select("role")
        .eq("id", user.id)
        .single();

    if (profile?.role !== "admin" && profile?.role !== "instructor") {
        throw new Error("Unauthorized role");
    }

    return getCloudinarySignature();
}
