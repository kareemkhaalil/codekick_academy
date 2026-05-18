"use client";

import { ReactNode, useState, useEffect } from "react";
import StudentSidebar from "./StudentSidebar";
import StudentHeader from "./StudentHeader";
import { createClient } from "@/lib/supabase/client";
import { getProfile } from "@/lib/api";
import { Loader2 } from "lucide-react";

export default function StudentLayout({ children }: { children: ReactNode }) {
    const [profile, setProfile] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const supabase = createClient();

    useEffect(() => {
        const fetchProfile = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                const prof = await getProfile(user.id);
                setProfile(prof);
            }
            setLoading(false);
        };
        fetchProfile();
    }, []);

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-demi-bg">
                <Loader2 className="w-10 h-10 animate-spin text-demi-primary" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-demi-bg flex" dir="rtl">
            {/* Main Sidebar */}
            <StudentSidebar profile={profile} />

            {/* Main Content Area */}
            <div className="flex-1 mr-72 flex flex-col min-h-screen">
                <StudentHeader profile={profile} />
                
                <main className="flex-1 p-8">
                    {children}
                </main>

                {/* Footer - Optional for Dashboard */}
                <footer className="p-8 text-center text-[10px] text-demi-text-muted font-bold opacity-50">
                    &copy; 2026 CodeKick Academy. جميع الحقوق محفوظة. تم التطوير بواسطة Antigravity.
                </footer>
            </div>
        </div>
    );
}
