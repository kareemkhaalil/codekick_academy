"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { Radio, Plus, Pencil, Trash2, Calendar, Clock, Users, ExternalLink, RefreshCw } from "lucide-react";
import Link from "next/link";

type LiveSession = {
    id: string; title: string; description?: string; status: string;
    scheduled_at?: string; started_at?: string; ended_at?: string;
    channel_name: string; max_attendees: number;
    profiles?: { full_name: string };
};

export default function AdminLivePage() {
    const [sessions, setSessions] = useState<LiveSession[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [saving, setSaving] = useState(false);
    const [editing, setEditing] = useState<LiveSession | null>(null);
    const [form, setForm] = useState({
        title: "", description: "", scheduled_at: "", max_attendees: 500,
    });
    const supabase = createClient();

    const load = async () => {
        setLoading(true);
        const { data } = await supabase.from("live_sessions")
            .select("*, profiles!live_sessions_instructor_id_fkey(full_name)")
            .order("scheduled_at", { ascending: false });
        setSessions(data || []);
        setLoading(false);
    };

    useEffect(() => { load(); }, []);

    const handleSave = async () => {
        setSaving(true);
        const channelName = editing?.channel_name || `ck-live-${Date.now()}`;
        const payload = {
            title: form.title,
            description: form.description,
            scheduled_at: form.scheduled_at || null,
            max_attendees: form.max_attendees,
            channel_name: channelName,
        };
        if (editing) {
            await supabase.from("live_sessions").update(payload).eq("id", editing.id);
        } else {
            await supabase.from("live_sessions").insert([payload]);
        }
        await load();
        setShowForm(false);
        setSaving(false);
    };

    const handleDelete = async (id: string) => {
        if (!confirm("حذف هذه الجلسة؟")) return;
        await supabase.from("live_sessions").delete().eq("id", id);
        setSessions(s => s.filter(x => x.id !== id));
    };

    const STATUS_COLORS: Record<string, string> = {
        scheduled: "bg-blue-50 text-blue-600",
        live: "bg-red-50 text-red-600",
        ended: "bg-gray-100 text-gray-500",
        cancelled: "bg-orange-50 text-orange-500",
    };
    const STATUS_LABELS: Record<string, string> = {
        scheduled: "مجدول", live: "🔴 مباشر", ended: "منتهي", cancelled: "ملغي"
    };

    return (
        <div dir="rtl" className="space-y-6 pb-10">
            <div className="flex items-center justify-between flex-wrap gap-4">
                <div>
                    <h1 className="text-2xl font-black text-[#121f3e]">إدارة البث المباشر</h1>
                    <p className="text-gray-500 text-sm mt-1">{sessions.filter(s => s.status === "live").length} بث مباشر الآن</p>
                </div>
                <button onClick={() => { setEditing(null); setForm({ title: "", description: "", scheduled_at: "", max_attendees: 500 }); setShowForm(true); }}
                    className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white font-bold px-5 py-2.5 rounded-xl transition-colors">
                    <Radio className="w-4 h-4" />
                    جلسة جديدة
                </button>
            </div>

            {loading ? (
                <div className="space-y-3">
                    {[1, 2, 3].map(i => <div key={i} className="h-20 bg-gray-100 rounded-2xl animate-pulse" />)}
                </div>
            ) : sessions.length === 0 ? (
                <div className="bg-white rounded-2xl border border-gray-100 p-16 text-center">
                    <Radio className="w-12 h-12 mx-auto text-gray-200 mb-4" />
                    <p className="text-gray-400">لا يوجد جلسات بث بعد</p>
                </div>
            ) : (
                <div className="space-y-3">
                    {sessions.map(s => (
                        <div key={s.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                            <div className="flex items-start justify-between gap-4 flex-wrap">
                                <div className="flex-1">
                                    <div className="flex items-center gap-3 mb-1">
                                        <h3 className="font-black text-[#121f3e]">{s.title}</h3>
                                        <span className={`text-xs font-bold px-2 py-0.5 rounded-lg ${STATUS_COLORS[s.status] || "bg-gray-100"}`}>
                                            {STATUS_LABELS[s.status] || s.status}
                                        </span>
                                    </div>
                                    {s.description && <p className="text-sm text-gray-500 mb-2">{s.description}</p>}
                                    <div className="flex items-center gap-4 text-xs text-gray-400">
                                        {s.scheduled_at && <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{new Date(s.scheduled_at).toLocaleString("ar")}</span>}
                                        <span className="flex items-center gap-1"><Users className="w-3 h-3" />حتى {s.max_attendees} مشاهد</span>
                                        <code className="text-gray-300">{s.channel_name}</code>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    {s.status === "scheduled" && (
                                        <Link href={`/instructor/live/${s.id}`}
                                            className="flex items-center gap-1 bg-red-600 text-white text-xs font-bold px-3 py-1.5 rounded-lg hover:bg-red-700">
                                            <Radio className="w-3 h-3" /> ابدأ البث
                                        </Link>
                                    )}
                                    {s.status === "live" && (
                                        <Link href={`/live/${s.id}`}
                                            className="flex items-center gap-1 bg-[#00833e] text-white text-xs font-bold px-3 py-1.5 rounded-lg hover:bg-[#006f34]">
                                            <ExternalLink className="w-3 h-3" /> مشاهدة
                                        </Link>
                                    )}
                                    <button onClick={() => { setEditing(s); setForm({ title: s.title, description: s.description || "", scheduled_at: s.scheduled_at?.slice(0, 16) || "", max_attendees: s.max_attendees }); setShowForm(true); }}
                                        className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg"><Pencil className="w-4 h-4" /></button>
                                    <button onClick={() => handleDelete(s.id)}
                                        className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Form Modal */}
            {showForm && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setShowForm(false)}>
                    <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl" onClick={e => e.stopPropagation()}>
                        <div className="flex items-center justify-between p-6 border-b border-gray-100">
                            <h2 className="font-black text-[#121f3e] text-lg">{editing ? "تعديل الجلسة" : "جلسة بث جديدة"}</h2>
                            <button onClick={() => setShowForm(false)} className="text-gray-400">✕</button>
                        </div>
                        <div className="p-6 space-y-4">
                            <div className="space-y-1.5">
                                <label className="text-sm font-bold text-gray-700">عنوان الجلسة *</label>
                                <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#00833e]" placeholder="درس في البرمجة..." />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-sm font-bold text-gray-700">الوصف</label>
                                <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                                    rows={3} className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none resize-none focus:border-[#00833e]" />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-sm font-bold text-gray-700">موعد البث</label>
                                <input type="datetime-local" value={form.scheduled_at} onChange={e => setForm(f => ({ ...f, scheduled_at: e.target.value }))}
                                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#00833e]" />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-sm font-bold text-gray-700">الحد الأقصى للمشاهدين</label>
                                <input type="number" value={form.max_attendees} onChange={e => setForm(f => ({ ...f, max_attendees: +e.target.value }))}
                                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#00833e]" min={1} />
                            </div>
                        </div>
                        <div className="flex gap-3 px-6 pb-6">
                            <button onClick={handleSave} disabled={saving || !form.title}
                                className="flex-1 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white font-bold py-3 rounded-xl text-sm transition-colors">
                                {saving ? "جاري الحفظ..." : editing ? "حفظ" : "إنشاء الجلسة"}
                            </button>
                            <button onClick={() => setShowForm(false)} className="px-5 border border-gray-200 text-gray-600 font-bold rounded-xl hover:bg-gray-50">إلغاء</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
