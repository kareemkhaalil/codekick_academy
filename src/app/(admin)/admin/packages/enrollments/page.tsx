'use client';

import { useState, useEffect, useCallback } from 'react';
import { getAllPackageEnrollments, updatePackageEnrollmentStatus, PackageEnrollment, PackageEnrollmentStatus } from '@/lib/packages_api';
import { CheckCircle, XCircle, Clock, Eye, ExternalLink, Users, Package as PackageIcon } from 'lucide-react';

const STATUS_CONFIG: Record<PackageEnrollmentStatus, { label: string; bg: string; text: string }> = {
    pending: { label: 'في الانتظار', bg: 'bg-amber-50', text: 'text-amber-700' },
    active: { label: 'نشط', bg: 'bg-green-50', text: 'text-green-700' },
    cancelled: { label: 'مرفوض', bg: 'bg-red-50', text: 'text-red-600' },
    expired: { label: 'منتهي', bg: 'bg-gray-100', text: 'text-gray-500' },
};

export default function PackageEnrollmentsPage() {
    const [enrollments, setEnrollments] = useState<PackageEnrollment[]>([]);
    const [loading, setLoading] = useState(true);
    const [filterStatus, setFilterStatus] = useState<PackageEnrollmentStatus | ''>('pending');
    const [processing, setProcessing] = useState<string | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);

    const load = useCallback(async () => {
        setLoading(true);
        const data = await getAllPackageEnrollments(filterStatus || undefined);
        setEnrollments(data);
        setLoading(false);
    }, [filterStatus]);

    useEffect(() => { load(); }, [load]);

    const handleStatus = async (id: string, status: PackageEnrollmentStatus, notes?: string) => {
        setProcessing(id);
        await updatePackageEnrollmentStatus(id, status, notes);
        setProcessing(null);
        load();
    };

    const counts = {
        pending: enrollments.filter(e => e.status === 'pending').length,
        active: enrollments.filter(e => e.status === 'active').length,
    };

    return (
        <div className="space-y-6 pb-10" dir="rtl">
            {/* Header */}
            <div className="flex items-center justify-between flex-wrap gap-4">
                <div>
                    <h1 className="text-3xl font-black text-[#121f3e]">طلبات الاشتراك في الباقات</h1>
                    <p className="text-gray-500 mt-1">مراجعة وقبول طلبات اشتراك الطلاب</p>
                </div>
            </div>

            {/* Stats Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                    { label: 'في الانتظار', value: counts.pending, color: 'bg-amber-50 text-amber-700', urgent: counts.pending > 0 },
                    { label: 'نشطة', value: counts.active, color: 'bg-green-50 text-green-700', urgent: false },
                ].map((s, i) => (
                    <div key={i} className={`rounded-2xl p-4 ${s.color} ${s.urgent ? 'ring-2 ring-amber-200' : ''}`}>
                        <div className="text-2xl font-black">{s.value}</div>
                        <div className="text-sm font-bold mt-0.5">{s.label}</div>
                        {s.urgent && <div className="text-xs font-medium mt-1 opacity-70">يحتاج مراجعة</div>}
                    </div>
                ))}
            </div>

            {/* Filter Tabs */}
            <div className="flex gap-2 flex-wrap">
                {(['', 'pending', 'active', 'cancelled', 'expired'] as const).map(st => (
                    <button
                        key={st}
                        onClick={() => setFilterStatus(st === '' ? '' : st as PackageEnrollmentStatus)}
                        className={`px-4 py-2 rounded-xl text-sm font-bold transition-colors border ${filterStatus === st ? 'bg-[#121f3e] text-white border-[#121f3e]' : 'border-gray-200 text-gray-600 hover:border-gray-300'}`}
                    >
                        {st === '' ? 'الكل' : STATUS_CONFIG[st as PackageEnrollmentStatus]?.label}
                    </button>
                ))}
            </div>

            {/* Table */}
            {loading ? (
                <div className="space-y-3">
                    {[1, 2, 3].map(i => <div key={i} className="h-20 bg-gray-100 rounded-2xl animate-pulse" />)}
                </div>
            ) : enrollments.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
                    <Users className="w-10 h-10 text-gray-200 mx-auto mb-3" />
                    <p className="text-gray-400 font-medium">لا توجد طلبات</p>
                </div>
            ) : (
                <div className="space-y-3">
                    {enrollments.map(enr => {
                        const cfg = STATUS_CONFIG[enr.status];
                        const student = enr.student;
                        const pkg = enr.package;
                        return (
                            <div key={enr.id} className="bg-white rounded-2xl border border-gray-100 p-5 hover:shadow-sm transition-all">
                                <div className="flex items-start gap-4">
                                    {/* Avatar */}
                                    <div className="w-10 h-10 rounded-full bg-[#121f3e]/10 flex items-center justify-center shrink-0 text-[#121f3e] font-black text-sm">
                                        {student?.full_name?.charAt(0) || '?'}
                                    </div>
                                    {/* Info */}
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-3 flex-wrap mb-1">
                                            <p className="font-black text-[#121f3e]">{student?.full_name || 'غير معروف'}</p>
                                            <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${cfg.bg} ${cfg.text}`}>{cfg.label}</span>
                                        </div>
                                        <p className="text-sm text-gray-500">{student?.email}</p>
                                        <div className="flex items-center gap-3 mt-2 flex-wrap">
                                            {pkg && (
                                                <span className="flex items-center gap-1 text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded-lg font-bold">
                                                    <PackageIcon className="w-3 h-3" />{pkg.title}
                                                    <span className="text-blue-400">· {pkg.price?.toLocaleString()} EGP</span>
                                                </span>
                                            )}
                                            <span className="text-xs text-gray-400 flex items-center gap-1">
                                                <Clock className="w-3 h-3" />
                                                {new Date(enr.created_at).toLocaleDateString('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' })}
                                            </span>
                                            {enr.payment_method && <span className="text-xs text-gray-400">{enr.payment_method}</span>}
                                        </div>
                                        {enr.notes && <p className="text-xs text-gray-400 mt-1 italic">ملاحظة: {enr.notes}</p>}
                                    </div>
                                    {/* Actions */}
                                    <div className="flex items-center gap-2 shrink-0 flex-wrap">
                                        {enr.receipt_url && (
                                            <button
                                                onClick={() => setPreviewUrl(enr.receipt_url!)}
                                                className="flex items-center gap-1.5 text-xs border border-gray-200 px-3 py-1.5 rounded-xl text-gray-600 hover:border-blue-300 hover:text-blue-600 transition-colors"
                                            >
                                                <Eye className="w-3.5 h-3.5" /> إيصال الدفع
                                            </button>
                                        )}
                                        {enr.status === 'pending' && (
                                            <>
                                                <button
                                                    onClick={() => handleStatus(enr.id, 'active')}
                                                    disabled={processing === enr.id}
                                                    className="flex items-center gap-1.5 text-xs bg-green-600 hover:bg-green-700 text-white px-3 py-1.5 rounded-xl font-bold transition-colors disabled:opacity-50"
                                                >
                                                    <CheckCircle className="w-3.5 h-3.5" />
                                                    {processing === enr.id ? '...' : 'قبول'}
                                                </button>
                                                <button
                                                    onClick={() => {
                                                        const reason = prompt('سبب الرفض (اختياري):');
                                                        handleStatus(enr.id, 'cancelled', reason || undefined);
                                                    }}
                                                    disabled={processing === enr.id}
                                                    className="flex items-center gap-1.5 text-xs bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 px-3 py-1.5 rounded-xl font-bold transition-colors disabled:opacity-50"
                                                >
                                                    <XCircle className="w-3.5 h-3.5" />
                                                    رفض
                                                </button>
                                            </>
                                        )}
                                        {enr.status === 'active' && (
                                            <button
                                                onClick={() => handleStatus(enr.id, 'cancelled')}
                                                disabled={processing === enr.id}
                                                className="text-xs border border-gray-200 px-3 py-1.5 rounded-xl text-gray-500 hover:border-red-300 hover:text-red-500 transition-colors disabled:opacity-50"
                                            >
                                                إلغاء الاشتراك
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Receipt Preview Modal */}
            {previewUrl && (
                <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={() => setPreviewUrl(null)}>
                    <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden" onClick={e => e.stopPropagation()}>
                        <div className="flex items-center justify-between p-4 border-b border-gray-100">
                            <h3 className="font-black text-[#121f3e]">إيصال الدفع</h3>
                            <div className="flex gap-3">
                                <a href={previewUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-sm text-[#00833e] font-bold hover:underline">
                                    <ExternalLink className="w-4 h-4" /> فتح في نافذة جديدة
                                </a>
                                <button onClick={() => setPreviewUrl(null)} className="w-8 h-8 border border-gray-200 rounded-lg flex items-center justify-center hover:bg-gray-50 transition-colors text-gray-500">×</button>
                            </div>
                        </div>
                        <div className="p-2">
                            <img src={previewUrl} alt="Receipt" className="w-full rounded-xl object-contain max-h-[70vh]"
                                onError={() => setPreviewUrl(null)} />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
