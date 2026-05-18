"use client";

import { useEffect, useState } from "react";
import {
    Users, Star, ToggleLeft, ToggleRight, Loader2, RefreshCw, Search
} from "lucide-react";
import {
    upsertProfile, Profile
} from "@/lib/api";
import { adminGetInstructors } from "@/app/actions/admin-users";
import { getMediaUrl } from "@/lib/utils";

export default function AdminInstructorsPage() {
    const [instructors, setInstructors] = useState<Profile[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState<string | null>(null);
    const [search, setSearch] = useState("");

    const load = async () => {
        setLoading(true);
        const { data } = await adminGetInstructors();
        setInstructors(data || []);
        setLoading(false);
    };

    useEffect(() => { load(); }, []);

    const toggleBanner = async (inst: Profile) => {
        setSaving(inst.id);
        await upsertProfile({ id: inst.id, show_in_banner: !inst.show_in_banner });
        setInstructors(prev => prev.map(i => i.id === inst.id ? { ...i, show_in_banner: !i.show_in_banner } : i));
        setSaving(null);
    };

    const updateOrder = async (inst: Profile, val: number) => {
        await upsertProfile({ id: inst.id, display_order: val });
        setInstructors(prev => prev.map(i => i.id === inst.id ? { ...i, display_order: val } : i));
    };

    const filtered = instructors.filter(i =>
        !search || (i.full_name || "").toLowerCase().includes(search.toLowerCase())
    );

    const bannerCount = instructors.filter(i => i.show_in_banner).length;

    return (
        <div className="space-y-6" dir="rtl">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-xl font-black text-gray-900">إدارة المحاضرين</h1>
                    <p className="text-sm text-gray-500 mt-0.5">تحكم في المحاضرين الظاهرين في البانر الرئيسي</p>
                </div>
                <button onClick={load} className="p-2 rounded-lg hover:bg-gray-100">
                    <RefreshCw className="w-4 h-4 text-gray-500" />
                </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 flex items-center gap-3">
                    <Users className="w-8 h-8 text-blue-500" />
                    <div>
                        <div className="text-2xl font-black text-gray-900">{instructors.length}</div>
                        <div className="text-xs text-gray-500">إجمالي المحاضرين</div>
                    </div>
                </div>
                <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 flex items-center gap-3">
                    <Star className="w-8 h-8 text-yellow-500" />
                    <div>
                        <div className="text-2xl font-black text-gray-900">{bannerCount}</div>
                        <div className="text-xs text-gray-500">مميزون في البانر</div>
                    </div>
                </div>
            </div>

            {/* Info note */}
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-sm text-blue-700">
                <strong>ملاحظة:</strong> المحاضرون يُضافون تلقائياً عند تسجيل مستخدم بدور <code className="bg-blue-100 px-1 rounded">instructor</code>.
                يمكنك تفعيل ظهورهم في البانر الرئيسي من هنا.
                <br />
                لتغيير دور مستخدم → انتقل إلى <strong>Supabase → Table Editor → profiles</strong> وغير حقل <code className="bg-blue-100 px-1 rounded">role</code> إلى <code>instructor</code>.
            </div>

            {/* Search */}
            <div className="relative">
                <Search className="absolute right-3 top-2.5 w-4 h-4 text-gray-400" />
                <input
                    type="text"
                    placeholder="ابحث باسم المحاضر..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    className="w-full pr-10 pl-4 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-300"
                />
            </div>

            {/* Table */}
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                {loading ? (
                    <div className="flex items-center justify-center py-16">
                        <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="py-16 text-center">
                        <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                        <p className="text-gray-500 font-semibold">لا يوجد محاضرون بعد</p>
                        <p className="text-sm text-gray-400 mt-1">سيظهرون هنا بعد أن يسجلوا ويُعيَّن لهم دور instructor</p>
                    </div>
                ) : (
                    <table className="w-full text-sm">
                        <thead className="bg-gray-50 border-b border-gray-100">
                            <tr>
                                <th className="text-right px-5 py-3 font-bold text-gray-600">المحاضر</th>
                                <th className="text-center px-5 py-3 font-bold text-gray-600">ظهور في البانر</th>
                                <th className="text-center px-5 py-3 font-bold text-gray-600">ترتيب الظهور</th>
                                <th className="text-center px-5 py-3 font-bold text-gray-600">تاريخ الانضمام</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.map(inst => (
                                <tr key={inst.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                                    <td className="px-5 py-4">
                                        <div className="flex items-center gap-3">
                                            {inst.avatar_url ? (
                                                <img src={getMediaUrl(inst.avatar_url)} alt="" className="w-10 h-10 rounded-full object-cover" />
                                            ) : (
                                                <div className="w-10 h-10 rounded-full bg-[#194685] flex items-center justify-center text-white font-bold text-sm">
                                                    {(inst.full_name || "؟").charAt(0)}
                                                </div>
                                            )}
                                            <div>
                                                <p className="font-bold text-gray-900">{inst.full_name || "بدون اسم"}</p>
                                                <p className="text-xs text-gray-400">{inst.bio?.slice(0, 50) || "—"}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-5 py-4 text-center">
                                        <button
                                            onClick={() => toggleBanner(inst)}
                                            disabled={saving === inst.id}
                                            className="inline-flex items-center justify-center"
                                        >
                                            {saving === inst.id ? (
                                                <Loader2 className="w-5 h-5 animate-spin text-gray-400" />
                                            ) : inst.show_in_banner ? (
                                                <ToggleRight className="w-8 h-8 text-green-500" />
                                            ) : (
                                                <ToggleLeft className="w-8 h-8 text-gray-400" />
                                            )}
                                        </button>
                                    </td>
                                    <td className="px-5 py-4 text-center">
                                        <input
                                            type="number"
                                            value={inst.display_order}
                                            onChange={e => updateOrder(inst, Number(e.target.value))}
                                            className="w-16 text-center border border-gray-200 rounded-lg py-1 text-sm focus:outline-none"
                                        />
                                    </td>
                                    <td className="px-5 py-4 text-center text-gray-500 text-xs">
                                        {new Date(inst.created_at).toLocaleDateString("ar")}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}
