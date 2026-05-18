import { getDashboardStats } from "@/lib/api";
import { BookOpen, Users, DollarSign, Clock, ArrowUpLeft, TrendingUp, GraduationCap, Award, MessageSquare, Box, ClipboardCheck, LayoutDashboard, ShieldCheck, PieChart, UsersRound } from "lucide-react";
import Link from "next/link";

export default async function AdminDashboardPage() {
    const stats = await getDashboardStats();

    const statCards = [
        {
            title: "إجمالي الدورات",
            value: stats.totalCourses,
            icon: BookOpen,
            color: "bg-demi-primary-soft text-demi-primary",
            href: "/admin/courses",
            linkLabel: "إدارة الدورات",
        },
        {
            title: "الطلاب المسجلين",
            value: stats.activeStudents.toLocaleString(),
            icon: Users,
            color: "bg-blue-50 text-blue-600",
            href: "/admin/users",
            linkLabel: "إدارة المستخدمين",
        },
        {
            title: "إجمالي الإيرادات",
            value: new Intl.NumberFormat("ar-EG", { style: "currency", currency: "EGP", maximumFractionDigits: 0 }).format(stats.totalRevenue),
            icon: DollarSign,
            color: "bg-purple-50 text-purple-600",
            href: "/admin/transactions",
            linkLabel: "تفاصيل المعاملات",
            ltr: true,
        },
        {
            title: "طلبات المشتركين",
            value: stats.pendingTransactions,
            icon: Clock,
            color: "bg-amber-50 text-amber-600",
            href: "/admin/transactions",
            linkLabel: "مراجعة الطلبات",
            urgent: stats.pendingTransactions > 0,
        },
    ];

    const Sections = [
        {
            title: "الإدارة التعليمية",
            icon: BookOpen,
            links: [
                { href: "/admin/packages", label: "إدارة الباقات والمستويات", icon: Box, color: "bg-demi-primary" },
                { href: "/admin/courses", label: "إدارة الكورسات والمواد", icon: BookOpen, color: "bg-success" },
                { href: "/admin/enrollments", label: "طلبات التسجيل والالتحاق", icon: GraduationCap, color: "bg-amber-600" },
                { href: "/admin/groups", label: "إدارة المجموعات (التسكين)", icon: UsersRound, color: "bg-cyan-600" },
            ]
        },
        {
            title: "المتابعة والتقارير",
            icon: ShieldCheck,
            links: [
                { href: "/admin/instructors/access", label: "صلاحيات المعلمين", icon: ShieldCheck, color: "bg-orange-500" },
                { href: "/admin/reports", label: "تقارير أداء الطلاب", icon: ClipboardCheck, color: "bg-red-500" },
                { href: "/admin/community", label: "إدارة مجتمع المحادثات", icon: MessageSquare, color: "bg-blue-600" },
            ]
        },
        {
            title: "المستخدمين والمنصة",
            icon: Users,
            links: [
                { href: "/admin/users", label: "إدارة المستخدمين والطلاب", icon: Users, color: "bg-indigo-600" },
                { href: "/admin/instructors", label: "قائمة المحاضرين (البانر)", icon: Award, color: "bg-yellow-500" },
                { href: "/admin/settings/landing-page", label: "تعديل الصفحة الرئيسية", icon: TrendingUp, color: "bg-purple-600" },
            ]
        },
        {
            title: "النظام والمالية",
            icon: DollarSign,
            links: [
                { href: "/admin/transactions", label: "المعاملات المالية", icon: DollarSign, color: "bg-teal-600" },
                { href: "/admin/accounting", label: "المحاسبة والتقارير", icon: PieChart, color: "bg-slate-600" },
                { href: "/admin/settings", label: "إعدادات المنصة العامة", icon: LayoutDashboard, color: "bg-gray-600" },
            ]
        }
    ];

    return (
        <div className="space-y-8 pb-10" dir="rtl">
            {/* Header */}
            <div className="flex items-center justify-between flex-wrap gap-4">
                <div>
                    <h1 className="text-3xl font-black text-demi-secondary">لوحة التحكم</h1>
                    <p className="text-demi-text-muted font-bold mt-1">نظرة شاملة على أداء المنصة والمجتمع</p>
                </div>
                <Link
                    href="/"
                    target="_blank"
                    className="flex items-center gap-2 text-sm border border-demi-border px-5 py-3 rounded-[20px] font-bold text-demi-text-muted hover:border-demi-primary hover:text-demi-primary hover:bg-demi-primary-soft transition-all"
                >
                    عرض الموقع
                    <ArrowUpLeft className="w-4 h-4" />
                </Link>
            </div>

            {/* Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
                {statCards.map(card => {
                    const Icon = card.icon;
                    return (
                        <div
                            key={card.title}
                            className={`bg-white rounded-[32px] border p-6 shadow-sm transition-all hover:shadow-lg ${card.urgent ? "border-amber-200 bg-amber-50/10" : "border-demi-border/40"}`}
                        >
                            <div className="flex items-start justify-between mb-4">
                                <div className={`w-12 h-12 rounded-[20px] flex items-center justify-center ${card.color}`}>
                                    <Icon className="w-6 h-6" />
                                </div>
                                {card.urgent && (
                                    <span className="text-[10px] font-black text-amber-600 bg-amber-100 px-3 py-1 rounded-full">يحتاج مراجعة</span>
                                )}
                            </div>
                            <p className="text-sm font-bold text-demi-text-muted">{card.title}</p>
                            <div className={`text-3xl font-black text-demi-secondary mt-1 ${card.ltr ? "dir-ltr text-left" : ""}`}>
                                {card.value}
                            </div>
                            <Link
                                href={card.href}
                                className="mt-4 flex items-center gap-1.5 text-xs font-black text-demi-primary hover:text-opacity-80 transition-colors bg-demi-primary-soft w-fit px-3 py-1.5 rounded-lg"
                            >
                                {card.linkLabel}
                                <ArrowUpLeft className="w-3.5 h-3.5" />
                            </Link>
                        </div>
                    );
                })}
            </div>

            {/* Sections */}
            <div className="space-y-12">
                {Sections.map(section => (
                    <div key={section.title} className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <h2 className="text-xl font-black text-demi-secondary mb-5 flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-demi-bg flex items-center justify-center text-demi-primary">
                                <section.icon className="w-5 h-5" />
                            </div>
                            {section.title}
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                            {section.links.map(link => {
                                const Icon = link.icon;
                                return (
                                    <Link
                                        key={link.href}
                                        href={link.href}
                                        className="flex items-center gap-4 bg-white border border-demi-border/40 rounded-[28px] p-6 shadow-sm hover:shadow-xl hover:-translate-y-1 hover:border-demi-primary/30 transition-all group"
                                    >
                                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-inner ${link.color} shrink-0`}>
                                            <Icon className="w-5 h-5 text-white" />
                                        </div>
                                        <span className="font-black text-demi-secondary text-sm group-hover:text-demi-primary transition-colors leading-tight">{link.label}</span>
                                        <ArrowUpLeft className="w-5 h-5 text-demi-text-muted/30 group-hover:text-demi-primary transition-colors mr-auto rtl:scale-x-[-1]" />
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </div>

            {/* Banner: Landing Page CMS */}
            <div className="bg-demi-secondary rounded-[40px] p-8 flex flex-col md:flex-row items-center gap-6 relative overflow-hidden shadow-2xl shadow-demi-secondary/20">
                <div className="absolute inset-0 bg-gradient-to-br from-demi-primary/30 to-transparent" />
                <div className="absolute -left-20 -top-20 w-64 h-64 bg-demi-primary rounded-full blur-[100px] opacity-20 hidden md:block" />
                
                <div className="relative z-10 flex-1">
                    <h3 className="text-white font-black text-xl mb-1 flex items-center gap-2">
                        تريد تعديل الصفحة الرئيسية؟ 🚀
                    </h3>
                    <p className="text-white/70 text-sm font-bold leading-relaxed max-w-lg">
                        تحكم في الأشرطة المتحركة، نصوص الهيرو، الكورسات المعروضة وزر التواصل من مكان واحد متكامل.
                    </p>
                </div>
                <Link
                    href="/admin/settings/landing-page"
                    className="relative z-10 bg-demi-primary hover:bg-white hover:text-demi-secondary text-white font-black px-8 py-4 rounded-[20px] transition-all duration-300 text-sm shrink-0 shadow-lg shadow-demi-primary/30 hover:scale-105"
                >
                    فتح محرر الصفحة الرئيسية
                </Link>
            </div>
        </div>
    );
}
