"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";
import {
    getAllEnrollments,
    updateEnrollmentStatus,
    getAllInstructors,
    getTransactions,
    getCourses,
    type Enrollment,
    type Profile,
    type Course,
    type PaymentTransaction
} from "@/lib/api";
import {
    getAllCertificates,
    issueCertificate,
    type Certificate
} from "@/lib/certificates_api";
import { adminGetAllProfiles } from "@/app/actions/admin-users";
import {
    Loader2, Search, Filter, Download,
    XCircle, CheckCircle, Clock, AlertCircle,
    User, BookOpen, Calendar, MoreVertical,
    ChevronDown, Edit3, Award, ExternalLink
} from "lucide-react";
import * as XLSX from "xlsx";
import { getMediaUrl } from "@/lib/utils";
import toast from "react-hot-toast";

export default function AdminEnrollmentsPage() {
    const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
    const [certificates, setCertificates] = useState<Certificate[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState<string>("all");

    // Modal states
    const [editMode, setEditMode] = useState<Enrollment | null>(null);
    const [statusReason, setStatusReason] = useState("");
    const [targetStatus, setTargetStatus] = useState<Enrollment['status']>('active');
    const [isUpdating, setIsUpdating] = useState(false);
    const [isExporting, setIsExporting] = useState(false);

    // Certificate Issue Modal states
    const [issuingCertMode, setIssuingCertMode] = useState<Enrollment | null>(null);
    const [customCertUrl, setCustomCertUrl] = useState("");
    const [isIssuing, setIsIssuing] = useState(false);

    const loadData = async () => {
        setLoading(true);
        const [enrData, certData] = await Promise.all([
            getAllEnrollments(),
            getAllCertificates()
        ]);
        setEnrollments(enrData);
        setCertificates(certData);
        setLoading(false);
    };

    useEffect(() => {
        loadData();
    }, []);

    const handleUpdateStatus = async () => {
        if (!editMode) return;
        setIsUpdating(true);
        const { error } = await updateEnrollmentStatus(editMode.id, targetStatus, statusReason);
        if (error) {
            toast.error("حدث خطأ أثناء التحديث");
        } else {
            toast.success("تم تحديث الحالة بنجاح");
            await loadData();
            setEditMode(null);
        }
        setIsUpdating(false);
    };

    const exportToExcel = async () => {
        setIsExporting(true);
        try {
            // Fetch everything for a full export
            const [usersRes, courses, transactions, allEnrollments] = await Promise.all([
                adminGetAllProfiles(),
                getCourses(),
                getTransactions(),
                getAllEnrollments()
            ]);

            const users = (usersRes.data as Profile[]) || [];

            // Create Workbook
            const wb = XLSX.utils.book_new();

            // 1. Users Sheet
            const usersWs = XLSX.utils.json_to_sheet(users.map(u => ({
                "ID": u.id,
                "الاسم": u.full_name,
                "الدور": u.role,
                "النبذة": u.bio,
                "تاريخ الانضمام": new Date(u.created_at).toLocaleString('ar-EG')
            })));
            XLSX.utils.book_append_sheet(wb, usersWs, "المستخدمين");

            // 2. Courses Sheet
            const coursesWs = XLSX.utils.json_to_sheet(courses.map((c: Course) => ({
                "ID": c.id,
                "العنوان": c.title,
                "السعر": c.price,
                "المدرب": c.instructor_name || c.instructor_user_id,
                "عدد الدروس": c.videos_count,
                "تاريخ التحديث": c.last_updated
            })));
            XLSX.utils.book_append_sheet(wb, coursesWs, "الكورسات");

            // 3. Enrollments Sheet
            const enrollWs = XLSX.utils.json_to_sheet(allEnrollments.map((e: Enrollment) => ({
                "ID": e.id,
                "اسم الطالب": e.user?.full_name,
                "اسم الكورس": e.course?.title,
                "تاريخ الاشتراك": new Date(e.enrolled_at).toLocaleString('ar-EG'),
                "نسبة الإنجاز": `${e.progress}%`,
                "الحالة": e.status === 'active' ? 'مفعل' : e.status === 'cancelled' ? 'ملغي' : 'معلق',
                "سبب الحالة": e.status_reason || '-'
            })));
            XLSX.utils.book_append_sheet(wb, enrollWs, "الاشتراكات");

            // 4. Transactions Sheet
            const transWs = XLSX.utils.json_to_sheet(transactions.map((t: PaymentTransaction) => ({
                "ID": t.id,
                "المستخدم": t.user?.full_name,
                "الكورس": t.course?.title,
                "القيمة": `${t.amount} ${t.currency}`,
                "الطريقة": t.payment_method?.title,
                "الحالة": t.status === 'approved' ? 'مقبول' : t.status === 'rejected' ? 'مرفوض' : 'قيد الانتظار',
                "التاريخ": new Date(t.created_at).toLocaleString('ar-EG')
            })));
            XLSX.utils.book_append_sheet(wb, transWs, "التحويلات المالية");

            // Save File
            XLSX.writeFile(wb, `LMS_Full_Data_${new Date().toISOString().split('T')[0]}.xlsx`);
        } catch (err) {
            console.error(err);
            alert("فشل تصدير البيانات");
        }
        setIsExporting(false);
    };

    const handleIssueCertificate = async () => {
        if (!issuingCertMode) return;
        setIsIssuing(true);
        const { data: { user } } = await createClient().auth.getUser();

        await issueCertificate({
            userId: issuingCertMode.user_id,
            courseId: issuingCertMode.course_id,
            issuerId: user?.id,
            customUrl: customCertUrl || null
        });

        toast.success("تم إصدار الشهادة بنجاح");
        await loadData();
        setIssuingCertMode(null);
        setCustomCertUrl("");
        setIsIssuing(false);
    };

    const filtered = enrollments.filter(e => {
        const matchesSearch = !search ||
            (e.user?.full_name || "").toLowerCase().includes(search.toLowerCase()) ||
            (e.course?.title || "").toLowerCase().includes(search.toLowerCase());
        const matchesStatus = statusFilter === "all" || e.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    if (loading) return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-blue-600" /></div>;

    return (
        <div className="space-y-6" dir="rtl">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-black text-gray-900">إدارة الاشتراكات</h1>
                    <p className="text-sm text-gray-500">متابعة الطلاب المشتركين في الكورسات والتحكم في صلاحية وصولهم</p>
                </div>
                <button
                    onClick={exportToExcel}
                    disabled={isExporting}
                    className="flex items-center gap-2 bg-green-600 text-white px-5 py-2.5 rounded-xl font-bold hover:bg-green-700 transition-all shadow-sm disabled:opacity-50"
                >
                    {isExporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                    تصدير كل البيانات (Excel)
                </button>
            </div>

            {/* Filters */}
            <div className="flex flex-col md:flex-row gap-3">
                <div className="relative flex-1">
                    <Search className="absolute right-3 top-2.5 w-4 h-4 text-gray-400" />
                    <input
                        type="text"
                        placeholder="ابحث باسم الطالب أو الكورس..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        className="w-full pr-10 pl-4 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-300"
                    />
                </div>
                <div className="flex gap-2">
                    <select
                        value={statusFilter}
                        onChange={e => setStatusFilter(e.target.value)}
                        className="px-4 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-300 bg-white"
                    >
                        <option value="all">كل الحالات</option>
                        <option value="active">مفعل</option>
                        <option value="cancelled">ملغي/منسحب</option>
                        <option value="pending">قيد الانتظار</option>
                    </select>
                </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-right">
                        <thead className="bg-gray-50 border-b border-gray-100 font-bold text-gray-600">
                            <tr>
                                <th className="px-6 py-4">الطالب</th>
                                <th className="px-6 py-4">الكورس</th>
                                <th className="px-6 py-4">تاريخ الاشتراك</th>
                                <th className="px-6 py-4">التقدم</th>
                                <th className="px-6 py-4">الحالة</th>
                                <th className="px-6 py-4">الشهادة</th>
                                <th className="px-6 py-4 text-center">إجراءات</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {filtered.length === 0 ? (
                                <tr><td colSpan={7} className="py-20 text-center text-gray-400">لا توجد بيانات موافقة للبحث</td></tr>
                            ) : filtered.map(enroll => {
                                const cert = certificates.find(c => c.user_id === enroll.user_id && c.course_id === enroll.course_id);
                                return (
                                    <tr key={enroll.id} className="hover:bg-gray-50/50 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold">
                                                    {enroll.user?.avatar_url ? (
                                                        <img src={getMediaUrl(enroll.user.avatar_url)} className="w-full h-full rounded-full object-cover" />
                                                    ) : enroll.user?.full_name?.charAt(0) || "؟"}
                                                </div>
                                                <div>
                                                    <p className="font-bold text-gray-900">{enroll.user?.full_name || "اسم غير متوفر"}</p>
                                                    <p className="text-[10px] text-gray-400">ID: {enroll.user_id.slice(0, 8)}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <p className="font-bold text-gray-700 line-clamp-1">{enroll.course?.title}</p>
                                            <p className="text-[10px] text-gray-400">ID: {enroll.course_id.slice(0, 8)}</p>
                                        </td>
                                        <td className="px-6 py-4 text-gray-500 text-xs">
                                            {new Date(enroll.enrolled_at).toLocaleDateString('ar-EG')}
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2">
                                                <div className="w-16 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                                    <div className="h-full bg-blue-500" style={{ width: `${enroll.progress}%` }}></div>
                                                </div>
                                                <span className="text-[10px] font-bold text-gray-500">{enroll.progress}%</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex flex-col gap-1">
                                                {enroll.status === 'active' && <span className="inline-flex items-center gap-1 w-max px-2 py-0.5 rounded-full text-[10px] font-bold bg-green-50 text-green-600">● مفعل</span>}
                                                {enroll.status === 'cancelled' && <span className="inline-flex items-center gap-1 w-max px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-50 text-red-600">● ملغي</span>}
                                                {enroll.status === 'pending' && <span className="inline-flex items-center gap-1 w-max px-2 py-0.5 rounded-full text-[10px] font-bold bg-orange-50 text-orange-600">● انتظار</span>}
                                                {enroll.status_reason && <p className="text-[9px] text-gray-400 max-w-[120px] line-clamp-1" title={enroll.status_reason}>{enroll.status_reason}</p>}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            {cert ? (
                                                <Link
                                                    href={`/verify/${cert.serial_number}`}
                                                    target="_blank"
                                                    className="inline-flex items-center gap-1 text-green-600 hover:text-green-700 font-bold"
                                                >
                                                    <Award className="w-4 h-4" />
                                                    <span>تم الإصدار</span>
                                                    <ExternalLink className="w-3 h-3" />
                                                </Link>
                                            ) : (
                                                <button
                                                    onClick={() => setIssuingCertMode(enroll)}
                                                    className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-700 font-bold"
                                                >
                                                    <Award className="w-4 h-4" />
                                                    <span>إصدار الشهادة</span>
                                                </button>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <button
                                                onClick={() => {
                                                    setEditMode(enroll);
                                                    setTargetStatus(enroll.status);
                                                    setStatusReason(enroll.status_reason || "");
                                                }}
                                                className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-blue-600 transition-colors"
                                            >
                                                <Edit3 className="w-4 h-4" />
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal for Status Update */}
            {editMode && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 space-y-4" dir="rtl">
                        <div className="flex items-center justify-between">
                            <h2 className="text-lg font-black text-gray-900">تحديث حالة الاشتراك</h2>
                            <button onClick={() => setEditMode(null)} className="text-gray-400 hover:text-gray-600">✕</button>
                        </div>

                        <div className="bg-blue-50 p-3 rounded-xl border border-blue-100">
                            <p className="text-xs font-bold text-blue-900">{editMode.user?.full_name}</p>
                            <p className="text-[11px] text-blue-700 mt-1">{editMode.course?.title}</p>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">الحالة الجديدة</label>
                                <div className="grid grid-cols-3 gap-2">
                                    {(['active', 'cancelled', 'pending'] as const).map(s => (
                                        <button
                                            key={s}
                                            onClick={() => setTargetStatus(s)}
                                            className={`py-2 text-xs font-bold rounded-lg border transition-all ${targetStatus === s
                                                ? "bg-blue-600 text-white border-blue-600 shadow-md"
                                                : "bg-white text-gray-600 border-gray-200 hover:border-blue-300"
                                                }`}
                                        >
                                            {s === 'active' ? 'تفعيل' : s === 'cancelled' ? 'إلغاء' : 'انتظار'}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">السبب أو ملاحظات (تظهر للادمن)</label>
                                <textarea
                                    value={statusReason}
                                    onChange={e => setStatusReason(e.target.value)}
                                    placeholder="مثلاً: تم استرداد المبلغ، ملاحظات إدارية، إلخ..."
                                    className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 resize-none h-24"
                                />
                            </div>
                        </div>

                        <div className="flex gap-3 pt-2">
                            <button
                                onClick={handleUpdateStatus}
                                disabled={isUpdating}
                                className="flex-1 bg-blue-600 text-white py-2.5 rounded-xl font-bold text-sm hover:bg-blue-700 disabled:opacity-50"
                            >
                                {isUpdating ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : "حفظ التغييرات"}
                            </button>
                            <button
                                onClick={() => setEditMode(null)}
                                className="flex-1 border border-gray-200 text-gray-600 py-2.5 rounded-xl font-bold text-sm hover:bg-gray-50"
                            >
                                إغلاق
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal for Issuing Certificate */}
            {issuingCertMode && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 space-y-4" dir="rtl">
                        <div className="flex items-center justify-between">
                            <h2 className="text-lg font-black text-gray-900 flex items-center gap-2">
                                <Award className="w-5 h-5 text-blue-600" />
                                إصدار شهادة
                            </h2>
                            <button onClick={() => { setIssuingCertMode(null); setCustomCertUrl(""); }} className="text-gray-400 hover:text-gray-600">✕</button>
                        </div>

                        <div className="bg-blue-50 p-3 rounded-xl border border-blue-100">
                            <p className="text-xs font-bold text-blue-900">الطالب: {issuingCertMode.user?.full_name}</p>
                            <p className="text-[11px] text-blue-700 mt-1">الدورة: {issuingCertMode.course?.title}</p>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">رابط شهادة مخصصة (اختياري)</label>
                                <input
                                    type="text"
                                    value={customCertUrl}
                                    onChange={e => setCustomCertUrl(e.target.value)}
                                    placeholder="رابط Google Drive أو صورة خارجية..."
                                    className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                                    dir="ltr"
                                />
                                <p className="text-[10px] text-blue-600 mt-1 font-bold">
                                    💡 اتركه فارغاً ليتم استخدام "تصميم الشهادة الموحد" الذي قمت بإنشائه (سيتضمن اسم الطالب والكورس تلقائياً).
                                </p>
                            </div>
                        </div>

                        <div className="flex gap-3 pt-2">
                            <button
                                onClick={handleIssueCertificate}
                                disabled={isIssuing}
                                className="flex-1 bg-blue-600 text-white py-2.5 rounded-xl font-bold text-sm hover:bg-blue-700 disabled:opacity-50"
                            >
                                {isIssuing ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : "إصدار الآن"}
                            </button>
                            <button
                                onClick={() => { setIssuingCertMode(null); setCustomCertUrl(""); }}
                                className="flex-1 border border-gray-200 text-gray-600 py-2.5 rounded-xl font-bold text-sm hover:bg-gray-50"
                            >
                                إلغاء
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
