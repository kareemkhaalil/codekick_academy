'use client';

import { useState, useEffect, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import { getTimetable, updateSessionStatus, canJoinSession, formatDuration, TimetableSession } from '@/lib/packages_api';
import { CalendarClock, Clock, Video, ChevronLeft, ChevronRight, Bell, Users } from 'lucide-react';
import Link from 'next/link';
import NotificationBell from '@/components/NotificationBell';

const STATUS_STYLES: Record<string, { badge: string; label: string }> = {
    upcoming: { badge: 'bg-blue-50 text-blue-700', label: 'قادمة' },
    live: { badge: 'bg-red-50 text-red-600', label: '🔴 مباشر الآن' },
    completed: { badge: 'bg-gray-100 text-gray-500', label: 'منتهية' },
    cancelled: { badge: 'bg-orange-50 text-orange-600', label: 'ملغاة' },
};

const DAY_NAMES = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

function getWeekDays(base: Date) {
    const day = base.getDay();
    const diff = base.getDate() - day;
    return Array.from({ length: 7 }, (_, i) => {
        const d = new Date(base); d.setDate(diff + i); d.setHours(0, 0, 0, 0); return d;
    });
}

export default function InstructorSchedulePage() {
    const [sessions, setSessions] = useState<TimetableSession[]>([]);
    const [userId, setUserId] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [weekBase, setWeekBase] = useState(new Date());
    const [goingLive, setGoingLive] = useState<string | null>(null);

    const load = useCallback(async () => {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) { setLoading(false); return; }
        setUserId(user.id);
        const s = await getTimetable({ instructor_id: user.id });
        setSessions(s);
        setLoading(false);
    }, []);

    useEffect(() => { load(); }, [load]);

    const handleGoLive = async (ses: TimetableSession) => {
        setGoingLive(ses.id);
        // Generate a room name if not existing
        const room = ses.livekit_room || `codekick-${ses.id.split('-')[0]}-${Date.now()}`;
        await updateSessionStatus(ses.id, 'live', room);
        // Navigate to live room
        window.location.href = `/live/${room}`;
    };

    const weekDays = getWeekDays(weekBase);
    const prevWeek = () => { const d = new Date(weekBase); d.setDate(d.getDate() - 7); setWeekBase(d); };
    const nextWeek = () => { const d = new Date(weekBase); d.setDate(d.getDate() + 7); setWeekBase(d); };

    const today = new Date(); today.setHours(0, 0, 0, 0);

    const upcomingToday = sessions.filter(s => {
        const sd = new Date(s.start_time); sd.setHours(0, 0, 0, 0);
        return sd.getTime() === today.getTime() && (s.status === 'upcoming' || s.status === 'live');
    });

    if (loading) {
        return (
            <div className="space-y-4" dir="rtl">
                {[1, 2].map(i => <div key={i} className="h-24 bg-gray-100 rounded-2xl animate-pulse" />)}
            </div>
        );
    }

    return (
        <div className="space-y-6 pb-10" dir="rtl">
            {/* Header */}
            <div className="flex items-center justify-between flex-wrap gap-4">
                <div>
                    <h1 className="text-3xl font-black text-[#121f3e]">جدول حصصي</h1>
                    <p className="text-gray-500 mt-1">حصصك المدرجة هذا الأسبوع</p>
                </div>
                {userId && <NotificationBell userId={userId} />}
            </div>

            {/* Today's alert */}
            {upcomingToday.length > 0 && (
                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4">
                    <div className="flex items-center gap-2 mb-2">
                        <Bell className="w-4 h-4 text-amber-600" />
                        <p className="font-black text-amber-700">حصص اليوم ({upcomingToday.length})</p>
                    </div>
                    <div className="space-y-2">
                        {upcomingToday.map(ses => (
                            <div key={ses.id} className="flex items-center justify-between bg-white rounded-xl p-3 gap-3">
                                <div className="flex-1 min-w-0">
                                    <p className="font-bold text-[#121f3e] text-sm truncate">{ses.title}</p>
                                    <p className="text-xs text-gray-400">{new Date(ses.start_time).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}</p>
                                </div>
                                {(ses.status === 'live' || canJoinSession(ses)) && (
                                    <button
                                        onClick={() => handleGoLive(ses)}
                                        disabled={goingLive === ses.id}
                                        className="flex items-center gap-1.5 bg-red-600 hover:bg-red-700 text-white px-3 py-1.5 rounded-xl text-xs font-black transition-colors disabled:opacity-50 shrink-0"
                                    >
                                        <Video className="w-3.5 h-3.5" />
                                        {goingLive === ses.id ? 'جارٍ الفتح...' : ses.status === 'live' ? 'عودة للبث' : 'ابدأ البث الآن'}
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Week Navigator */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                    <button onClick={prevWeek} className="w-9 h-9 rounded-xl border border-gray-200 flex items-center justify-center hover:border-[#00833e] hover:text-[#00833e] transition-colors">
                        <ChevronRight className="w-4 h-4" />
                    </button>
                    <span className="font-black text-[#121f3e] text-sm">
                        {weekDays[0].toLocaleDateString('ar-EG', { month: 'long', day: 'numeric' })} – {weekDays[6].toLocaleDateString('ar-EG', { month: 'long', day: 'numeric', year: 'numeric' })}
                    </span>
                    <button onClick={nextWeek} className="w-9 h-9 rounded-xl border border-gray-200 flex items-center justify-center hover:border-[#00833e] hover:text-[#00833e] transition-colors">
                        <ChevronLeft className="w-4 h-4" />
                    </button>
                </div>
                <div className="grid grid-cols-7 divide-x divide-x-reverse divide-gray-100 min-h-[120px]">
                    {weekDays.map((day, di) => {
                        const isToday = day.getTime() === today.getTime();
                        const daySessions = sessions.filter(s => {
                            const sd = new Date(s.start_time); sd.setHours(0, 0, 0, 0);
                            return sd.getTime() === day.getTime();
                        });
                        return (
                            <div key={di} className={`p-2 ${isToday ? 'bg-[#00833e]/5' : ''}`}>
                                <div className="text-center mb-2">
                                    <div className={`text-xs font-bold ${isToday ? 'text-[#00833e]' : 'text-gray-400'}`}>{DAY_NAMES[di]}</div>
                                    <div className={`text-lg font-black ${isToday ? 'text-[#00833e]' : 'text-[#121f3e]'}`}>{day.getDate()}</div>
                                </div>
                                <div className="space-y-1">
                                    {daySessions.map(ses => (
                                        <div key={ses.id} className={`rounded-lg p-1.5 text-xs ${ses.status === 'live' ? 'bg-red-50' : ses.status === 'completed' ? 'bg-gray-50' : 'bg-blue-50'}`}>
                                            <p className={`font-bold truncate ${ses.status === 'live' ? 'text-red-600' : ses.status === 'completed' ? 'text-gray-400' : 'text-blue-700'}`}>{ses.title}</p>
                                            <p className="text-gray-400 text-[10px]">{new Date(ses.start_time).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* All Sessions List */}
            <div>
                <h2 className="text-lg font-black text-[#121f3e] mb-3">كل حصصي ({sessions.length})</h2>
                {sessions.length === 0 ? (
                    <div className="text-center py-12 bg-white rounded-2xl border border-gray-100">
                        <CalendarClock className="w-10 h-10 text-gray-200 mx-auto mb-3" />
                        <p className="text-gray-400 text-sm">لا توجد حصص مجدولة لك حاليًا</p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {sessions.map(ses => {
                            const start = new Date(ses.start_time);
                            const end = new Date(ses.end_time);
                            const st = STATUS_STYLES[ses.status];
                            const joinable = canJoinSession(ses);

                            return (
                                <div key={ses.id} className={`bg-white rounded-2xl border p-5 flex items-start gap-4 transition-all ${ses.status === 'live' ? 'border-red-200 shadow-sm shadow-red-50' : 'border-gray-100 hover:shadow-sm'}`}>
                                    <div className="w-14 text-center shrink-0 rounded-xl bg-gray-50 p-2">
                                        <div className="text-xl font-black text-[#121f3e]">{start.getDate()}</div>
                                        <div className="text-xs text-gray-400">{start.toLocaleString('ar-EG', { month: 'short' })}</div>
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                                            <h3 className="font-black text-[#121f3e]">{ses.title}</h3>
                                            <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${st.badge}`}>{st.label}</span>
                                        </div>
                                        <div className="flex flex-wrap gap-3 text-xs text-gray-500">
                                            <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{start.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })} – {end.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}</span>
                                            <span>⏱️ {formatDuration(ses.start_time, ses.end_time)}</span>
                                            {ses.package && <span className="bg-green-50 text-green-700 px-2 py-0.5 rounded-full">{ses.package.title}</span>}
                                        </div>
                                    </div>
                                    {(ses.status === 'upcoming' || ses.status === 'live') && joinable && (
                                        <button
                                            onClick={() => handleGoLive(ses)}
                                            disabled={goingLive === ses.id}
                                            className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-xl text-sm font-black transition-colors disabled:opacity-50 shrink-0"
                                        >
                                            <Video className="w-4 h-4" />
                                            {goingLive === ses.id ? '...' : ses.status === 'live' ? 'عودة للبث' : 'ابدأ البث'}
                                        </button>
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
