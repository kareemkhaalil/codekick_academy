'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { getActivePackageEnrollment, getTimetable, canJoinSession, formatDuration, TimetableSession } from '@/lib/packages_api';
import { CalendarClock, Clock, Video, CheckCircle, XCircle, AlertCircle, ChevronDown } from 'lucide-react';
import Link from 'next/link';
import NotificationBell from '@/components/NotificationBell';


const STATUS_STYLES: Record<string, { dot: string; badge: string; label: string }> = {
    upcoming: { dot: 'bg-blue-500', badge: 'bg-blue-50 text-blue-700', label: 'قادمة' },
    live: { dot: 'bg-red-500 animate-pulse', badge: 'bg-red-50 text-red-600', label: '🔴 مباشر الآن' },
    completed: { dot: 'bg-gray-300', badge: 'bg-gray-100 text-gray-500', label: 'منتهية' },
    cancelled: { dot: 'bg-orange-400', badge: 'bg-orange-50 text-orange-600', label: 'ملغاة' },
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
        const days = Math.floor(h / 24);
        return <span className="text-gray-500 text-xs">بعد {days} يوم</span>;
    }
    return (
        <span className="text-[#00833e] font-black text-xs ltr">
            {h > 0 ? `${String(h).padStart(2, '0')}:` : ''}{String(m).padStart(2, '0')}:{String(s).padStart(2, '0')}
        </span>
    );
}

