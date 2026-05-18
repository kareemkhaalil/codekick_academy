"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import {
    ClipboardCheck, Users, Calendar, Phone,
    ChevronRight, ArrowRight, Loader2, Download
} from "lucide-react";
import Link from "next/link";
import { getEvaluationById, getEvaluationSubmissions, Evaluation } from "@/lib/evaluations_api";
import { toast } from "react-hot-toast";
import * as XLSX from "xlsx";

export default function InstructorEvaluationResultsPage() {
    const { id } = useParams();
    const [evaluation, setEvaluation] = useState<Evaluation | null>(null);
    const [submissions, setSubmissions] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const handleExport = () => {
        if (submissions.length === 0) {
            toast.error("لا توجد بيانات لتصديرها");
            return;
        }

        const dataFields = evaluation?.settings?.data_fields || [
            { id: '1', label: 'اسم الطالب', storage_key: 'student_name' },
            { id: '2', label: 'رقم الهاتف', storage_key: 'student_phone' },
            { id: '3', label: 'العمر', storage_key: 'student_age' }
        ];

        const data = submissions.map(s => {
            const row: any = {};

            // Add data collection fields
            dataFields.forEach(f => {
                let val = "";
                if (f.storage_key === 'student_name') val = s.student_name;
                else if (f.storage_key === 'student_phone') val = s.student_phone;
                else if (f.storage_key === 'student_age') val = s.student_age;
                else val = s.answers?.[`field_${f.label}`] || "";

                row[f.label] = val;
            });

            // Add standard metrics
            row["الدرجة"] = s.score;
            row["إجمالي الأسئلة"] = s.total_questions;
            row["النسبة المئوية"] = `${Math.round((s.score / (s.total_questions || 1)) * 100)}%`;
            row["تاريخ الاختبار"] = new Date(s.created_at).toLocaleDateString("ar");
            row["الوقت"] = new Date(s.created_at).toLocaleTimeString("ar");

            return row;
        });

        const ws = XLSX.utils.json_to_sheet(data);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "نتائج الاختبار");
        XLSX.writeFile(wb, `${evaluation?.title || "results"}.xlsx`);
        toast.success("تم تصدير البيانات بنجاح");
    };

    useEffect(() => {
        if (!id) return;
        const load = async () => {
            try {
                const [ev, subs] = await Promise.all([
                    getEvaluationById(id as string),
                    getEvaluationSubmissions(id as string)
                ]);
                setEvaluation(ev);
                setSubmissions(subs);
            } catch (err) {
                toast.error("حدث خطأ أثناء تحميل البيانات");
            } finally {
                setLoading(false);
            }
        };
        load();
    }, [id]);

    if (loading) return (
        <div className="flex flex-col items-center justify-center min-h-[400px]">
            <Loader2 className="w-10 h-10 animate-spin text-[#194685] mb-4" />
            <p className="font-bold text-gray-500">جاري تحميل النتائج...</p>
        </div>
    );

    const dataFields = evaluation?.settings?.data_fields || [
        { id: 'n', label: 'الطالب', storage_key: 'student_name' as const },
        { id: 'p', label: 'التواصل', storage_key: 'student_phone' as const },
        { id: 'a', label: 'العمر', storage_key: 'student_age' as const }
    ];

    return (
        <div className="p-6 max-w-7xl mx-auto space-y-6" dir="rtl">
            {/* Breadcrumbs */}
            <div className="flex items-center gap-2 text-sm font-bold text-gray-400">
                <Link href="/dashboard/instructor" className="hover:text-[#194685]">لوحة المحاضر</Link>
                <ChevronRight className="w-4 h-4" />
                <span className="text-[#194685]">نتائج الاختبار</span>
            </div>

            {/* Header */}
            <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="flex gap-5">
                        <div className="w-16 h-16 rounded-2xl bg-blue-50 flex items-center justify-center text-[#194685] shrink-0">
                            <ClipboardCheck className="w-8 h-8" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-black text-[#121f3e] mb-1">{evaluation?.title}</h1>
                            <div className="flex items-center gap-4 text-sm font-bold text-gray-400">
                                <span className="flex items-center gap-1.5"><Users className="w-4 h-4" /> {submissions.length} طالب مختبر</span>
                                <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4" /> {new Date(evaluation?.created_at || "").toLocaleDateString("ar")}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Results Table */}
            <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-gray-50 flex items-center justify-between">
                    <h2 className="font-black text-gray-900">سجل الاستجابات</h2>
                    <button
                        onClick={handleExport}
                        className="text-xs font-black text-[#194685] flex items-center gap-2 px-4 py-2 bg-blue-50 rounded-xl hover:bg-blue-100 transition-colors"
                    >
                        <Download className="w-3.5 h-3.5" /> تصدير Excel
                    </button>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-right">
                        <thead className="bg-gray-50 text-gray-500 text-xs font-black uppercase tracking-wider">
                            <tr>
                                {dataFields.map(f => (
                                    <th key={f.id} className="px-6 py-4">{f.label}</th>
                                ))}
                                <th className="px-6 py-4 text-center">الدرجة</th>
                                <th className="px-6 py-4">التاريخ</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {submissions.length === 0 ? (
                                <tr>
                                    <td colSpan={dataFields.length + 2} className="px-6 py-20 text-center text-gray-400 font-bold">
                                        لا توجد نتائج مسجلة لهذا الاختبار حتى الآن
                                    </td>
                                </tr>
                            ) : (
                                submissions.map((sub) => (
                                    <tr key={sub.id} className="hover:bg-gray-50/50 transition-colors">
                                        {dataFields.map(f => {
                                            let val = "";
                                            if (f.storage_key === 'student_name') val = sub.student_name;
                                            else if (f.storage_key === 'student_phone') val = sub.student_phone;
                                            else if (f.storage_key === 'student_age') val = `${sub.student_age} سنة`;
                                            else val = sub.answers?.[`field_${f.label}`] || "-";

                                            return (
                                                <td key={f.id} className="px-6 py-4">
                                                    <div className="font-bold text-gray-900">{val}</div>
                                                </td>
                                            );
                                        })}
                                        <td className="px-6 py-4 text-center">
                                            <div className={`inline-flex flex-col items-center px-4 py-1.5 rounded-2xl ${sub.score / (sub.total_questions || 1) >= 0.5
                                                ? "bg-green-50 text-green-700"
                                                : "bg-red-50 text-red-700"
                                                }`}>
                                                <span className="text-sm font-black">{sub.score} / {sub.total_questions}</span>
                                                <span className="text-[10px] font-bold opacity-70">
                                                    {Math.round((sub.score / (sub.total_questions || 1)) * 100)}%
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-xs font-bold text-gray-400">
                                                {new Date(sub.created_at).toLocaleDateString("ar")}
                                                <br />
                                                {new Date(sub.created_at).toLocaleTimeString("ar", { hour: '2-digit', minute: '2-digit' })}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
