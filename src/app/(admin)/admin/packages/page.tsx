'use client';

import { useState, useEffect, useCallback } from 'react';
import { getPackages, upsertPackage, deletePackage, getAllPackageEnrollments, Package } from '@/lib/packages_api';
import { getAllInstructors, Profile } from '@/lib/api';
import {
    Package as PackageIcon, Plus, Edit2, Trash2, Users, CheckCircle,
    XCircle, ChevronRight, DollarSign, Clock, Star
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTheme } from '@/components/ThemeProvider';

const FEATURE_PLACEHOLDER = 'أضف ميزة...';

export default function AdminPackagesPage() {
    const router = useRouter();
    const theme = useTheme();
    const [packages, setPackages] = useState<Package[]>([]);
    const [enrollmentCounts, setEnrollmentCounts] = useState<Record<string, number>>({});
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingPkg, setEditingPkg] = useState<Partial<Package> | null>(null);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState<string | null>(null);
    const [featureInput, setFeatureInput] = useState('');

    const load = useCallback(async () => {
        setLoading(true);
        const [pkgs, enrollments] = await Promise.all([
            getPackages(),
            getAllPackageEnrollments('active'),
        ]);
        setPackages(pkgs);
        // Count enrollments per package
        const counts: Record<string, number> = {};
        enrollments.forEach(e => {
            counts[e.package_id] = (counts[e.package_id] || 0) + 1;
        });
        setEnrollmentCounts(counts);
        setLoading(false);
    }, []);

    useEffect(() => {
        if (theme.modulePackagesEnabled === false) {
            router.push("/admin");
            return;
        }
        load();
    }, [load, theme.modulePackagesEnabled, router]);

    const openNew = () => {
        setEditingPkg({ title: '', description: '', price: 0, currency: 'EGP', duration_days: 30, features: [], is_active: true, sort_order: 0 });
        setFeatureInput('');
        setShowModal(true);
    };

    const openEdit = (pkg: Package) => {
        setEditingPkg({ ...pkg });
        setFeatureInput('');
        setShowModal(true);
    };

    const handleSave = async () => {
        if (!editingPkg || !editingPkg.title?.trim()) return;
        setSaving(true);
        const { error } = await upsertPackage(editingPkg);
        setSaving(false);
        if (!error) { setShowModal(false); setEditingPkg(null); load(); }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('هل أنت متأكد من حذف هذه الباقة؟')) return;
        setDeleting(id);
        await deletePackage(id);
        setDeleting(null);
        load();
    };

    const addFeature = () => {
        if (!featureInput.trim()) return;
        setEditingPkg(p => ({ ...p, features: [...(p?.features || []), featureInput.trim()] }));
        setFeatureInput('');
    };

    const removeFeature = (idx: number) => {
        setEditingPkg(p => ({ ...p, features: (p?.features || []).filter((_, i) => i !== idx) }));
    };

    return (
        <div className="space-y-6 pb-10" dir="rtl">
            {/* Header */}
            <div className="flex items-center justify-between flex-wrap gap-4">
                <div>
                    <h1 className="text-3xl font-black text-[#121f3e]">الباقات والبرامج</h1>
                    <p className="text-gray-500 mt-1">إدارة باقات الاشتراك وتفاصيلها</p>
                </div>
                <div className="flex gap-3">
                    <Link
                        href="/admin/packages/enrollments"
                        className="flex items-center gap-2 border border-gray-200 text-gray-700 px-4 py-2.5 rounded-xl text-sm font-bold hover:border-[#00833e] hover:text-[#00833e] transition-colors"
                    >
                        <Users className="w-4 h-4" />
                        طلبات الاشتراك
                    </Link>
                    <button
                        onClick={openNew}
                        className="flex items-center gap-2 bg-[#00833e] hover:bg-[#006f34] text-white px-5 py-2.5 rounded-xl text-sm font-bold transition-colors"
                    >
                        <Plus className="w-4 h-4" />
                        باقة جديدة
                    </button>
                </div>
            </div>

            {/* Packages Grid */}
            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="bg-white rounded-2xl border border-gray-100 p-6 animate-pulse h-52" />
                    ))}
                </div>
            ) : packages.length === 0 ? (
                <div className="text-center py-20">
                    <PackageIcon className="w-12 h-12 text-gray-200 mx-auto mb-4" />
                    <p className="text-gray-400 font-medium">لا توجد باقات بعد</p>
                    <button onClick={openNew} className="mt-4 text-[#00833e] font-bold text-sm hover:underline">إضافة أول باقة</button>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                    {packages.map(pkg => (
                        <div key={pkg.id} className={`bg-white rounded-2xl border p-6 shadow-sm hover:shadow-md transition-all ${pkg.is_active ? 'border-gray-100' : 'border-gray-200 opacity-70'}`}>
                            <div className="flex items-start justify-between mb-4">
                                <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${pkg.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                                            {pkg.is_active ? 'نشطة' : 'معطلة'}
                                        </span>
                                    </div>
                                    <h3 className="font-black text-[#121f3e] text-lg leading-snug">{pkg.title}</h3>
                                </div>
                                <div className="flex gap-2 shrink-0">
                                    <button onClick={() => openEdit(pkg)} className="w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center hover:border-[#00833e] hover:text-[#00833e] transition-colors">
                                        <Edit2 className="w-3.5 h-3.5" />
                                    </button>
                                    <button onClick={() => handleDelete(pkg.id)} disabled={deleting === pkg.id} className="w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center hover:border-red-400 hover:text-red-500 transition-colors disabled:opacity-40">
                                        <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                            </div>

                            {pkg.description && <p className="text-sm text-gray-500 mb-4 line-clamp-2">{pkg.description}</p>}

                            <div className="flex items-center gap-4 text-sm text-gray-600 mb-4">
                                <span className="flex items-center gap-1 font-black text-[#121f3e] text-lg">
                                    <DollarSign className="w-4 h-4 text-[#00833e]" />
                                    {pkg.price.toLocaleString()} {pkg.currency}
                                </span>
                                <span className="flex items-center gap-1">
                                    <Clock className="w-3.5 h-3.5" />
                                    {pkg.duration_days} يوم
                                </span>
                            </div>

                            <div className="flex items-center justify-between pt-3 border-t border-gray-50">
                                <span className="flex items-center gap-1 text-sm text-gray-500">
                                    <Users className="w-3.5 h-3.5" />
                                    {enrollmentCounts[pkg.id] || 0} طالب نشط
                                </span>
                                <Link
                                    href={`/admin/packages/${pkg.id}`}
                                    className="flex items-center gap-1 text-xs font-bold text-[#00833e] hover:text-[#006f34] transition-colors"
                                >
                                    إدارة <ChevronRight className="w-3 h-3" />
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Modal */}
            {showModal && editingPkg && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto" dir="rtl">
                        <div className="p-6 border-b border-gray-100">
                            <h2 className="text-xl font-black text-[#121f3e]">
                                {editingPkg.id ? 'تعديل الباقة' : 'إضافة باقة جديدة'}
                            </h2>
                        </div>
                        <div className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1.5">اسم الباقة *</label>
                                <input
                                    value={editingPkg.title || ''}
                                    onChange={e => setEditingPkg(p => ({ ...p, title: e.target.value }))}
                                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#00833e] transition-colors"
                                    placeholder="مثال: باقة اللغة الإنجليزية المكثفة"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1.5">الوصف</label>
                                <textarea
                                    value={editingPkg.description || ''}
                                    onChange={e => setEditingPkg(p => ({ ...p, description: e.target.value }))}
                                    rows={3}
                                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#00833e] transition-colors resize-none"
                                    placeholder="وصف تفصيلي عن الباقة..."
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-1.5">السعر</label>
                                    <input
                                        type="number"
                                        value={editingPkg.price || 0}
                                        onChange={e => setEditingPkg(p => ({ ...p, price: Number(e.target.value) }))}
                                        className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#00833e] transition-colors"
                                        min={0}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-1.5">المدة (أيام)</label>
                                    <input
                                        type="number"
                                        value={editingPkg.duration_days || 30}
                                        onChange={e => setEditingPkg(p => ({ ...p, duration_days: Number(e.target.value) }))}
                                        className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#00833e] transition-colors"
                                        min={1}
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1.5">المميزات</label>
                                <div className="flex gap-2 mb-2">
                                    <input
                                        value={featureInput}
                                        onChange={e => setFeatureInput(e.target.value)}
                                        onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addFeature())}
                                        className="flex-1 border border-gray-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-[#00833e] transition-colors"
                                        placeholder={FEATURE_PLACEHOLDER}
                                    />
                                    <button onClick={addFeature} className="bg-[#00833e] text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-[#006f34] transition-colors">
                                        <Plus className="w-4 h-4" />
                                    </button>
                                </div>
                                <div className="space-y-1">
                                    {(editingPkg.features || []).map((f, i) => (
                                        <div key={i} className="flex items-center gap-2 bg-green-50 text-green-800 rounded-lg px-3 py-1.5 text-sm">
                                            <Star className="w-3.5 h-3.5 text-green-600 shrink-0" />
                                            <span className="flex-1">{f}</span>
                                            <button onClick={() => removeFeature(i)} className="hover:text-red-500 transition-colors">
                                                <XCircle className="w-4 h-4" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <button
                                    onClick={() => setEditingPkg(p => ({ ...p, is_active: !p?.is_active }))}
                                    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold border transition-colors ${editingPkg.is_active ? 'border-green-200 bg-green-50 text-green-700' : 'border-gray-200 text-gray-500'}`}
                                >
                                    <CheckCircle className="w-4 h-4" />
                                    {editingPkg.is_active ? 'الباقة نشطة' : 'الباقة معطلة'}
                                </button>
                            </div>
                        </div>
                        <div className="p-6 border-t border-gray-100 flex gap-3 justify-end">
                            <button
                                onClick={() => { setShowModal(false); setEditingPkg(null); }}
                                className="px-5 py-2.5 border border-gray-200 rounded-xl text-sm font-bold text-gray-600 hover:border-gray-300 transition-colors"
                            >
                                إلغاء
                            </button>
                            <button
                                onClick={handleSave}
                                disabled={saving || !editingPkg.title?.trim()}
                                className="px-6 py-2.5 bg-[#00833e] hover:bg-[#006f34] text-white rounded-xl text-sm font-bold transition-colors disabled:opacity-50"
                            >
                                {saving ? 'جارٍ الحفظ...' : 'حفظ'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
