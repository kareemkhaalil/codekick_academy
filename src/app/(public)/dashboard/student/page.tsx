"use client";

import { useState, useEffect } from "react";
import StudentLayout from "@/components/dashboard/StudentLayout";
import { 
    BookOpen, 
    Clock, 
    Award, 
    Play, 
    ChevronLeft,
    Zap,
    Flame,
    TrendingUp,
    Users,
    CalendarDays,
    Video,
    Hourglass,
    Sparkles
} from "lucide-react";
import { motion } from "framer-motion";
import { createClient } from "@/lib/supabase/client";
import { getUserEnrollments, Enrollment } from "@/lib/api";
import { getMediaUrl } from "@/lib/utils";
import Link from "next/link";
import { useTheme } from "@/components/ThemeProvider";
import type { Group } from "@/types/database";

const DAY_NAMES_AR: Record<number, string> = {
    0: "الأحد",
    1: "الإثنين",
    2: "الثلاثاء",
    3: "الأربعاء",
    4: "الخميس",
    5: "الجمعة",
    6: "السبت",
};

export default function StudentDashboardHome() {
    const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
    const [groups, setGroups] = useState<Group[]>([]);
    const [loading, setLoading] = useState(true);
    const [hasGroups, setHasGroups] = useState<boolean | null>(null);
    const { liveProvider } = useTheme() as any;
    const supabase = createClient();

    useEffect(() => {
        const fetchData = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                // Fetch groups via group_students
                const { data: assignments } = await supabase
                    .from("group_students")
                    .select("group_id")
                    .eq("student_id", user.id);

                if (assignments && assignments.length > 0) {
                    const groupIds = assignments.map((a: any) => a.group_id);
                    const { data: groupsData } = await supabase
                        .from("groups")
                        .select(`
                            *,
                            instructor:profiles!groups_instructor_id_fkey(id, full_name, avatar_url),
                            course:courses(id, title, thumbnail_url),
                            package:packages(id, title),
                            schedules:group_schedules(*)
                        `)
                        .in("id", groupIds)
                        .eq("status", "active");

                    setGroups(groupsData || []);
                    setHasGroups(true);
                } else {
                    setHasGroups(false);
                }

                // Also fetch enrollments for course materials
                const enr = await getUserEnrollments(user.id, 'active');
                setEnrollments(enr);
            }
            setLoading(false);
        };
        fetchData();
    }, []);

    const container = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1
            }
        }
    };

    const item = {
        hidden: { y: 20, opacity: 0 },
        show: { y: 0, opacity: 1 }
    };

    // ── Get today's day of week (0=Sunday) ──
    const today = new Date().getDay();

    // ── Compute next upcoming session across all groups ──
    const getUpcomingSessions = () => {
        const sessions: { group: Group; schedule: any; isToday: boolean }[] = [];
        for (const g of groups) {
            if (!g.schedules) continue;
            for (const s of g.schedules) {
                const isToday = s.day_of_week === today;
                sessions.push({ group: g, schedule: s, isToday });
            }
        }
        // Sort: today first, then by day_of_week relative to today
        sessions.sort((a, b) => {
            const aDist = (a.schedule.day_of_week - today + 7) % 7;
            const bDist = (b.schedule.day_of_week - today + 7) % 7;
            return aDist - bDist;
        });
        return sessions;
    };

    // ─── EMPTY STATE: Student not assigned to any groups ─────────
    if (!loading && hasGroups === false) {
        return (
            <StudentLayout>
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, ease: "easeOut" }}
                    className="flex items-center justify-center min-h-[70vh]"
                >
                    <div className="max-w-lg text-center">
                        {/* Animated Icon */}
                        <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                            className="w-28 h-28 mx-auto mb-8 rounded-[32px] bg-gradient-to-br from-demi-primary/20 to-demi-primary/5 flex items-center justify-center relative"
                        >
                            <Hourglass className="w-12 h-12 text-demi-primary" />
                            <motion.div
                                animate={{ scale: [1, 1.2, 1] }}
                                transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                                className="absolute -top-2 -left-2 w-8 h-8 rounded-full bg-accent/30 flex items-center justify-center"
                            >
                                <Sparkles className="w-4 h-4 text-accent" />
                            </motion.div>
                        </motion.div>

                        {/* Text */}
                        <motion.h2
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.4 }}
                            className="text-2xl font-black text-demi-secondary mb-4 leading-relaxed"
                        >
                            أهلاً بك في منصة كود كيك 👋
                        </motion.h2>

                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.6 }}
                            className="bg-gradient-to-br from-demi-primary/5 to-transparent rounded-[28px] p-8 border border-demi-primary/10"
                        >
                            <p className="text-demi-text-muted font-bold text-sm leading-[2] mb-0">
                                حسابك قيد المراجعة، يرجى الانتظار حتى يتم تسكينك
                                في المجموعات الدراسية من قبل الإدارة.
                            </p>
                        </motion.div>

                        <motion.p
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.8 }}
                            className="text-xs text-demi-text-muted font-bold mt-6 opacity-60"
                        >
                            سيتم إشعارك فور تسكينك في مجموعتك الدراسية ✨
                        </motion.p>
                    </div>
                </motion.div>
            </StudentLayout>
        );
    }

    // ─── MAIN DASHBOARD: Group-First Hybrid View ────────────────
    const upcomingSessions = getUpcomingSessions();

    return (
        <StudentLayout>
            <motion.div 
                variants={container}
                initial="hidden"
                animate="show"
                className="space-y-8"
            >
                {/* ── Welcome Section ── */}
                <motion.div variants={item} className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-black text-demi-secondary tracking-tight">لوحة التحكم</h1>
                        <p className="text-demi-text-muted font-bold mt-1 text-sm">أهلاً بك مجدداً في رحلتك التعليمية!</p>
                    </div>
                </motion.div>

                {/* ── Stats Cards ── */}
                <motion.div variants={item} className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Next Session Hero Card */}
                    {upcomingSessions.length > 0 && (
                        <div className="bg-gradient-to-br from-demi-primary to-blue-600 rounded-[32px] p-8 text-white relative overflow-hidden shadow-xl shadow-demi-primary/20">
                            <Video className="absolute -left-4 -bottom-4 w-40 h-40 opacity-10" />
                            <h2 className="text-xl font-black mb-2">
                                {upcomingSessions[0].isToday
                                    ? "حصة اليوم 🔴"
                                    : "الحصة القادمة 📅"}
                            </h2>
                            <p className="text-white/80 text-sm font-bold leading-relaxed mb-2">
                                {upcomingSessions[0].group.name}
                            </p>
                            <p className="text-white/60 text-xs font-bold mb-6" dir="ltr">
                                {DAY_NAMES_AR[upcomingSessions[0].schedule.day_of_week]} | {upcomingSessions[0].schedule.start_time?.slice(0, 5)} — {upcomingSessions[0].schedule.end_time?.slice(0, 5)}
                            </p>
                            {upcomingSessions[0].isToday && (liveProvider === 'zoom' ? upcomingSessions[0].group.zoom_join_url : true) ? (
                                <a
                                    href={liveProvider === 'zoom' ? upcomingSessions[0].group.zoom_join_url : `/live/${upcomingSessions[0].group.id}`}
                                    target={liveProvider === 'zoom' ? "_blank" : "_self"}
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-md px-5 py-2.5 rounded-2xl text-sm font-black hover:bg-white/30 transition-all"
                                >
                                    <Video className="w-4 h-4" />
                                    انضم للحصة المباشرة
                                </a>
                            ) : (
                                <span className="inline-flex items-center gap-2 bg-white/10 px-5 py-2.5 rounded-2xl text-sm font-black text-white/50">
                                    <Clock className="w-4 h-4" />
                                    بانتظار الموعد
                                </span>
                            )}
                        </div>
                    )}

                    <div className="bg-white rounded-[40px] p-8 border border-white/40 flex flex-col justify-between group transition-all shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)]">
                        <div className="w-12 h-12 rounded-2xl bg-demi-primary/10 flex items-center justify-center text-demi-primary mb-4 group-hover:scale-110 transition-transform">
                            <Users className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-demi-text-muted text-xs font-black uppercase tracking-widest mb-1">المجموعات</p>
                            <h3 className="text-4xl font-black text-demi-secondary">{groups.length}</h3>
                        </div>
                    </div>

                    <div className="bg-white rounded-[40px] p-8 border border-white/40 flex flex-col justify-between group transition-all shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)]">
                        <div className="w-12 h-12 rounded-2xl bg-accent/10 flex items-center justify-center text-accent mb-4 group-hover:scale-110 transition-transform">
                            <BookOpen className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-demi-text-muted text-xs font-black uppercase tracking-widest mb-1">الكورسات المشترك بها</p>
                            <h3 className="text-4xl font-black text-demi-secondary">{enrollments.length}</h3>
                        </div>
                    </div>
                </motion.div>

                {/* ── My Groups + Schedule ── */}
                {groups.length > 0 && (
                    <motion.div variants={item} className="space-y-6">
                        <h2 className="text-xl font-black text-demi-secondary">مجموعاتي الدراسية 📚</h2>
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            {groups.map((g) => (
                                <motion.div
                                    key={g.id}
                                    whileHover={{ y: -3 }}
                                    className="bg-white rounded-[32px] p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] transition-all border border-demi-border/20"
                                >
                                    {/* Group Header */}
                                    <div className="flex items-center gap-4 mb-5">
                                        <div className="w-12 h-12 rounded-2xl bg-demi-primary/10 flex items-center justify-center text-demi-primary shrink-0">
                                            <Users className="w-6 h-6" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h3 className="font-black text-demi-secondary text-base truncate">{g.name}</h3>
                                            <p className="text-xs text-demi-text-muted font-bold mt-0.5">
                                                {g.instructor?.full_name && `المعلم: ${g.instructor.full_name}`}
                                                {g.course && ` · ${g.course.title}`}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Schedule */}
                                    {g.schedules && g.schedules.length > 0 && (
                                        <div className="space-y-2 mb-5">
                                            {g.schedules.map((s) => {
                                                const isSessionToday = s.day_of_week === today;
                                                return (
                                                    <div
                                                        key={s.id}
                                                        className={`flex items-center gap-3 rounded-2xl p-3 ${
                                                            isSessionToday
                                                                ? "bg-demi-primary/5 border border-demi-primary/20"
                                                                : "bg-demi-bg/50"
                                                        }`}
                                                    >
                                                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                                                            isSessionToday
                                                                ? "bg-demi-primary/20 text-demi-primary"
                                                                : "bg-demi-bg text-demi-text-muted"
                                                        }`}>
                                                            <CalendarDays className="w-4 h-4" />
                                                        </div>
                                                        <div className="flex-1">
                                                            <p className={`text-xs font-black ${
                                                                isSessionToday ? "text-demi-primary" : "text-demi-secondary"
                                                            }`}>
                                                                {DAY_NAMES_AR[s.day_of_week]}
                                                                {isSessionToday && (
                                                                    <span className="text-[10px] bg-demi-primary text-white px-2 py-0.5 rounded-lg mr-2">
                                                                        اليوم
                                                                    </span>
                                                                )}
                                                            </p>
                                                            <p className="text-[10px] text-demi-text-muted font-bold" dir="ltr">
                                                                {s.start_time?.slice(0, 5)} — {s.end_time?.slice(0, 5)}
                                                            </p>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    )}

                                    {/* Zoom Button */}
                                    {g.zoom_join_url ? (
                                        <a
                                            href={g.zoom_join_url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="w-full flex items-center justify-center gap-2 bg-blue-500 text-white px-5 py-3 rounded-2xl text-sm font-black hover:bg-blue-600 transition-colors shadow-lg shadow-blue-500/20"
                                        >
                                            <Video className="w-4 h-4" />
                                            انضم للحصة المباشرة
                                        </a>
                                    ) : (
                                        <div className="w-full flex items-center justify-center gap-2 bg-demi-bg text-demi-text-muted px-5 py-3 rounded-2xl text-sm font-black">
                                            <Clock className="w-4 h-4" />
                                            لم يتم تحديد رابط الحصة بعد
                                        </div>
                                    )}
                                </motion.div>
                            ))}
                        </div>
                    </motion.div>
                )}

                {/* ── Upcoming Sessions Full List ── */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <motion.div variants={item} className="lg:col-span-2 space-y-6">
                        <div className="flex items-center justify-between">
                            <h2 className="text-xl font-black text-demi-secondary">الحصص المباشرة القادمة 🎥</h2>
                        </div>
                        <div className="bg-white rounded-[40px] p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] divide-y divide-demi-bg">
                            {upcomingSessions.length > 0 ? (
                                upcomingSessions.slice(0, 5).map((session, idx) => (
                                    <div key={idx} className="py-4 first:pt-0 last:pb-0 flex items-center justify-between">
                                        <div className="flex items-center gap-4">
                                            <div className={`w-14 h-14 rounded-2xl flex flex-col items-center justify-center shrink-0 ${
                                                session.isToday
                                                    ? "bg-demi-primary/10 text-demi-primary"
                                                    : "bg-demi-bg text-demi-secondary"
                                            }`}>
                                                <span className="text-xs font-black leading-none">
                                                    {DAY_NAMES_AR[session.schedule.day_of_week]}
                                                </span>
                                            </div>
                                            <div>
                                                <h4 className="font-black text-demi-secondary text-sm">{session.group.name}</h4>
                                                <p className="text-[10px] text-demi-text-muted font-bold mt-1" dir="ltr">
                                                    {session.schedule.start_time?.slice(0, 5)} — {session.schedule.end_time?.slice(0, 5)} | {session.group.instructor?.full_name || ""}
                                                </p>
                                            </div>
                                        </div>
                                        {session.isToday && (liveProvider === 'zoom' ? session.group.zoom_join_url : true) ? (
                                            <a
                                                href={liveProvider === 'zoom' ? session.group.zoom_join_url : `/live/${session.group.id}`}
                                                target={liveProvider === 'zoom' ? "_blank" : "_self"}
                                                rel="noopener noreferrer"
                                                className="bg-demi-primary text-white px-5 py-2.5 rounded-xl text-[10px] font-black hover:scale-105 transition-transform shadow-md shadow-demi-primary/20"
                                            >
                                                انضم الآن
                                            </a>
                                        ) : (
                                            <span className="bg-demi-bg text-demi-text-muted px-5 py-2.5 rounded-xl text-[10px] font-black">
                                                بانتظار البدء
                                            </span>
                                        )}
                                    </div>
                                ))
                            ) : (
                                <p className="text-sm text-demi-text-muted font-bold text-center py-6">
                                    لا توجد حصص قادمة
                                </p>
                            )}
                        </div>
                    </motion.div>

                    <motion.div variants={item} className="space-y-6">
                        <h2 className="text-xl font-black text-demi-secondary">إحصائيات سريعة 📊</h2>
                        <div className="bg-white rounded-[40px] p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] space-y-8">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-orange-100 flex items-center justify-center text-orange-500">
                                        <Flame className="w-5 h-5 fill-orange-500" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] text-demi-text-muted font-black uppercase">أيام التعلم</p>
                                        <h4 className="font-black text-demi-secondary">5 أيام متتالية</h4>
                                    </div>
                                </div>
                                <div className="text-xs text-orange-500 font-black">+20%</div>
                            </div>

                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center text-purple-600">
                                        <Award className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] text-demi-text-muted font-black uppercase">الشهادات</p>
                                        <h4 className="font-black text-demi-secondary">3 شهادات محققة</h4>
                                    </div>
                                </div>
                                <div className="text-xs text-purple-600 font-black">جاهزة</div>
                            </div>
                        </div>
                    </motion.div>
                </div>

                {/* ── Course Materials (Below Groups) ── */}
                {enrollments.length > 0 && (
                    <motion.div variants={item} className="space-y-6">
                        <div className="flex items-center justify-between">
                            <h2 className="text-xl font-black text-demi-secondary">المحتوى التعليمي 📖</h2>
                            <Link href="/dashboard/student/courses" className="text-demi-primary text-xs font-black hover:underline px-4 py-2 bg-demi-primary-soft rounded-xl">عرض الكل</Link>
                        </div>
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            {enrollments.slice(0, 2).map((e) => (
                                <motion.div 
                                    key={e.id}
                                    whileHover={{ y: -5 }}
                                    className="bg-white rounded-[40px] p-4 flex gap-6 group transition-all shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:-translate-y-1"
                                >
                                    <div className="w-40 h-40 rounded-[24px] overflow-hidden flex-shrink-0 relative">
                                        {e.course?.thumbnail_url ? (
                                            <img src={getMediaUrl(e.course.thumbnail_url)} alt={e.course.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                                        ) : (
                                            <div className="w-full h-full bg-demi-bg flex items-center justify-center">
                                                <BookOpen className="w-10 h-10 text-demi-border" />
                                            </div>
                                        )}
                                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                            <div className="w-12 h-12 rounded-full bg-white text-demi-primary flex items-center justify-center shadow-lg">
                                                <Play className="w-6 h-6 ml-0.5 fill-demi-primary" />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex-1 py-2 flex flex-col justify-between">
                                        <div>
                                            <div className="flex items-center gap-2 mb-2">
                                                <span className="text-[10px] bg-demi-primary-soft text-demi-primary px-2 py-0.5 rounded-lg font-black">{e.course?.category || 'برمجة'}</span>
                                            </div>
                                            <h3 className="font-black text-demi-secondary text-lg leading-tight line-clamp-2">{e.course?.title}</h3>
                                            <p className="text-xs text-demi-text-muted font-bold mt-1">بواسطة: {e.course?.instructor_name || 'مدرب كود كيك'}</p>
                                        </div>

                                        <div className="mt-4">
                                            <div className="flex justify-between items-end mb-2">
                                                <span className="text-[10px] text-demi-text-muted font-black uppercase">التقدم</span>
                                                <span className="text-xs font-black text-demi-primary">{e.progress}%</span>
                                            </div>
                                            <div className="w-full bg-demi-bg rounded-full h-2 relative overflow-hidden">
                                                <motion.div 
                                                    initial={{ width: 0 }}
                                                    animate={{ width: `${e.progress}%` }}
                                                    transition={{ duration: 1, delay: 0.5 }}
                                                    className="absolute top-0 right-0 h-full bg-demi-primary rounded-full shadow-sm shadow-demi-primary/50"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </motion.div>
                )}
            </motion.div>
        </StudentLayout>
    );
}
