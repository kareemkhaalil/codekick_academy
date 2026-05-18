"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
    GraduationCap, Users, MessageSquare, BookOpen,
    Loader2, ChevronRight, Star, TrendingUp, Award,
    Calendar, Box, Play, Plus, Video, Search, Settings, Clock, LayoutDashboard,
    ClipboardCheck, LogOut, ArrowUpRight
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import {
    getProfile, getCourses, getCourseEnrollments,
    Profile, Course, Enrollment, getPlatformSettings, PlatformSettings
} from "@/lib/api";
import {
    getTimetable, updateSessionStatus, TimetableSession,
    canJoinSession, formatDuration, getInstructorAssignedStudents,
    upsertStudentReport, getStudentReports, StudentReport
} from "@/lib/packages_api";
import { getMediaUrl } from "@/lib/utils";

type CourseStats = {
    course: Course;
    enrollments: Enrollment[];
};

export default function InstructorDashboard() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [profile, setProfile] = useState<Profile | null>(null);
    const [settings, setSettings] = useState<PlatformSettings | null>(null);
    const [courseStats, setCourseStats] = useState<CourseStats[]>([]);
    const [timetable, setTimetable] = useState<TimetableSession[]>([]);
    const [evaluations, setEvaluations] = useState<any[]>([]);
    const [assignedStudents, setAssignedStudents] = useState<any[]>([]);
    const [studentReports, setStudentReports] = useState<StudentReport[]>([]);
    const [tab, setTab] = useState<string>("schedule");
    const [loading, setLoading] = useState(true);

    // Report Modal
    const [reportModal, setReportModal] = useState(false);
    const [selectedStudent, setSelectedStudent] = useState<any | null>(null);
    const [reportData, setReportData] = useState<Partial<StudentReport>>({ rating: 5, report_type: 'monthly' });
    const [savingReport, setSavingReport] = useState(false);
    const [userId, setUserId] = useState<string | null>(null);

    useEffect(() => {
        const supabase = createClient();
        supabase.auth.getUser().then(async ({ data: { user } }) => {
            if (!user) return;
            setUserId(user.id);
            try {
                const [prof, sets, tt] = await Promise.all([
                    getProfile(user.id),
                    getPlatformSettings(),
                    getTimetable({ instructor_id: user.id })
                ]);

                if (prof?.role !== "instructor" && prof?.role !== "admin") {
                    window.location.href = "/dashboard";
                    return;
                }

                setProfile(prof);
                setSettings(sets);
                setTimetable(tt);

                // Set initial tab based on url or state
                const initTab = searchParams.get('tab') || (sets?.module_packages_enabled ? "schedule" : "courses");
                setTab(initTab);

                // Fetch courses
                const all = await getCourses({ instructor_user_id: user.id });
                const stats: CourseStats[] = await Promise.all(
                    all.map(async (c) => {
                        const enr = await getCourseEnrollments(c.id);
                        return { course: c, enrollments: enr };
                    })
                );
                setCourseStats(stats);

                // Fetch evaluations
                const { getEvaluations } = await import("@/lib/evaluations_api");
                const allEv = await getEvaluations(true);
                setEvaluations(allEv);

                // Fetch assigned students and their reports
                if (sets?.module_packages_enabled) {
                    const [students, reports] = await Promise.all([
                        getInstructorAssignedStudents(user.id),
                        getStudentReports({ instructor_id: user.id })
                    ]);
                    setAssignedStudents(students);
                    setStudentReports(reports);
                }
            } catch (err) {
                console.error("Error loading instructor data:", err);
            } finally {
                setLoading(false);
            }
        });
    }, [searchParams]);

    const totalStudents = courseStats.reduce((s, c) => s + c.enrollments.length, 0);
    const avgProgress = courseStats.reduce((s, c) => {
        const avg = c.enrollments.length > 0
            ? c.enrollments.reduce((a, e) => a + e.progress, 0) / c.enrollments.length
            : 0;
        return s + avg;
    }, 0) / (courseStats.length || 1);

    const handleGoLive = async (sessionId: string, pkgTitle: string) => {
        const roomName = `live-${sessionId}-${Math.random().toString(36).substring(7)}`;
        const { error } = await updateSessionStatus(sessionId, 'live', roomName);
        if (!error) {
            setTimetable(prev => prev.map(s => s.id === sessionId ? { ...s, status: 'live', livekit_room: roomName } : s));
            window.location.href = `/live/${sessionId}`;
        } else {
            alert("حدث خطأ أثناء بدء البث");
        }
    };

    const handleLogout = async () => {
        await createClient().auth.signOut();
        window.location.href = '/login';
    };

    const handleSaveReport = async () => {
        if (!userId || !selectedStudent || !reportData.content) return;
        setSavingReport(true);
        const { error } = await upsertStudentReport({
            ...reportData,
            instructor_id: userId,
            student_id: selectedStudent.student_id,
            package_id: selectedStudent.package_id,
        });
        setSavingReport(false);
        if (!error) {
            setReportModal(false);
            setReportData({ rating: 5, report_type: 'monthly' });
            // Refresh reports
            const reports = await getStudentReports({ instructor_id: userId });
            setStudentReports(reports);
        } else {
            alert("حدث خطأ أثناء حفظ التقرير");
        }
    };

    const openReportModal = (student: any) => {
        setSelectedStudent(student);
        const existing = studentReports.find(r => r.student_id === student.student_id && r.package_id === student.package_id);
        if (existing) {
            setReportData(existing);
        } else {
            setReportData({ rating: 5, report_type: 'monthly', content: '' });
        }
        setReportModal(true);
    };

    const NAV = [
        ...(settings?.module_packages_enabled ? [
            { id: "schedule", label: "جدول الحصص المباشرة", icon: Calendar },
            { id: "packages_sessions", label: "الباقات المعينة لي", icon: Box },
            { id: "student_reports", label: "تقارير الطلاب", icon: ClipboardCheck },
        ] : []),
        ...(settings?.module_courses_enabled ? [
            { id: "courses", label: "الكورسات المسجلة", icon: BookOpen },
        ] : []),
        // Hard redirect for messages as we built a dedicated page for it
        { id: "messages_redirect", label: "مجتمع الطلاب (الرسائل)", icon: MessageSquare, href: "/dashboard/instructor/messages" },
        { id: "evaluations", label: "الاختبارات العامة", icon: Award },
    ];

    if (loading) return (
        <div className="flex items-center justify-center min-h-screen bg-demi-bg">
            <div className="text-center font-bold text-demi-primary">
                <Loader2 className="w-12 h-12 animate-spin mx-auto mb-4" />
                <p>جاري تحضير لوحة المحاضر...</p>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-demi-bg font-sans" dir="rtl">
            
            {/* Header Redesigned to Demi */}
            <header className="bg-white/80 backdrop-blur-xl border-b border-demi-border/40 sticky top-0 z-40 shadow-sm">
                <div className="max-w-[1400px] mx-auto px-6 h-24 flex items-center justify-between">
                    <div className="flex items-center gap-5">
                        <div className="w-14 h-14 rounded-[20px] bg-demi-primary flex items-center justify-center text-white shadow-lg shadow-demi-primary/30">
                            <GraduationCap className="w-7 h-7" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-black text-demi-secondary tracking-tight">غرفة المحاضر</h1>
                            <div className="flex items-center gap-2 mt-1">
                                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                                <p className="text-xs font-bold text-demi-text-muted">أهلاً بك يا أستاذ، {profile?.full_name}</p>
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <Link href="/dashboard?tab=settings" className="w-12 h-12 rounded-[20px] bg-white border border-demi-border/40 text-demi-text-muted flex items-center justify-center hover:bg-demi-bg hover:text-demi-primary transition-all shadow-sm">
                            <Settings className="w-5 h-5" />
                        </Link>
                        <button onClick={handleLogout} className="w-12 h-12 rounded-[20px] bg-red-50 text-red-500 flex items-center justify-center hover:bg-red-100 transition-all font-bold group">
                            <LogOut className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            </header>

            <main className="max-w-[1400px] mx-auto px-6 py-10">
                <div className="flex flex-col lg:flex-row gap-10">
                    
                    {/* Instructor Sidebar completely overhauled to match Demi Student Sidebar */}
                    <aside className="lg:w-80 shrink-0">
                        <div className="bg-white rounded-[40px] border border-demi-border/40 shadow-sm p-6 sticky top-32 space-y-3">
                            <h2 className="text-xs font-black text-demi-text-muted/70 uppercase tracking-widest px-4 mb-4">الوصول السريع</h2>
                            {NAV.map(n => {
                                const Icon = n.icon;
                                const active = tab === n.id;
                                
                                if (n.href) {
                                    return (
                                        <Link href={n.href} key={n.id} className="w-full flex items-center justify-between px-5 py-4 rounded-[24px] font-bold text-demi-secondary hover:bg-demi-bg hover:text-demi-primary transition-all group">
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 rounded-xl bg-demi-bg flex items-center justify-center text-demi-text-muted group-hover:bg-white group-hover:text-demi-primary shadow-sm transition-all">
                                                    <Icon className="w-5 h-5" />
                                                </div>
                                                <span>{n.label}</span>
                                            </div>
                                            <ArrowUpRight className="w-4 h-4 text-demi-text-muted/30 group-hover:text-demi-primary transition-colors" />
                                        </Link>
                                    );
                                }

                                return (
                                    <button
                                        key={n.id}
                                        onClick={() => setTab(n.id)}
                                        className={`w-full flex items-center justify-between px-5 py-4 rounded-[24px] font-black transition-all ${active ? "bg-demi-primary text-white shadow-lg shadow-demi-primary/20 scale-[1.02]" : "text-demi-secondary hover:bg-demi-bg hover:text-demi-primary"}`}
                                    >
                                        <div className="flex items-center gap-4">
                                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-sm transition-all ${active ? 'bg-white/20 text-white' : 'bg-demi-bg text-demi-text-muted'}`}>
                                                <Icon className="w-5 h-5" />
                                            </div>
                                            <span>{n.label}</span>
                                        </div>
                                    </button>
                                );
                            })}

                            {/* Info card mimicking gamification box */}
                            <div className="mt-8 bg-demi-primary-soft p-5 rounded-[24px] border border-demi-primary/10">
                                <h4 className="text-demi-primary font-black text-sm text-center mb-1">الرتبة: {profile?.rank_title || "مدرب معتمد"}</h4>
                                <div className="text-center font-bold text-[10px] text-demi-primary/60uppercase">خبرة وأداء متميز</div>
                                <div className="flex justify-center gap-4 mt-4 pt-4 border-t border-demi-primary/10">
                                    <div className="text-center">
                                        <div className="font-black text-demi-secondary text-lg">{courseStats.length}</div>
                                        <div className="text-[9px] font-bold text-demi-text-muted uppercase">الكورسات</div>
                                    </div>
                                    <div className="text-center">
                                        <div className="font-black text-demi-secondary text-lg">{totalStudents}</div>
                                        <div className="text-[9px] font-bold text-demi-text-muted uppercase">الطـلاب</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </aside>

                    {/* Content Section */}
                    <div className="flex-1 space-y-8">

                        {/* Top Action Banner (Instead of inline buttons) */}
                        <div className="bg-demi-secondary rounded-[40px] p-8 md:p-10 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden shadow-2xl shadow-demi-secondary/10">
                            <div className="absolute inset-0 bg-gradient-to-br from-demi-primary/30 to-transparent" />
                            <div className="absolute -right-20 -bottom-20 w-64 h-64 bg-demi-primary rounded-full blur-[100px] opacity-20" />
                            <div className="relative z-10">
                                <h2 className="text-white font-black text-2xl mb-2">استعد لنقل خبراتك للطلاب 🌟</h2>
                                <p className="text-demi-border/70 text-sm font-bold">بادر بإنشاء محتوى تدريبي جديد أو قم بجدولة جلسات بث مباشر للتفاعل الحي.</p>
                            </div>
                            <div className="relative z-10 flex gap-3 shrink-0">
                                {settings?.module_courses_enabled && (
                                    <Link href="/dashboard/instructor/courses/new" className="bg-white text-demi-secondary px-6 py-3.5 rounded-[20px] font-black hover:bg-demi-bg transition-colors shadow-xl">
                                        + كورس مسجل
                                    </Link>
                                )}
                                {settings?.module_packages_enabled && (
                                    <button className="bg-demi-primary text-white border border-white/10 px-6 py-3.5 rounded-[20px] font-black hover:bg-opacity-90 transition-colors shadow-lg shadow-demi-primary/30">
                                        حصـة مباشرة 🔴
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* Schedule Tab */}
                        {tab === "schedule" && (
                            <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
                                <div className="flex items-center justify-between mb-2">
                                    <h2 className="text-2xl font-black text-demi-secondary">حصصي المباشرة</h2>
                                    <span className="text-sm font-bold bg-demi-primary-soft text-demi-primary px-3 py-1 rounded-full">{timetable.filter(s => s.status === 'upcoming' || s.status === 'live').length} حصة قادمة</span>
                                </div>

                                {timetable.length === 0 ? (
                                    <div className="bg-white rounded-[40px] border border-demi-border/40 p-20 text-center shadow-sm">
                                        <Calendar className="w-16 h-16 text-demi-border mx-auto mb-5" />
                                        <p className="font-black text-demi-secondary text-xl mb-2">لا توجد حصص مجدولة</p>
                                        <p className="font-bold text-demi-text-muted text-sm">سيتم عرض مواعيدك المبرمجة هنا لتتمكن من الدخول وإدارة البث المباشر.</p>
                                    </div>
                                ) : (
                                    <div className="grid gap-5">
                                        {timetable.map(session => {
                                            const isLive = session.status === 'live';
                                            const canJoin = canJoinSession(session);
                                            return (
                                                <div key={session.id} className={`bg-white rounded-[32px] p-6 flex flex-col md:flex-row items-center justify-between gap-6 transition-all border shadow-sm hover:shadow-lg ${isLive ? 'border-red-400/50 shadow-red-500/10 scale-[1.01]' : 'border-demi-border/40'}`}>
                                                    <div className="flex items-center gap-6 w-full md:w-auto text-right">
                                                        <div className={`w-16 h-16 rounded-[24px] flex items-center justify-center shrink-0 shadow-inner ${isLive ? 'bg-red-500 text-white shadow-xl shadow-red-500/30' : 'bg-demi-bg text-demi-primary'}`}>
                                                            {isLive ? <Video className="w-8 h-8 animate-pulse" /> : <Play className="w-8 h-8 ml-1" />}
                                                        </div>
                                                        <div>
                                                            <div className="flex items-center gap-3 mb-1.5">
                                                                <h3 className="font-black text-lg text-demi-secondary">{session.title}</h3>
                                                                {isLive && <span className="bg-red-500 text-white text-[10px] font-black px-2.5 py-1 rounded-full animate-pulse shadow-sm shadow-red-500/50">مباشر الآن!</span>}
                                                            </div>
                                                            <div className="flex items-center gap-5 text-xs font-bold text-demi-text-muted">
                                                                <span className="flex items-center gap-1.5"><Box className="w-4 h-4 text-demi-primary/70" /> {session.package?.title || "باقة عامة"}</span>
                                                                <span className="flex items-center gap-1.5"><Clock className="w-4 h-4 text-demi-primary/70" /> {new Date(session.start_time).toLocaleTimeString("ar-EG", { hour: '2-digit', minute: '2-digit' })}</span>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    <div className="flex items-center gap-5 w-full md:w-auto shrink-0 bg-demi-bg/50 p-3 pl-4 rounded-[20px] border border-demi-border/30">
                                                        <div className="text-left md:text-right ml-4">
                                                            <div className="text-[10px] font-black text-demi-text-muted uppercase tracking-widest mb-0.5">موعد الجسلة</div>
                                                            <div className="text-sm font-black text-demi-secondary">{new Date(session.start_time).toLocaleDateString("ar-EG", { day: 'numeric', month: 'long' })}</div>
                                                        </div>
                                                        {canJoin ? (
                                                            <button
                                                                onClick={() => handleGoLive(session.id, session.package?.title || "")}
                                                                className={`px-8 py-4 rounded-xl font-black text-sm transition-all shadow-lg hover:scale-105 active:scale-95 ${isLive ? 'bg-red-500 text-white hover:bg-red-600 shadow-red-500/30' : 'bg-demi-secondary text-white hover:bg-opacity-90 shadow-demi-secondary/20'}`}
                                                            >
                                                                {isLive ? 'دخول قاعة البث' : 'بدء البث 🎙️'}
                                                            </button>
                                                        ) : (
                                                            <div className="bg-white border border-demi-border/40 text-demi-text-muted px-6 py-4 rounded-xl text-xs font-black shadow-inner">
                                                                {new Date(session.start_time) > new Date() ? 'لم يحن الوقت' : 'انتهى البث'}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Packages/Sessions Tab */}
                        {tab === "packages_sessions" && (
                            <div className="space-y-6">
                                <h2 className="text-2xl font-black text-demi-secondary mb-2">الباقات التعليمية المُسندة إليك</h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                    {Array.from(new Map(timetable.map(s => [s.package?.id, s.package])).values())
                                        .filter(Boolean)
                                        .map((pkg: any) => (
                                            <div key={pkg.id} className="bg-white rounded-[32px] border border-demi-border/40 p-6 shadow-sm hover:shadow-lg transition-all flex flex-col justify-between">
                                                <div>
                                                    <div className="flex items-start justify-between mb-5">
                                                        <div className="w-12 h-12 bg-demi-primary-soft rounded-[20px] flex items-center justify-center shadow-inner">
                                                            <Box className="w-6 h-6 text-demi-primary" />
                                                        </div>
                                                        <span className="bg-demi-bg text-demi-text-muted px-3 py-1 rounded-full text-[10px] font-black tracking-widest uppercase border border-demi-border/40">باقة مركزية</span>
                                                    </div>
                                                    <h3 className="font-black text-demi-secondary text-xl mb-3 leading-snug">{pkg.title}</h3>
                                                </div>
                                                <div className="flex items-center justify-between text-sm font-bold bg-demi-bg/30 p-3 rounded-2xl border border-demi-border/20 mt-4">
                                                    <span className="text-demi-text-muted flex items-center gap-1.5"><Video className="w-4 h-4"/> {timetable.filter(s => s.package_id === pkg.id).length} جلسات في الجدول</span>
                                                    <button onClick={() => setTab("schedule")} className="text-demi-primary hover:text-opacity-70 transition-colors font-black">
                                                        رؤية المواعيد
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                </div>
                            </div>
                        )}

                        {/* Student Reports Tab */}
                        {tab === "student_reports" && (
                            <div className="space-y-6 animate-in fade-in duration-500">
                                <div className="flex items-center justify-between mb-2">
                                    <h2 className="text-2xl font-black text-demi-secondary">متابعة الطلاب وتقارير الأداء</h2>
                                    <span className="text-sm font-bold bg-demi-primary-soft text-demi-primary px-3 py-1 rounded-full">{assignedStudents.length} طالب تحت إشرافك</span>
                                </div>

                                {assignedStudents.length === 0 ? (
                                    <div className="bg-white rounded-[40px] border border-demi-border/40 p-20 text-center shadow-sm">
                                        <Users className="w-16 h-16 text-demi-border mx-auto mb-5" />
                                        <p className="font-black text-demi-secondary text-xl mb-2">لا يوجد طلاب معينون لك</p>
                                        <p className="font-bold text-demi-text-muted text-sm">سيتم عرض الطلاب المسجلين في الباقات والمستويات التي تشرف عليها هنا.</p>
                                    </div>
                                ) : (
                                    <div className="grid gap-4">
                                        {assignedStudents.map((enr, i) => {
                                            const hasReport = studentReports.some(r => r.student_id === enr.student_id && r.package_id === enr.package_id);
                                            return (
                                                <div key={i} className="bg-white rounded-[32px] border border-demi-border/40 p-5 flex flex-col md:flex-row items-center justify-between gap-6 hover:shadow-md transition-all">
                                                    <div className="flex items-center gap-5 w-full md:w-auto">
                                                        <div className="w-14 h-14 rounded-2xl bg-demi-bg overflow-hidden flex items-center justify-center shrink-0">
                                                            {enr.student?.avatar_url ? (
                                                                <img src={enr.student.avatar_url} alt="" className="w-full h-full object-cover" />
                                                            ) : (
                                                                <Users className="w-6 h-6 text-demi-text-muted" />
                                                            )}
                                                        </div>
                                                        <div className="text-right">
                                                            <h3 className="font-black text-demi-secondary text-lg">{enr.student?.full_name || "طالب غير معروف"}</h3>
                                                            <p className="text-xs font-bold text-demi-text-muted mt-1 uppercase tracking-wide">
                                                                {enr.package?.title} 
                                                                {enr.level && <span className="text-demi-primary mx-2">/ {enr.level.title}</span>}
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <div className="flex items-center gap-4 w-full md:w-auto">
                                                        {hasReport && (
                                                            <div className="flex items-center gap-1.5 text-xs font-black text-green-600 bg-green-50 px-3 py-2 rounded-xl border border-green-100">
                                                                <ClipboardCheck className="w-4 h-4" /> تم التقييم
                                                            </div>
                                                        )}
                                                        <button 
                                                            onClick={() => openReportModal(enr)}
                                                            className={`px-6 py-3 rounded-xl text-sm font-black transition-all ${hasReport ? 'bg-white border border-demi-border/40 text-demi-secondary hover:bg-demi-bg' : 'bg-demi-primary text-white shadow-lg shadow-demi-primary/20 hover:scale-[1.02]'}`}
                                                        >
                                                            {hasReport ? 'تعديل التقرير' : 'كتابة تقرير شهري'}
                                                        </button>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Courses Tab */}
                        {tab === "courses" && (
                            <div className="space-y-8 animate-in fade-in duration-500">
                                
                                {/* Stats */}
                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                                    {[
                                        { label: "إجمالي الكورسات", value: courseStats.length, color: "text-blue-600 bg-blue-50/50 border-blue-100" },
                                        { label: "المشتركين الكلي", value: totalStudents, color: "text-green-600 bg-green-50/50 border-green-100" },
                                        { label: "تقييم الكورسات", value: "4.8", color: "text-amber-600 bg-amber-50/50 border-amber-100" },
                                        { label: "متوسط التقدم", value: `${Math.round(avgProgress)}%`, color: "text-purple-600 bg-purple-50/50 border-purple-100" },
                                    ].map((s, i) => (
                                        <div key={i} className={`rounded-[24px] border shadow-sm p-5 text-center transition-all hover:scale-105 ${s.color}`}>
                                            <div className="text-3xl font-black mb-1 leading-none">{s.value}</div>
                                            <div className="text-[10px] font-bold uppercase tracking-wider opacity-80">{s.label}</div>
                                        </div>
                                    ))}
                                </div>

                                {/* List */}
                                <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                                    {courseStats.map((cs) => (
                                        <Link href={`/admin/courses/${cs.course.id}`} key={cs.course.id} className="group block h-full">
                                            <div className="bg-white rounded-[40px] border border-demi-border/40 overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 h-full flex flex-col">
                                                <div className="h-40 bg-demi-bg relative w-full overflow-hidden shrink-0">
                                                    {cs.course.thumbnail_url ? (
                                                        <img src={getMediaUrl(cs.course.thumbnail_url)} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                                                    ) : (
                                                        <div className="absolute inset-0 bg-gradient-to-tr from-demi-primary to-blue-300 opacity-20" />
                                                    )}
                                                    <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-md px-3 py-1 rounded-full text-xs font-black text-demi-secondary shadow-lg">
                                                        مسجل
                                                    </div>
                                                </div>
                                                <div className="p-6 flex-1 flex flex-col">
                                                    <h3 className="font-black text-xl text-demi-secondary leading-snug mb-3 line-clamp-2">{cs.course.title}</h3>
                                                    <div className="mt-auto pt-4 border-t border-demi-border/40 flex items-center justify-between text-sm">
                                                        <div className="flex items-center gap-1.5 text-demi-text-muted font-bold">
                                                            <Users className="w-5 h-5" /> 
                                                            {cs.enrollments.length} انضموا
                                                        </div>
                                                        <div className="w-10 h-10 rounded-full bg-demi-bg flex items-center justify-center text-demi-text-muted group-hover:bg-demi-primary group-hover:text-white transition-colors">
                                                            <ArrowUpRight className="w-5 h-5 rtl:-scale-x-100" />
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Evaluations Tab */}
                        {tab === "evaluations" && (
                            <div className="space-y-6">
                                <div className="flex items-center justify-between">
                                    <h2 className="text-2xl font-black text-demi-secondary">بنك الاختبارات</h2>
                                    <Link href="/dashboard/instructor/evaluations/new" className="bg-demi-primary text-white hover:bg-opacity-90 px-6 py-3.5 rounded-[20px] text-sm font-black shadow-lg shadow-demi-primary/30 transition-all flex items-center gap-2">
                                        <Plus className="w-5 h-5" /> صياغة اختبار
                                    </Link>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                    {evaluations.map(ev => (
                                        <div key={ev.id} className="bg-white rounded-[32px] border border-demi-border/40 p-6 shadow-sm hover:shadow-md transition-all flex flex-col group">
                                            <div className="flex items-start justify-between mb-4">
                                                <div className="w-12 h-12 bg-demi-bg rounded-2xl flex items-center justify-center text-demi-text-muted group-hover:bg-demi-primary group-hover:text-white transition-colors">
                                                    <ClipboardCheck className="w-6 h-6" />
                                                </div>
                                                <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${ev.is_active ? 'bg-green-100 text-green-700' : 'bg-demi-bg text-demi-text-muted'}`}>
                                                    {ev.is_active ? 'متاح للطلاب' : 'مسودة'}
                                                </span>
                                            </div>
                                            <h3 className="font-black text-demi-secondary text-lg mb-2 leading-tight">{ev.title}</h3>
                                            
                                            <div className="flex justify-between items-center bg-demi-bg p-3 rounded-xl mt-auto border border-demi-border/30">
                                                <div className="text-xs font-bold text-demi-text-muted flex gap-3">
                                                    <span>{ev.levels?.length || 0} مستويات</span>
                                                    <span className="text-demi-border">|</span>
                                                    <span>{ev.levels?.reduce((a:number, l:any) => a + (l.questions?.length || 0), 0)} سؤال</span>
                                                </div>
                                                <div className="flex gap-2">
                                                    <Link href={`/dashboard/instructor/evaluations/${ev.id}/results`} className="text-demi-text-muted hover:text-demi-primary transition-colors bg-white p-1.5 rounded-lg shadow-sm border border-demi-border/40" title="النتائج">
                                                        <Users className="w-4 h-4" />
                                                    </Link>
                                                    <Link href={`/dashboard/instructor/evaluations/${ev.id}`} className="text-demi-text-muted hover:text-demi-primary transition-colors bg-white p-1.5 rounded-lg shadow-sm border border-demi-border/40" title="تعديل">
                                                        <Settings className="w-4 h-4" />
                                                    </Link>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                        
                    </div>
                </div>
            </main>

            {/* Report Modal */}
            {reportModal && (
                <div className="fixed inset-0 bg-demi-secondary/40 backdrop-blur-md z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-[40px] shadow-2xl w-full max-w-2xl overflow-hidden border border-white/20" dir="rtl">
                        <div className="p-8 border-b border-demi-border/30 flex items-center justify-between bg-demi-bg/20">
                            <div>
                                <h2 className="text-2xl font-black text-demi-secondary">كتابة تقرير أداء الطالب</h2>
                                <p className="text-sm font-bold text-demi-text-muted mt-1">أدخل ملاحظاتك وتقييمك لـ {selectedStudent?.student?.full_name}</p>
                            </div>
                            <button onClick={() => setReportModal(false)} className="w-10 h-10 rounded-full hover:bg-demi-bg flex items-center justify-center text-demi-text-muted transition-colors">
                                <Search className="w-5 h-5 rotate-45" /> 
                            </button>
                        </div>
                        
                        <div className="p-8 space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-black text-demi-secondary mb-3">نوع التقرير</label>
                                    <select 
                                        value={reportData.report_type}
                                        onChange={e => setReportData(p => ({ ...p, report_type: e.target.value as any }))}
                                        className="w-full bg-demi-bg border-none rounded-2xl px-5 py-3.5 text-sm font-bold focus:ring-2 focus:ring-demi-primary transition-all outline-none"
                                    >
                                        <option value="monthly">تقرير شهري</option>
                                        <option value="evaluation">تقييم منتصف المنهج</option>
                                        <option value="final">تقييم نهائي</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-black text-demi-secondary mb-3">التقييم العام (من 5)</label>
                                    <div className="flex items-center gap-3 bg-demi-bg p-2 rounded-2xl">
                                        {[1, 2, 3, 4, 5].map(num => (
                                            <button 
                                                key={num} 
                                                onClick={() => setReportData(p => ({ ...p, rating: num }))}
                                                className={`flex-1 py-2.5 rounded-xl font-black transition-all ${reportData.rating === num ? 'bg-demi-primary text-white shadow-md' : 'text-demi-text-muted hover:bg-white'}`}
                                            >
                                                {num}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-black text-demi-secondary mb-3">ملاحظات المحاضر وتفاصيل الأداء</label>
                                <textarea 
                                    value={reportData.content || ''}
                                    onChange={e => setReportData(p => ({ ...p, content: e.target.value }))}
                                    placeholder="اكتب هنا ملاحظاتك حول تقدم الطالب، نقاط القوة، والجوانب التي تحتاج لتطوير..."
                                    className="w-full bg-demi-bg border-none rounded-3xl px-6 py-5 text-sm font-bold focus:ring-2 focus:ring-demi-primary transition-all outline-none min-h-[200px] resize-none"
                                />
                            </div>
                        </div>

                        <div className="p-8 bg-demi-bg/30 border-t border-demi-border/30 flex justify-end gap-4">
                            <button onClick={() => setReportModal(false)} className="px-8 font-black text-demi-text-muted hover:text-demi-secondary transition-colors">إلغاء</button>
                            <button 
                                onClick={handleSaveReport} 
                                disabled={savingReport || !reportData.content}
                                className="px-10 py-4 bg-demi-primary text-white rounded-2xl font-black text-sm shadow-xl shadow-demi-primary/30 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50"
                            >
                                {savingReport ? 'جاري الحفظ...' : (reportData.id ? 'تحديث التقرير' : 'إرسال التقرير')}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
