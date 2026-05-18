"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, GraduationCap, ArrowRight, Star, Sparkles, BookOpen } from "lucide-react";
import { getEvaluations, Evaluation } from "@/lib/evaluations_api";

export default function PublicEvaluationsPage() {
    const [evaluations, setEvaluations] = useState<Evaluation[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        getEvaluations(true).then(data => {
            setEvaluations(data);
            setLoading(false);
        });
    }, []);

    return (
        <div className="min-h-screen bg-[#f8fbff] flex flex-col" dir="rtl">
            {/* Header / Hero */}
            <header className="relative bg-[#194685] py-20 overflow-hidden">
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10" />
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -mr-32 -mt-32" />
                <div className="container mx-auto px-4 text-center relative z-10">
                    <h1 className="text-4xl md:text-5xl font-black text-white mb-6">قيم مستواك الآن مجاناً! 🚀</h1>
                    <p className="text-blue-100 text-lg md:text-xl max-w-2xl mx-auto leading-relaxed">
                        اختبارات تفاعلية مصممة بعناية لمساعدة طفلك على اكتشاف مهاراته وتحديد المسار التعليمي الأنسب له في CodeKick Academy.
                    </p>
                </div>
            </header>

            <main className="container mx-auto px-4 py-16 -mt-10 relative z-20 flex-1">
                <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
                    {loading ? (
                        [1, 2, 3, 4].map(i => (
                            <div key={i} className="bg-white rounded-3xl h-64 animate-pulse shadow-sm border border-gray-100" />
                        ))
                    ) : evaluations.length === 0 ? (
                        <div className="md:col-span-2 text-center py-20 bg-white rounded-3xl border border-gray-100 shadow-sm">
                            <GraduationCap className="w-16 h-16 mx-auto text-gray-200 mb-4" />
                            <h3 className="text-xl font-bold text-gray-400">لا توجد اختبارات تقييم متاحة حالياً</h3>
                            <p className="text-gray-500 mt-2">يرجى العودة لاحقاً للمزيد من تحديثاتنا.</p>
                        </div>
                    ) : (
                        evaluations.map(e => (
                            <Link
                                key={e.id}
                                href={`/evaluation/${e.id}`}
                                className="group bg-white rounded-[32px] p-8 border border-gray-100 shadow-sm hover:shadow-2xl hover:scale-[1.02] transition-all duration-300 flex flex-col relative overflow-hidden"
                            >
                                <div className="absolute top-0 left-0 w-2 h-full bg-[#00833e]" />
                                <div className="flex items-start justify-between mb-6">
                                    <div className="p-4 bg-green-50 text-[#00833e] rounded-2xl group-hover:bg-[#00833e] group-hover:text-white transition-colors">
                                        <Sparkles className="w-8 h-8" />
                                    </div>
                                    <div className="flex items-center gap-1 text-sm font-black text-orange-500 bg-orange-50 px-3 py-1 rounded-full">
                                        <Star className="w-3.5 h-3.5 fill-current" />
                                        <span>مجاني</span>
                                    </div>
                                </div>

                                <h3 className="text-2xl font-black text-[#121f3e] mb-3 group-hover:text-[#00833e] transition-colors">{e.title}</h3>
                                <p className="text-gray-500 text-sm leading-relaxed mb-8 flex-1">
                                    {e.description || "اختبر مهاراتك اليوم واحصل على تقييم شامل لمستواك في هذا المجال مع نصائح لتطوير أدائك."}
                                </p>

                                <div className="flex items-center justify-between pt-6 border-t border-gray-50">
                                    <div className="flex items-center gap-2 text-gray-400 font-bold text-xs">
                                        <BookOpen className="w-4 h-4" />
                                        <span>{e.levels?.length || 0} مستويات متدرجة</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-[#00833e] font-black text-sm">
                                        ابدأ التقييم <ArrowRight className="w-4 h-4 rotate-180" />
                                    </div>
                                </div>
                            </Link>
                        ))
                    )}
                </div>
            </main>

            {/* Support section */}
            <section className="bg-white py-20 border-t border-gray-50">
                <div className="container mx-auto px-4 text-center max-w-3xl">
                    <h2 className="text-3xl font-black text-[#121f3e] mb-4">هل لديك استفسار؟</h2>
                    <p className="text-gray-500 mb-8">فريقنا التعليمي متاح دائماً للإجابة على أسئلتكم ومساعدتكم في اختيار المسار الدراسي الأنسب لأطفالكم.</p>
                    <Link href="/contactus" className="inline-flex items-center gap-2 bg-[#121f3e] text-white px-10 py-4 rounded-2xl font-black hover:bg-[#1c2e5a] transition-all shadow-xl shadow-[#121f3e]/20">
                        تواصل معنا <ChevronLeft className="w-5 h-5" />
                    </Link>
                </div>
            </section>
        </div>
    );
}
