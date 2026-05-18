"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
    BookOpen, Settings, Verified, CreditCard, LogOut,
    PlayCircle, Clock, MessageSquare, User, ChevronLeft,
    GraduationCap, CheckCircle2, Loader2, Send, X, Plus, Video, Search, ClipboardCheck
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import {
    getProfile, getUserEnrollments, getMessages, sendMessage, markMessagesRead,
    Profile, Enrollment, Message, getPlatformSettings, PlatformSettings
} from "@/lib/api";
import { getUserCertificates, Certificate } from "@/lib/certificates_api";
import {
    getUserPackageEnrollments, getActivePackageEnrollment, getTimetable, getMaterials,
    PackageEnrollment, TimetableSession, Material, canJoinSession, formatDuration
} from "@/lib/packages_api";
import { useRouter } from "next/navigation";
import { getMediaUrl } from "@/lib/utils";

const TIMETABLE_STATUS_STYLES: Record<string, { dot: string; badge: string; label: string }> = {
    upcoming: { dot: 'bg-blue-500', badge: 'bg-blue-50 text-blue-700', label: 'قادمة' },
    live: { dot: 'bg-red-500 animate-pulse', badge: 'bg-red-50 text-red-600', label: '🔴 مباشر الآن' },
    completed: { dot: 'bg-gray-300', badge: 'bg-gray-100 text-gray-500', label: 'منتهية' },
    cancelled: { dot: 'bg-orange-400', badge: 'bg-orange-50 text-orange-600', label: 'ملغاة' },
};

const MATERIAL_TYPE_CONFIG: Record<string, { icon: React.ReactNode; label: string; color: string }> = {
    link: { icon: <MessageSquare className="w-4 h-4" />, label: 'روابط', color: 'bg-blue-50 text-blue-600 border-blue-200' },
    file: { icon: <BookOpen className="w-4 h-4" />, label: 'ملفات', color: 'bg-purple-50 text-purple-600 border-purple-200' },
    video: { icon: <PlayCircle className="w-4 h-4" />, label: 'فيديوهات', color: 'bg-red-50 text-red-600 border-red-200' },
    pdf: { icon: <BookOpen className="w-4 h-4" />, label: 'PDF', color: 'bg-orange-50 text-orange-600 border-orange-200' },
};

