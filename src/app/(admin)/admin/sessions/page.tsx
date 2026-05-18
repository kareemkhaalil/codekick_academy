"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { Video, Plus, Calendar, Clock, ExternalLink, Users, CheckCircle2, XCircle, Pencil, Trash2, BookOpen } from "lucide-react";

type Session = {
    id: string; title: string; description?: string;
    platform: string; meeting_url: string; meeting_id?: string; meeting_password?: string;
    starts_at: string; duration_mins: number; max_attendees?: number;
    status: string; recording_url?: string;
    course_id?: string; course?: { title: string };
};

type Course = { id: string; title: string };

const PLATFORMS = [
    { value: "zoom", label: "Zoom", color: "bg-blue-100 text-blue-700" },
    { value: "meet", label: "Google Meet", color: "bg-green-100 text-green-700" },
    { value: "teams", label: "Microsoft Teams", color: "bg-purple-100 text-purple-700" },
    { value: "whereby", label: "Whereby", color: "bg-teal-100 text-teal-700" },
    { value: "other", label: "أخرى", color: "bg-gray-100 text-gray-700" },
];

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
    scheduled: { label: "مجدولة", color: "bg-blue-100 text-blue-700" },
    live: { label: "مباشرة الآن", color: "bg-red-100 text-red-700 animate-pulse" },
    ended: { label: "انتهت", color: "bg-gray-100 text-gray-500" },
    cancelled: { label: "ملغاة", color: "bg-red-50 text-red-400" },
};