export default function StudentTimetablePage() {
    const [sessions, setSessions] = useState<TimetableSession[]>([]);
    const [loading, setLoading] = useState(true);
    const [enrolled, setEnrolled] = useState(false);
    const [packageTitle, setPackageTitle] = useState('');
    const [showPast, setShowPast] = useState(false);
    const [userId, setUserId] = useState<string | null>(null);

    useEffect(() => {
        const load = async () => {
            const supabase = createClient();
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) { setLoading(false); return; }
            setUserId(user.id);

            const enrollment = await getActivePackageEnrollment(user.id);
            if (!enrollment?.package_id) { setLoading(false); return; }

            setEnrolled(true);
            setPackageTitle(enrollment.package?.title || '');

            const s = await getTimetable({ package_id: enrollment.package_id });
            setSessions(s);
            setLoading(false);
        };
        load();
    }, []);

    const now = new Date();
    const upcoming = sessions.filter(s => s.status === 'upcoming' || s.status === 'live');
    const past = sessions.filter(s => s.status === 'completed' || s.status === 'cancelled');

    if (loading) {
        return (
            <div className="space-y-4" dir="rtl">
                <div className="h-8 bg-gray-100 rounded-xl animate-pulse w-48" />
                {[1, 2, 3].map(i => <div key={i} className="h-24 bg-gray-100 rounded-2xl animate-pulse" />)}
            </div>
        );
    }

    if (!enrolled) {
        return (
            <div className="flex flex-col items-center justify-center py-20 text-center" dir="rtl">
                <div className="w-20 h-20 rounded-3xl bg-gray-100 flex items-center justify-center mb-6">
                    <CalendarClock className="w-10 h-10 text-gray-300" />
                </div>
                <h2 className="text-2xl font-black text-[#121f3e] mb-3">لا يوجد اشتراك نشط</h2>
                <p className="text-gray-500 max-w-sm mb-6">يجب أن تشترك في باقة أولاً لعرض جدولك الزمني والحصص المدرجة.</p>
                <Link href="/packages" className="bg-[#00833e] hover:bg-[#006f34] text-white px-8 py-3 rounded-2xl font-bold transition-colors">
                    تصفح الباقات المتاحة
                </Link>
            </div>
        );
    }

    return (
        <div className="space-y-6 pb-10" dir="rtl">
            {/* Header */}
            <div className="flex items-center justify-between flex-wrap gap-4">
                <div>
                    <h1 className="text-3xl font-black text-[#121f3e]">جدولي الزمني</h1>
                    <p className="text-gray-500 mt-1">
                        باقة: <span className="font-bold text-[#00833e]">{packageTitle}</span>
                    </p>
                </div>
                {userId && <NotificationBell userId={userId} />}
            </div>


            {/* Upcoming Sessions */}
            <div>
                <h2 className="text-lg font-black text-[#121f3e] mb-3 flex items-center gap-2">
                    <CalendarClock className="w-5 h-5 text-[#00833e]" />
                    الحصص القادمة
                    <span className="text-sm text-[#00833e] bg-green-50 px-2 py-0.5 rounded-full font-bold">{upcoming.length}</span>
                </h2>

                {upcoming.length === 0 ? (
                    <div className="text-center py-10 bg-white rounded-2xl border border-gray-100">
                        <AlertCircle className="w-8 h-8 text-gray-200 mx-auto mb-2" />
                        <p className="text-gray-400 text-sm">لا توجد حصص قادمة مجدولة حاليًا</p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {upcoming.map(ses => {
                            const start = new Date(ses.start_time);
                            const end = new Date(ses.end_time);
                            const st = STATUS_STYLES[ses.status];
                            const joinable = canJoinSession(ses);
                            const isToday = start.toDateString() === now.toDateString();

                            return (
                                <div key={ses.id} className={`bg-white rounded-2xl border p-5 transition-all ${ses.status === 'live' ? 'border-red-200 shadow-md shadow-red-50' : 'border-gray-100 hover:shadow-sm'}`}>
                                    <div className="flex items-start gap-4">
                                        {/* Date badge */}
                                        <div className={`w-14 shrink-0 text-center rounded-xl p-2 ${isToday ? 'bg-[#00833e] text-white' : 'bg-gray-50'}`}>
                                            <div className={`text-xl font-black ${isToday ? 'text-white' : 'text-[#121f3e]'}`}>{start.getDate()}</div>
                                            <div className={`text-xs ${isToday ? 'text-white/80' : 'text-gray-400'}`}>
                                                {start.toLocaleString('ar-EG', { month: 'short' })}
                                            </div>
                                        </div>

                                        {/* Info */}
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 mb-1 flex-wrap">
                                                <div className={`w-2 h-2 rounded-full ${st.dot} shrink-0`} />
                                                <h3 className="font-black text-[#121f3e]">{ses.title}</h3>
                                                <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${st.badge}`}>{st.label}</span>
                                            </div>
                                            <div className="flex flex-wrap gap-3 text-xs text-gray-500 mb-2">
                                                <span className="flex items-center gap-1">
                                                    <Clock className="w-3 h-3" />
                                                    {start.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })} – {end.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}
                                                </span>
                                                <span className="flex items-center gap-1">⏱️ {formatDuration(ses.start_time, ses.end_time)}</span>
                                                {ses.instructor && <span>👨‍🏫 {ses.instructor.full_name}</span>}
                                            </div>
                                            {ses.status === 'upcoming' && (
                                                <div className="flex items-center gap-1 text-xs">
                                                    <span className="text-gray-400">يبدأ خلال:</span>
                                                    <Countdown target={ses.start_time} />
                                                </div>
                                            )}
                                        </div>

                                        {/* Join Button */}
                                        <div className="shrink-0">
                                            {joinable && ses.livekit_room ? (
                                                <Link
                                                    href={`/live/${ses.livekit_room}`}
                                                    className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-xl text-sm font-black transition-colors"
                                                >
                                                    <Video className="w-4 h-4" />
                                                    {ses.status === 'live' ? 'دخول البث' : 'انضم الآن'}
                                                </Link>
                                            ) : joinable ? (
                                                <div className="flex items-center gap-1 text-xs text-gray-400 bg-gray-50 px-3 py-2 rounded-xl">
                                                    <Clock className="w-3 h-3" /> البث لم يُفتح بعد
                                                </div>
                                            ) : (
                                                <div className="flex items-center gap-1 text-xs text-gray-300">
                                                    <Clock className="w-3 h-3" /> لم يحن الوقت
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Past Sessions (Collapsible) */}
            <div>
                <button
                    onClick={() => setShowPast(!showPast)}
                    className="flex items-center gap-2 text-gray-500 hover:text-gray-700 font-bold text-sm transition-colors"
                >
                    <ChevronDown className={`w-4 h-4 transition-transform ${showPast ? 'rotate-180' : ''}`} />
                    الحصص السابقة ({past.length})
                </button>

                {showPast && past.length > 0 && (
                    <div className="mt-3 space-y-2">
                        {past.map(ses => {
                            const start = new Date(ses.start_time);
                            const end = new Date(ses.end_time);
                            const st = STATUS_STYLES[ses.status];
                            return (
                                <div key={ses.id} className="bg-white rounded-2xl border border-gray-100 p-4 flex items-center gap-4 opacity-70">
                                    <div className="w-12 text-center shrink-0">
                                        <div className="font-black text-gray-400 text-lg">{start.getDate()}</div>
                                        <div className="text-xs text-gray-300">{start.toLocaleString('ar-EG', { month: 'short' })}</div>
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2">
                                            <p className="font-bold text-gray-500 truncate">{ses.title}</p>
                                            <span className={`text-xs px-2 py-0.5 rounded-full ${st.badge} shrink-0`}>{st.label}</span>
                                        </div>
                                        <p className="text-xs text-gray-400 mt-0.5">
                                            {start.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })} – {end.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}
                                        </p>
                                    </div>
                                    {ses.status === 'completed' ? (
                                        <CheckCircle className="w-5 h-5 text-green-400 shrink-0" />
                                    ) : (
                                        <XCircle className="w-5 h-5 text-orange-400 shrink-0" />
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}