function Countdown({ target }: { target: string }) {
    const [diff, setDiff] = useState(new Date(target).getTime() - Date.now());
    useEffect(() => {
        const t = setInterval(() => setDiff(new Date(target).getTime() - Date.now()), 1000);
        return () => clearInterval(t);
    }, [target]);
    if (diff <= 0) return <span className="text-green-600 font-bold text-xs">الوقت حان!</span>;
    const h = Math.floor(diff / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    if (h > 48) {
        return <span className="text-gray-500 text-xs">بعد {Math.floor(h / 24)} يوم</span>;
    }
    return (
        <span className="text-[#00833e] font-black text-xs ltr">
            {h > 0 ? `${String(h).padStart(2, '0')}:` : ''}{String(m).padStart(2, '0')}:{String(s).padStart(2, '0')}
        </span>
    );
}

// Navigation will be built dynamically based on settings

export default function DashboardPage() {
    const router = useRouter();
    const [profile, setProfile] = useState<Profile | null>(null);
    const [settings, setSettings] = useState<PlatformSettings | null>(null);
    const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
    const [certificates, setCertificates] = useState<Certificate[]>([]);
    const [messages, setMessages] = useState<Message[]>([]);

    // Package/Subscription data
    const [packageEnrollments, setPackageEnrollments] = useState<PackageEnrollment[]>([]);
    const [timetable, setTimetable] = useState<TimetableSession[]>([]);
    const [materials, setMaterials] = useState<Material[]>([]);
    const [evaluations, setEvaluations] = useState<any[]>([]);

    const [loading, setLoading] = useState(true);
    const [tab, setTab] = useState("");
    const [userId, setUserId] = useState<string | null>(null);

    // Message compose
    const [replyTo, setReplyTo] = useState<Profile | null>(null);
    const [replyCourseId, setReplyCourseId] = useState<string | null>(null);
    const [msgText, setMsgText] = useState("");
    const [sending, setSending] = useState(false);

    // Settings
    const [editName, setEditName] = useState("");
    const [savingProfile, setSavingProfile] = useState(false);

    useEffect(() => {
        const supabase = createClient();
        supabase.auth.getUser().then(async ({ data: { user } }) => {
            if (!user) {
                setLoading(false);
                return;
            }

            setUserId(user.id);
            try {
                const [prof, enr, msgs, certs, sets, pkgEnr, activeEnr] = await Promise.all([
                    getProfile(user.id),
                    getUserEnrollments(user.id, 'active'),
                    getMessages(user.id),
                    getUserCertificates(user.id),
                    getPlatformSettings(),
                    getUserPackageEnrollments(user.id),
                    getActivePackageEnrollment(user.id),
                ]);

                if (prof?.role === "admin") {
                    router.push("/admin");
                    return;
                }
                
                if (prof?.role === "student") {
                    router.push("/dashboard/student");
                    return;
                }

                setProfile(prof);
                setSettings(sets);
                setEditName(prof?.full_name || "");
                setEnrollments(enr);
                setMessages(msgs);
                setCertificates(certs);
                setPackageEnrollments(pkgEnr);

                // Fetch timetable and materials if active package exists
                if (activeEnr?.package_id) {
                    const [tt, mats] = await Promise.all([
                        getTimetable({ package_id: activeEnr.package_id }),
                        getMaterials({ package_id: activeEnr.package_id })
                    ]);
                    setTimetable(tt);
                    setMaterials(mats);
                }

                // Initial tab logic
                if (sets?.module_packages_enabled && !sets?.module_courses_enabled) {
                    setTab("timetable");
                } else {
                    setTab("courses");
                }

            } catch (error) {
                console.error("Error loading dashboard data:", error);
            } finally {
                setLoading(false);
            }
        });
    }, [router]);

    const handleSaveProfile = async () => {
        if (!userId) return;
        setSavingProfile(true);
        const { upsertProfile } = await import("@/lib/api");
        await upsertProfile({ id: userId, full_name: editName });
        setProfile(prev => prev ? { ...prev, full_name: editName } : prev);
        setSavingProfile(false);
    };

    const handleLogout = async () => {
        const supabase = createClient();
        await supabase.auth.signOut();
        window.location.href = "/login";
    };

    // Materials filters
    const [matSearch, setMatSearch] = useState('');
    const [matActiveType, setMatActiveType] = useState<string>('all');
    const [showPastSessions, setShowPastSessions] = useState(false);

    // Build dynamic NAV
    const NAV = [];
    if (settings?.module_courses_enabled !== false) {
        NAV.push({ id: "courses", label: "دوراتي المسجلة", icon: BookOpen });
    }
    if (settings?.module_packages_enabled !== false) {
        NAV.push({ id: "timetable", label: "الجدول الزمني", icon: Clock });
        NAV.push({ id: "materials", label: "المواد التعليمية", icon: BookOpen });
        NAV.push({ id: "subscriptions", label: "اشتراكات الباقات", icon: CreditCard });
    }
    NAV.push({ id: "messages", label: "رسائلي", icon: MessageSquare });
    NAV.push({ id: "evaluations", label: "الاختبارات العامة", icon: ClipboardCheck });
    if (settings?.module_courses_enabled !== false) {
        NAV.push({ id: "certificates", label: "شهاداتي", icon: Verified });
    }
    NAV.push({ id: "settings", label: "إعدادات الحساب", icon: Settings });

    const completedCount = enrollments.filter(e => e.is_completed).length;
    const inProgressCount = enrollments.filter(e => !e.is_completed).length;
    const unreadCount = messages.filter(m => !m.is_read && m.receiver_id === userId).length;

    const handleSendMessage = async () => {
        if (!userId || !replyTo || !msgText.trim()) return;
        setSending(true);
        await sendMessage({
            sender_id: userId,
            receiver_id: replyTo.id,
            course_id: replyCourseId || undefined,
            content: msgText.trim(),
        });
        const updated = await getMessages(userId);
        setMessages(updated);
        setMsgText("");
        setReplyTo(null);
        setSending(false);
    };

    if (loading) return (
        <div className="flex items-center justify-center min-h-screen">
            <Loader2 className="w-10 h-10 animate-spin text-[#194685]" />
        </div>
    );

    return (
        <div className="flex flex-col min-h-screen bg-[#f8fbff]" dir="rtl">
            <div className="container mx-auto px-4 xl:px-8 max-w-7xl py-8">

                {/* Header */}
                <div className="mb-8 flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-black text-[#194685]">
                            مرحباً{profile?.full_name ? `، ${profile.full_name}` : ""}! 👋
                        </h1>
                        <p className="text-gray-500 text-sm mt-1">تابع تقدمك في التعلم</p>
                    </div>
                    {profile?.avatar_url ? (
                        <img src={getMediaUrl(profile.avatar_url)} alt="" className="w-12 h-12 rounded-full object-cover border-2 border-[#194685]" />
                    ) : (
                        <div className="w-12 h-12 rounded-full bg-[#194685] flex items-center justify-center text-white font-black text-lg">
                            {(profile?.full_name || "؟").charAt(0)}
                        </div>
                    )}
                </div>

                <div className="flex flex-col lg:flex-row gap-8">

                    {/* Sidebar / Mobile Tabs */}
                    <aside className="lg:w-64 shrink-0">
                        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 lg:sticky lg:top-28">
                            {/* Role badge */}
                            {profile?.role === "admin" && (
                                <Link href="/admin"
                                    className="block mb-4 text-center py-3 rounded-xl text-sm font-bold text-white shadow-sm hover:opacity-90 transition-opacity"
                                    style={{ backgroundColor: "var(--primary, #194685)" }}>
                                    لوحة تحكم الإدارة
                                </Link>
                            )}
                            {profile?.role === "instructor" && (
                                <Link href="/dashboard/instructor"
                                    className="block mb-4 text-center py-3 rounded-xl text-sm font-bold text-white shadow-sm hover:opacity-90 transition-opacity"
                                    style={{ backgroundColor: "var(--primary, #194685)" }}>
                                    لوحة المحاضر
                                </Link>
                            )}
                            <nav className="flex flex-row overflow-x-auto lg:flex-col gap-2 pb-2 lg:pb-0 scrollbar-hide">
                                {NAV.map(n => {
                                    const Icon = n.icon;
                                    const active = tab === n.id;
                                    return (
                                        <button
                                            key={n.id}
                                            onClick={() => setTab(n.id)}
                                            className={`flex items-center justify-center lg:justify-between gap-2 lg:gap-3 px-4 py-3 rounded-xl font-bold transition-colors w-auto min-w-fit lg:w-full text-center lg:text-right ${active ? "text-white shadow-md" : "text-gray-600 hover:bg-gray-50"}`}
                                            style={active ? { backgroundColor: "var(--primary, #194685)" } : {}}
                                        >
                                            <div className="flex items-center gap-2 lg:gap-3">
                                                <Icon className="w-5 h-5" />
                                                {n.label}
                                            </div>
                                            {n.id === "messages" && unreadCount > 0 && (
                                                <span className="bg-red-50 text-white text-xs font-black w-5 h-5 rounded-full flex items-center justify-center">
                                                    {unreadCount}
                                                </span>
                                            )}
                                        </button>
                                    );
                                })}
                                <div className="hidden lg:block border-t border-gray-100 mt-2 pt-2">
                                    <button
                                        onClick={handleLogout}
                                        className="w-full flex items-center gap-3 px-4 py-3 text-red-500 hover:bg-red-50 rounded-xl font-bold transition-colors"
                                    >
                                        <LogOut className="w-5 h-5" /> تسجيل الخروج
                                    </button>
                                </div>
                            </nav>
                        </div>
                    </aside>

                    {/* Main */}
                    <main className="flex-1 space-y-6">

                        {/* ── Tab: Subscriptions ── */}
                        {tab === "subscriptions" && (
                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <h2 className="text-lg font-black text-[#194685]">اشتراكاتي في الباقات</h2>
                                    <Link href="/packages" className="text-xs font-bold text-[#194685] hover:underline flex items-center gap-1">
                                        <Plus className="w-3 h-3" /> اشترك في باقة جديدة
                                    </Link>
                                </div>
                                {packageEnrollments.length === 0 ? (
                                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-10 text-center">
                                        <CreditCard className="w-14 h-14 text-gray-300 mx-auto mb-4" />
                                        <p className="font-bold text-gray-500 mb-2">ليس لديك أي اشتراكات في الباقات حالياً</p>
                                        <Link href="/packages" className="text-[#194685] text-sm font-bold hover:underline">عرض الباقات المتاحة</Link>
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        {packageEnrollments.map(e => (
                                            <div key={e.id} className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
                                                <div className="flex items-center gap-4 text-right">
                                                    <div className="p-3 bg-blue-50 rounded-xl shrink-0">
                                                        <CreditCard className="w-7 h-7 text-blue-600" />
                                                    </div>
                                                    <div>
                                                        <h3 className="font-black text-[#121f3e]">{e.package?.title}</h3>
                                                        <p className="text-[10px] text-gray-400">تاريخ الطلب: {new Date(e.created_at).toLocaleDateString("ar")}</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-6">
                                                    <span className={`px-4 py-1.5 rounded-full text-xs font-bold ${e.status === 'active' ? 'bg-green-50 text-green-600' :
                                                        e.status === 'pending' ? 'bg-orange-50 text-orange-600' :
                                                            'bg-gray-50 text-gray-600'
                                                        }`}>
                                                        {e.status === 'active' ? 'نشط' : e.status === 'pending' ? 'بانتظار المراجعة' : 'منتهي'}
                                                    </span>
                                                    {e.expires_at && (
                                                        <div className="text-left">
                                                            <div className="text-[10px] text-gray-400">ينتهي في</div>
                                                            <div className="text-xs font-bold text-gray-700">{new Date(e.expires_at).toLocaleDateString("ar")}</div>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}

                        {/* ── Tab: Timetable ── */}
                        {tab === "timetable" && (
                            <div className="space-y-6">
                                <h2 className="text-lg font-black text-[#194685]">الجدول الزمني للحصص</h2>
                                {timetable.length === 0 ? (
                                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-10 text-center">
                                        <Clock className="w-14 h-14 text-gray-300 mx-auto mb-4" />
                                        <p className="font-bold text-gray-500">لا توجد حصص مجدولة حالياً</p>
                                    </div>
                                ) : (
                                    <>
                                        <div className="space-y-3">
                                            {timetable.filter(s => s.status === 'upcoming' || s.status === 'live').map(ses => {
                                                const start = new Date(ses.start_time);
                                                const end = new Date(ses.end_time);
                                                const st = TIMETABLE_STATUS_STYLES[ses.status];
                                                const joinable = canJoinSession(ses);
                                                return (
                                                    <div key={ses.id} className={`bg-white rounded-2xl border p-5 transition-all ${ses.status === 'live' ? 'border-red-200 shadow-md shadow-red-50' : 'border-gray-100 hover:shadow-sm'}`}>
                                                        <div className="flex items-start gap-4">
                                                            <div className="w-14 shrink-0 text-center bg-gray-50 rounded-xl p-2">
                                                                <div className="text-xl font-black text-[#121f3e]">{start.getDate()}</div>
                                                                <div className="text-xs text-gray-400">{start.toLocaleString('ar-EG', { month: 'short' })}</div>
                                                            </div>
                                                            <div className="flex-1">
                                                                <div className="flex items-center gap-2 mb-1">
                                                                    <div className={`w-2 h-2 rounded-full ${st.dot}`} />
                                                                    <h3 className="font-black text-[#121f3e]">{ses.title}</h3>
                                                                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${st.badge}`}>{st.label}</span>
                                                                </div>
                                                                <div className="flex flex-wrap gap-x-4 text-xs text-gray-500 mb-2">
                                                                    <span>🕒 {start.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })} – {end.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}</span>
                                                                    {ses.instructor && <span>👨‍🏫 {ses.instructor.full_name}</span>}
                                                                </div>
                                                                {ses.status === 'upcoming' && (
                                                                    <div className="flex items-center gap-1 text-xs">
                                                                        <span className="text-gray-400">يبدأ خلال:</span>
                                                                        <Countdown target={ses.start_time} />
                                                                    </div>
                                                                )}
                                                            </div>
                                                            <div className="shrink-0 pt-1">
                                                                {joinable && ses.livekit_room ? (
                                                                    <Link href={`/live/${ses.livekit_room}`} className="bg-red-600 hover:bg-red-700 transition-colors text-white px-5 py-2 rounded-xl text-sm font-black flex items-center gap-2">
                                                                        <Video className="w-4 h-4" /> دخول البث
                                                                    </Link>
                                                                ) : joinable ? (
                                                                    <span className="text-[10px] text-gray-400 bg-gray-50 px-3 py-2 rounded-xl">بانتظار فتح البث</span>
                                                                ) : null}
                                                            </div>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>

                                        <button onClick={() => setShowPastSessions(!showPastSessions)} className="text-sm font-bold text-gray-400 flex items-center gap-2 hover:text-gray-600 transition-colors">
                                            <ChevronLeft className={`w-4 h-4 transition-transform ${showPastSessions ? '-rotate-90' : ''}`} />
                                            الحصص السابقة ({timetable.filter(s => s.status === 'completed' || s.status === 'cancelled').length})
                                        </button>

                                        {showPastSessions && (
                                            <div className="space-y-2">
                                                {timetable.filter(s => s.status === 'completed' || s.status === 'cancelled').map(ses => (
                                                    <div key={ses.id} className="bg-gray-50/50 rounded-xl p-4 flex items-center justify-between opacity-70">
                                                        <div className="flex items-center gap-3">
                                                            <Clock className="w-4 h-4 text-gray-300" />
                                                            <div>
                                                                <p className="text-sm font-bold text-gray-500">{ses.title}</p>
                                                                <p className="text-[10px] text-gray-400">{new Date(ses.start_time).toLocaleString("ar")}</p>
                                                            </div>
                                                        </div>
                                                        <span className="text-[10px] font-bold bg-white px-2 py-0.5 rounded-full border border-gray-100">{ses.status === 'completed' ? 'تمت' : 'ملغاة'}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </>
                                )}
                            </div>
                        )}

                        {/* ── Tab: Materials ── */}
                        {tab === "materials" && (
                            <div className="space-y-4">
                                <h2 className="text-lg font-black text-[#194685]">المواد التعليمية</h2>
                                <div className="flex flex-col sm:flex-row gap-3">
                                    <div className="relative flex-1">
                                        <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                        <input
                                            type="text"
                                            placeholder="ابحث في المواد التعليمية..."
                                            className="w-full border border-gray-200 rounded-xl pr-10 pl-4 py-2.5 text-sm outline-none focus:border-[#194685] transition-colors"
                                            value={matSearch}
                                            onChange={e => setMatSearch(e.target.value)}
                                        />
                                    </div>
                                </div>
                                {materials.length === 0 ? (
                                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-10 text-center">
                                        <BookOpen className="w-14 h-14 text-gray-300 mx-auto mb-4" />
                                        <p className="font-bold text-gray-500">لا توجد مواد تعليمية مضافة حالياً</p>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {materials
                                            .filter(m => matSearch ? m.title.toLowerCase().includes(matSearch.toLowerCase()) : true)
                                            .map(mat => {
                                                const cfg = MATERIAL_TYPE_CONFIG[mat.type] || MATERIAL_TYPE_CONFIG.link;
                                                const Icon = cfg.icon as any;
                                                return (
                                                    <a key={mat.id} href={mat.url} target="_blank" rel="noreferrer" className="group bg-white border border-gray-100 rounded-2xl p-5 flex items-center gap-4 hover:shadow-md hover:border-blue-100 transition-all text-right">
                                                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${cfg.color} border`}>
                                                            {mat.type === 'video' ? <PlayCircle className="w-6 h-6" /> : mat.type === 'file' || mat.type === 'pdf' ? <BookOpen className="w-6 h-6" /> : <MessageSquare className="w-6 h-6" />}
                                                        </div>
                                                        <div className="flex-1 truncate">
                                                            <p className="font-black text-[#121f3e] group-hover:text-[#194685] transition-colors leading-snug">{mat.title}</p>
                                                            <div className="flex items-center gap-2 mt-1">
                                                                <span className="text-[10px] font-bold bg-white px-2 py-0.5 rounded-full border border-gray-100">{cfg.label}</span>
                                                                {mat.description && <span className="text-[10px] text-gray-400 truncate">{mat.description}</span>}
                                                            </div>
                                                        </div>
                                                    </a>
                                                );
                                            })}
                                    </div>
                                )}
                            </div>
                        )}
                        {tab === "courses" && (
                            <>
                                {/* Stats */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {[
                                        { label: "دورات قيد التقدم", value: inProgressCount, icon: BookOpen, color: "bg-blue-50 text-blue-600" },
                                        { label: "دورات مكتملة", value: completedCount, icon: CheckCircle2, color: "bg-green-50 text-green-600" },
                                        { label: "إجمالي الاشتراكات", value: enrollments.length, icon: GraduationCap, color: "bg-orange-50 text-orange-600" },
                                    ].map((s, i) => {
                                        const Icon = s.icon;
                                        return (
                                            <div key={i} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex items-center gap-4">
                                                <div className={`p-3 rounded-xl ${s.color}`}><Icon className="w-6 h-6" /></div>
                                                <div>
                                                    <div className="text-2xl font-black text-gray-900">{s.value}</div>
                                                    <div className="text-xs font-bold text-gray-500">{s.label}</div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>

                                {/* Courses List */}
                                <h2 className="text-lg font-black text-[#194685]">دوراتي الحالية</h2>
                                {enrollments.length === 0 ? (
                                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-10 text-center">
                                        <GraduationCap className="w-14 h-14 text-gray-300 mx-auto mb-4" />
                                        <p className="font-bold text-gray-500 mb-2">لم تشترك في أي دورة بعد</p>
                                        <Link href="/courses" className="text-[#194685] text-sm font-bold hover:underline">تصفح الدورات</Link>
                                    </div>
                                ) : (
                                    <div className="space-y-4">
                                        {enrollments.map(e => (
                                            <div key={e.id} className="bg-white border border-gray-100 rounded-2xl p-4 sm:p-6 shadow-sm flex flex-col sm:flex-row gap-4 hover:shadow-md transition-shadow">
                                                <div className="sm:w-40 h-28 shrink-0 rounded-xl overflow-hidden bg-gray-100">
                                                    {e.course?.thumbnail_url ? (
                                                        <img src={getMediaUrl(e.course.thumbnail_url)} alt={e.course.title} className="w-full h-full object-cover" />
                                                    ) : (
                                                        <div className="w-full h-full bg-gradient-to-br from-[#194685] to-blue-400 flex items-center justify-center">
                                                            <GraduationCap className="w-10 h-10 text-white opacity-60" />
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="flex-1 flex flex-col justify-between">
                                                    <div>
                                                        <div className="flex items-start justify-between gap-2">
                                                            <h3 className="font-bold text-gray-900 leading-snug">{e.course?.title || "كورس"}</h3>
                                                            {e.is_completed && (
                                                                <span className="shrink-0 text-xs font-bold text-green-600 bg-green-50 px-2 py-1 rounded-full">مكتمل ✓</span>
                                                            )}
                                                        </div>
                                                        {e.course?.instructor_name && (
                                                            <p className="text-sm text-gray-400 mt-1">بواسطة: {e.course.instructor_name}</p>
                                                        )}
                                                    </div>
                                                    <div className="mt-3">
                                                        <div className="flex justify-between text-xs font-bold text-[#194685] mb-1.5">
                                                            <span>التقدم: {e.progress}%</span>
                                                            <span>{e.completed_lectures} / {e.course?.modules?.reduce((s, m) => s + (m.lectures?.length || 0), 0) || "?"} محاضرة</span>
                                                        </div>
                                                        <div className="w-full bg-gray-100 rounded-full h-2 mb-3">
                                                            <div
                                                                className="h-2 rounded-full transition-all duration-500"
                                                                style={{ width: `${e.progress}%`, backgroundColor: "var(--primary, #194685)" }}
                                                            />
                                                        </div>
                                                        <div className="flex gap-2">
                                                            <Link href={`/learn/${e.course?.slug}`}
                                                                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-bold hover:opacity-90 transition-opacity"
                                                                style={{ backgroundColor: "var(--primary, #194685)" }}>
                                                                <PlayCircle className="w-4 h-4" /> متابعة الكورس
                                                            </Link>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </>
                        )}

                        {/* ── Tab: Messages ── */}
                        {tab === "messages" && (
                            <div className="space-y-4">
                                <h2 className="text-lg font-black text-[#194685]">رسائلي</h2>

                                {/* Reply composer */}
                                {replyTo && (
                                    <div className="bg-white rounded-2xl border border-blue-200 shadow-sm p-4 space-y-3">
                                        <div className="flex items-center justify-between">
                                            <span className="font-bold text-sm text-gray-700">إرسال رسالة إلى: {replyTo.full_name}</span>
                                            <button onClick={() => setReplyTo(null)}><X className="w-4 h-4 text-gray-400" /></button>
                                        </div>
                                        <textarea
                                            value={msgText}
                                            onChange={e => setMsgText(e.target.value)}
                                            rows={3}
                                            placeholder="اكتب رسالتك..."
                                            className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-400"
                                        />
                                        <button
                                            onClick={handleSendMessage}
                                            disabled={sending || !msgText.trim()}
                                            className="flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-bold disabled:opacity-50"
                                            style={{ backgroundColor: "var(--primary, #194685)" }}>
                                            {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                                            إرسال
                                        </button>
                                    </div>
                                )}

                                {messages.length === 0 ? (
                                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-10 text-center">
                                        <MessageSquare className="w-14 h-14 text-gray-300 mx-auto mb-4" />
                                        <p className="font-bold text-gray-500">لا توجد رسائل بعد</p>
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        {messages.map(msg => {
                                            const isMe = msg.sender_id === userId;
                                            const other = isMe ? msg.receiver : msg.sender;
                                            return (
                                                <div key={msg.id}
                                                    className={`bg-white rounded-2xl border border-gray-100 shadow-sm p-4 ${!msg.is_read && !isMe ? "border-blue-200 bg-blue-50" : ""}`}
                                                    onClick={() => userId && markMessagesRead(userId, msg.sender_id)}
                                                >
                                                    <div className="flex items-start gap-3">
                                                        <div className="w-9 h-9 rounded-full bg-[#194685] flex items-center justify-center text-white text-sm font-black shrink-0">
                                                            {(other?.full_name || "؟").charAt(0)}
                                                        </div>
                                                        <div className="flex-1">
                                                            <div className="flex items-center justify-between gap-2">
                                                                <span className="font-bold text-sm text-gray-900">{isMe ? "أنت → " : ""}{other?.full_name || "مجهول"}</span>
                                                                <span className="text-xs text-gray-400">{new Date(msg.created_at).toLocaleDateString("ar")}</span>
                                                            </div>
                                                            {msg.course && (
                                                                <span className="text-xs text-blue-500 font-semibold">{msg.course.title}</span>
                                                            )}
                                                            <p className="text-sm text-gray-700 mt-1 leading-relaxed">{msg.content}</p>
                                                            {!isMe && other && (
                                                                <button
                                                                    onClick={() => { setReplyTo(other); setReplyCourseId(msg.course_id); setTab("messages"); }}
                                                                    className="mt-2 text-xs text-blue-600 font-bold hover:underline">
                                                                    رد
                                                                </button>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        )}

                        {/* ── Tab: Certificates ── */}
                        {tab === "certificates" && (
                            <div className="space-y-4">
                                <h2 className="text-lg font-black text-[#194685]">شهاداتي</h2>
                                {certificates.length === 0 ? (
                                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-10 text-center">
                                        <Verified className="w-14 h-14 text-gray-300 mx-auto mb-4" />
                                        <p className="font-bold text-gray-500">لم تحصل على أي شهادات بعد</p>
                                        <p className="text-xs text-gray-400 mt-1">أكمل دوراتك التدريبية للحصول على الشهادات تلقائياً</p>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        {certificates.map(cert => (
                                            <div key={cert.id} className="bg-white rounded-2xl border border-green-100 shadow-sm p-5 flex flex-col gap-4 hover:shadow-md transition-shadow">
                                                <div className="flex items-center gap-4">
                                                    <div className="p-3 bg-green-50 rounded-xl">
                                                        <Verified className="w-8 h-8 text-green-500" />
                                                    </div>
                                                    <div className="flex-1">
                                                        <p className="font-bold text-gray-900 leading-snug">{cert.course?.title}</p>
                                                        <p className="text-xs text-gray-400 mt-1">رقم السريال: {cert.serial_number}</p>
                                                        <p className="text-xs text-gray-400">تاريخ الإصدار: {new Date(cert.issued_at).toLocaleDateString("ar")}</p>
                                                    </div>
                                                </div>
                                                <Link
                                                    href={`/verify/${cert.serial_number}`}
                                                    target="_blank"
                                                    className="w-full text-center py-2.5 rounded-xl border-2 border-green-100 text-green-600 font-bold text-sm hover:bg-green-50 transition-colors"
                                                >
                                                    عرض الشهادة / تحقق
                                                </Link>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}

                        {/* ── Tab: Evaluations ── */}
                        {tab === "evaluations" && (
                            <div className="space-y-6">
                                <h2 className="text-lg font-black text-[#194685]">الاختبارات المتاحة</h2>
                                {evaluations.length === 0 ? (
                                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-10 text-center">
                                        <ClipboardCheck className="w-14 h-14 text-gray-300 mx-auto mb-4" />
                                        <p className="font-bold text-gray-500">لا توجد اختبارات عامة متاحة حالياً</p>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {evaluations.map(ev => (
                                            <div key={ev.id} className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm flex flex-col justify-between hover:shadow-md transition-all">
                                                <div>
                                                    <div className="flex items-center gap-3 mb-4">
                                                        <div className="p-3 bg-blue-50 rounded-xl">
                                                            <ClipboardCheck className="w-6 h-6 text-[#194685]" />
                                                        </div>
                                                        <h3 className="font-black text-gray-900 line-clamp-1">{ev.title}</h3>
                                                    </div>
                                                    <p className="text-sm text-gray-500 line-clamp-2 mb-4">
                                                        {ev.description || "قيّم مهاراتك من خلال هذا الاختبار الشامل."}
                                                    </p>
                                                </div>
                                                <Link
                                                    href={`/evaluations/${ev.id}`}
                                                    className="w-full text-center py-3 rounded-xl bg-[#194685] text-white font-bold text-sm hover:opacity-90 transition-opacity"
                                                >
                                                    بدء الاختبار الآن
                                                </Link>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}

                        {/* ── Tab: Settings ── */}
                        {tab === "settings" && (
                            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-5">
                                <h2 className="text-lg font-black text-[#194685]">إعدادات الحساب</h2>
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-1">الاسم الكامل</label>
                                    <input
                                        type="text"
                                        value={editName}
                                        onChange={e => setEditName(e.target.value)}
                                        className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:border-[#194685]"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-1">الدور</label>
                                    <div className="px-3 py-2 bg-gray-50 rounded-xl text-sm font-semibold text-gray-600">
                                        {profile?.role === "instructor" ? "محاضر" : profile?.role === "admin" ? "مدير" : "طالب"}
                                    </div>
                                </div>
                                <button
                                    onClick={handleSaveProfile}
                                    disabled={savingProfile}
                                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-white font-bold text-sm disabled:opacity-60"
                                    style={{ backgroundColor: "var(--primary, #194685)" }}>
                                    {savingProfile ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                                    حفظ التغييرات
                                </button>
                            </div>
                        )}

                    </main>
                </div>
            </div>
        </div>
    );
}
