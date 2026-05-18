"use client";

import { useEffect, useState, use } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    ChevronRight, ArrowLeft, ArrowRight, Sparkles,
    Star, CheckCircle2, User, Phone, Calendar, Flag,
    Trophy, PartyPopper, RefreshCw, Loader2, Home
} from "lucide-react";
import { getEvaluationById, submitEvaluation, Evaluation, EvaluationQuestion } from "@/lib/evaluations_api";
import Link from "next/link";
import { toast } from "react-hot-toast";

export default function EvaluationWizardPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const [evaluation, setEvaluation] = useState<Evaluation | null>(null);
    const [loading, setLoading] = useState(true);
    const [step, setStep] = useState(0); // 0 = Info, 1+ = Levels, -1 = Result
    const [answers, setAnswers] = useState<Record<string, string>>({});
    const [studentData, setStudentData] = useState<Record<string, string>>({});
    const [submitting, setSubmitting] = useState(false);
    const [finalResult, setFinalResult] = useState<{ score: number; total: number } | null>(null);

    useEffect(() => {
        getEvaluationById(id).then(data => {
            if (data) {
                setEvaluation(data);
                // Initialize student data with defaults or defined fields
                const initial: Record<string, string> = {};
                if (data.settings?.data_fields && data.settings.data_fields.length > 0) {
                    data.settings.data_fields.forEach(f => {
                        initial[f.id] = "";
                    });
                } else {
                    initial['name'] = "";
                    initial['phone'] = "";
                    initial['age'] = "";
                }
                setStudentData(initial);
            }
            setLoading(false);
        }).catch(() => {
            toast.error("فشل تحميل الاختبار");
            setLoading(false);
        });
    }, [id]);

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center bg-[#f8fbff]">
            <Loader2 className="w-10 h-10 animate-spin text-[#00833e]" />
        </div>
    );

    if (!evaluation) return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-[#f8fbff] text-center p-6">
            <h1 className="text-2xl font-black text-[#121f3e] mb-4">الاختبار غير موجود</h1>
            <Link href="/evaluation" className="text-[#00833e] font-bold underline">العودة للاختبارات</Link>
        </div>
    );

    const levels = evaluation.levels || [];
    const totalSteps = levels.length + 1; // Info + Levels

    const nextStep = () => {
        if (step === 0) {
            const fields = evaluation.settings?.data_fields || [
                { id: 'name', label: 'اسم الطالب بالكامل', type: 'text', required: true, storage_key: 'student_name' },
                { id: 'phone', label: 'رقم موبايل ولي الأمر', type: 'tel', required: true, storage_key: 'student_phone' }
            ];

            for (const f of fields) {
                if (f.required && !studentData[f.id]) {
                    return toast.error(`يرجى إكمال حقل: ${f.label}`);
                }
            }
        }
        if (step < totalSteps) setStep(step + 1);
        else finishTest();
    };

    const prevStep = () => {
        if (step > 0) setStep(step - 1);
    };

    const finishTest = async () => {
        setSubmitting(true);
        let score = 0;
        let totalGraded = 0;

        levels.forEach(l => {
            l.questions.forEach(q => {
                if (!q.is_data_collection) {
                    totalGraded += 1;
                    if (q.correct_answer && answers[q.id] === q.correct_answer) {
                        score += 1;
                    }
                }
            });
        });

        try {
            const fields = evaluation.settings?.data_fields || [];
            const resultAnswers = { ...answers };
            const payload: any = {
                evaluation_id: id,
                answers: resultAnswers,
                score,
                total_questions: totalGraded,
                student_name: "",
                student_phone: "",
                student_age: 0
            };

            if (fields.length > 0) {
                fields.forEach(f => {
                    const val = studentData[f.id];
                    if (f.storage_key === 'student_name') payload.student_name = val;
                    else if (f.storage_key === 'student_phone') payload.student_phone = val;
                    else if (f.storage_key === 'student_age') payload.student_age = parseInt(val) || 0;
                    else {
                        // Store custom fields in answers
                        resultAnswers[`field_${f.label}`] = val;
                    }
                });
            } else {
                // Legacy fallback
                payload.student_name = studentData['name'];
                payload.student_phone = studentData['phone'];
                payload.student_age = parseInt(studentData['age']) || 0;
            }

            await submitEvaluation(payload);
            setFinalResult({ score, total: totalGraded });
            setStep(-1);
        } catch (err) {
            toast.error("فشل إرسال الإجابات");
        } finally {
            setSubmitting(false);
        }
    };

    const progress = step === -1 ? 100 : (step / totalSteps) * 100;
    const primaryColor = evaluation.settings?.primary_color || "#00833e";

    const renderDataFields = () => {
        const fields = evaluation.settings?.data_fields || [
            { id: 'name', label: 'اسم الطالب بالكامل', type: 'text' as const, required: true, storage_key: 'student_name' as const },
            { id: 'phone', label: 'رقم موبايل ولي الأمر', type: 'tel' as const, required: true, storage_key: 'student_phone' as const },
            { id: 'age', label: 'عمر الطالب', type: 'number' as const, required: false, storage_key: 'student_age' as const }
        ];

        const getIcon = (type: string, key?: string) => {
            if (key === 'student_name' || type === 'text') return <User className="w-4 h-4" style={{ color: primaryColor }} />;
            if (key === 'student_phone' || type === 'tel') return <Phone className="w-4 h-4" style={{ color: primaryColor }} />;
            if (key === 'student_age' || type === 'number') return <Calendar className="w-4 h-4" style={{ color: primaryColor }} />;
            return <CheckCircle2 className="w-4 h-4" style={{ color: primaryColor }} />;
        };

        return fields.map(field => (
            <div key={field.id} className="space-y-2">
                <label className="text-sm font-black text-[#121f3e] flex items-center gap-2 mr-1">
                    {getIcon(field.type, field.storage_key)} {field.label} {field.required && <span className="text-red-500">*</span>}
                </label>
                <input
                    type={field.type}
                    value={studentData[field.id] || ""}
                    onChange={e => setStudentData({ ...studentData, [field.id]: e.target.value })}
                    className="w-full bg-gray-50 border-2 border-transparent focus:border-eval outline-none rounded-2xl px-6 py-4 font-bold transition-all"
                    style={{ '--tw-ring-color': primaryColor } as any}
                    onFocus={e => e.target.style.borderColor = primaryColor}
                    onBlur={e => e.target.style.borderColor = 'transparent'}
                    placeholder={`أدخل ${field.label}...`}
                    dir={field.type === 'tel' ? 'ltr' : 'rtl'}
                />
            </div>
        ));
    };

    return (
        <div className="min-h-screen bg-[#f8fbff] pb-20" dir="rtl" style={{ '--primary-eval': primaryColor } as any}>
            {/* Nav Bar */}
            <nav className="bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between sticky top-0 z-50 shadow-sm">
                <Link href="/evaluation" className="p-2 hover:bg-gray-50 rounded-xl text-gray-400">
                    <ArrowLeft className="w-5 h-5 rotate-180" />
                </Link>
                <div className="flex-1 text-center">
                    <h2 className="text-sm font-black text-[#121f3e] line-clamp-1">{evaluation.title}</h2>
                </div>
                <div className="w-9 h-9 bg-green-50 rounded-lg flex items-center justify-center" style={{ color: primaryColor, backgroundColor: `${primaryColor}10` }}>
                    <Flag className="w-5 h-5" />
                </div>
            </nav>

            {/* Progress Bar */}
            <div className="h-2 w-full bg-gray-100">
                <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    className="h-full"
                    style={{ backgroundColor: primaryColor }}
                />
            </div>

            <main className="container mx-auto px-4 max-w-2xl pt-10">
                <AnimatePresence mode="wait">
                    {step === 0 && (
                        <motion.div
                            key="step0"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="bg-white rounded-[40px] p-8 md:p-12 shadow-2xl shadow-green-900/5 space-y-8 border border-green-50"
                        >
                            <div className="text-center space-y-3">
                                <span className="text-4xl">{evaluation.settings?.welcome_emoji || "👋"}</span>
                                <h1 className="text-3xl font-black text-[#121f3e]">
                                    {evaluation.settings?.welcome_title || "أهلاً بك بطلنا الصغير!"}
                                </h1>
                                <p className="text-gray-500 font-medium">
                                    {evaluation.settings?.welcome_description || "قبل أن نبدأ رحلة التقييم الممتعة، نحتاج لبعض المعلومات البسيطة عنك."}
                                </p>
                            </div>

                            <div className="space-y-5 pt-4">
                                {renderDataFields()}
                            </div>

                            <button
                                onClick={nextStep}
                                className="w-full text-white py-5 rounded-[24px] font-black text-xl shadow-xl flex items-center justify-center gap-3 transition-all active:scale-95"
                                style={{ backgroundColor: primaryColor, boxShadow: `0 20px 25px -5px ${primaryColor}40` }}
                            >
                                {evaluation.settings?.button_text || "هيا لنبدأ!"} <ArrowRight className="w-6 h-6 rotate-180" />
                            </button>
                        </motion.div>
                    )}

                    {step > 0 && step <= levels.length && (
                        <motion.div
                            key={`step${step}`}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="bg-white rounded-[40px] p-8 md:p-12 shadow-2xl shadow-green-900/5 space-y-10 border border-green-50"
                        >
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 text-white rounded-2xl flex items-center justify-center font-black" style={{ backgroundColor: primaryColor }}>
                                        {step}
                                    </div>
                                    <div>
                                        <h2 className="text-2xl font-black text-[#121f3e]">{levels[step - 1].name}</h2>
                                        <p className="text-xs text-gray-400 font-bold">المحطة {step} من {levels.length}</p>
                                    </div>
                                </div>
                                <Sparkles className="w-8 h-8" style={{ color: primaryColor }} />
                            </div>

                            <div className="space-y-12">
                                {levels[step - 1].questions.map((q, idx) => (
                                    <div key={q.id} className="space-y-4">
                                        <h3 className="text-lg font-black text-[#121f3e] leading-relaxed flex items-start gap-2">
                                            <span style={{ color: primaryColor }}>{idx + 1}.</span> {q.question}
                                        </h3>

                                        {q.type === 'choice' ? (
                                            <div className="grid grid-cols-1 gap-3">
                                                {q.options?.map((opt, oIdx) => (
                                                    <button
                                                        key={oIdx}
                                                        onClick={() => setAnswers({ ...answers, [q.id]: opt })}
                                                        className={`text-right px-6 py-4 rounded-2xl font-bold transition-all border-2 text-sm md:text-base ${answers[q.id] === opt
                                                            ? 'bg-opacity-10'
                                                            : 'border-transparent bg-gray-50 text-gray-600 hover:bg-gray-100'
                                                            }`}
                                                        style={answers[q.id] === opt ? {
                                                            borderColor: primaryColor,
                                                            backgroundColor: `${primaryColor}15`,
                                                            color: primaryColor
                                                        } : {}}
                                                    >
                                                        {opt}
                                                    </button>
                                                ))}
                                            </div>
                                        ) : (
                                            <input
                                                type={q.type === 'number' ? 'number' : 'text'}
                                                value={answers[q.id] || ""}
                                                onChange={e => setAnswers({ ...answers, [q.id]: e.target.value })}
                                                className="w-full bg-gray-50 border-2 border-transparent focus:outline-none rounded-2xl px-6 py-4 font-bold transition-all"
                                                onFocus={e => e.target.style.borderColor = primaryColor}
                                                onBlur={e => e.target.style.borderColor = 'transparent'}
                                                placeholder="اكتب إجابتك هنا..."
                                            />
                                        )}
                                    </div>
                                ))}
                            </div>

                            <div className="flex gap-4 pt-4">
                                <button
                                    onClick={prevStep}
                                    className="flex-1 bg-gray-50 hover:bg-gray-100 text-gray-400 py-5 rounded-[24px] font-black text-lg transition-all active:scale-95"
                                >
                                    السابق
                                </button>
                                <button
                                    onClick={step === levels.length ? finishTest : nextStep}
                                    disabled={submitting}
                                    className="flex-[2] bg-[#121f3e] hover:bg-[#1c2e5a] text-white py-5 rounded-[24px] font-black text-lg shadow-xl shadow-[#121f3e]/20 flex items-center justify-center gap-3 transition-all active:scale-95 disabled:opacity-50"
                                >
                                    {submitting ? <Loader2 className="w-6 h-6 animate-spin" /> : (step === levels.length ? 'انهاء الاختبار ' : 'التالي ')}
                                    {!submitting && <ArrowRight className="w-5 h-5 rotate-180" />}
                                </button>
                            </div>
                        </motion.div>
                    )}

                    {step === -1 && finalResult && (
                        <motion.div
                            key="result"
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="bg-white rounded-[40px] p-8 md:p-12 shadow-2xl text-center space-y-8 border border-green-50 overflow-hidden relative"
                        >
                            <div className="absolute top-0 inset-x-0 h-2 bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500" />

                            <div className="space-y-4 relative z-10 pt-4">
                                <div className="w-24 h-24 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-6 text-yellow-600 shadow-xl shadow-yellow-500/10">
                                    <Trophy className="w-12 h-12" />
                                </div>
                                <h2 className="text-4xl font-black text-[#121f3e]">
                                    {evaluation.settings?.result_title || "ألف مبروك يا بطل! 🥇"}
                                </h2>
                                <p className="text-gray-500 font-medium">
                                    {evaluation.settings?.result_description || "لقد أتممت الاختبار بنجاح، أنت رائع حقاً!"}
                                </p>
                            </div>

                            <div className="rounded-3xl p-10 border-2" style={{ backgroundColor: `${primaryColor}08`, borderColor: `${primaryColor}15` }}>
                                <p className="text-sm font-black mb-2 uppercase tracking-widest" style={{ color: primaryColor }}>نتيجتك النهائية</p>
                                <div className="text-6xl font-black text-[#121f3e] flex items-center justify-center gap-2">
                                    {finalResult.score} <span className="text-gray-300 text-3xl">/</span> {finalResult.total}
                                </div>
                                <div className="mt-6 flex justify-center gap-1">
                                    {[1, 2, 3, 4, 5].map(i => (
                                        <Star key={i} className={`w-6 h-6 ${i <= Math.ceil((finalResult.score / finalResult.total) * 5) ? 'text-yellow-400 fill-current' : 'text-gray-200'}`} />
                                    ))}
                                </div>
                            </div>

                            <div className="p-6 bg-blue-50 rounded-2xl flex items-start gap-4 text-right">
                                <PartyPopper className="w-6 h-6 text-blue-600 shrink-0" />
                                <div>
                                    <h4 className="font-bold text-blue-900 text-sm">ماذا بعد؟</h4>
                                    <p className="text-xs text-blue-700 leading-relaxed mt-1">سيقوم أحد مستشارينا التعليميين بالتواصل معك قريباً عبر رقم الهاتف المسجل لمناقشة النتيجة وتوجيهك للكورس الأنسب.</p>
                                </div>
                            </div>

                            <div className="flex flex-col gap-3">
                                <Link
                                    href="/"
                                    className="text-white py-5 rounded-[24px] font-black text-lg flex items-center justify-center gap-3 transition-all"
                                    style={{ backgroundColor: primaryColor }}
                                >
                                    العودة للرئيسية <Home className="w-5 h-5" />
                                </Link>
                                <button
                                    onClick={() => window.location.reload()}
                                    className="text-gray-400 font-bold hover:text-gray-600 transition-colors py-2 flex items-center justify-center gap-2 text-sm"
                                >
                                    <RefreshCw className="w-4 h-4" /> إعادة المحاولة
                                </button>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </main>
        </div>
    );
}
