'use client';

import { useState, useEffect, useCallback } from 'react';
import {
    getTimetable, upsertTimetableSession, deleteTimetableSession,
    getPackages, TimetableSession, Package
} from '@/lib/packages_api';
import { Profile } from '@/lib/api';
import { adminGetInstructors } from '@/app/actions/admin-users';
import {
    CalendarClock, Plus, Edit2, Trash2, ChevronLeft, ChevronRight,
    Clock, Users, Filter, AlertCircle
} from 'lucide-react';

const STATUS_STYLES: Record<string, { bg: string; text: string; label: string }> = {
    upcoming: { bg: 'bg-blue-50', text: 'text-blue-700', label: 'قادمة' },
    live: { bg: 'bg-red-50', text: 'text-red-600', label: '🔴 مباشر' },
    completed: { bg: 'bg-gray-100', text: 'text-gray-500', label: 'منتهية' },
    cancelled: { bg: 'bg-orange-50', text: 'text-orange-600', label: 'ملغاة' },
};

function getWeekDays(baseDate: Date): Date[] {
    const day = baseDate.getDay(); // 0=Sun
    const diff = baseDate.getDate() - day;
    return Array.from({ length: 7 }, (_, i) => {
        const d = new Date(baseDate);
        d.setDate(diff + i);
        d.setHours(0, 0, 0, 0);
        return d;
    });
}

