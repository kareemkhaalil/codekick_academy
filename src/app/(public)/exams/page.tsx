"use client";

import { useEffect, useState } from "react";
import { getEvaluations, Evaluation } from "@/lib/evaluations_api";
import Link from "next/link";
import { ClipboardCheck, ArrowLeft, Clock, Award, Star, Loader2 } from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";

export default function GeneralExamsPage() {
    const [exams, setExams] = useState<Evaluation[]>([]);
    const [loading, setLoading] = useState(true);
    const { theme } = useTheme() as any;

    useEffect(() => {
        async function fetchExams() {
            try {
                const all = await getEvaluations(true);
                // General exams = active and no trigger
                setExams(all.filter(ev => ev.is_active && !ev.trigger_type));
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        }
        fetchExams();
    }, []);

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center">
                <Loader2 className="w-12 h-12 text-[#00833e] animate-spin" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 py-12 px-4" dir="rtl">
            <div className="max-w-6xl mx-auto">
                <div className="mb-12">
                    <h1 className="text-4xl font-black text-slate-900 mb-4 flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-[#00833e] text-white flex items-center justify-center shadow-lg shadow-[#00833e]/20">
                            <ClipboardCheck className="w-6 h-6" />
                        </div>
                        الاختبارات العامة
                    </h1>
                    <p className="text-slate-500 font-bold max-w-2xl">
                        اختر من بين مجموعة من الاختبارات والتقييمات المتاحة لتطوير مهاراتك وقياس مستواك التعليمي في مختلف المجالات.
                    </p>
                </div>

                {exams.length === 0 ? (
                    <div className="bg-white rounded-3xl p-12 text-center border border-slate-100 shadow-sm">
                        <div className="w-20 h-20 rounded-full bg-slate-50 flex items-center justify-center mx-auto mb-6">
                            <ClipboardCheck className="w-10 h-10 text-slate-300" />
                        </div>
                        <h3 className="text-xl font-bold text-slate-900 mb-2">لا يوجد اختبارات حالياً</h3>
                        <p className="text-slate-500">سيتم إضافة المزيد من الاختبارات قريباً، تابعنا باستمرار.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {exams.map(exam => (
                            <div key={exam.id} className="group bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-sm hover:shadow-xl hover:shadow-slate-200/50 transition-all duration-300 relative overflow-hidden flex flex-col">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-[#00833e]/5 rounded-bl-[5rem] -mr-8 -mt-8 transition-transform group-hover:scale-110" />

                                <div className="relative mb-6">
                                    <div className="w-14 h-14 rounded-2xl bg-slate-50 flex items-center justify-center text-[#00833e] mb-4">
                                        <Award className="w-7 h-7" />
                                    </div>
                                    <h3 className="text-xl font-black text-slate-900 mb-2 group-hover:text-[#00833e] transition-colors line-clamp-1">{exam.title}</h3>
                                    <p className="text-slate-500 text-sm line-clamp-2 min-h-[2.5rem] font-medium leading-relaxed">
                                        {exam.description || "اختبار تقييمي لقياس المهارات والمعرفة في هذا الموضوع بشكل شامل."}
                                    </p>
                                </div>

                                <div className="mt-auto pt-6 border-t border-slate-50 flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <div className="flex items-center gap-1 text-slate-400">
                                            <Clock className="w-4 h-4" />
                                            <span className="text-xs font-bold">15 دقيقة</span>
                                        </div>
                                        <div className="flex items-center gap-1 text-slate-400">
                                            <Star className="w-4 h-4 text-yellow-500" />
                                            <span className="text-xs font-bold">مستوى متقدم</span>
                                        </div>
                                    </div>

                                    <Link
                                        href={`/evaluations/${exam.id}`}
                                        className="w-10 h-10 rounded-full bg-slate-900 text-white flex items-center justify-center hover:bg-[#00833e] transition-all shadow-lg shadow-slate-900/10 group-hover:translate-x-[-4px]"
                                    >
                                        <ArrowLeft className="w-5 h-5" />
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
