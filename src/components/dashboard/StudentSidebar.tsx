"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { 
    LayoutDashboard, 
    BookOpen, 
    FileText, 
    Award, 
    User, 
    Settings, 
    LogOut,
    Flame,
    Zap,
    MessageSquare,
    ChevronLeft,
    ClipboardCheck
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

interface SidebarItemProps {
    href: string;
    icon: any;
    label: string;
    active: boolean;
}

const SidebarItem = ({ href, icon: Icon, label, active }: SidebarItemProps) => (
    <Link href={href}>
        <div className={`
            flex items-center gap-3 px-4 py-3.5 rounded-2xl transition-all duration-300 group relative overflow-hidden
            ${active 
                ? "bg-demi-primary-soft text-demi-primary font-black" 
                : "text-demi-text-muted hover:bg-demi-bg hover:text-demi-secondary font-bold"}
        `}>
            {active && <span className="absolute right-0 top-1/2 -translate-y-1/2 w-1.5 h-8 bg-demi-primary rounded-l-full" />}
            <Icon className={`w-5 h-5 transition-colors ${active ? "text-demi-primary stroke-[2.5px]" : "group-hover:text-demi-primary"}`} />
            <span className="text-sm tracking-wide z-10">{label}</span>
        </div>
    </Link>
);

export default function StudentSidebar({ profile }: { profile: any }) {
    const pathname = usePathname();
    const router = useRouter();
    const supabase = createClient();

    const handleSignOut = async () => {
        await supabase.auth.signOut();
        router.push("/login");
    };

    const navItems = [
        { href: "/dashboard/student", icon: LayoutDashboard, label: "الرئيسية" },
        { href: "/dashboard/student/courses", icon: BookOpen, label: "كورساتي" },
        { href: "/dashboard/student/exams", icon: FileText, label: "الاختبارات" },
        { href: "/dashboard/student/certificates", icon: Award, label: "الشهادات" },
        { href: "/dashboard/student/reports", icon: ClipboardCheck, label: "تقارير الأداء" },
        { href: "/dashboard/student/messages", icon: MessageSquare, label: "الرسائل" },
    ];

    return (
        <aside className="fixed right-0 top-0 bottom-0 w-72 bg-demi-sidebar-bg border-l border-demi-border flex flex-col z-50 overflow-hidden" dir="rtl">
            {/* Logo Section */}
            <div className="p-8 border-b border-demi-border/50">
                <Link href="/dashboard/student" className="flex items-center gap-2">
                    <div className="w-10 h-10 bg-demi-primary rounded-xl flex items-center justify-center shadow-lg shadow-demi-primary/20">
                        <Zap className="text-white w-6 h-6 fill-white" />
                    </div>
                    <span className="text-2xl font-black text-demi-secondary tracking-tighter">Code<span className="text-demi-primary">Kick</span></span>
                </Link>
            </div>

            {/* Profile Brief Section */}
            <div className="p-6">
                <div className="bg-demi-bg rounded-3xl p-5 border border-demi-border/50 relative overflow-hidden group">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-demi-primary to-accent opacity-50" />
                    
                    <div className="flex items-center gap-4 mb-4">
                        <div className="w-12 h-12 rounded-2xl bg-white border-2 border-white shadow-sm overflow-hidden flex-shrink-0">
                            {profile?.avatar_url ? (
                                <img src={profile.avatar_url} alt={profile.full_name} className="w-full h-full object-cover" />
                            ) : (
                                <div className="w-full h-full bg-demi-primary/10 flex items-center justify-center text-demi-primary font-bold text-xl">
                                    {profile?.full_name?.charAt(0) || "S"}
                                </div>
                            )}
                        </div>
                        <div className="overflow-hidden">
                            <h3 className="font-black text-demi-secondary text-sm truncate">{profile?.full_name || "طالب كود كيك"}</h3>
                            <p className="text-xs text-demi-text-muted font-bold">{profile?.rank_title || "مبتدئ"}</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                        <div className="bg-white rounded-2xl p-2 flex flex-col items-center justify-center border border-demi-border/30">
                            <div className="flex items-center gap-1 text-accent mb-0.5">
                                <Zap className="w-3 h-3 fill-accent" />
                                <span className="text-xs font-black">{profile?.points || 0}</span>
                            </div>
                            <span className="text-[10px] text-demi-text-muted font-bold">نقطة</span>
                        </div>
                        <div className="bg-white rounded-2xl p-2 flex flex-col items-center justify-center border border-demi-border/30">
                            <div className="flex items-center gap-1 text-orange-500 mb-0.5">
                                <Flame className="w-3 h-3 fill-orange-500" />
                                <span className="text-xs font-black">{profile?.current_streak || 0}</span>
                            </div>
                            <span className="text-[10px] text-demi-text-muted font-bold">يوم متتالي</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Navigation Section */}
            <nav className="flex-1 px-4 space-y-1 py-4 overflow-y-auto custom-scrollbar">
                {navItems.map((item) => (
                    <SidebarItem 
                        key={item.href}
                        {...item}
                        active={pathname === item.href}
                    />
                ))}
            </nav>

            {/* Bottom Section */}
            <div className="p-4 border-t border-demi-border/50 space-y-1">
                <SidebarItem 
                    href="/dashboard/student/settings" 
                    icon={Settings} 
                    label="الإعدادات" 
                    active={pathname === "/dashboard/student/settings"} 
                />
                <button 
                    onClick={handleSignOut}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-danger hover:bg-danger/5 transition-all duration-200 font-bold text-sm"
                >
                    <LogOut className="w-5 h-5" />
                    <span>تسجيل الخروج</span>
                </button>
            </div>
        </aside>
    );
}
