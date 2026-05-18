import AdminSidebar from "@/components/admin/AdminSidebar";
import { ReactNode } from "react";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default async function AdminLayout({ children }: { children: ReactNode }) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        redirect("/login");
    }

    const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
    if (!profile || (profile.role !== "admin" && profile.role !== "instructor")) {
        redirect("/dashboard");
    }

    return (
        <div className="flex flex-col md:flex-row h-screen overflow-hidden bg-[#f4f7fe]" dir="rtl">
            <AdminSidebar />
            <main className="flex-1 overflow-y-auto p-4 md:p-8 relative">
                {/* Visual Accent */}
                <div className="absolute top-0 right-0 w-full h-64 bg-gradient-to-b from-[#121f3e]/5 to-transparent pointer-events-none" />

                <div className="max-w-7xl mx-auto min-h-full relative z-10">
                    {children}
                </div>
            </main>
        </div>
    );
}
