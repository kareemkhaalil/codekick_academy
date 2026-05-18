"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Trash2, Edit, CheckCircle, XCircle, FileText, Layout, ExternalLink, Users } from "lucide-react";
import { getEvaluations, deleteEvaluation, Evaluation } from "@/lib/evaluations_api";
import { toast } from "react-hot-toast";

export default function EvaluationsAdminPage() {
    const [evaluations, setEvaluations] = useState<Evaluation[]>([]);
    const [loading, setLoading] = useState(true);

    const load = async () => {
        try {
            const data = await getEvaluations(false);
            setEvaluations(data);
        } catch (err) {
            toast.error("حدث خطأ أثناء تحميل الاختبارات");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { load(); }, []);

    const handleDelete = async (id: string) => {
        if (!confirm("هل أنت متأكد من حذف هذا الاختبار؟")) return;
        try {
            await deleteEvaluation(id);
            toast.success("تم حذف الاختبار بنجاح");
            load();
        } catch (err) {
            toast.error("فشل حذف الاختبار");
        }
    };

    return (
        <div className="p-6 space-y-6" dir="rtl">
            <div className="flex justify-between items-center bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                <div>
                    <h1 className="text-2xl font-black text-[#121f3e]">إدارة اختبارات التقييم</h1>
                    <p className="text-sm text-gray-500 mt-1">أنشئ وادر اختبارات تحديد المستوى والتقييم للطلاب الجدد</p>
                </div>
                <Link
                    href="/admin/evaluations/new"
                    className="bg-[#00833e] hover:bg-[#006f34] text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 transition-colors shadow-lg shadow-[#00833e]/20"
                >
                    <Plus className="w-5 h-5" />
                    اختبار جديد
                </Link>
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <table className="w-full text-right border-collapse">
                    <thead className="bg-gray-50 border-b border-gray-100">
                        <tr>
                            <th className="px-6 py-4 text-sm font-bold text-gray-700">العنوان</th>
                            <th className="px-6 py-4 text-sm font-bold text-gray-700 text-center">المستويات</th>
                            <th className="px-6 py-4 text-sm font-bold text-gray-700 text-center">الحالة</th>
                            <th className="px-6 py-4 text-sm font-bold text-gray-700 text-center">إجراءات</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                        {loading ? (
                            <tr>
                                <td colSpan={4} className="px-6 py-20 text-center text-gray-400">
                                    <div className="flex flex-col items-center gap-3">
                                        <div className="w-8 h-8 border-4 border-[#00833e] border-t-transparent rounded-full animate-spin" />
                                        <span>جاري التحميل...</span>
                                    </div>
                                </td>
                            </tr>
                        ) : evaluations.length === 0 ? (
                            <tr>
                                <td colSpan={4} className="px-6 py-20 text-center text-gray-400">
                                    <FileText className="w-12 h-12 mx-auto mb-3 opacity-20" />
                                    <span>لا توجد اختبارات متاحة حالياً</span>
                                </td>
                            </tr>
                        ) : (
                            evaluations.map(e => (
                                <tr key={e.id} className="hover:bg-gray-50/50 transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="font-bold text-[#121f3e]">{e.title}</div>
                                        <div className="text-xs text-gray-400 mt-1 line-clamp-1">{e.description || 'بدون وصف'}</div>
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        <span className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-bold">
                                            {e.levels?.length || 0} مستوى
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        {e.is_active ? (
                                            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-green-50 text-green-700 rounded-full text-xs font-bold ring-1 ring-inset ring-green-600/20">
                                                <CheckCircle className="w-3 h-3" /> نشط
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-red-50 text-red-700 rounded-full text-xs font-bold ring-1 ring-inset ring-red-600/20">
                                                <XCircle className="w-3 h-3" /> معطل
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center justify-center gap-2">
                                            <Link
                                                href={`/admin/evaluations/${e.id}/results`}
                                                className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors border border-green-100"
                                                title="عرض النتائج"
                                            >
                                                <Users className="w-4 h-4" />
                                            </Link>
                                            <Link
                                                href={`/evaluation/${e.id}`}
                                                target="_blank"
                                                className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors border border-blue-100"
                                                title="معاينة الاختبار"
                                            >
                                                <ExternalLink className="w-4 h-4" />
                                            </Link>
                                            <Link
                                                href={`/admin/evaluations/${e.id}`}
                                                className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors border border-indigo-100"
                                                title="تعديل الاختبار"
                                            >
                                                <Edit className="w-4 h-4" />
                                            </Link>
                                            <button
                                                onClick={() => handleDelete(e.id)}
                                                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors border border-red-100"
                                                title="حذف الاختبار"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            <div className="bg-blue-50 border border-blue-100 p-6 rounded-2xl flex items-start gap-4">
                <div className="p-3 bg-blue-100 text-blue-600 rounded-xl shrink-0">
                    <Layout className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                    <h3 className="font-bold text-blue-900">نصيحة للمدربين</h3>
                    <p className="text-sm text-blue-700 leading-relaxed">
                        قم بتقسيم الاختبار إلى مستويات متدرجة الصعوبة. ابدأ بأسئلة "جمع البيانات" لسؤال الطالب عن اسمه وعمره ومستواه الدراسي الحالي قبل البدء في التقييم الفعلي.
                    </p>
                </div>
            </div>
        </div>
    );
}
