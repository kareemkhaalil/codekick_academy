"use client";

import { useState, useEffect } from "react";
import { getPaymentMethods, upsertPaymentMethod, deletePaymentMethod, PaymentMethod } from "@/lib/api";
import { Plus, Edit2, Trash2, Save, X, Loader2, CreditCard, Landmark } from "lucide-react";
import Link from "next/link";
import { getMediaUrl } from "@/lib/utils";

export default function PaymentSettingsPage() {
    const [methods, setMethods] = useState<PaymentMethod[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [editing, setEditing] = useState<Partial<PaymentMethod> | null>(null);

    useEffect(() => {
        loadMethods();
    }, []);

    const loadMethods = async () => {
        setLoading(true);
        const data = await getPaymentMethods();
        setMethods(data);
        setLoading(false);
    };

    const handleSave = async () => {
        if (!editing?.title || !editing?.type) return alert("الرجاء إدخال اسم الطريقة ونوعها.");
        setSaving(true);
        const { error } = await upsertPaymentMethod(editing as Partial<PaymentMethod>);
        setSaving(false);
        if (error) {
            console.error(error);
            alert("حدث خطأ أثناء الحفظ.");
        } else {
            setEditing(null);
            loadMethods();
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm("هل أنت متأكد من حذف طريقة الدفع هذه؟")) return;
        const { error } = await deletePaymentMethod(id);
        if (error) {
            console.error(error);
            alert("حدث خطأ أثناء الحذف.");
        } else {
            loadMethods();
        }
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
                    <h1 className="text-2xl font-bold text-gray-900">طرق وبوابات الدفع</h1>
                    <p className="text-sm text-gray-500 mt-1">أضف وتحكم في وسائل الدفع الآلية (Gateways) واليدوية (InstaPay/البنوك)</p>
                </div>
                <button
                    onClick={() => setEditing({ type: 'manual', is_active: true, display_order: 0 })}
                    className="flex items-center gap-2 bg-[#194685] text-white px-4 py-2 rounded-lg hover:bg-blue-800 transition-colors shadow-sm font-semibold text-sm"
                >
                    <Plus className="w-4 h-4" />
                    إضافة طريقة دفع
                </button>
            </div>

            {settingsWarning()}

            {editing ? (
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 animate-in fade-in slide-in-from-bottom-4">
                    <h2 className="text-lg font-bold text-gray-900 border-b border-gray-100 pb-4 mb-4">
                        {editing.id ? "تعديل طريقة الدفع" : "إضافة طريقة دفع جديدة"}
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">نوع الدفع</label>
                            <select
                                value={editing.type || 'manual'}
                                onChange={(e) => setEditing({ ...editing, type: e.target.value as any })}
                                className="w-full border-gray-200 rounded-lg p-2.5 focus:ring-2 focus:ring-[#194685] outline-none"
                            >
                                <option value="manual">يدوي (تحويل بنكي، InstaPay، محافظ ذكية)</option>
                                <option value="gateway">بوابة دفع إلكترونية (آلية مثل Paymob)</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">اسم الطريقة (يظهر للطالب)</label>
                            <input
                                type="text"
                                value={editing.title || ""}
                                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                                placeholder="مثال: الدفع عبر انستاباي InstaPay"
                                className="w-full border border-gray-200 rounded-lg p-2.5 focus:ring-2 focus:ring-[#194685] outline-none"
                            />
                        </div>

                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-700 mb-1">وصف قصير (اختياري)</label>
                            <input
                                type="text"
                                value={editing.description || ""}
                                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                                placeholder="مثال: خصم 5% عند الدفع كاش"
                                className="w-full border border-gray-200 rounded-lg p-2.5 outline-none"
                            />
                        </div>

                        {editing.type === 'manual' && (
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-1">تعليمات التحويل اليدوي للطالب</label>
                                <textarea
                                    value={editing.instructions || ""}
                                    onChange={(e) => setEditing({ ...editing, instructions: e.target.value })}
                                    rows={4}
                                    placeholder="مثال: قم بتحويل المبلغ إلى رقم المحفظة 010XXXXXXX ثم قم بتصوير شاشة التحويل وإرفاقها هنا..."
                                    className="w-full border border-gray-200 rounded-lg p-2.5 focus:ring-2 focus:ring-[#194685] outline-none"
                                />
                            </div>
                        )}

                        {editing.type === 'gateway' && (
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-1">مزود البوابة</label>
                                <select
                                    value={editing.gateway_provider || "paymob"}
                                    onChange={(e) => setEditing({ ...editing, gateway_provider: e.target.value })}
                                    className="w-full border border-gray-200 rounded-lg p-2.5 focus:ring-2 focus:ring-[#194685] outline-none"
                                >
                                    <option value="paymob">Paymob</option>
                                    <option value="stripe">Stripe</option>
                                    <option value="paypal">PayPal</option>
                                </select>
                                <p className="text-xs text-gray-500 mt-2">
                                    لإضافة مفاتيح الربط (API Keys) الخاصة بـ {editing.gateway_provider || "paymob"}، استخدم ملف `.env.local` في السيرفر لأمان أكثر. سنحتاج لإنشاء ربط برمجي (Webhook) لكل بوابة لاحقاً في ملفات الـ API.
                                </p>
                            </div>
                        )}

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">رابط صورة/شعار الطريقة (اختياري)</label>
                            <input
                                type="text"
                                value={editing.image_url || ""}
                                onChange={(e) => setEditing({ ...editing, image_url: e.target.value })}
                                placeholder="https://..."
                                className="w-full border border-gray-200 rounded-lg p-2.5 outline-none text-left"
                                dir="ltr"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">ترتيب الظهور للطالب</label>
                            <input
                                type="number"
                                value={editing.display_order || 0}
                                onChange={(e) => setEditing({ ...editing, display_order: parseInt(e.target.value) || 0 })}
                                className="w-full border border-gray-200 rounded-lg p-2.5 outline-none"
                            />
                        </div>

                        <div className="md:col-span-2 flex items-center gap-3 bg-gray-50 p-4 rounded-lg border border-gray-200">
                            <input
                                type="checkbox"
                                id="isActive"
                                checked={editing.is_active}
                                onChange={(e) => setEditing({ ...editing, is_active: e.target.checked })}
                                className="w-5 h-5 text-[#194685] rounded border-gray-300 focus:ring-[#194685]"
                            />
                            <label htmlFor="isActive" className="text-sm font-bold text-gray-900 cursor-pointer">
                                تفعيل هذه الطريقة للطلاب
                            </label>
                            <p className="text-xs text-gray-500 mr-2">عند التعطيل، لن تظهر هذه الطريقة في شاشة الـ Checkout.</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3 mt-8 border-t border-gray-100 pt-6">
                        <button
                            onClick={handleSave}
                            disabled={saving}
                            className="flex items-center gap-2 bg-[#194685] text-white px-6 py-2.5 rounded-lg font-bold hover:bg-blue-800 transition-colors disabled:opacity-50"
                        >
                            {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                            حفظ الطريقة
                        </button>
                        <button
                            onClick={() => setEditing(null)}
                            disabled={saving}
                            className="flex items-center gap-2 bg-gray-100 text-gray-700 px-6 py-2.5 rounded-lg font-bold hover:bg-gray-200 transition-colors"
                        >
                            <X className="w-5 h-5" />
                            إلغاء
                        </button>
                    </div>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {methods.length === 0 ? (
                        <div className="col-span-full bg-white rounded-xl border border-gray-100 shadow-sm p-12 text-center">
                            <CreditCard className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                            <h3 className="text-lg font-bold text-gray-900 mb-2">لا توجد طرق دفع مسجلة</h3>
                            <p className="text-gray-500 text-sm mb-6">قم بإضافة طرق دفع يدوية أو بوابات إلكترونية لتسهيل اشتراك الطلاب.</p>
                            <button
                                onClick={() => setEditing({ type: 'manual', is_active: true, display_order: 0 })}
                                className="inline-flex items-center gap-2 bg-[#194685] text-white px-6 py-2.5 rounded-lg hover:bg-blue-800 transition-colors font-bold text-sm"
                            >
                                <Plus className="w-4 h-4" />
                                إضافة أول طريقة دفع
                            </button>
                        </div>
                    ) : (
                        methods.map((method) => (
                            <div key={method.id} className={`bg-white rounded-xl shadow-sm border ${method.is_active ? 'border-gray-200' : 'border-gray-200 opacity-60'} overflow-hidden relative group`}>
                                {!method.is_active && (
                                    <div className="absolute top-4 left-4 bg-gray-100 text-gray-500 text-xs font-bold px-2 py-1 rounded">معطلة</div>
                                )}
                                <div className="p-6">
                                    <div className="flex items-center gap-4 mb-4">
                                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${method.type === 'gateway' ? 'bg-purple-100 text-purple-600' : 'bg-green-100 text-green-600'}`}>
                                            {method.image_url ? (
                                                <img src={getMediaUrl(method.image_url)} alt={method.title} className="w-full h-full object-cover rounded-xl" />
                                            ) : method.type === 'gateway' ? <CreditCard className="w-6 h-6" /> : <Landmark className="w-6 h-6" />}
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-gray-900 text-lg">{method.title}</h3>
                                            <span className="text-xs font-medium text-gray-500 block">
                                                {method.type === 'gateway' ? `بوابة آلية (${method.gateway_provider})` : 'تحويل يدوي وتأكيد للإدارة'}
                                            </span>
                                        </div>
                                    </div>
                                    <p className="text-sm text-gray-600 line-clamp-2 h-10 mb-4">{method.description || 'لا يوجد وصف مضاف.'}</p>

                                    <div className="flex items-center gap-2 mt-4 pt-4 border-t border-gray-100">
                                        <button
                                            onClick={() => setEditing(method)}
                                            className="flex-1 flex justify-center items-center gap-2 bg-blue-50 text-blue-600 hover:bg-blue-100 px-3 py-2 rounded-lg font-bold text-sm transition-colors"
                                        >
                                            <Edit2 className="w-4 h-4" /> تعديل
                                        </button>
                                        <button
                                            onClick={() => handleDelete(method.id)}
                                            className="flex justify-center items-center p-2 bg-red-50 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                                            title="حذف"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            )}
        </div>
    );
}

function settingsWarning() {
    return (
        <div className="bg-yellow-50 border-r-4 border-yellow-400 p-4 rounded-lg my-4 flex items-start gap-3 text-sm text-yellow-800">
            <div className="font-bold mt-0.5 whitespace-nowrap">ملاحظة بشأن الـ API:</div>
            <p>
                تم تمكين هذه الشاشة لحفظ وتنسيق طرق الدفع ديناميكياً لتظهر للطلاب.
                أما بالنسبة لبوابات الدفع الإلكترونية (مثل Paymob)، ستحتاج لإدخال الأرقام السرية
                الخاصة بك (API Keys) في السيرفر وتجهيز عنوان الاستقبال (Webhook) برمجياً.
                استخدم خيار "يدوي" (Manual) للتحويلات البنكية أو المحافظ أو انستاباي وهي لا تحتاج لأي ربط برمجي!
            </p>
        </div>
    );
}
