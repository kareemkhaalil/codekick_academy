"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
    LayoutDashboard, BookOpen, Users, Settings, CreditCard, Receipt,
    FileText, Award, GraduationCap, Menu, X, LogOut, Home, Sliders,
    Building2, Video, TrendingUp, BookMarked, Radio, Package, CalendarClock, ClipboardList, Sparkles, FolderTree, ShieldCheck, ClipboardCheck, UsersRound
} from "lucide-react";
import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { useTheme } from "@/components/ThemeProvider";

export default function AdminSidebar() {
    const pathname = usePathname();
    const router = useRouter();
    const [mobileOpen, setMobileOpen] = useState(false);
    const [role, setRole] = useState<string | null>(null);
    const theme = useTheme();

    useEffect(() => {
        const supabase = createClient();
        supabase.auth.getUser().then(async ({ data: { user } }) => {
            if (user) {
                const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
                setRole(profile?.role || null);
            }
        });
    }, []);

    const isActive = (href: string, exact = false) => {
        if (exact) return pathname === href;
        return pathname.startsWith(href);
    };

    const handleLogout = async () => {
        const supabase = createClient();
        await supabase.auth.signOut();
        router.push("/login");
    };

    // ─── Nav Config ─────────────────────────────────────────────────────────────
    const allNavSections = [
        {
            title: "الرئيسية",
            items: [
                { href: "/admin", icon: LayoutDashboard, label: "لوحة التحكم", exact: true },
            ]
        },
        {
            title: "إدارة المحتوى",
            items: [
                { href: "/admin/hierarchy", icon: FolderTree, label: "هيكلة البرامج (Tree)" },
                ...(theme.moduleLevelsEnabled ? [{ href: "/admin/levels", icon: GraduationCap, label: "إدارة المستويات" }] : []),
                ...(theme.moduleCoursesEnabled ? [{ href: "/admin/courses", icon: BookOpen, label: "الكورسات" }] : []),
                { href: "/admin/groups", icon: UsersRound, label: "إدارة المجموعات" },
                ...(theme.moduleCoursesEnabled ? [{ href: "/admin/enrollments", icon: GraduationCap, label: "التسجيلات (مبيعات الكورسات)" }] : []),
                { href: "/admin/users", icon: Users, label: "المستخدمين" },
                { href: "/admin/instructors", icon: Award, label: "المحاضرين" },
                { href: "/admin/evaluations", icon: FileText, label: "اختبارات التقييم" },
            ],
            hidden: false
        },
        {
            title: "المالية والفروع",
            items: [
                { href: "/admin/accounting", icon: TrendingUp, label: "الحسابات المالية" },
                { href: "/admin/transactions", icon: Receipt, label: "المعاملات" },
                { href: "/admin/branches", icon: Building2, label: "الفروع" },
            ],
            hidden: false
        },
        {
            title: "الباقات والمتابعة",
            items: [
                { href: "/admin/packages", icon: Package, label: "الباقات والبرامج" },
                { href: "/admin/packages/enrollments", icon: ClipboardList, label: "طلبات الاشتراك" },
                { href: "/admin/instructors/access", icon: ShieldCheck, label: "صلاحيات المعلمين" },
                { href: "/admin/reports", icon: ClipboardCheck, label: "تقارير الأداء" },
            ],
            hidden: !theme.modulePackagesEnabled
        },
        {
            title: "إدارة الموقع",
            items: [
                { href: "/admin/settings", icon: Settings, label: "الإعدادات العامة", exact: true },
                { href: "/admin/settings/modules", icon: Sliders, label: "الموديولات" },
                { href: "/admin/settings/landing-page", icon: Home, label: "الصفحة الرئيسية" },
                { href: "/admin/settings/pages", icon: FileText, label: "الصفحات" },
                { href: "/admin/settings/payments", icon: CreditCard, label: "طرق الدفع" },
                { href: "/admin/settings/certificates", icon: Award, label: "الشهادات" },
            ],
            hidden: false
        },
    ];

    const navSections = allNavSections.filter(s => {
        if (s.hidden || s.items.length === 0) return false;
        if (role === "instructor") {
            // Instructors only see evaluations and dashboard
            return s.title === "الرئيسية" || s.title === "إدارة المحتوى";
        }
        return true;
    }).map(s => {
        if (role === "instructor" && s.title === "إدارة المحتوى") {
            return {
                ...s,
                items: s.items.filter(item => item.href.includes("evaluations"))
            };
        }
        return s;
    });

    const SidebarContent = () => (
        <div className="flex flex-col h-full bg-[#121f3e]" dir="rtl">
            {/* Brand */}
            <div className="flex items-center justify-between px-6 py-6 border-b border-white/5 shrink-0">
                <Link href="/admin" className="flex items-center gap-3" onClick={() => setMobileOpen(false)}>
                    <div className="w-10 h-10 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20">
                        <Sparkles className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                        <p className="text-white font-black text-base leading-tight">CodeKick</p>
                        <p className="text-white/30 text-[10px] font-bold uppercase tracking-wider mt-0.5">Admin Portal</p>
                    </div>
                </Link>
                <button onClick={() => setMobileOpen(false)} className="md:hidden text-white/40 hover:text-white transition-colors">
                    <X className="w-5 h-5" />
                </button>
            </div>

            {/* Nav */}
            <div className="flex-1 overflow-y-auto py-6 px-4 space-y-8 scrollbar-hide">
                {navSections.map(section => (
                    <div key={section.title} className="space-y-2">
                        <p className="text-white/20 text-[10px] font-black uppercase tracking-[0.2em] px-3">
                            {section.title}
                        </p>
                        <div className="space-y-1">
                            {section.items.map(item => {
                                const Icon = item.icon;
                                const active = isActive(item.href, item.exact);
                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        onClick={() => setMobileOpen(false)}
                                        className={`flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-semibold transition-all duration-200 group ${active
                                            ? "bg-primary text-white shadow-lg shadow-primary/20"
                                            : "text-white/50 hover:bg-white/5 hover:text-white"
                                            }`}
                                    >
                                        <Icon className={`w-4 h-4 shrink-0 transition-transform duration-200 group-hover:scale-110 ${active ? "text-white" : "text-white/30 group-hover:text-primary"}`} />
                                        <span>{item.label}</span>
                                        {active && <div className="mr-auto w-1.5 h-1.5 bg-white rounded-full animate-pulse" />}
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </div>

            {/* Footer */}
            <div className="px-4 py-4 border-t border-white/5 space-y-1 shrink-0 bg-white/5">
                <Link href="/" className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold text-white/60 hover:bg-white/5 hover:text-white transition-all">
                    <Home className="w-4 h-4" />
                    عرض الموقع
                </Link>
                <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold text-white/60 hover:bg-red-500/10 hover:text-red-400 transition-all text-right"
                >
                    <LogOut className="w-4 h-4" />
                    تسجيل الخروج
                </button>
            </div>
        </div>
    );

    return (
        <>
            {/* Mobile Header */}
            <div className="md:hidden flex items-center justify-between bg-[#121f3e] text-white px-6 py-4 shrink-0 border-b border-white/5 sticky top-0 z-30">
                <Link href="/admin" className="font-black text-white text-lg">CodeKick Admin</Link>
                <button onClick={() => setMobileOpen(true)} className="p-2.5 rounded-xl bg-white/5 border border-white/10">
                    <Menu className="w-5 h-5 text-primary" />
                </button>
            </div>

            {/* Mobile Overlay */}
            {mobileOpen && (
                <div className="fixed inset-0 z-40 md:hidden animate-in fade-in duration-300" onClick={() => setMobileOpen(false)}>
                    <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" />
                </div>
            )}

            {/* Mobile Drawer */}
            <div className={`fixed inset-y-0 right-0 z-50 w-80 bg-[#121f3e] md:hidden transition-transform duration-500 cubic-bezier(0.4, 0, 0.2, 1) ${mobileOpen ? "translate-x-0" : "translate-x-full"}`}>
                <SidebarContent />
            </div>

            {/* Desktop Sidebar */}
            <aside className="hidden md:flex flex-col w-72 bg-[#121f3e] h-screen sticky top-0 shrink-0 border-l border-white/5">
                <SidebarContent />
            </aside>
        </>
    );
}
