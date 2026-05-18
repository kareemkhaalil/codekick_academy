"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { TrendingUp, TrendingDown, DollarSign, Plus, Pencil, Trash2, Download, Filter } from "lucide-react";

type Entry = {
    id: string; type: "income" | "expense"; category: string;
    amount: number; currency: string; description?: string;
    reference?: string; entry_date: string; created_at: string;
};

const INCOME_CATEGORIES = ["enrollment", "package", "donation", "other_income"];
const EXPENSE_CATEGORIES = ["salary", "rent", "utilities", "marketing", "equipment", "maintenance", "other_expense"];

const CATEGORY_LABELS: Record<string, string> = {
    enrollment: "تسجيل كورس", package: "باقة", donation: "تبرع", other_income: "إيرادات أخرى",
    salary: "مرتبات", rent: "إيجار", utilities: "فواتير وخدمات", marketing: "تسويق",
    equipment: "معدات وأجهزة", maintenance: "صيانة", other_expense: "مصاريف أخرى",
};

export default function AccountingPage() {
    const [entries, setEntries] = useState<Entry[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editing, setEditing] = useState<Entry | null>(null);
    const [saving, setSaving] = useState(false);
    const [filterType, setFilterType] = useState<"all" | "income" | "expense">("all");
    const [filterMonth, setFilterMonth] = useState("");

    const [form, setForm] = useState({
        type: "expense" as "income" | "expense",
        category: "salary", amount: "", description: "", entry_date: new Date().toISOString().split("T")[0]
    });

    const supabase = createClient();

    const load = async () => {
        setLoading(true);
        let q = supabase.from("accounting_entries").select("*").order("entry_date", { ascending: false });
        if (filterType !== "all") q = q.eq("type", filterType);
        if (filterMonth) q = q.gte("entry_date", `${filterMonth}-01`).lte("entry_date", `${filterMonth}-31`);
        const { data } = await q;
        setEntries(data || []);
        setLoading(false);
    };

    useEffect(() => { load(); }, [filterType, filterMonth]);

    const totalIncome = entries.filter(e => e.type === "income").reduce((s, e) => s + e.amount, 0);
    const totalExpenses = entries.filter(e => e.type === "expense").reduce((s, e) => s + e.amount, 0);
    const net = totalIncome - totalExpenses;

    const openNew = (type: "income" | "expense") => {
        setEditing(null);
        setForm({ type, category: type === "income" ? "enrollment" : "salary", amount: "", description: "", entry_date: new Date().toISOString().split("T")[0] });
        setShowForm(true);
    };

    const handleSave = async () => {
        setSaving(true);
        const payload = { type: form.type, category: form.category, amount: parseFloat(form.amount), description: form.description, entry_date: form.entry_date, currency: "EGP" };
        if (editing) {
            await supabase.from("accounting_entries").update(payload).eq("id", editing.id);
        } else {
            await supabase.from("accounting_entries").insert([payload]);
        }
        await load();
        setShowForm(false);
        setSaving(false);
    };

    const handleDelete = async (id: string) => {
        if (!confirm("حذف هذا القيد؟")) return;
        await supabase.from("accounting_entries").delete().eq("id", id);
        setEntries(e => e.filter(x => x.id !== id));
    };

    const exportCSV = () => {
        const headers = ["التاريخ", "النوع", "الفئة", "المبلغ", "العملة", "الوصف"];
        const rows = entries.map(e => [e.entry_date, e.type === "income" ? "إيراد" : "مصروف", CATEGORY_LABELS[e.category] || e.category, e.amount, e.currency, e.description || ""]);
        const csv = [headers, ...rows].map(r => r.join(",")).join("\n");
        const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = `accounting_${new Date().toISOString().split("T")[0]}.csv`;
        link.click();
    };

    const fmt = (n: number) => new Intl.NumberFormat("ar-EG", { minimumFractionDigits: 0 }).format(n) + " ج.م";

    return (
        <div dir="rtl" className="space-y-6 pb-10">
            {/* Header */}
            <div className="flex items-center justify-between flex-wrap gap-4">
                <div>
                    <h1 className="text-2xl font-black text-[#121f3e]">الحسابات المالية</h1>
                    <p className="text-gray-500 text-sm mt-1">تتبع الإيرادات والمصروفات</p>
                </div>
                <div className="flex gap-3">
                    <button onClick={exportCSV} className="flex items-center gap-2 border border-gray-200 text-gray-600 hover:border-[#00833e] hover:text-[#00833e] font-bold px-4 py-2.5 rounded-xl text-sm transition-colors">
                        <Download className="w-4 h-4" />
                        تصدير CSV
                    </button>
                    <button onClick={() => openNew("income")} className="flex items-center gap-2 bg-[#00833e] hover:bg-[#006f34] text-white font-bold px-4 py-2.5 rounded-xl text-sm transition-colors">
                        <Plus className="w-4 h-4" />
                        إيراد جديد
                    </button>
                    <button onClick={() => openNew("expense")} className="flex items-center gap-2 bg-red-500 hover:bg-red-600 text-white font-bold px-4 py-2.5 rounded-xl text-sm transition-colors">
                        <Plus className="w-4 h-4" />
                        مصروف جديد
                    </button>
                </div>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                    <div className="flex items-center justify-between mb-3">
                        <p className="text-sm text-gray-500 font-medium">إجمالي الإيرادات</p>
                        <div className="w-9 h-9 bg-[#00833e]/10 rounded-xl flex items-center justify-center">
                            <TrendingUp className="w-5 h-5 text-[#00833e]" />
                        </div>
                    </div>
                    <div className="text-3xl font-black text-[#00833e]">{fmt(totalIncome)}</div>
                </div>
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                    <div className="flex items-center justify-between mb-3">
                        <p className="text-sm text-gray-500 font-medium">إجمالي المصروفات</p>
                        <div className="w-9 h-9 bg-red-50 rounded-xl flex items-center justify-center">
                            <TrendingDown className="w-5 h-5 text-red-500" />
                        </div>
                    </div>
                    <div className="text-3xl font-black text-red-500">{fmt(totalExpenses)}</div>
                </div>
                <div className={`bg-white rounded-2xl border shadow-sm p-6 ${net >= 0 ? "border-[#00833e]/20" : "border-red-200"}`}>
                    <div className="flex items-center justify-between mb-3">
                        <p className="text-sm text-gray-500 font-medium">صافي الربح</p>
                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${net >= 0 ? "bg-[#00833e]/10" : "bg-red-50"}`}>
                            <DollarSign className={`w-5 h-5 ${net >= 0 ? "text-[#00833e]" : "text-red-500"}`} />
                        </div>
                    </div>
                    <div className={`text-3xl font-black ${net >= 0 ? "text-[#00833e]" : "text-red-500"}`}>
                        {net >= 0 ? "+" : ""}{fmt(net)}
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-3 items-center">
                <div className="flex gap-1 bg-gray-100 rounded-xl p-1">
                    {(["all", "income", "expense"] as const).map(t => (
                        <button key={t} onClick={() => setFilterType(t)}
                            className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all ${filterType === t ? "bg-white text-[#121f3e] shadow" : "text-gray-500"}`}>
                            {t === "all" ? "الكل" : t === "income" ? "إيرادات" : "مصروفات"}
                        </button>
                    ))}
                </div>
                <input type="month" value={filterMonth} onChange={e => setFilterMonth(e.target.value)}
                    className="border border-gray-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-[#00833e]" />
                {filterMonth && <button onClick={() => setFilterMonth("")} className="text-sm text-gray-500 hover:text-[#00833e]">مسح الفلتر</button>}
            </div>

            {/* Entries Table */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                {loading ? (
                    <div className="space-y-px">
                        {[1, 2, 3, 4].map(i => <div key={i} className="h-14 animate-pulse bg-gray-50 border-b border-gray-100" />)}
                    </div>
                ) : entries.length === 0 ? (
                    <div className="p-16 text-center">
                        <DollarSign className="w-12 h-12 mx-auto text-gray-200 mb-4" />
                        <p className="text-gray-400">لا يوجد قيود بعد</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-gray-50 border-b border-gray-100">
                                <tr>
                                    <th className="text-right px-5 py-3 font-bold text-gray-600">التاريخ</th>
                                    <th className="text-right px-4 py-3 font-bold text-gray-600">النوع</th>
                                    <th className="text-right px-4 py-3 font-bold text-gray-600">الفئة</th>
                                    <th className="text-right px-4 py-3 font-bold text-gray-600">الوصف</th>
                                    <th className="text-right px-4 py-3 font-bold text-gray-600">المبلغ</th>
                                    <th className="text-right px-4 py-3 font-bold text-gray-600">إجراءات</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {entries.map(e => (
                                    <tr key={e.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-5 py-3.5 text-gray-600 text-xs">{e.entry_date}</td>
                                        <td className="px-4 py-3.5">
                                            <span className={`text-xs font-bold px-2 py-1 rounded-lg ${e.type === "income" ? "bg-[#00833e]/10 text-[#00833e]" : "bg-red-50 text-red-500"}`}>
                                                {e.type === "income" ? "إيراد" : "مصروف"}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3.5 text-gray-600 text-xs">{CATEGORY_LABELS[e.category] || e.category}</td>
                                        <td className="px-4 py-3.5 text-gray-500 text-xs max-w-[200px] truncate">{e.description || "—"}</td>
                                        <td className={`px-4 py-3.5 font-black text-sm ${e.type === "income" ? "text-[#00833e]" : "text-red-500"}`}>
                                            {e.type === "expense" ? "-" : "+"}{fmt(e.amount)}
                                        </td>
                                        <td className="px-4 py-3.5">
                                            <div className="flex items-center gap-1.5">
                                                <button onClick={() => { setEditing(e); setForm({ type: e.type, category: e.category, amount: e.amount.toString(), description: e.description || "", entry_date: e.entry_date }); setShowForm(true); }}
                                                    className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                                                    <Pencil className="w-3.5 h-3.5" />
                                                </button>
                                                <button onClick={() => handleDelete(e.id)}
                                                    className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                                                    <Trash2 className="w-3.5 h-3.5" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Form Modal */}
            {showForm && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setShowForm(false)}>
                    <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl" onClick={e => e.stopPropagation()}>
                        <div className="flex items-center justify-between p-6 border-b border-gray-100">
                            <h2 className={`font-black text-lg ${form.type === "income" ? "text-[#00833e]" : "text-red-500"}`}>
                                {editing ? "تعديل القيد" : form.type === "income" ? "+ إيراد جديد" : "- مصروف جديد"}
                            </h2>
                            <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600 text-lg">✕</button>
                        </div>
                        <div className="p-6 space-y-4">
                            <div className="space-y-1.5">
                                <label className="text-sm font-bold text-gray-700">النوع</label>
                                <div className="flex gap-2">
                                    {(["income", "expense"] as const).map(t => (
                                        <button key={t} onClick={() => setForm(f => ({ ...f, type: t, category: t === "income" ? "enrollment" : "salary" }))}
                                            className={`flex-1 py-2 rounded-xl text-sm font-bold border-2 transition-all ${form.type === t ? t === "income" ? "bg-[#00833e]/10 border-[#00833e] text-[#00833e]" : "bg-red-50 border-red-500 text-red-500" : "border-gray-200 text-gray-500"}`}>
                                            {t === "income" ? "إيراد" : "مصروف"}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-sm font-bold text-gray-700">الفئة</label>
                                <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#00833e]">
                                    {(form.type === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES).map(c => (
                                        <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-sm font-bold text-gray-700">المبلغ (ج.م) *</label>
                                <input type="number" value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))}
                                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#00833e]" placeholder="0.00" min={0} />
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-sm font-bold text-gray-700">التاريخ *</label>
                                <input type="date" value={form.entry_date} onChange={e => setForm(f => ({ ...f, entry_date: e.target.value }))}
                                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#00833e]" />
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-sm font-bold text-gray-700">الوصف</label>
                                <input value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#00833e]" placeholder="ملاحظات (اختياري)" />
                            </div>
                        </div>
                        <div className="flex gap-3 px-6 pb-6">
                            <button onClick={handleSave} disabled={saving || !form.amount || !form.entry_date}
                                className={`flex-1 disabled:opacity-50 text-white font-bold py-3 rounded-xl transition-colors ${form.type === "income" ? "bg-[#00833e] hover:bg-[#006f34]" : "bg-red-500 hover:bg-red-600"}`}>
                                {saving ? "جاري الحفظ..." : editing ? "حفظ" : "إضافة"}
                            </button>
                            <button onClick={() => setShowForm(false)} className="px-5 border border-gray-200 text-gray-600 font-bold rounded-xl hover:bg-gray-50">
                                إلغاء
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
