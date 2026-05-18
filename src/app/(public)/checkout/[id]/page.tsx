"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import {
    getCourseById,
    getPaymentMethods,
    createTransaction,
    getUserEnrollments,
    Course,
    PaymentMethod
} from "@/lib/api";
import { Loader2, ShieldCheck, CreditCard, ChevronRight, Upload, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { getMediaUrl } from "@/lib/utils";

export default function CheckoutPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const router = useRouter();

    const [user, setUser] = useState<any>(null);
    const [course, setCourse] = useState<Course | null>(null);
    const [methods, setMethods] = useState<PaymentMethod[]>([]);

    const [loading, setLoading] = useState(true);
    const [selectedMethodId, setSelectedMethodId] = useState<string>("");

    // Manual Payment fields
    const [receiptUrl, setReceiptUrl] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [success, setSuccess] = useState(false);

    useEffect(() => {
        loadData();
    }, [id]);

    const loadData = async () => {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
            router.push(`/login?redirect=/checkout/${id}`);
            return;
        }
        setUser(user);

        // Check if already enrolled
        const enrollments = await getUserEnrollments(user.id);
        const isEnrolled = enrollments.some(e => e.course_id === id);
        if (isEnrolled) {
            router.push(`/dashboard`); // Or learn room later
            return;
        }

        const [cData, mData] = await Promise.all([
            getCourseById(id),
            getPaymentMethods(true) // active only
        ]);

        if (!cData) {
            router.push("/courses");
            return;
        }

        setCourse(cData);
        setMethods(mData);

        if (mData.length > 0) {
            setSelectedMethodId(mData[0].id);
        }

        setLoading(false);
    };

    const handleCheckout = async () => {
        const method = methods.find(m => m.id === selectedMethodId);
        if (!method) return;

        if (method.type === 'manual' && !receiptUrl.trim()) {
            // Optional now, but we can set it to a default or leave it empty in DB
            console.log("No receipt URL provided, continuing anyway.");
        }

        if (method.type === 'gateway') {
            alert(`سيتم توجيهك إلى بوابة ${method.gateway_provider} قريباً! (قيد التطوير)`);
            return;
        }

        setSubmitting(true);
        // Create manual transaction
        const { error } = await createTransaction({
            user_id: user.id,
            course_id: course!.id,
            payment_method_id: method.id,
            amount: course!.price || 0,
            currency: course!.currency || "EGP",
            receipt_url: receiptUrl,
            status: 'pending' // pending manual review
        });

        setSubmitting(false);

        if (error) {
            console.error(error);
            alert("حدث خطأ أثناء تسجيل الدفع.");
        } else {
            setSuccess(true);
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center min-h-screen">
                <Loader2 className="w-10 h-10 animate-spin text-[#194685]" />
            </div>
        );
    }

    if (success) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[70vh] text-center p-6 space-y-4" dir="rtl">
                <CheckCircle2 className="w-20 h-20 text-green-500 mb-4" />
                <h1 className="text-3xl font-black text-gray-900">تم استلام طلبك بنجاح!</h1>
                <p className="text-gray-500 max-w-md mx-auto">
                    لقد قمنا بتسجيل حوالتك اليدوية وسيتم مراجعتها من قبل الإدارة. بمجرد التأكد من التحويل سيتم تفعيل الكورس فوراً في حسابك.
                </p>
                <Link
                    href="/dashboard"
                    className="mt-6 inline-block bg-[#194685] text-white px-8 py-3 rounded-xl font-bold hover:bg-blue-800 transition-all"
                >
                    العودة للوحة التحكم
                </Link>
            </div>
        );
    }

    if (!course) return null;

    const selectedMethod = methods.find(m => m.id === selectedMethodId);

    return (
        <div className="min-h-screen bg-gray-50 pt-10 pb-20" dir="rtl">
            <div className="container mx-auto px-4 max-w-5xl">

                <Link href={`/courses/${course.slug}`} className="text-sm text-gray-400 hover:text-gray-600 flex items-center gap-1 mb-6">
                    <ChevronRight className="w-4 h-4" /> العودة لتفاصيل الكورس
                </Link>

                <div className="flex items-center gap-3 mb-8">
                    <div className="w-12 h-12 rounded-xl bg-[#194685] flex items-center justify-center text-white">
                        <ShieldCheck className="w-6 h-6" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-black text-gray-900">إتمام الشراء والدفع الآمن</h1>
                        <p className="text-gray-500 text-sm">اختر طريقة الدفع المناسبة لك لإتمام اشتراكك</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 relative items-start">

                    {/* Left: Course Summary (Sticky) */}
                    <div className="lg:col-span-1 border border-gray-100 bg-white rounded-2xl p-6 shadow-sm sticky top-24 order-2 lg:order-1">
                        <h2 className="text-lg font-bold text-gray-900 border-b border-gray-100 pb-4 mb-4">ملخص الطلب</h2>

                        <div className="flex gap-4 mb-6">
                            {course.thumbnail_url ? (
                                <img src={getMediaUrl(course.thumbnail_url)} alt={course.title} className="w-20 h-16 object-cover rounded-lg shrink-0" />
                            ) : (
                                <div className="w-20 h-16 bg-gray-100 rounded-lg shrink-0 flex items-center justify-center">
                                    <CreditCard className="w-6 h-6 text-gray-300" />
                                </div>
                            )}
                            <div>
                                <h3 className="font-bold text-gray-800 text-sm line-clamp-2">{course.title}</h3>
                                <p className="text-xs text-gray-500 mt-1">{course.instructor_name || "منصة التعلم"}</p>
                            </div>
                        </div>

                        <div className="flex justify-between text-sm text-gray-600 mb-3">
                            <span>السعر الأساسي</span>
                            <span className="line-through">{course.original_price} {course.currency}</span>
                        </div>

                        <div className="flex justify-between items-center text-lg font-black text-green-600 border-t border-gray-100 pt-4">
                            <span>الإجمالي للدفع</span>
                            <span>{course.price === 0 ? "مجانًا" : `${course.price} ${course.currency}`}</span>
                        </div>
                    </div>

                    {/* Right: Payment Methods Selection */}
                    <div className="lg:col-span-2 space-y-6 order-1 lg:order-2">
                        {methods.length === 0 ? (
                            <div className="bg-white rounded-2xl p-8 border border-gray-100 text-center shadow-sm">
                                <CreditCard className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                                <h3 className="font-bold text-gray-900 text-lg">عذراً، الدفع غير متاح حالياً</h3>
                                <p className="text-gray-500 text-sm">لا توجد طرق دفع مفعلة في الوقت الحالي. يرجى التواصل مع الإدارة.</p>
                            </div>
                        ) : (
                            <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
                                <h2 className="text-xl font-bold text-gray-900 mb-6">اختر طريقة الدفع</h2>
                                <div className="space-y-4">
                                    {methods.map(method => (
                                        <label
                                            key={method.id}
                                            className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all ${selectedMethodId === method.id ? "border-[#194685] bg-blue-50/30" : "border-gray-100 hover:border-blue-100"}`}
                                        >
                                            <input
                                                type="radio"
                                                name="payment_method"
                                                value={method.id}
                                                checked={selectedMethodId === method.id}
                                                onChange={() => setSelectedMethodId(method.id)}
                                                className="w-5 h-5 text-[#194685] focus:ring-[#194685]"
                                            />
                                            {method.image_url ? (
                                                <img src={getMediaUrl(method.image_url)} alt={method.title} className="w-12 h-8 object-contain shrink-0 rounded" />
                                            ) : (
                                                <CreditCard className="w-8 h-8 text-gray-400 shrink-0" />
                                            )}
                                            <div className="flex-1">
                                                <div className="font-bold text-gray-900">{method.title}</div>
                                                {method.description && <div className="text-xs text-gray-500 mt-0.5">{method.description}</div>}
                                            </div>
                                        </label>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Selected Method Actions */}
                        {selectedMethod && (
                            <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm animate-in fade-in">
                                {selectedMethod.type === 'manual' ? (
                                    <div className="space-y-6">
                                        <div className="bg-gray-50 p-5 rounded-xl border border-gray-200">
                                            <h4 className="font-bold text-gray-800 mb-2">تعليمات الدفع:</h4>
                                            <p className="text-sm text-gray-600 whitespace-pre-wrap leading-relaxed">
                                                {selectedMethod.instructions || "لا توجد تعليمات."}
                                            </p>
                                        </div>

                                        <div>
                                            <label className="block text-sm font-bold text-gray-900 mb-2">
                                                أدخل رابط المستند / صورة الإيصال لإثبات الدفع <span className="text-gray-400 font-normal text-xs">(اختياري)</span>
                                            </label>
                                            <div className="flex relative">
                                                <Upload className="w-5 h-5 text-gray-400 absolute right-4 top-1/2 -translate-y-1/2" />
                                                <input
                                                    type="url"
                                                    value={receiptUrl}
                                                    onChange={e => setReceiptUrl(e.target.value)}
                                                    placeholder="مثال: https://imgur.com/... أو رابط درايف للصورة"
                                                    className="w-full bg-gray-50 border border-gray-200 rounded-xl py-3 pr-12 pl-4 focus:outline-none focus:ring-2 focus:ring-[#194685] text-left"
                                                    dir="ltr"
                                                />
                                            </div>
                                            <p className="text-xs text-gray-500 mt-2">قم برفع الصورة على خدمات مثل Imgur أو Google Drive (تأكد من إتاحة الرابط) والصقه هنا.</p>
                                        </div>

                                        <button
                                            onClick={handleCheckout}
                                            disabled={submitting}
                                            className="w-full bg-[#194685] hover:bg-blue-800 text-white font-bold py-4 rounded-xl shadow-md transition-all flex justify-center items-center gap-2 disabled:opacity-50"
                                        >
                                            {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <ShieldCheck className="w-5 h-5" />}
                                            تأكيد الدفع وإرسال الإيصال
                                        </button>
                                    </div>
                                ) : (
                                    <div className="space-y-6 text-center py-4">
                                        <p className="text-sm text-gray-600">سيتم تحويلك إلى صفحة مؤمنة بالكامل لإتمام عملية الدفع بخطوات بسيطة.</p>
                                        <button
                                            onClick={handleCheckout}
                                            disabled={submitting}
                                            className="w-full bg-[#194685] hover:bg-blue-800 text-white font-bold py-4 rounded-xl shadow-md transition-all flex justify-center items-center gap-2"
                                        >
                                            <CreditCard className="w-5 h-5" />
                                            متابعة الدفع ({course.price === 0 ? "مجانًا" : `${course.price} ${course.currency}`})
                                        </button>
                                        <div className="flex items-center justify-center gap-2 text-xs text-gray-400">
                                            <ShieldCheck className="w-3.5 h-3.5" /> مدفوعاتك مشفرة ومؤمنة تماماً
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>

            </div>
        </div>
    );
}
