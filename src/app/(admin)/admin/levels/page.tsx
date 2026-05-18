"use client";

import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, FolderTree, Info } from "lucide-react";
import { getLevels, upsertLevel, deleteLevel, Level } from "@/lib/hierarchy_api";
import { useTheme } from "@/components/ThemeProvider";
import { useRouter } from "next/navigation";

export default function AdminLevelsPage() {
    const router = useRouter();
    const theme = useTheme();
    const [levels, setLevels] = useState<Level[]>([]);
    const [loading, setLoading] = useState(true);
    const [editingLevel, setEditingLevel] = useState<Partial<Level> | null>(null);
    const [saving, setSaving] = useState(false);

    const load = async () => {
        setLoading(true);
        const data = await getLevels();
        setLevels(data);
        setLoading(false);
    };

    useEffect(() => {
        if (theme.moduleLevelsEnabled === false) {
            router.push("/admin");
            return;
        }
        load();
    }, [theme.moduleLevelsEnabled, router]);

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingLevel?.title) return;
        setSaving(true);
        const { error } = await upsertLevel(editingLevel);
        if (!error) {
            setEditingLevel(null);
            load();
        }
        setSaving(false);
    };

    const handleDelete = async (id: string) => {
        if (!confirm("هل أنت متأكد من حذف هذا المستوى؟ سيؤدي ذلك لفك ارتباطه بالباقات والكورسات.")) return;
        await deleteLevel(id);
        load();
    };

    return (
        <div className="space-y-6" dir="rtl">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-black text-[#121f3e]">إدارة المستويات التعليمية</h1>
                    <p className="text-gray-500 text-sm mt-1">قم بتعريف التصنيفات الأساسية لبرامجك (مثال: مستوي ابتدائي، برمجيات، لغات)</p>
                </div>
                <button
                    onClick={() => setEditingLevel({ title: "", description: "", is_active: true, sort_order: 0 })}
                    className="bg-primary text-white font-bold px-6 py-3 rounded-xl shadow-lg shadow-primary/20 hover:opacity-90 transition-all flex items-center gap-2 text-sm"
                    style={{ backgroundColor: 'var(--primary)' }}
                >
                    <Plus className="w-4 h-4" />
                    إضافة مستوى جديد
                </button>
            </div>

            <div className="bg-white rounded-3xl border border-gray-100 overflow-hidden shadow-sm">
                {loading ? (
                    <div className="p-12 text-center text-gray-400">جاري التحميل...</div>
                ) : levels.length === 0 ? (
                    <div className="p-12 text-center text-gray-400 space-y-3">
                        <FolderTree className="w-12 h-12 mx-auto opacity-20" />
                        <p className="font-bold text-gray-900">لا توجد مستويات بعد</p>
                        <p className="text-sm">ابدأ بإضافة أول مستوى تعليمي لتنظيم محتواك.</p>
                    </div>
                ) : (
                    <table className="w-full text-sm text-right">
                        <thead className="bg-gray-50 border-b border-gray-100">
                            <tr>
                                <th className="px-6 py-4 font-black">المستوى</th>
                                <th className="px-6 py-4 font-black">الوصف</th>
                                <th className="px-6 py-4 font-black text-center">الترتيب</th>
                                <th className="px-6 py-4 font-black text-center">الحالة</th>
                                <th className="px-6 py-4 font-black text-center">إجراءات</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {levels.map(level => (
                                <tr key={level.id} className="hover:bg-gray-50/50 transition-colors">
                                    <td className="px-6 py-4">
                                        <p className="font-bold text-gray-900">{level.title}</p>
                                    </td>
                                    <td className="px-6 py-4">
                                        <p className="text-gray-500 line-clamp-1 max-w-xs">{level.description || "—"}</p>
                                    </td>
                                    <td className="px-6 py-4 text-center font-mono text-gray-400">
                                        {level.sort_order}
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${level.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-500'}`}>
                                            {level.is_active ? 'نشط' : 'معطل'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        <div className="flex items-center justify-center gap-2">
                                            <button
                                                onClick={() => setEditingLevel(level)}
                                                className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                            >
                                                <Pencil className="w-4 h-4" />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(level.id)}
                                                className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            {/* Editing Modal */}
            {editingLevel && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
                        <div className="p-6 border-b border-gray-100">
                            <h3 className="text-xl font-black text-[#121f3e]">
                                {editingLevel.id ? 'تعديل المستوى' : 'إضافة مستوى جديد'}
                            </h3>
                        </div>
                        <form onSubmit={handleSave} className="p-6 space-y-4">
                            <div className="space-y-1.5">
                                <label className="text-xs font-black text-gray-500 mr-1">عنوان المستوى</label>
                                <input
                                    required
                                    type="text"
                                    value={editingLevel.title}
                                    onChange={e => setEditingLevel({ ...editingLevel, title: e.target.value })}
                                    className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 outline-none focus:border-primary transition-all text-sm font-bold"
                                    placeholder="مثال: المستوى الابتدائي"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-xs font-black text-gray-500 mr-1">وصف مقتصر</label>
                                <textarea
                                    value={editingLevel.description || ""}
                                    onChange={e => setEditingLevel({ ...editingLevel, description: e.target.value })}
                                    className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 outline-none focus:border-primary transition-all text-sm font-bold h-24 resize-none"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <label className="text-xs font-black text-gray-500 mr-1">الترتيب</label>
                                    <input
                                        type="number"
                                        value={editingLevel.sort_order}
                                        onChange={e => setEditingLevel({ ...editingLevel, sort_order: parseInt(e.target.value) })}
                                        className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 outline-none focus:border-primary transition-all text-sm font-bold"
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-xs font-black text-gray-500 mr-1">الحالة</label>
                                    <select
                                        value={editingLevel.is_active ? "true" : "false"}
                                        onChange={e => setEditingLevel({ ...editingLevel, is_active: e.target.value === "true" })}
                                        className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 outline-none focus:border-primary transition-all text-sm font-bold"
                                    >
                                        <option value="true">نشط</option>
                                        <option value="false">معطل</option>
                                    </select>
                                </div>
                            </div>

                            <div className="pt-4 flex items-center gap-3">
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="flex-1 bg-primary text-white font-black py-4 rounded-2xl shadow-xl shadow-primary/20 hover:opacity-90 disabled:opacity-50 transition-all text-sm"
                                    style={{ backgroundColor: 'var(--primary)' }}
                                >
                                    {saving ? 'جاري الحفظ...' : 'حفظ البيانات'}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setEditingLevel(null)}
                                    className="px-6 font-bold text-gray-400 hover:text-gray-600 transition-colors"
                                >
                                    إلغاء
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