function isSameDay(a: Date, b: Date): boolean {
    return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

export default function AdminSchedulesPage() {
    const [sessions, setSessions] = useState<TimetableSession[]>([]);
    const [packages, setPackages] = useState<Package[]>([]);
    const [instructors, setInstructors] = useState<Profile[]>([]);
    const [loading, setLoading] = useState(true);
    const [weekBase, setWeekBase] = useState(new Date());
    const [filterPkg, setFilterPkg] = useState('');
    const [filterInstructor, setFilterInstructor] = useState('');

    // Modal
    const [showModal, setShowModal] = useState(false);
    const [editSession, setEditSession] = useState<Partial<TimetableSession> | null>(null);
    const [saving, setSaving] = useState(false);

    const load = useCallback(async () => {
        setLoading(true);
        const [s, p, { data: i }] = await Promise.all([
            getTimetable(),
            getPackages(),
            adminGetInstructors()
        ]);
        setSessions(s);
        setPackages(p);
        setInstructors(i || []);
        setLoading(false);
    }, []);

    useEffect(() => { load(); }, [load]);

    const weekDays = getWeekDays(weekBase);
    const DAY_NAMES = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

    const filtered = sessions.filter(s => {
        if (filterPkg && s.package_id !== filterPkg) return false;
        if (filterInstructor && s.instructor_id !== filterInstructor) return false;
        return true;
    });

    const prevWeek = () => { const d = new Date(weekBase); d.setDate(d.getDate() - 7); setWeekBase(d); };
    const nextWeek = () => { const d = new Date(weekBase); d.setDate(d.getDate() + 7); setWeekBase(d); };

    const openNew = (day?: Date) => {
        const base = day || new Date();
        base.setHours(10, 0, 0, 0);
        const end = new Date(base.getTime() + 60 * 60000);
        setEditSession({
            title: '', description: '', status: 'upcoming', max_attendees: 100,
            start_time: base.toISOString().slice(0, 16),
            end_time: end.toISOString().slice(0, 16),
        });
        setShowModal(true);
    };

    const openEdit = (s: TimetableSession) => {
        setEditSession({
            ...s,
            start_time: new Date(s.start_time).toISOString().slice(0, 16),
            end_time: new Date(s.end_time).toISOString().slice(0, 16),
        });
        setShowModal(true);
    };

    const handleSave = async () => {
        if (!editSession?.title?.trim()) return;
        setSaving(true);
        await upsertTimetableSession({
            ...editSession,
            start_time: new Date(editSession.start_time!).toISOString(),
            end_time: new Date(editSession.end_time!).toISOString(),
        });
        setSaving(false);
        setShowModal(false);
        load();
    };

    const handleDelete = async (id: string) => {
        if (!confirm('حذف هذه الحصة؟')) return;
        await deleteTimetableSession(id);
        load();
    };

    return (
        <div className="space-y-6 pb-10" dir="rtl">
            {/* Header */}
            <div className="flex items-center justify-between flex-wrap gap-4">
                <div>
                    <h1 className="text-3xl font-black text-[#121f3e]">الجداول الزمنية</h1>
                    <p className="text-gray-500 mt-1">توزيع الحصص على المحاضرين وتصميم جداول الباقات</p>
                </div>
                <button onClick={() => openNew()} className="flex items-center gap-2 bg-[#00833e] hover:bg-[#006f34] text-white px-5 py-2.5 rounded-xl text-sm font-bold transition-colors">
                    <Plus className="w-4 h-4" /> إضافة حصة
                </button>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-3 items-center">
                <Filter className="w-4 h-4 text-gray-400" />
                <select value={filterPkg} onChange={e => setFilterPkg(e.target.value)}
                    className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-[#00833e] bg-white">
                    <option value="">كل الباقات</option>
                    {packages.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}
                </select>
                <select value={filterInstructor} onChange={e => setFilterInstructor(e.target.value)}
                    className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-[#00833e] bg-white">
                    <option value="">كل المحاضرين</option>
                    {instructors.map(i => <option key={i.id} value={i.id}>{i.full_name}</option>)}
                </select>
                {(filterPkg || filterInstructor) && (
                    <button onClick={() => { setFilterPkg(''); setFilterInstructor(''); }}
                        className="text-xs text-gray-400 hover:text-red-500 underline transition-colors">مسح الفلاتر</button>
                )}
            </div>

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

                {loading ? (
                    <div className="p-6 animate-pulse space-y-3">
                        {[1, 2, 3].map(i => <div key={i} className="h-16 bg-gray-100 rounded-xl" />)}
                    </div>
                ) : (
                    <div className="grid grid-cols-7 divide-x divide-x-reverse divide-gray-100">
                        {weekDays.map((day, di) => {
                            const today = new Date(); today.setHours(0, 0, 0, 0);
                            const isToday = isSameDay(day, today);
                            const daySessions = filtered.filter(s => isSameDay(new Date(s.start_time), day));
                            return (
                                <div key={di} className={`min-h-[140px] p-2 ${isToday ? 'bg-[#00833e]/5' : ''}`}>
                                    <div className={`text-center mb-2 pb-1.5 border-b border-gray-100`}>
                                        <div className={`text-xs font-bold ${isToday ? 'text-[#00833e]' : 'text-gray-400'}`}>{DAY_NAMES[di]}</div>
                                        <div className={`text-lg font-black ${isToday ? 'text-[#00833e]' : 'text-[#121f3e]'}`}>{day.getDate()}</div>
                                    </div>
                                    <div className="space-y-1.5">
                                        {daySessions.map(ses => {
                                            const st = STATUS_STYLES[ses.status];
                                            return (
                                                <div key={ses.id} className={`${st.bg} rounded-lg p-1.5 cursor-pointer hover:shadow-sm transition-all group`}
                                                    onClick={() => openEdit(ses)}>
                                                    <p className={`text-xs font-bold ${st.text} leading-tight truncate`}>{ses.title}</p>
                                                    <p className="text-[10px] text-gray-400 mt-0.5">
                                                        {new Date(ses.start_time).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}
                                                    </p>
                                                    <button onClick={e => { e.stopPropagation(); handleDelete(ses.id); }}
                                                        className="hidden group-hover:flex absolute items-center justify-center w-5 h-5 bg-red-500 text-white rounded-full text-xs">×</button>
                                                </div>
                                            );
                                        })}
                                        <button onClick={() => openNew(new Date(day))}
                                            className="w-full text-[10px] text-gray-300 hover:text-[#00833e] text-center py-1 rounded-lg hover:bg-green-50 transition-colors">
                                            + إضافة
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* List of all filtered sessions below calendar */}
            <div>
                <h2 className="text-lg font-black text-[#121f3e] mb-3">كل الحصص ({filtered.length})</h2>
                {filtered.length === 0 ? (
                    <div className="text-center py-12 bg-white rounded-2xl border border-gray-100">
                        <AlertCircle className="w-8 h-8 text-gray-200 mx-auto mb-2" />
                        <p className="text-gray-400 text-sm">لا توجد حصص في الفترة المحددة</p>
                    </div>
                ) : (
                    <div className="space-y-2">
                        {filtered.map(ses => {
                            const st = STATUS_STYLES[ses.status];
                            const start = new Date(ses.start_time);
                            const end = new Date(ses.end_time);
                            return (
                                <div key={ses.id} className="bg-white rounded-2xl border border-gray-100 p-4 flex items-center gap-4 hover:shadow-sm transition-all">
                                    <div className="w-12 text-center shrink-0">
                                        <div className="font-black text-[#121f3e] text-lg">{start.getDate()}</div>
                                        <div className="text-xs text-gray-400">{start.toLocaleString('ar-EG', { month: 'short' })}</div>
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 mb-0.5">
                                            <p className="font-black text-[#121f3e] truncate">{ses.title}</p>
                                            <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${st.bg} ${st.text} shrink-0`}>{st.label}</span>
                                        </div>
                                        <div className="flex flex-wrap gap-3 text-xs text-gray-500">
                                            <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{start.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })} – {end.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}</span>
                                            {ses.instructor && <span className="flex items-center gap-1"><Users className="w-3 h-3" />{ses.instructor.full_name}</span>}
                                            {ses.package && <span className="flex items-center gap-1 bg-green-50 text-green-700 px-2 py-0.5 rounded-full">{ses.package.title}</span>}
                                        </div>
                                    </div>
                                    <div className="flex gap-2 shrink-0">
                                        <button onClick={() => openEdit(ses)} className="w-8 h-8 border border-gray-200 rounded-lg flex items-center justify-center hover:border-[#00833e] hover:text-[#00833e] transition-colors"><Edit2 className="w-3.5 h-3.5" /></button>
                                        <button onClick={() => handleDelete(ses.id)} className="w-8 h-8 border border-gray-200 rounded-lg flex items-center justify-center hover:border-red-400 hover:text-red-500 transition-colors"><Trash2 className="w-3.5 h-3.5" /></button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Session Modal */}
            {showModal && editSession && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto" dir="rtl">
                        <div className="p-6 border-b border-gray-100">
                            <h2 className="text-xl font-black text-[#121f3e]">{editSession.id ? 'تعديل الحصة' : 'حصة جديدة'}</h2>
                        </div>
                        <div className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1.5">عنوان الحصة *</label>
                                <input value={editSession.title || ''} onChange={e => setEditSession(p => ({ ...p, title: e.target.value }))}
                                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#00833e] transition-colors"
                                    placeholder="مثال: حصة القواعد الأسبوعية" />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1.5">الباقة</label>
                                <select value={editSession.package_id || ''} onChange={e => setEditSession(p => ({ ...p, package_id: e.target.value || undefined }))}
                                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#00833e] transition-colors bg-white">
                                    <option value="">-- لا تربط بباقة --</option>
                                    {packages.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1.5">المحاضر</label>
                                <select value={editSession.instructor_id || ''} onChange={e => setEditSession(p => ({ ...p, instructor_id: e.target.value || undefined }))}
                                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#00833e] transition-colors bg-white">
                                    <option value="">-- اختر المحاضر --</option>
                                    {instructors.map(i => <option key={i.id} value={i.id}>{i.full_name}</option>)}
                                </select>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-1.5">وقت البداية *</label>
                                    <input type="datetime-local" value={editSession.start_time as string || ''}
                                        onChange={e => setEditSession(p => ({ ...p, start_time: e.target.value }))}
                                        className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#00833e] transition-colors" />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-1.5">وقت النهاية *</label>
                                    <input type="datetime-local" value={editSession.end_time as string || ''}
                                        onChange={e => setEditSession(p => ({ ...p, end_time: e.target.value }))}
                                        className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#00833e] transition-colors" />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-1.5">الحالة</label>
                                    <select value={editSession.status || 'upcoming'} onChange={e => setEditSession(p => ({ ...p, status: e.target.value as any }))}
                                        className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#00833e] transition-colors bg-white">
                                        <option value="upcoming">قادمة</option>
                                        <option value="live">مباشر الآن</option>
                                        <option value="completed">منتهية</option>
                                        <option value="cancelled">ملغاة</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-1.5">الحد الأقصى للحضور</label>
                                    <input type="number" value={editSession.max_attendees || 100} onChange={e => setEditSession(p => ({ ...p, max_attendees: Number(e.target.value) }))}
                                        className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#00833e] transition-colors" min={1} />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1.5">وصف اختياري</label>
                                <textarea value={editSession.description || ''} onChange={e => setEditSession(p => ({ ...p, description: e.target.value }))}
                                    rows={2} className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#00833e] transition-colors resize-none" />
                            </div>
                        </div>
                        <div className="p-6 border-t border-gray-100 flex gap-3 justify-end">
                            <button onClick={() => setShowModal(false)} className="px-5 py-2.5 border border-gray-200 rounded-xl text-sm font-bold text-gray-600 hover:border-gray-300 transition-colors">إلغاء</button>
                            <button onClick={handleSave} disabled={saving || !editSession.title?.trim()}
                                className="px-6 py-2.5 bg-[#00833e] hover:bg-[#006f34] text-white rounded-xl text-sm font-bold transition-colors disabled:opacity-50">
                                {saving ? 'جارٍ الحفظ...' : 'حفظ'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
