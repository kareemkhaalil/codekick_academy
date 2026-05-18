"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "@/components/ThemeProvider";
import { createClient } from "@/lib/supabase/client";
import { getMediaUrl } from "@/lib/utils";
import {
    Phone, Mail, Search, Menu, X, ChevronDown, ChevronLeft,
    User, LogOut, Settings, BookOpen, LayoutDashboard, Grid, Play
} from "lucide-react";

import { Profile } from "@/lib/api";

export default function PublicNavbar({ userProfile }: { userProfile?: Profile | null }) {
    const theme = useTheme();
    const pathname = usePathname();
    const [mobileOpen, setMobileOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const [user, setUser] = useState<any>(null);
    const [userRole, setUserRole] = useState<string | null>(null);

    useEffect(() => {
        const supabase = createClient();
        const getUser = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            setUser(user);
            if (user && !userProfile) {
                const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
                setUserRole(profile?.role || null);
            }
        };
        if (userProfile) setUserRole(userProfile.role);
        getUser();

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setUser(session?.user ?? null);
        });
        return () => subscription.unsubscribe();
    }, [userProfile]);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 10);
        window.addEventListener("scroll", onScroll);
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    const navLinks = theme.navLinks.filter(l => {
        if (!l.visible) return false;
        if (l.href === "/courses" && !theme.moduleCoursesEnabled) return false;
        if (l.href === "/packages" && !theme.modulePackagesEnabled) return false;
        if (l.href === "/levels" && !theme.moduleLevelsEnabled) return false;
        return true;
    });
    const contact = theme.footerContact;

    return (
        <div className="relative z-50" dir="rtl">
            {/* ─── TOP BAR (theme-header-1__top-navbar) ─── */}
            <div className="bg-primary text-white pt-2 pb-16 hidden lg:block">
                <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
                    <div className="flex items-center gap-6">
                        {contact?.phone1 && (
                            <div className="flex items-center gap-2 opacity-75 text-sm">
                                <Phone className="w-4 h-4" />
                                <span>{contact.phone1}</span>
                            </div>
                        )}
                        {contact?.email && (
                            <div className="flex items-center gap-2 opacity-75 text-sm">
                                <Mail className="w-4 h-4" />
                                <span>{contact.email}</span>
                            </div>
                        )}
                    </div>

                    <div className="flex items-center gap-6">
                        {/* Language Selector (Mockup for design) */}
                        <div className="flex items-center gap-3 bg-white/10 rounded-lg px-3 py-1.5 opacity-75 hover:opacity-100 transition-all cursor-pointer">
                            <div className="w-5 h-5 flex items-center justify-center bg-white/20 rounded-md">
                                <span className="text-[10px] font-bold">AR</span>
                            </div>
                            <span className="text-sm font-bold">العربية</span>
                            <ChevronDown className="w-4 h-4" />
                        </div>

                        {!user ? (
                            <div className="flex items-center gap-6 text-sm font-bold">
                                <Link href="/login" className="opacity-75 hover:opacity-100 transition-all">تسجيل الدخول</Link>
                                <Link href="/register" className="opacity-75 hover:opacity-100 transition-all">إنشاء حساب</Link>
                            </div>
                        ) : (
                            <Link href="/dashboard" className="flex items-center gap-2 bg-white/10 rounded-lg px-4 py-1.5 text-sm font-bold">
                                <User className="w-4 h-4" />
                                <span>حسابي</span>
                            </Link>
                        )}
                    </div>
                </div>
            </div>

            {/* ─── MAIN HEADER (Sticky & Overlaid) ─── */}
            <div className={`absolute left-0 right-0 transition-all duration-300 ${scrolled ? "fixed top-0 translate-y-2 z-50" : "top-10 translate-y-0"}`}>
                <div className="max-w-7xl mx-auto px-4 xl:px-8">
                    <header className="bg-white rounded-[24px] shadow-xl border border-gray-100 p-4 relative overflow-hidden group">
                        {/* Decoration Mask */}
                        <div className="absolute top-0 right-0 w-32 h-full bg-primary/5 -skew-x-[20deg] translate-x-16 transition-transform group-hover:translate-x-12" />

                        <div className="relative z-10 flex items-center justify-between gap-4">
                            {/* Logo */}
                            <div className="flex-shrink-0 w-1/5 lg:w-[15%]">
                                <Link href="/" className="block">
                                    {theme.logoUrl ? (
                                        <img src={getMediaUrl(theme.logoUrl)} alt="Logo" className="h-10 object-contain" />
                                    ) : (
                                        <span className="text-2xl font-black text-[#121f3e]">Code<span className="text-primary">Kick</span></span>
                                    )}
                                </Link>
                            </div>

                            {/* Categories Dropdown */}
                            <div className="hidden lg:block">
                                <button className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 transition-all px-5 py-3 rounded-xl text-gray-500 font-bold text-sm">
                                    <Grid className="w-4 h-4" />
                                    <span>الفئات</span>
                                </button>
                            </div>

                            {/* Nav Links */}
                            <nav className="hidden lg:flex flex-1 justify-center items-center gap-8">
                                {navLinks.map(link => (
                                    <Link
                                        key={link.id}
                                        href={link.href}
                                        className={`text-sm font-bold transition-all hover:scale-105 ${pathname === link.href ? "text-primary" : "text-[#121f3e] hover:text-primary"}`}
                                    >
                                        {link.label}
                                    </Link>
                                ))}
                                <Link
                                    href="/exams"
                                    className={`text-sm font-bold transition-all hover:scale-105 ${pathname === "/exams" ? "text-primary" : "text-[#121f3e] hover:text-primary"}`}
                                >
                                    الاختبارات
                                </Link>
                                <Link
                                    href="/docs"
                                    className={`text-sm font-bold transition-all hover:scale-105 ${pathname === "/docs" ? "text-primary" : "text-[#121f3e] hover:text-primary"}`}
                                >
                                    المساعدة
                                </Link>
                            </nav>

                            {/* CTA & Actions */}
                            <div className="flex items-center justify-end gap-3 w-1/4 lg:w-[25%]">
                                <button className="w-11 h-11 flex items-center justify-center rounded-xl bg-gray-100 text-gray-500 hover:bg-primary hover:text-white transition-all shadow-sm">
                                    <Search className="w-5 h-5" />
                                </button>

                                <Link
                                    href="/courses"
                                    className="btn-flip-effect hidden md:flex items-center gap-3 bg-primary text-white font-black px-7 py-3 rounded-xl text-sm shadow-lg shadow-primary/20"
                                    data-text="ابدأ التعلم الآن"
                                >
                                    <BookOpen className="w-4 h-4" />
                                    <span>ابدأ التعلم الآن</span>
                                </Link>

                                <button onClick={() => setMobileOpen(true)} className="lg:hidden w-11 h-11 flex items-center justify-center rounded-xl bg-gray-100 shadow-sm">
                                    <Menu className="w-6 h-6 text-[#121f3e]" />
                                </button>
                            </div>
                        </div>
                    </header>
                </div>
            </div >

            {/* Mobile Drawer */}
            {
                mobileOpen && (
                    <div className="fixed inset-0 z-[100] lg:hidden">
                        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
                        <div className="absolute right-0 top-0 bottom-0 w-[300px] bg-white p-8 shadow-2xl flex flex-col gap-8 animate-in slide-in-from-right duration-300">
                            <div className="flex items-center justify-between">
                                <span className="font-black text-2xl text-[#121f3e]">CodeKick</span>
                                <button onClick={() => setMobileOpen(false)} className="w-10 h-10 flex items-center justify-center bg-gray-100 rounded-xl"><X /></button>
                            </div>
                            <nav className="flex flex-col gap-5">
                                {navLinks.map(link => (
                                    <Link key={link.id} href={link.href} className="text-lg font-black text-[#121f3e] hover:text-primary transition-colors">{link.label}</Link>
                                ))}
                                <Link href="/exams" className="text-lg font-black text-[#121f3e] hover:text-primary transition-colors">الاختبارات</Link>
                                <Link href="/docs" className="text-lg font-black text-[#121f3e] hover:text-primary transition-colors">المساعدة</Link>
                            </nav>
                            <div className="mt-auto space-y-4">
                                {!user ? (
                                    <>
                                        <Link href="/login" className="block w-full text-center py-4 rounded-2xl bg-gray-100 font-bold text-[#121f3e]">تسجيل الدخول</Link>
                                        <Link href="/register" className="block w-full text-center py-4 rounded-2xl bg-primary text-white font-bold shadow-lg shadow-primary/20">ابدأ التعلم</Link>
                                    </>
                                ) : (
                                    <Link href="/dashboard" className="block w-full text-center py-4 rounded-2xl bg-primary text-white font-bold">لوحة التحكم</Link>
                                )}
                            </div>
                        </div>
                    </div>
                )
            }
        </div >
    );
}
