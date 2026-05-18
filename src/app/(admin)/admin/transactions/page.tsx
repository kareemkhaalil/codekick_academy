"use client";

import { useEffect, useState } from "react";
import { getTransactions, updateTransactionStatus, PaymentTransaction } from "@/lib/api";
import { createClient } from "@/lib/supabase/client";
import { Loader2, CheckCircle, XCircle, Clock, ExternalLink, RefreshCw } from "lucide-react";
import Link from "next/link";

export default function TransactionsPage() {
    const [transactions, setTransactions] = useState<PaymentTransaction[]>([]);
    const [loading, setLoading] = useState(true);
    const [processingId, setProcessingId] = useState<string | null>(null);

    useEffect(() => {
        loadTransactions();
    }, []);

    const loadTransactions = async () => {
        setLoading(true);
        const data = await getTransactions();
        setTransactions(data);
        setLoading(false);
    };

    const handleAction = async (txn: PaymentTransaction, status: 'approved' | 'rejected') => {
        if (!confirm(`هل أنت متأكد من ${status === 'approved' ? 'قبول' : 'رفض'} هذه العملية؟`)) return;

        setProcessingId(txn.id);
        const supabase = createClient();

        // 1. Update Transaction
        const { error } = await updateTransactionStatus(txn.id, status);

        if (error) {
            console.error(error);
            alert("حدث خطأ أثناء تحديث حالة العملية.");
            setProcessingId(null);
            return;
        }

        // 2. If approved, Auto-enroll the student!
        if (status === 'approved') {
            const { error: enrollError } = await supabase.from('enrollments').insert({
                user_id: txn.user_id,
                course_id: txn.course_id,
                progress: 0,
                completed_lectures: 0,
                is_completed: false
            });
            if (enrollError) {
                console.error("Enrollment Error:", enrollError);
                alert("تم قبول الدفع، لكن حدث خطأ أثناء إضافة الكورس لحساب الطالب.");
            } else {
                alert("تم قبول الدفع وتفعيل الكورس للطالب بنجاح!");
            }
        } else {
            alert("تم رفض طلب الدفع.");
        }

        setProcessingId(null);
        loadTransactions();
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
        );
    }

    return (
        <div className="space-y-6" dir="rtl">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">عمليات الدفع (التحويلات)</h1>
                    <p className="text-sm text-gray-500 mt-1">مراجعة التحويلات المالية وتفعيل الكورسات للطلاب</p>
                </div>
                <button
                    onClick={loadTransactions}
                    className="flex justify-center items-center gap-2 bg-white border border-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors shadow-sm font-semibold text-sm"
                >
                    <RefreshCw className="w-4 h-4" />
                    تحديث
                </button>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-right text-sm">
                        <thead className="bg-gray-50 border-b border-gray-100 text-gray-600 font-bold">
                            <tr>
                                <th className="py-4 px-6">الطالب</th>
                                <th className="py-4 px-6">الكورس (القيمة)</th>
                                <th className="py-4 px-6">طريقة الدفع</th>
                                <th className="py-4 px-6 text-center">الإثبات / الإيصال</th>
                                <th className="py-4 px-6">الحالة والتاريخ</th>
                                <th className="py-4 px-6 text-center">الإجراء</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {transactions.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="py-8 text-center text-gray-500">لا توجد أي عمليات دفع مسجلة حتى الآن</td>
                                </tr>
                            ) : transactions.map(txn => (
                                <tr key={txn.id} className="hover:bg-gray-50/50 transition-colors">
                                    <td className="py-4 px-6">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold shrink-0">
                                                {txn.user?.full_name?.charAt(0) || "؟"}
                                            </div>
                                            <div>
                                                <div className="font-bold text-gray-900">{txn.user?.full_name || "اسم غير معروف"}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="py-4 px-6">
                                        <div className="font-bold text-gray-900 line-clamp-1" title={txn.course?.title}>{txn.course?.title || "كورس محذوف"}</div>
                                        <div className="text-xs text-green-600 font-semibold mt-0.5">{txn.amount} {txn.currency}</div>
                                    </td>
                                    <td className="py-4 px-6">
                                        <div className="flex items-center gap-1.5">
                                            <span className={`w-2 h-2 rounded-full ${txn.payment_method?.type === 'manual' ? 'bg-orange-400' : 'bg-purple-400'}`}></span>
                                            <span className="font-medium text-gray-700">{txn.payment_method?.title || "طريقة محذوفة"}</span>
                                        </div>
                                    </td>
                                    <td className="py-4 px-6 text-center">
                                        {txn.receipt_url ? (
                                            <div className="inline-flex items-center justify-center">
                                                <a
                                                    href={txn.receipt_url}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="inline-flex items-center gap-1.5 text-xs bg-blue-50 text-blue-600 px-3 py-1.5 rounded-lg font-bold hover:bg-blue-100 transition-colors"
                                                >
                                                    عرض الإيصال <ExternalLink className="w-3.5 h-3.5" />
                                                </a>
                                            </div>
                                        ) : (
                                            <span className="text-xs text-gray-400">—</span>
                                        )}
                                    </td>
                                    <td className="py-4 px-6">
                                        <div className="flex flex-col gap-1">
                                            {txn.status === 'pending' && <span className="inline-flex items-center gap-1 w-max px-2.5 py-1 rounded-md text-xs font-bold bg-orange-50 text-orange-600"><Clock className="w-3.5 h-3.5" /> قيد المراجعة</span>}
                                            {txn.status === 'approved' && <span className="inline-flex items-center gap-1 w-max px-2.5 py-1 rounded-md text-xs font-bold bg-green-50 text-green-600"><CheckCircle className="w-3.5 h-3.5" /> تم القبول</span>}
                                            {txn.status === 'rejected' && <span className="inline-flex items-center gap-1 w-max px-2.5 py-1 rounded-md text-xs font-bold bg-red-50 text-red-600"><XCircle className="w-3.5 h-3.5" /> مرفوض</span>}

                                            <span className="text-[11px] text-gray-400" dir="ltr">{new Date(txn.created_at).toLocaleString("ar", { dateStyle: 'short', timeStyle: 'short' })}</span>
                                        </div>
                                    </td>
                                    <td className="py-4 px-6 text-center">
                                        {txn.status === 'pending' ? (
                                            <div className="flex items-center justify-center gap-2">
                                                <button
                                                    onClick={() => handleAction(txn, 'approved')}
                                                    disabled={processingId === txn.id}
                                                    className="w-8 h-8 rounded-lg flex items-center justify-center bg-green-50 text-green-600 hover:bg-green-100 transition-colors disabled:opacity-50"
                                                    title="قبول واشتراك"
                                                >
                                                    {processingId === txn.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-5 h-5" />}
                                                </button>
                                                <button
                                                    onClick={() => handleAction(txn, 'rejected')}
                                                    disabled={processingId === txn.id}
                                                    className="w-8 h-8 rounded-lg flex items-center justify-center bg-red-50 text-red-600 hover:bg-red-100 transition-colors disabled:opacity-50"
                                                    title="رفض الإيصال"
                                                >
                                                    {processingId === txn.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <XCircle className="w-5 h-5" />}
                                                </button>
                                            </div>
                                        ) : (
                                            <span className="text-xs text-gray-400 font-bold">تم الإجراء</span>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
