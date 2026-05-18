"use client";

import { useEffect, useState, useCallback } from "react";
import {
    getInstructorAccess, grantInstructorAccess, revokeInstructorAccess,
    getPackages, getPackageLevels, Package, PackageLevel, InstructorAccess
} from "@/lib/packages_api";
import { adminGetInstructors } from "@/app/actions/admin-users";
import { Profile } from "@/lib/api";
import {
    Users, ShieldCheck, Plus, Trash2, Loader2, RefreshCw, 
    Search, Filter, Box, Layers, BookOpen, X, ChevronRight
} from "lucide-react";
import Link from "next/link";

export default function AdminInstructorAccessPage() {
    const [accessList, setAccessList] = useState<InstructorAccess[]>([]);
    const [instructors, setInstructors] = useState<Profile[]>([]);
    const [packages, setPackages] = useState<Package[]>([]);
    const [levels, setLevels] = useState<PackageLevel[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [isModalOpen, setIsModalOpen] = useState(false);
    
    // Form state
    const [newAccess, setNewAccess] = useState<Partial<InstructorAccess>>({
        access_type: 'view_only'
    });
    const [saving, setSaving] = useState(false);

    const loadData = useCallback(async () => {
        setLoading(true);
        const [accesses, insts, pkgs] = await Promise.all([
            getInstructorAccess(),
            adminGetInstructors(),
            getPackages()
        ]);
        setAccessList(accesses);
        setInstructors(insts.data || []);
        setPackages(pkgs);
        setLoading(false);
    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);

    // Fetch levels when package changes in form
    useEffect(() => {
        if (newAccess.package_id) {
            getPackageLevels(newAccess.package_id).then(setLevels);
        } else {
            setLevels([]);
            setNewAccess(prev => ({ ...prev, level_id: null }));
        }
    }, [newAccess.package_id]);

    const handleGrantAccess = async () => {
        if (!newAccess.instructor_id || (!newAccess.package_id && !newAccess.course_id)) return;
        setSaving(true);
        const { error } = await grantInstructorAccess(newAccess);
        if (!error) {
            setIsModalOpen(false);
            setNewAccess({ access_type: 'view_only' });
            loadData();
        }
        setSaving(false);
    };

    const handleRevoke = async (id: string) => {
        if (!confirm("هل أنت متأكد من سحب هذه الصلاحية؟")) return;
        await revokeInstructorAccess(id);
        loadData();
    };

    const filteredAccess = accessList.filter(acc => 
        acc.instructor?.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        acc.package?.title?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6 pb-10" dir="rtl">
            {/* Breadcrumbs */}
            <div className="flex items-center gap-2 text-sm text-demi-text-muted font-bold">
                <Link href="/admin" className="hover:text-demi-primary">لوحة التحكم</Link>
                <ChevronRight className="w-4 h-4" />
                <span className="text-demi-secondary">صلاحيات المعلمين</span>
            </div>

            {/* Header */}
            <div className="flex items-center justify-between flex-wrap gap-4">
                <div>
                    <h1 className="text-2xl font-black text-demi-secondary flex items-center gap-3">
                        <ShieldCheck className="w-8 h-8 text-orange-500" />
                        صلاحيات ومناطق وصول المعلمين
                    </h1>
                    <p className="text-demi-text-muted font-bold mt-1">تحديد الباقات والمستويات التي يشرف عليها كل معلم</p>
                </div>
                <button 
                    onClick={() => setIsModalOpen(true)}
                    className="flex items-center gap-2 bg-demi-primary text-white px-6 py-3 rounded-[20px] font-black hover:opacity-90 transition-all shadow-lg shadow-demi-primary/20"
                >
                    <Plus className="w-5 h-5" />
                    منح صلاحية جديدة
                </button>
            </div>

            {/* Stats & Search */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div className="md:col-span-2 relative">
                    <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-demi-text-muted" />
                    <input 
                        type="text"
                        placeholder="ابحث باسم المعلم أو الباقة..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full bg-white border border-demi-border/40 rounded-[24px] pr-12 pl-6 py-4 font-bold text-demi-secondary focus:outline-none focus:border-demi-primary transition-all shadow-sm"
                    />
                </div>
                <div className="bg-orange-50 border border-orange-100 rounded-[24px] p-4 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-orange-500 flex items-center justify-center text-white">
                        <ShieldCheck className="w-6 h-6" />
                    </div>
                    <div>
                        <div className="text-2xl font-black text-orange-600">{accessList.length}</div>
                        <div className="text-xs font-bold text-orange-500/70 uppercase">إجمالي قيود الوصول</div>
                    </div>
                </div>
            </div>

            {/* Table/List */}
            <div className="bg-white rounded-[32px] border border-demi-border/30 shadow-sm overflow-hidden">
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-20 gap-4">
                        <Loader2 className="w-10 h-10 animate-spin text-demi-primary" />
                        <p className="text-demi-text-muted font-bold">جاري تحميل بيانات الصلاحيات...</p>
                    </div>
                ) : filteredAccess.length === 0 ? (
                    <div className="py-20 text-center">
                        <ShieldCheck className="w-16 h-16 text-demi-border mx-auto mb-4 opacity-20" />
                        <p className="text-demi-text-muted font-black text-lg">لا توجد سجلات صلاحيات مطابقة</p>
                        <button onClick={loadData} className="mt-4 text-demi-primary font-bold flex items-center gap-2 mx-auto">
                            <RefreshCw className="w-4 h-4" /> تحديث القائمة
                        </button>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-right border-collapse">
                            <thead>
                                <tr className="bg-demi-bg/50 border-b border-demi-border/20">
                                    <th className="px-6 py-5 font-black text-demi-secondary text-sm">المعلم</th>
                                    <th className="px-6 py-5 font-black text-demi-secondary text-sm">المنطقة (باقة/مستوى)</th>
                                    <th className="px-6 py-5 font-black text-demi-secondary text-sm">نوع الصلاحية</th>
                                    <th className="px-6 py-5 font-black text-demi-secondary text-sm">تاريخ المنح</th>
                                    <th className="px-6 py-5 font-black text-demi-secondary text-sm text-center">الإجراءات</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-demi-border/10">
                                {filteredAccess.map(acc => (
                                    <tr key={acc.id} className="hover:bg-demi-bg/20 transition-colors group">
                                        <td className="px-6 py-5">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-demi-primary/10 flex items-center justify-center overflow-hidden shrink-0 border-2 border-white shadow-sm">
                                                    {acc.instructor?.avatar_url ? (
                                                        <img src={acc.instructor.avatar_url} alt="" className="w-full h-full object-cover" />
                                                    ) : (
                                                        <Users className="w-5 h-5 text-demi-primary" />
                                                    )}
                                                </div>
                                                <div className="font-bold text-demi-secondary text-sm">
                                                    {acc.instructor?.full_name || "معلم غير معروف"}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-5">
                                            <div className="flex flex-col gap-1">
                                                <div className="flex items-center gap-2 text-demi-secondary font-black text-sm">
                                                    <Box className="w-3.5 h-3.5 text-demi-primary" />
                                                    {acc.package?.title || acc.course?.title || "—"}
                                                </div>
                                                {acc.level && (
                                                    <div className="flex items-center gap-1.5 text-[10px] font-black text-demi-text-muted bg-demi-bg px-2 py-0.5 rounded-full w-fit">
                                                        <Layers className="w-2.5 h-2.5" />
                                                        {acc.level.title}
                                                    </div>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-6 py-5">
                                            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black ${
                                                acc.access_type === 'full' 
                                                ? 'bg-purple-100 text-purple-700' 
                                                : 'bg-blue-100 text-blue-700'
                                            }`}>
                                                {acc.access_type === 'full' ? 'إشراف كامل' : 'مشاهدة فقط'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-5 text-xs font-bold text-demi-text-muted">
                                            {new Date(acc.granted_at).toLocaleDateString("ar-EG")}
                                        </td>
                                        <td className="px-6 py-5 text-center">
                                            <button 
                                                onClick={() => handleRevoke(acc.id)}
                                                className="w-10 h-10 rounded-xl bg-red-50 text-red-400 hover:bg-red-500 hover:text-white flex items-center justify-center mx-auto transition-all"
                                                title="سحب الصلاحية"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Grant Access Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-demi-secondary/40 backdrop-blur-md z-[100] flex items-center justify-center p-4 overflow-y-auto">
                    <div className="bg-white rounded-[40px] w-full max-w-xl shadow-2xl p-8 relative animate-in zoom-in-95 duration-300">
                        <button 
                            onClick={() => setIsModalOpen(false)}
                            className="absolute left-6 top-6 p-2 hover:bg-demi-bg rounded-full transition-colors"
                        >
                            <X className="w-6 h-6 text-demi-text-muted" />
                        </button>

                        <div className="mb-8">
                            <h2 className="text-2xl font-black text-demi-secondary">منح صلاحية وصول</h2>
                            <p className="text-demi-text-muted font-bold mt-1">اختر المعلم والمكان الذي يستطيع الإشراف عليه</p>
                        </div>

                        <div className="space-y-6">
                            {/* Instructor Select */}
                            <div>
                                <label className="block text-sm font-black text-demi-secondary mb-2 pr-2 leading-none">المعلم المحاضر *</label>
                                <select 
                                    className="w-full bg-demi-bg/50 border border-demi-border/20 rounded-[20px] px-5 py-4 font-bold text-demi-secondary focus:outline-none focus:border-demi-primary"
                                    value={newAccess.instructor_id || ""}
                                    onChange={(e) => setNewAccess(n => ({ ...n, instructor_id: e.target.value }))}
                                >
                                    <option value="">-- اختر المعلم --</option>
                                    {instructors.map(i => (
                                        <option key={i.id} value={i.id}>{i.full_name}</option>
                                    ))}
                                </select>
                            </div>

                            {/* Package Select */}
                            <div>
                                <label className="block text-sm font-black text-demi-secondary mb-2 pr-2 leading-none">الباقة التعليمية *</label>
                                <select 
                                    className="w-full bg-demi-bg/50 border border-demi-border/20 rounded-[20px] px-5 py-4 font-bold text-demi-secondary focus:outline-none focus:border-demi-primary"
                                    value={newAccess.package_id || ""}
                                    onChange={(e) => setNewAccess(n => ({ ...n, package_id: e.target.value || null, level_id: null }))}
                                >
                                    <option value="">-- اختر الباقة --</option>
                                    {packages.map(p => (
                                        <option key={p.id} value={p.id}>{p.title}</option>
                                    ))}
                                </select>
                            </div>

                            {/* Level Select (Conditional) */}
                            {newAccess.package_id && levels.length > 0 && (
                                <div>
                                    <label className="block text-sm font-black text-demi-secondary mb-2 pr-2 leading-none">المستوى (اختياري)</label>
                                    <div className="text-[10px] text-orange-600 font-bold mb-2 bg-orange-50 px-3 py-1 rounded-full w-fit">اتركه فارغاً لمنح صلاحية على الباقة بالكامل</div>
                                    <select 
                                        className="w-full bg-demi-bg/50 border border-demi-border/20 rounded-[20px] px-5 py-4 font-bold text-demi-secondary focus:outline-none focus:border-demi-primary"
                                        value={newAccess.level_id || ""}
                                        onChange={(e) => setNewAccess(n => ({ ...n, level_id: e.target.value || null }))}
                                    >
                                        <option value="">كل المستويات في هذه الباقة</option>
                                        {levels.map(l => (
                                            <option key={l.id} value={l.id}>{l.title}</option>
                                        ))}
                                    </select>
                                </div>
                            )}

                            {/* Access Type */}
                            <div>
                                <label className="block text-sm font-black text-demi-secondary mb-2 pr-2 leading-none">نوع الصلاحية</label>
                                <div className="grid grid-cols-2 gap-4">
                                    <button 
                                        onClick={() => setNewAccess(n => ({ ...n, access_type: 'view_only' }))}
                                        className={`p-4 rounded-[20px] border-2 font-black text-sm text-center transition-all ${
                                            newAccess.access_type === 'view_only' 
                                            ? 'border-demi-primary bg-demi-primary/5 text-demi-primary' 
                                            : 'border-demi-border/20 text-demi-text-muted hover:border-demi-border/50'
                                        }`}
                                    >
                                        مشاهدة فقط
                                    </button>
                                    <button 
                                        onClick={() => setNewAccess(n => ({ ...n, access_type: 'full' }))}
                                        className={`p-4 rounded-[20px] border-2 font-black text-sm text-center transition-all ${
                                            newAccess.access_type === 'full' 
                                            ? 'border-purple-500 bg-purple-50 text-purple-600' 
                                            : 'border-demi-border/20 text-demi-text-muted hover:border-demi-border/50'
                                        }`}
                                    >
                                        إشراف كامل
                                    </button>
                                </div>
                            </div>

                            <button 
                                onClick={handleGrantAccess}
                                disabled={saving || !newAccess.instructor_id || !newAccess.package_id}
                                className="w-full bg-demi-primary text-white py-5 rounded-[24px] font-black text-lg hover:opacity-90 transition-all disabled:opacity-50 shadow-xl shadow-demi-primary/20 flex items-center justify-center gap-3 mt-4"
                            >
                                {saving ? <Loader2 className="w-6 h-6 animate-spin" /> : <ShieldCheck className="w-6 h-6" />}
                                {saving ? "جاري منح الصلاحية..." : "تأكيد منح الصلاحية"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
