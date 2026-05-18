import PublicNavbar from "@/components/PublicNavbar";
import PublicFooter from "@/components/PublicFooter";
import MobileBottomNav from "@/components/MobileBottomNav";
import GlobalBackground from "@/components/GlobalBackground";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { ReactNode } from "react";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/api";

export default async function PublicLayout({ children }: { children: ReactNode }) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    let profile = null;
    if (user) {
        profile = await getProfile(user.id);
    }

    return (
        <div className="flex min-h-screen flex-col bg-white overflow-x-hidden pb-16 lg:pb-0">
            {/* Global animated 3D background — fixed, behind all content */}
            <GlobalBackground />
            <PublicNavbar userProfile={profile} />
            <main className="flex-1 relative z-10">
                {children}
            </main>
            <PublicFooter />
            <MobileBottomNav userProfile={profile} />
            <WhatsAppButton />
        </div>
    );
}
