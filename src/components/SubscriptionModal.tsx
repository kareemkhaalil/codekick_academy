"use client";

import { useState, useEffect } from "react";
import { X, Upload, CheckCircle2, Loader2, AlertCircle, Info, CreditCard, Landmark, Phone } from "lucide-react";
import { Package, requestPackageEnrollment, getPaymentMethods, PaymentMethod } from "@/lib/packages_api";
import { getUploadSignature } from "@/app/actions/cloudinary";

interface SubscriptionModalProps {
    pkg: Package;
    userId: string;
    onClose: () => void;
    onSuccess: () => void;
}

export default function SubscriptionModal({ pkg, userId, onClose, onSuccess }: SubscriptionModalProps) {
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Form Stats
    const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
    const [loadingMethods, setLoadingMethods] = useState(true);
    const [selectedMethodId, setSelectedMethodId] = useState<string>("");
    const [receiptUrl, setReceiptUrl] = useState("");
    const [notes, setNotes] = useState("");
    const [uploading, setUploading] = useState(false);

    useEffect(() => {
        const loadMethods = async () => {
            try {
                const data = await getPaymentMethods(true);
                setPaymentMethods(data);
                if (data.length > 0) setSelectedMethodId(data[0].id);
            } catch (err) {
                console.error("Failed to load payment methods", err);
            } finally {
                setLoadingMethods(false);
            }
        };
        loadMethods();
    }, []);

    const selectedMethod = paymentMethods.find(m => m.id === selectedMethodId);

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploading(true);
        setError(null);

        try {
            const { timestamp, signature } = await getUploadSignature();
            const formData = new FormData();
            formData.append("file", file);
            formData.append("api_key", process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY || "");
            formData.append("timestamp", timestamp.toString());
            formData.append("signature", signature);
            formData.append("folder", "enrollment_receipts");

            const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
            const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
                method: "POST",
                body: formData,
            });

            const data = await res.json();
            if (data.secure_url) {
                setReceiptUrl(data.secure_url);
            } else {
                throw new Error("Upload failed");
            }
        } catch (err) {
            setError("حدث خطأ أثناء رفع الصورة. يرجى المحاولة مرة أخرى.");
        } finally {
            setUploading(false);
        }
    };

    const handleSubmit = async () => {
        setLoading(true);
        setError(null);

        try {
            const { error: submitError } = await requestPackageEnrollment({
                student_id: userId,
                package_id: pkg.id,
                payment_method: selectedMethod?.title || "Unknown",
                receipt_url: receiptUrl || undefined,
                amount_paid: pkg.price,
                notes: notes || undefined,
            });

            if (submitError) throw submitError;

            setSuccess(true);
            setTimeout(() => {
                onSuccess();
                onClose();
            }, 3000);
        } catch (err) {
            setError("حدث خطأ أثناء إرسال الطلب. يرجى المحاولة مرة أخرى.");
        } finally {
            setLoading(false);
        }
    };

    if (success) {
        return (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#121f3e]/60 backdrop-blur-sm animate-in fade-in duration-300">
                <div className="bg-white rounded-3xl p-10 max-w-sm w-full text-center space-y-4 shadow-2xl">
                    <CheckCircle2 className="w-20 h-20 text-[#00833e] mx-auto animate-bounce" />
                    <h2 className="text-2xl font-black text-[#121f3e]">شكراً لك!</h2>
                    <p className="text-gray-500">تم إرسال طلب اشتراكك بنجاح. سيقوم فريقنا بمراجعته وتفعيل حسابك في أقرب وقت.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#121f3e]/80 backdrop-blur-md overflow-y-auto pt-20 pb-10" dir="rtl">
            <div className="bg-white rounded-[2.5rem] w-full max-w-2xl shadow-2xl relative animate-in zoom-in-95 duration-300">
                {/* Close */}
                <button onClick={onClose} className="absolute top-6 left-6 p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-all z-10">
                    <X className="w-6 h-6" />
                </button>

                <div className="p-8 md:p-12">
                    {/* Header */}
                    <div className="space-y-2 mb-10">
                        <div className="inline-block bg-[#00833e]/10 text-[#00833e] px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-wider">
                            طلب اشتراك جديد
                        </div>
                        <h2 className="text-3xl font-black text-[#121f3e]">باقة {pkg.title}</h2>
                        <p className="text-gray-500">أكمل الخطوات التالية لتفعيل اشتراكك والبدء في التعلم</p>
                    </div>

                    {error && (
                        <div className="mb-8 p-4 bg-red-50 border border-red-100 rounded-2xl flex items-center gap-3 text-red-600 text-sm">
                            <AlertCircle className="w-5 h-5 shrink-0" />
                            {error}
                        </div>
                    )}

                    <div className="space-y-8">
                        {/* Step 1: Payment Method */}
                        <div className="space-y-4">
                            <label className="text-sm font-black text-[#121f3e] flex items-center gap-2">
                                <Landmark className="w-4 h-4 text-[#00833e]" />
                                اختر طريقة الدفع
                            </label>

                            {loadingMethods ? (
                                <div className="flex items-center gap-2 text-gray-400 text-sm">
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    جاري تحميل طرق الدفع...
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    {paymentMethods.map(method => (
                                        <button
                                            key={method.id}
                                            onClick={() => setSelectedMethodId(method.id)}
                                            className={`flex items-center gap-4 p-4 rounded-2xl border-2 transition-all text-right ${selectedMethodId === method.id
                                                ? "border-[#00833e] bg-[#00833e]/5 shadow-md"
                                                : "border-gray-100 bg-gray-50 hover:bg-white hover:border-gray-200"
                                                }`}
                                        >
                                            <div className={`p-2 rounded-xl ${selectedMethodId === method.id ? "bg-[#00833e] text-white" : "bg-white text-gray-400"}`}>
                                                {method.title.includes('كاش') ? <Phone className="w-5 h-5" /> : <CreditCard className="w-5 h-5" />}
                                            </div>
                                            <div className="flex-1">
                                                <div className="font-black text-sm text-[#121f3e]">{method.title}</div>
                                                {method.description && <div className="text-[10px] text-gray-400">{method.description}</div>}
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Payment Instructions */}
                        {selectedMethod && (
                            <div className="p-6 bg-[#121f3e]/5 border border-[#121f3e]/10 rounded-3xl space-y-3 animate-in fade-in slide-in-from-top-4">
                                <div className="flex items-center gap-2 text-xs font-black text-[#121f3e]">
                                    <Info className="w-4 h-4 text-[#00833e]" />
                                    تعليمات الدفع:
                                </div>
                                <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-wrap">
                                    {selectedMethod.instructions}
                                </p>
                                <div className="flex items-center justify-between pt-2 border-t border-[#121f3e]/10">
                                    <span className="text-xs font-bold text-gray-400">المبلغ المستحق:</span>
                                    <span className="text-lg font-black text-[#00833e]">{pkg.price} {pkg.currency}</span>
                                </div>
                            </div>
                        )}

                        {/* Step 2: Confirmation UI */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                            {/* Receipt Upload */}
                            <div className="space-y-4">
                                <label className="text-sm font-black text-[#121f3e] flex items-center gap-2">
                                    <Upload className="w-4 h-4 text-[#00833e]" />
                                    صورة الإيصال (اختياري)
                                </label>
                                <div className="relative group">
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={handleFileUpload}
                                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                        disabled={uploading}
                                    />
                                    <div className={`h-32 border-2 border-dashed rounded-3xl flex flex-col items-center justify-center gap-2 transition-all ${receiptUrl
                                        ? "border-[#00833e] bg-[#00833e]/5"
                                        : uploading
                                            ? "border-gray-200 bg-gray-50"
                                            : "border-gray-200 bg-gray-50 group-hover:bg-white group-hover:border-[#00833e]/50"
                                        }`}>
                                        {uploading ? (
                                            <Loader2 className="w-8 h-8 text-[#00833e] animate-spin" />
                                        ) : receiptUrl ? (
                                            <>
                                                <div className="w-12 h-12 bg-[#00833e] rounded-full flex items-center justify-center shadow-lg">
                                                    <CheckCircle2 className="w-7 h-7 text-white" />
                                                </div>
                                                <span className="text-xs font-black text-[#00833e]">تم الرفع بنجاح!</span>
                                            </>
                                        ) : (
                                            <>
                                                <Upload className="w-8 h-8 text-gray-300 group-hover:text-[#00833e] transition-colors" />
                                                <span className="text-[10px] font-bold text-gray-400 group-hover:text-gray-600">اضغط لرفع الصورة</span>
                                            </>
                                        )}
                                    </div>
                                    {receiptUrl && (
                                        <button
                                            onClick={() => setReceiptUrl("")}
                                            className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform z-20"
                                        >
                                            <X className="w-3 h-3" />
                                        </button>
                                    )}
                                </div>
                            </div>

                            {/* Additional Info */}
                            <div className="space-y-4">
                                <label className="text-sm font-black text-[#121f3e]">ملاحظات إضافية</label>
                                <textarea
                                    value={notes}
                                    onChange={(e) => setNotes(e.target.value)}
                                    rows={4}
                                    placeholder="مثلاً: رقم الهاتف المستخدم للتحويل..."
                                    className="w-full bg-gray-50 border-2 border-gray-100 rounded-3xl p-4 text-sm focus:bg-white focus:border-[#00833e] outline-none transition-all resize-none"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Footer / Action */}
                    <div className="mt-12 flex flex-col gap-4">
                        <button
                            onClick={handleSubmit}
                            disabled={loading || uploading || !selectedMethodId}
                            className="w-full bg-[#00833e] hover:bg-[#006f34] text-white py-5 rounded-2xl font-black text-lg transition-all shadow-xl shadow-[#00833e]/30 disabled:opacity-50 disabled:shadow-none flex items-center justify-center gap-3"
                        >
                            {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : "تأكيد وإرسال الطلب"}
                        </button>
                        <p className="text-[10px] text-gray-400 text-center leading-relaxed">
                            بالنقر على "تأكيد وإرسال"، أنت توافق على شروط الخدمة. سيتم تفعيل حسابك بمجرد مراجعة طلبك من قبل المشرفين.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
