"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { Building2, Plus, Pencil, Trash2, MapPin, Phone, Mail, Clock, ExternalLink, CheckCircle2, XCircle } from "lucide-react";

type Branch = {
    id: string; name: string; address?: string; city?: string;
    phone?: string; email?: string; hours?: string; map_url?: string;
    image_url?: string; is_active: boolean; sort_order: number;
};

export default function AdminBranchesPage() {
    const [branches, setBranches] = useState<Branch[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editing, setEditing] = useState<Branch | null>(null);
    const [saving, setSaving] = useState(false);

    const [form, setForm] = useState({
        name: "", address: "", city: "", phone: "", email: "",
        hours: "", map_url: "", is_active: true, sort_order: 0,
    });

    const supabase = createClient();

    const load = async () => {
        setLoading(true);
        const { data } = await supabase.from("branches").select("*").order("sort_order");
        setBranches(data || []);
        setLoading(false);
    };

    useEffect(() => { load(); }, []);

    const openNew = () => {
        setEditing(null);
        setForm({ name: "", address: "", city: "", phone: "", email: "", hours: "", map_url: "", is_active: true, sort_order: branches.length });
        setShowForm(true);
    };

    const openEdit = (b: Branch) => {
        setEditing(b);
        setForm({ name: b.name, address: b.address || "", city: b.city || "", phone: b.phone || "", email: b.email || "", hours: b.hours || "", map_url: b.map_url || "", is_active: b.is_active, sort_order: b.sort_order });
        setShowForm(true);
    };

    const handleSave = async () => {
        setSaving(true);
        if (editing) {
            await supabase.from("branches").update(form).eq("id", editing.id);
        } else {
            await supabase.from("branches").insert([form]);
        }
        await load();
        setShowForm(false);
        setSaving(false);
    };

    const handleDelete = async (id: string) => {
        if (!confirm("حذف هذا الفرع؟")) return;
        await supabase.from("branches").delete().eq("id", id);
        setBranches(b => b.filter(x => x.id !== id));
    };

    const Field = ({ label, value, onChange, placeholder, type = "text" }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; type?: string }) => (
        <div className="space-y-1.5">
            <label className="text-sm font-bold text-gray-700">{label}</label>
            <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#00833e]" />
        </div>
    );

    return (
        <div dir="rtl" className="space-y-6 pb-10">
            <div className="flex items-center justify-between flex-wrap gap-4">
                <div>
                    <h1 className="text-2xl font-black text-[#121f3e]">إدارة الفروع</h1>
                    <p className="text-gray-500 text-sm mt-1">{branches.length} فرع مسجل</p>
                </div>
                <button onClick={openNew} className="flex items-center gap-2 bg-[#00833e] hover:bg-[#006f34] text-white font-bold px-5 py-2.5 rounded-xl transition-colors">
                    <Plus className="w-4 h-4" />
                    فرع جديد
                </button>
            </div>

            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[1, 2].map(i => <div key={i} className="bg-white rounded-2xl h-48 animate-pulse border border-gray-100" />)}
                </div>
            ) : branches.length === 0 ? (
                <div className="bg-white rounded-2xl border border-gray-100 p-16 text-center">
                    <Building2 className="w-12 h-12 mx-auto text-gray-200 mb-4" />
                    <p className="text-gray-400">لا يوجد فروع بعد</p>
                    <button onClick={openNew} className="mt-4 bg-[#00833e] text-white font-bold px-5 py-2.5 rounded-xl text-sm">أضف فرع</button>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {branches.map(b => (
                        <div key={b.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                            <div className="h-1.5 bg-gradient-to-r from-[#00833e] to-[#121f3e]" />
                            <div className="p-5 space-y-4">
                                <div className="flex items-start justify-between">
                                    <div>
                                        <h3 className="font-black text-[#121f3e] text-lg">{b.name}</h3>
                                        <p className="text-sm text-[#00833e] font-bold">{b.city}</p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className={`text-xs font-bold px-2 py-1 rounded-lg ${b.is_active ? "bg-[#00833e]/10 text-[#00833e]" : "bg-gray-100 text-gray-500"}`}>
                                            {b.is_active ? "نشط" : "مغلق"}
                                        </span>
                                        <button onClick={() => openEdit(b)} className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"><Pencil className="w-4 h-4" /></button>
                                        <button onClick={() => handleDelete(b.id)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"><Trash2 className="w-4 h-4" /></button>
                                    </div>
                                </div>
                                <div className="space-y-2 text-sm text-gray-500">
                                    {b.address && <div className="flex gap-2"><MapPin className="w-4 h-4 shrink-0 text-gray-300" /><span>{b.address}</span></div>}
                                    {b.phone && <div className="flex gap-2"><Phone className="w-4 h-4 shrink-0 text-gray-300" /><span>{b.phone}</span></div>}
                                    {b.email && <div className="flex gap-2"><Mail className="w-4 h-4 shrink-0 text-gray-300" /><span>{b.email}</span></div>}
                                    {b.hours && <div className="flex gap-2"><Clock className="w-4 h-4 shrink-0 text-gray-300" /><span>{b.hours}</span></div>}
                                </div>
                                {b.map_url && <a href={b.map_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-xs text-[#00833e] hover:underline"><ExternalLink className="w-3 h-3" />عرض على الخريطة</a>}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Form Modal */}
            {showForm && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setShowForm(false)}>
                    <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl" onClick={e => e.stopPropagation()}>
                        <div className="flex items-center justify-between p-6 border-b border-gray-100">
                            <h2 className="font-black text-[#121f3e] text-lg">{editing ? "تعديل الفرع" : "فرع جديد"}</h2>
                            <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600">✕</button>
                        </div>
                        <div className="p-6 space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <Field label="اسم الفرع *" value={form.name} onChange={v => setForm(f => ({ ...f, name: v }))} placeholder="فرع المقطم" />
                                <Field label="المدينة" value={form.city} onChange={v => setForm(f => ({ ...f, city: v }))} placeholder="القاهرة" />
                            </div>
                            <Field label="العنوان" value={form.address} onChange={v => setForm(f => ({ ...f, address: v }))} placeholder="شارع المقطم الرئيسي" />
                            <div className="grid grid-cols-2 gap-4">
                                <Field label="رقم الهاتف" value={form.phone} onChange={v => setForm(f => ({ ...f, phone: v }))} placeholder="010..." />
                                <Field label="البريد الإلكتروني" value={form.email} onChange={v => setForm(f => ({ ...f, email: v }))} type="email" />
                            </div>
                            <Field label="مواعيد العمل" value={form.hours} onChange={v => setForm(f => ({ ...f, hours: v }))} placeholder="السبت-الخميس: 9ص-8م" />
                            <Field label="رابط الخريطة" value={form.map_url} onChange={v => setForm(f => ({ ...f, map_url: v }))} placeholder="https://maps.google.com/..." />
                            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                                <span className="text-sm font-bold text-gray-700">الفرع نشط؟</span>
                                <button onClick={() => setForm(f => ({ ...f, is_active: !f.is_active }))}
                                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${form.is_active ? "bg-[#00833e]" : "bg-gray-200"}`}>
                                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${form.is_active ? "translate-x-6" : "translate-x-1"}`} />
                                </button>
                            </div>
                        </div>
                        <div className="flex gap-3 px-6 pb-6">
                            <button onClick={handleSave} disabled={saving || !form.name}
                                className="flex-1 bg-[#00833e] hover:bg-[#006f34] disabled:opacity-50 text-white font-bold py-3 rounded-xl">
                                {saving ? "جاري الحفظ..." : editing ? "حفظ التعديلات" : "إضافة الفرع"}
                            </button>
                            <button onClick={() => setShowForm(false)} className="px-5 border border-gray-200 text-gray-600 font-bold rounded-xl hover:bg-gray-50">إلغاء</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
