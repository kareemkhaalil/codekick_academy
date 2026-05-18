"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Star, Zap, Shield, ChevronDown, ChevronUp, Loader2, PackageSearch } from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";
import { Package, getPackages } from "@/lib/packages_api";
import { createClient } from "@/lib/supabase/client";
import SubscriptionModal from "@/components/SubscriptionModal";

export default function PackagesPage() {
    const router = useRouter();
    const theme = useTheme();
    const [packages, setPackages] = useState<Package[]>([]);
    const [loading, setLoading] = useState(true);
    const [userId, setUserId] = useState<string | null>(null);
    const [selectedPkg, setSelectedPkg] = useState<Package | null>(null);
    const [faqOpen, setFaqOpen] = useState<number | null>(null);
    const [yearly, setYearly] = useState(false); // In dynamic mode, we might just show the defined price

    useEffect(() => {
        if (theme.modulePackagesEnabled === false) {
            router.push("/");
            return;
        }

        const load = async () => {
            const supabase = createClient();
            const { data: { user } } = await supabase.auth.getUser();
            if (user) setUserId(user.id);

            const pkgs = await getPackages(true); // Get active packages only
            setPackages(pkgs);
            setLoading(false);
        };
        load();
    }, []);

    const faqs = [
        { q: "هل يمكنني تغيير الباقة لاحقًا؟", a: "نعم، يمكنك الترقية أو تخفيض الباقة في أي وقت من إعدادات حسابك." },
        { q: "هل هناك فترة تجريبية مجانية؟", a: "نوفر فترة تجريبية مجانية لمدة 7 أيام لباقة المبتدئين، بدون الحاجة لبيانات الدفع." },
        { q: "ما طرق الدفع المتاحة؟", a: "نقبل البطاقات الائتمانية، الفيزا، ماستركارد، المحافظ الإلكترونية، والتحويل البنكي." },
        { q: "هل يمكن للطفل الوصول من أي جهاز؟", a: "نعم، المنصة تعمل على الحاسوب والموبايل والتابلت بدون تحميل أي تطبيق إضافي." },
    ];

    return (
        <div dir="rtl" className="min-h-screen bg-[#f5f8f9]">
            {/* ─── Hero ─── */}
            <section className="bg-[#121f3e] py-20 text-center relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-[#00833e]/10 to-transparent" />
                <div className="max-w-4xl mx-auto px-4 relative z-10 space-y-6">
                    <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 text-white px-5 py-2 rounded-full text-sm font-bold">
                        <Zap className="w-4 h-4 text-[#ffc94d]" />
                        اختر الباقة المناسبة لطفلك
                    </div>
                    <h1 className="text-4xl md:text-5xl font-black text-white leading-tight">
                        باقات CodeKick Academy<br />
                        <span className="text-[#00833e]">للتعلم بلا حدود</span>
                    </h1>
                    <p className="text-white/60 text-lg max-w-2xl mx-auto">
                        اختر الباقة التي تناسب طفلك وابدأ رحلة التعليم الممتعة والمثمرة اليوم.
                    </p>
                </div>
            </section>

            {/* ─── Packages Grid ─── */}
            <section className="py-16 px-4">
                <div className="max-w-6xl mx-auto">
                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-20 text-gray-400 gap-4">
                            <Loader2 className="w-10 h-10 animate-spin text-[#00833e]" />
                            <p className="font-bold">جاري تحميل الباقات المتاحة...</p>
                        </div>
                    ) : packages.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-20 text-center bg-white rounded-3xl border border-gray-100 shadow-sm">
                            <PackageSearch className="w-16 h-16 text-gray-200 mb-4" />
                            <h3 className="text-xl font-black text-[#121f3e]">لا توجد باقات متاحة حالياً</h3>
                            <p className="text-gray-500 mt-2">يرجى العودة لاحقاً أو التواصل مع الدعم الفني.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {packages.map((pkg, idx) => {
                                const isBestValue = idx === 1 || pkg.title.includes('احترافية') || pkg.title.includes('Pro');
                                return (
                                    <div
                                        key={pkg.id}
                                        className={`relative rounded-3xl border flex flex-col transition-all duration-300 ${isBestValue
                                            ? "bg-[#121f3e] border-[#00833e] shadow-2xl shadow-[#00833e]/10 lg:scale-105"
                                            : "bg-white border-gray-100 shadow-sm hover:shadow-xl"
                                            }`}
                                    >
                                        {isBestValue && (
                                            <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                                                <span className="bg-[#00833e] text-white text-xs font-black px-4 py-1.5 rounded-full shadow-lg">
                                                    ⭐ الخيار الأفضل
                                                </span>
                                            </div>
                                        )}

                                        <div className="p-8 space-y-5 flex-1">
                                            {/* Header */}
                                            <div className="space-y-2">
                                                <h3 className={`text-2xl font-black ${isBestValue ? "text-white" : "text-[#121f3e]"}`}>
                                                    {pkg.title}
                                                </h3>
                                                {pkg.description && (
                                                    <p className={`text-sm leading-relaxed ${isBestValue ? "text-white/60" : "text-gray-500"}`}>
                                                        {pkg.description}
                                                    </p>
                                                )}
                                            </div>

                                            {/* Price */}
                                            <div className="space-y-1">
                                                <div className="flex items-end gap-1">
                                                    <span className={`text-4xl font-black ${isBestValue ? "text-white" : "text-[#121f3e]"}`}>
                                                        {pkg.price.toLocaleString()}
                                                    </span>
                                                    <span className={`text-sm mb-2 ${isBestValue ? "text-white/50" : "text-gray-400"}`}>
                                                        {pkg.currency} / {pkg.duration_days} يوم
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Divider */}
                                            <div className={`h-px ${isBestValue ? "bg-white/10" : "bg-gray-100"}`} />

                                            {/* Features */}
                                            <ul className="space-y-4">
                                                {pkg.features?.map((f, fi) => (
                                                    <li key={fi} className="flex items-start gap-3">
                                                        <div className="w-5 h-5 rounded-full bg-[#00833e]/10 flex items-center justify-center shrink-0 mt-0.5">
                                                            <Check className="w-3 h-3 text-[#00833e]" />
                                                        </div>
                                                        <span className={`text-sm font-medium ${isBestValue ? "text-white/80" : "text-gray-600"}`}>{f}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>

                                        {/* CTA */}
                                        <div className="p-6 pt-0">
                                            {userId ? (
                                                <button
                                                    onClick={() => setSelectedPkg(pkg)}
                                                    className={`w-full text-center font-black py-4 rounded-2xl transition-all text-sm border-2 ${isBestValue
                                                        ? "bg-[#00833e] hover:bg-[#006f34] text-white border-[#00833e] shadow-xl shadow-[#00833e]/20"
                                                        : "bg-[#121f3e] hover:bg-[#0f1a33] text-white border-[#121f3e]"
                                                        }`}
                                                >
                                                    اشترك الآن
                                                </button>
                                            ) : (
                                                <Link
                                                    href={`/signup?redirect=/packages&package=${pkg.id}`}
                                                    className={`block w-full text-center font-black py-4 rounded-2xl transition-all text-sm border-2 ${isBestValue
                                                        ? "bg-[#00833e] hover:bg-[#006f34] text-white border-[#00833e] shadow-xl shadow-[#00833e]/20"
                                                        : "bg-[#121f3e] hover:bg-[#0f1a33] text-white border-[#121f3e]"
                                                        }`}
                                                >
                                                    أنشئ حساباً للاشتراك
                                                </Link>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </section>

            {/* ─── Features Comparison ─── */}
            <section className="py-16 px-4 max-w-4xl mx-auto">
                <div className="text-center mb-10 space-y-3">
                    <div className="inline-flex items-center bg-[#00833e]/10 text-[#00833e] rounded-lg px-4 py-2 text-sm font-bold border border-[#00833e]/20">
                        <Shield className="w-4 h-4 ml-2" />
                        لماذا CodeKick Academy؟
                    </div>
                    <h2 className="text-3xl font-black text-[#121f3e]">كل الباقات تشمل</h2>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                        { icon: "🔒", title: "بيئة آمنة", desc: "محتوى محمي ومراقب" },
                        { icon: "📱", title: "أي جهاز", desc: "موبايل، تابلت، لاب توب" },
                        { icon: "🎓", title: "شهادة معتمدة", desc: "لكل كورس تنهيه" },
                        { icon: "🔄", title: "تحديثات دائمة", desc: "محتوى جديد كل شهر" },
                    ].map(f => (
                        <div key={f.title} className="bg-white rounded-2xl p-5 text-center border border-gray-100 shadow-sm">
                            <div className="text-3xl mb-3">{f.icon}</div>
                            <h4 className="font-black text-[#121f3e] text-sm">{f.title}</h4>
                            <p className="text-xs text-gray-500 mt-1">{f.desc}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* ─── FAQ ─── */}
            <section className="py-16 px-4 max-w-3xl mx-auto">
                <div className="text-center mb-10 space-y-3">
                    <h2 className="text-3xl font-black text-[#121f3e]">أسئلة شائعة عن الباقات</h2>
                </div>
                <div className="space-y-3">
                    {faqs.map((faq, idx) => (
                        <div key={idx} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                            <button
                                onClick={() => setFaqOpen(faqOpen === idx ? null : idx)}
                                className="w-full flex justify-between items-center p-5 text-right font-bold text-[#121f3e] hover:bg-gray-50 transition-colors"
                            >
                                <span>{faq.q}</span>
                                {faqOpen === idx
                                    ? <ChevronUp className="w-5 h-5 text-[#00833e] shrink-0" />
                                    : <ChevronDown className="w-5 h-5 text-gray-400 shrink-0" />
                                }
                            </button>
                            {faqOpen === idx && (
                                <div className="px-5 pb-5 text-gray-500 text-sm leading-relaxed animate-in slide-in-from-top-2 duration-300">
                                    {faq.a}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </section>

            {/* ─── CTA Banner ─── */}
            <section className="py-16 px-4">
                <div className="max-w-4xl mx-auto bg-[#121f3e] rounded-3xl p-10 text-center space-y-5 relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-[#00833e]/20 to-transparent" />
                    <div className="relative z-10 space-y-5">
                        <div className="text-5xl">🚀</div>
                        <h2 className="text-3xl font-black text-white">جاهز تبدأ مع طفلك؟</h2>
                        <p className="text-white/60">انضم اليوم وابدأ رحلة التعلم الممتعة</p>
                        <div className="flex flex-wrap justify-center gap-4">
                            <Link href="/signup" className="bg-[#00833e] hover:bg-[#006f34] text-white font-bold px-8 py-3.5 rounded-2xl transition-colors">
                                ابدأ الآن مجاناً
                            </Link>
                            <Link href="/contactus" className="bg-white/10 hover:bg-white/20 text-white border border-white/20 font-bold px-8 py-3.5 rounded-2xl transition-colors">
                                تواصل معنا
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* Subscription Modal */}
            {selectedPkg && userId && (
                <SubscriptionModal
                    pkg={selectedPkg}
                    userId={userId}
                    onClose={() => setSelectedPkg(null)}
                    onSuccess={() => {
                        // Optionally refresh data or redirect
                    }}
                />
            )}
        </div>
    );
}