export default function AdminSessionsPage() {
    const [sessions, setSessions] = useState<Session[]>([]);
    const [courses, setCourses] = useState<Course[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editing, setEditing] = useState<Session | null>(null);
    const [saving, setSaving] = useState(false);

    // Form
    const [form, setForm] = useState({
        title: "", description: "", platform: "zoom",
        meeting_url: "", meeting_id: "", meeting_password: "",
        starts_at: "", duration_mins: 60, max_attendees: "",
        course_id: "", status: "scheduled",
    });

    const supabase = createClient();

    const load = async () => {
        setLoading(true);
        const { data } = await supabase
            .from("sessions")
            .select("*, course:courses(title)")
            .order("starts_at", { ascending: false });
        setSessions(data || []);

        const { data: cData } = await supabase.from("courses").select("id, title").order("title");
        setCourses(cData || []);
        setLoading(false);
    };

    useEffect(() => { load(); }, []);

    const openNew = () => {
        setEditing(null);
        setForm({ title: "", description: "", platform: "zoom", meeting_url: "", meeting_id: "", meeting_password: "", starts_at: "", duration_mins: 60, max_attendees: "", course_id: "", status: "scheduled" });
        setShowForm(true);
    };

    const openEdit = (s: Session) => {
        setEditing(s);
        setForm({
            title: s.title, description: s.description || "", platform: s.platform,
            meeting_url: s.meeting_url, meeting_id: s.meeting_id || "", meeting_password: s.meeting_password || "",
            starts_at: s.starts_at.slice(0, 16), duration_mins: s.duration_mins,
            max_attendees: s.max_attendees?.toString() || "", course_id: s.course_id || "",
            status: s.status,
        });
        setShowForm(true);
    };

    const handleSave = async () => {
        setSaving(true);
        const payload = {
            title: form.title, description: form.description, platform: form.platform,
            meeting_url: form.meeting_url, meeting_id: form.meeting_id, meeting_password: form.meeting_password,
            starts_at: form.starts_at, duration_mins: form.duration_mins,
            max_attendees: form.max_attendees ? Number(form.max_attendees) : null,
            course_id: form.course_id || null, status: form.status,
        };
        if (editing) {
            await supabase.from("sessions").update(payload).eq("id", editing.id);
        } else {
            await supabase.from("sessions").insert([payload]);
        }
        await load();
        setShowForm(false);
        setSaving(false);
    };

    const handleDelete = async (id: string) => {
        if (!confirm("حذف هذه الجلسة؟")) return;
        await supabase.from("sessions").delete().eq("id", id);
        setSessions(s => s.filter(x => x.id !== id));
    };

    return (
        <div dir="rtl" className="space-y-6 pb-10">
            {/* Header */}
            <div className="flex items-center justify-between flex-wrap gap-4">
                <div>
                    <h1 className="text-2xl font-black text-[#121f3e]">جلسات البث المباشر</h1>
                    <p className="text-gray-500 text-sm mt-1">إدارة الكلاسات المباشرة عبر Zoom وغيرها</p>
                </div>
                <button onClick={openNew} className="flex items-center gap-2 bg-[#00833e] hover:bg-[#006f34] text-white font-bold px-5 py-2.5 rounded-xl transition-colors">
                    <Plus className="w-4 h-4" />
                    جلسة جديدة
                </button>
            </div>

            {/* Sessions Table */}
            {loading ? (
                <div className="space-y-3">
                    {[1, 2, 3].map(i => <div key={i} className="bg-white rounded-xl h-16 animate-pulse border border-gray-100" />)}
                </div>
            ) : sessions.length === 0 ? (
                <div className="bg-white rounded-2xl border border-gray-100 p-16 text-center">
                    <Video className="w-12 h-12 mx-auto text-gray-200 mb-4" />
                    <p className="text-gray-400 font-medium">لا يوجد جلسات بعد</p>
                    <button onClick={openNew} className="mt-4 bg-[#00833e] text-white font-bold px-5 py-2.5 rounded-xl text-sm">
                        أضف أول جلسة
                    </button>
                </div>
            ) : (
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-gray-50 border-b border-gray-100">
                                <tr>
                                    <th className="text-right px-5 py-3 font-bold text-gray-600">الجلسة</th>
                                    <th className="text-right px-4 py-3 font-bold text-gray-600">المنصة</th>
                                    <th className="text-right px-4 py-3 font-bold text-gray-600">الموعد</th>
                                    <th className="text-right px-4 py-3 font-bold text-gray-600">المدة</th>
                                    <th className="text-right px-4 py-3 font-bold text-gray-600">الحالة</th>
                                    <th className="text-right px-4 py-3 font-bold text-gray-600">إجراءات</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {sessions.map(s => {
                                    const plat = PLATFORMS.find(p => p.value === s.platform);
                                    const stat = STATUS_LABELS[s.status] || STATUS_LABELS.scheduled;
                                    return (
                                        <tr key={s.id} className="hover:bg-gray-50 transition-colors">
                                            <td className="px-5 py-4">
                                                <div className="font-bold text-[#121f3e]">{s.title}</div>
                                                {s.course?.title && (
                                                    <div className="text-xs text-gray-400 mt-0.5 flex items-center gap-1">
                                                        <BookOpen className="w-3 h-3" />
                                                        {s.course.title}
                                                    </div>
                                                )}
                                            </td>
                                            <td className="px-4 py-4">
                                                <span className={`text-xs font-bold px-2 py-1 rounded-lg ${plat?.color || "bg-gray-100 text-gray-600"}`}>
                                                    {plat?.label || s.platform}
                                                </span>
                                            </td>
                                            <td className="px-4 py-4 text-gray-600">
                                                {new Date(s.starts_at).toLocaleString("ar-EG", { dateStyle: "short", timeStyle: "short" })}
                                            </td>
                                            <td className="px-4 py-4 text-gray-600">{s.duration_mins} دقيقة</td>
                                            <td className="px-4 py-4">
                                                <span className={`text-xs font-bold px-2 py-1 rounded-lg ${stat.color}`}>
                                                    {stat.label}
                                                </span>
                                            </td>
                                            <td className="px-4 py-4">
                                                <div className="flex items-center gap-2">
                                                    <a href={s.meeting_url} target="_blank" rel="noopener noreferrer"
                                                        className="p-1.5 rounded-lg text-gray-400 hover:text-[#00833e] hover:bg-[#00833e]/10 transition-colors" title="فتح رابط الاجتماع">
                                                        <ExternalLink className="w-4 h-4" />
                                                    </a>
                                                    <button onClick={() => openEdit(s)}
                                                        className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors" title="تعديل">
                                                        <Pencil className="w-4 h-4" />
                                                    </button>
                                                    <button onClick={() => handleDelete(s.id)}
                                                        className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors" title="حذف">
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Form Modal */}
            {showForm && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setShowForm(false)}>
                    <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl" onClick={e => e.stopPropagation()}>
                        <div className="flex items-center justify-between p-6 border-b border-gray-100">
                            <h2 className="font-black text-[#121f3e] text-lg">{editing ? "تعديل الجلسة" : "جلسة جديدة"}</h2>
                            <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600">✕</button>
                        </div>
                        <div className="p-6 space-y-4">
                            <div className="space-y-1.5">
                                <label className="text-sm font-bold text-gray-700">عنوان الجلسة *</label>
                                <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#00833e]" placeholder="مثال: كلاس البرمجة الأسبوعي" />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <label className="text-sm font-bold text-gray-700">المنصة</label>
                                    <select value={form.platform} onChange={e => setForm(f => ({ ...f, platform: e.target.value }))}
                                        className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#00833e]">
                                        {PLATFORMS.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
                                    </select>
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-sm font-bold text-gray-700">الكورس (اختياري)</label>
                                    <select value={form.course_id} onChange={e => setForm(f => ({ ...f, course_id: e.target.value }))}
                                        className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#00833e]">
                                        <option value="">-- بدون كورس محدد --</option>
                                        {courses.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
                                    </select>
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-sm font-bold text-gray-700">رابط الاجتماع *</label>
                                <input value={form.meeting_url} onChange={e => setForm(f => ({ ...f, meeting_url: e.target.value }))}
                                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#00833e]" placeholder="https://zoom.us/j/..." dir="ltr" />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <label className="text-sm font-bold text-gray-700">Meeting ID</label>
                                    <input value={form.meeting_id} onChange={e => setForm(f => ({ ...f, meeting_id: e.target.value }))}
                                        className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#00833e]" placeholder="123 456 7890" dir="ltr" />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-sm font-bold text-gray-700">كلمة المرور</label>
                                    <input value={form.meeting_password} onChange={e => setForm(f => ({ ...f, meeting_password: e.target.value }))}
                                        className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#00833e]" placeholder="اختياري" dir="ltr" />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <label className="text-sm font-bold text-gray-700">تاريخ ووقت البدء *</label>
                                    <input type="datetime-local" value={form.starts_at} onChange={e => setForm(f => ({ ...f, starts_at: e.target.value }))}
                                        className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#00833e]" dir="ltr" />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-sm font-bold text-gray-700">المدة (دقائق)</label>
                                    <input type="number" value={form.duration_mins} onChange={e => setForm(f => ({ ...f, duration_mins: Number(e.target.value) }))}
                                        className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#00833e]" min={15} />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <label className="text-sm font-bold text-gray-700">الحالة</label>
                                    <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}
                                        className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#00833e]">
                                        {Object.entries(STATUS_LABELS).map(([v, l]) => <option key={v} value={v}>{l.label}</option>)}
                                    </select>
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-sm font-bold text-gray-700">أقصى عدد متابعين</label>
                                    <input type="number" value={form.max_attendees} onChange={e => setForm(f => ({ ...f, max_attendees: e.target.value }))}
                                        className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#00833e]" placeholder="بدون حد" />
                                </div>
                            </div>
                        </div>
                        <div className="flex gap-3 px-6 pb-6">
                            <button onClick={handleSave} disabled={saving || !form.title || !form.meeting_url || !form.starts_at}
                                className="flex-1 bg-[#00833e] hover:bg-[#006f34] disabled:opacity-50 text-white font-bold py-3 rounded-xl transition-colors">
                                {saving ? "جاري الحفظ..." : editing ? "حفظ التعديلات" : "إضافة الجلسة"}
                            </button>
                            <button onClick={() => setShowForm(false)} className="px-5 border border-gray-200 text-gray-600 font-bold rounded-xl hover:bg-gray-50 transition-colors">
                                إلغاء
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
