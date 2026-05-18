"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import {
    ChevronRight, Save, Plus, Trash, GripVertical,
    Type, Hash, ListChecks, HelpCircle, ArrowLeft,
    CheckCircle2, Settings as SettingsIcon, Info, Layout, GitBranch, Sparkles, Users
} from "lucide-react";
import { getEvaluationById, upsertEvaluation, Evaluation, EvaluationLevel, EvaluationQuestion } from "@/lib/evaluations_api";
import { toast } from "react-hot-toast";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function InstructorEvaluationBuilderPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const router = useRouter();
    const isNew = id === 'new';

    const [evaluation, setEvaluation] = useState<Partial<Evaluation>>({
        title: "",
        description: "",
        is_active: true,
        levels: []
    });
    const [loading, setLoading] = useState(!isNew);
    const [saving, setSaving] = useState(false);
    const [targets, setTargets] = useState<{ lessons: any[], sessions: any[] }>({ lessons: [], sessions: [] });
    const supabase = createClient();

    useEffect(() => {
        if (!isNew) {
            getEvaluationById(id).then(data => {
                if (data) setEvaluation(data);
                setLoading(false);
            }).catch(() => {
                toast.error("فشل تحميل البيانات");
                setLoading(false);
            });
        }

        // Fetch possible targets
        async function fetchTargets() {
            const { data: lessons } = await supabase.from('lessons').select('id, title');
            const { data: sessions } = await supabase.from('timetable').select('id, title');
            setTargets({
                lessons: lessons || [],
                sessions: sessions || []
            });
        }
        fetchTargets();
    }, [id, isNew]);

    const handleSave = async () => {
        if (!evaluation.title) return toast.error("يرجى إدخال عنوان الاختبار");
        setSaving(true);
        try {
            const cleanEval = {
                ...evaluation,
                trigger_type: evaluation.trigger_type || 'general'
            };
            const result = await upsertEvaluation(cleanEval);
            toast.success("تم الحفظ بنجاح");
            if (isNew) router.push(`/dashboard/instructor/evaluations/${result.id}`);
        } catch (err: any) {
            console.error("Save error detail:", err);
            toast.error(`فشل الحفظ: ${err.message || 'خطأ غير معروف'}`);
        } finally {
            setSaving(false);
        }
    };

    const addLevel = () => {
        const newLevel: EvaluationLevel = {
            id: Math.random().toString(36).substr(2, 9),
            name: `المستوى ${(evaluation.levels?.length || 0) + 1}`,
            questions: []
        };
        setEvaluation({ ...evaluation, levels: [...(evaluation.levels || []), newLevel] });
    };

    const addQuestion = (levelId: string) => {
        const newQuestion: EvaluationQuestion = {
            id: Math.random().toString(36).substr(2, 9),
            type: 'text',
            question: "",
            is_required: true
        };
        const updatedLevels = (evaluation.levels || []).map(l =>
            l.id === levelId ? { ...l, questions: [...l.questions, newQuestion] } : l
        );
        setEvaluation({ ...evaluation, levels: updatedLevels });
    };

    const updateQuestion = (levelId: string, qId: string, updates: Partial<EvaluationQuestion>) => {
        const updatedLevels = (evaluation.levels || []).map(l =>
            l.id === levelId ? {
                ...l,
                questions: l.questions.map(q => q.id === qId ? { ...q, ...updates } : q)
            } : l
        );
        setEvaluation({ ...evaluation, levels: updatedLevels });
    };

    const removeQuestion = (levelId: string, qId: string) => {
        const updatedLevels = (evaluation.levels || []).map(l =>
            l.id === levelId ? {
                ...l,
                questions: l.questions.filter(q => q.id !== qId)
            } : l
        );
        setEvaluation({ ...evaluation, levels: updatedLevels });
    };

    const removeLevel = (levelId: string) => {
        setEvaluation({ ...evaluation, levels: (evaluation.levels || []).filter(l => l.id !== levelId) });
    };

    if (loading) return (
        <div className="flex items-center justify-center min-h-[400px]">
            <div className="w-8 h-8 border-4 border-[#194685] border-t-transparent rounded-full animate-spin" />
        </div>
    );

    return (
        <div className="p-6 max-w-5xl mx-auto space-y-6" dir="rtl">
            {/* Header */}
            <div className="flex items-center justify-between bg-white p-4 rounded-2xl border border-gray-100 shadow-sm sticky top-4 z-20">
                <div className="flex items-center gap-3">
                    <Link href="/dashboard/instructor" className="p-2 hover:bg-gray-50 rounded-xl text-gray-400">
                        <ArrowLeft className="w-5 h-5 rotate-180" />
                    </Link>
                    <h1 className="text-xl font-black text-[#121f3e]">
                        {isNew ? "إنشاء اختبار تقييم" : "تعديل الاختبار"}
                    </h1>
                </div>
                <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2 ml-4">
                        <span className="text-sm font-bold text-gray-400">الحالة:</span>
                        <button
                            onClick={() => setEvaluation({ ...evaluation, is_active: !evaluation.is_active })}
                            className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all ${evaluation.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}
                        >
                            {evaluation.is_active ? 'نشط' : 'معطل'}
                        </button>
                    </div>
                    <button
                        onClick={handleSave}
                        disabled={saving}
                        className="bg-[#00833e] hover:bg-[#006f34] text-white px-6 py-2.5 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-[#00833e]/20 disabled:opacity-50"
                    >
                        {saving ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Save className="w-5 h-5" />}
                        {isNew ? "حفظ ونشر" : "حفظ التغييرات"}
                    </button>
                </div>
            </div>

            {/* Basic Info */}
            <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm space-y-6">
                <div className="grid grid-cols-1 gap-6">
                    <div>
                        <label className="block text-sm font-black text-gray-700 mb-2">عنوان الاختبار</label>
                        <input
                            type="text"
                            value={evaluation.title}
                            onChange={e => setEvaluation({ ...evaluation, title: e.target.value })}
                            placeholder="مثال: اختبار تحديد مستوى البرمجة للأطفال"
                            className="w-full px-5 py-3 rounded-2xl border border-gray-200 focus:border-[#00833e] outline-none transition-all text-lg font-bold"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-black text-gray-700 mb-2">الوصف المختصر</label>
                        <textarea
                            value={evaluation.description || ""}
                            onChange={e => setEvaluation({ ...evaluation, description: e.target.value })}
                            placeholder="سيكون هذا الوصف متاحاً للطالب قبل بدء التقييم..."
                            className="w-full px-5 py-3 rounded-2xl border border-gray-200 focus:border-[#00833e] outline-none transition-all h-24"
                        />
                    </div>
                </div>
            </div>

            {/* Design & Branding */}
            <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm space-y-8">
                <h3 className="text-xl font-black text-[#121f3e] flex items-center gap-2 border-b border-gray-50 pb-4">
                    <Sparkles className="w-6 h-6 text-[#00833e]" />
                    تصميم الاختبار والمحتوى الترحيبي
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-6">
                        <div>
                            <label className="block text-sm font-black text-gray-700 mb-2">اللون الأساسي (Primary Color)</label>
                            <div className="flex items-center gap-3">
                                <input
                                    type="color"
                                    value={evaluation.settings?.primary_color || "#00833e"}
                                    onChange={e => setEvaluation({
                                        ...evaluation,
                                        settings: { ...(evaluation.settings || {}), primary_color: e.target.value }
                                    })}
                                    className="w-12 h-12 rounded-lg cursor-pointer border-none"
                                />
                                <input
                                    type="text"
                                    value={evaluation.settings?.primary_color || "#00833e"}
                                    onChange={e => setEvaluation({
                                        ...evaluation,
                                        settings: { ...(evaluation.settings || {}), primary_color: e.target.value }
                                    })}
                                    className="flex-1 px-4 py-2 border border-gray-100 rounded-xl text-sm font-mono"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-black text-gray-700 mb-2">إيموجي الترحيب (Welcome Emoji)</label>
                            <input
                                type="text"
                                value={evaluation.settings?.welcome_emoji || "👋"}
                                onChange={e => setEvaluation({
                                    ...evaluation,
                                    settings: { ...(evaluation.settings || {}), welcome_emoji: e.target.value }
                                })}
                                className="w-full px-4 py-2 border border-gray-100 rounded-xl text-2xl text-center"
                            />
                        </div>
                    </div>

                    <div className="space-y-6">
                        <div>
                            <label className="block text-sm font-black text-gray-700 mb-2">عنوان الترحيب</label>
                            <input
                                type="text"
                                value={evaluation.settings?.welcome_title || "أهلاً بك بطلنا الصغير!"}
                                onChange={e => setEvaluation({
                                    ...evaluation,
                                    settings: { ...(evaluation.settings || {}), welcome_title: e.target.value }
                                })}
                                className="w-full px-4 py-2 border border-gray-100 rounded-xl font-bold"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-black text-gray-700 mb-2">وصف الترحيب</label>
                            <textarea
                                value={evaluation.settings?.welcome_description || "قبل أن نبدأ رحلة التقييم الممتعة، نحتاج لبعض المعلومات البسيطة عنك."}
                                onChange={e => setEvaluation({
                                    ...evaluation,
                                    settings: { ...(evaluation.settings || {}), welcome_description: e.target.value }
                                })}
                                className="w-full px-4 py-2 border border-gray-100 rounded-xl text-sm h-20"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-black text-gray-700 mb-2">نص زر البداية</label>
                            <input
                                type="text"
                                value={evaluation.settings?.button_text || "هيا لنبدأ!"}
                                onChange={e => setEvaluation({
                                    ...evaluation,
                                    settings: { ...(evaluation.settings || {}), button_text: e.target.value }
                                })}
                                className="w-full px-4 py-2 border border-gray-100 rounded-xl font-bold"
                            />
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 border-t border-gray-50 pt-8">
                    <div>
                        <label className="block text-sm font-black text-gray-700 mb-2">عنوان النجاح (Result Title)</label>
                        <input
                            type="text"
                            value={evaluation.settings?.result_title || "ألف مبروك يا بطل! 🥇"}
                            onChange={e => setEvaluation({
                                ...evaluation,
                                settings: { ...(evaluation.settings || {}), result_title: e.target.value }
                            })}
                            className="w-full px-4 py-2 border border-gray-100 rounded-xl font-bold"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-black text-gray-700 mb-2">وصف النجاح (Result Description)</label>
                        <input
                            type="text"
                            value={evaluation.settings?.result_description || "لقد أتممت الاختبار بنجاح، أنت رائع حقاً!"}
                            onChange={e => setEvaluation({
                                ...evaluation,
                                settings: { ...(evaluation.settings || {}), result_description: e.target.value }
                            })}
                            className="w-full px-4 py-2 border border-gray-100 rounded-xl"
                        />
                    </div>
                </div>
            </div>

            {/* Introductory Questions (Data Collection) */}
            <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm space-y-6">
                <div className="flex items-center justify-between border-b border-gray-50 pb-4">
                    <h3 className="text-xl font-black text-[#121f3e] flex items-center gap-2">
                        <Users className="w-6 h-6 text-[#00833e]" />
                        بيانات المتدرب (أسئلة البداية)
                    </h3>
                    <button
                        onClick={() => {
                            const newField = {
                                id: Math.random().toString(36).substr(2, 9),
                                label: "حقل جديد",
                                type: 'text' as const,
                                required: true
                            };
                            setEvaluation({
                                ...evaluation,
                                settings: {
                                    ...(evaluation.settings || {}),
                                    data_fields: [...(evaluation.settings?.data_fields || []), newField]
                                }
                            });
                        }}
                        className="text-xs font-black text-[#00833e] flex items-center gap-2 px-4 py-2 bg-green-50 rounded-xl hover:bg-green-100 transition-all"
                    >
                        <Plus className="w-3.5 h-3.5" /> إضافة حقل بيانات
                    </button>
                </div>

                <div className="space-y-4">
                    {!evaluation.settings?.data_fields || evaluation.settings.data_fields.length === 0 ? (
                        <div className="py-4 text-center text-gray-400 font-bold text-sm bg-gray-50 rounded-2xl">
                            سيتم استخدام الحقول الافتراضية (الاسم، الهاتف، العمر) إذا لم تضف حقولاً مخصصة.
                            <button
                                onClick={() => {
                                    const defaults = [
                                        { id: 'f1', label: 'اسم الطالب بالكامل', type: 'text' as const, required: true, storage_key: 'student_name' as const },
                                        { id: 'f2', label: 'رقم موبايل ولي الأمر', type: 'tel' as const, required: true, storage_key: 'student_phone' as const },
                                        { id: 'f3', label: 'عمر الطالب', type: 'number' as const, required: false, storage_key: 'student_age' as const }
                                    ];
                                    setEvaluation({
                                        ...evaluation,
                                        settings: { ...(evaluation.settings || {}), data_fields: defaults }
                                    });
                                }}
                                className="block mx-auto mt-2 text-[#00833e] underline"
                            >
                                استيراد الحقول الافتراضية للتعديل عليها
                            </button>
                        </div>
                    ) : (
                        evaluation.settings.data_fields.map((field, fIdx) => (
                            <div key={field.id} className="flex items-center gap-4 p-4 bg-gray-50 rounded-2xl group relative">
                                <div className="shrink-0 text-gray-300">
                                    <GripVertical className="w-5 h-5" />
                                </div>
                                <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <input
                                        type="text"
                                        value={field.label}
                                        onChange={e => {
                                            const updated = [...(evaluation.settings?.data_fields || [])];
                                            updated[fIdx] = { ...field, label: e.target.value };
                                            setEvaluation({ ...evaluation, settings: { ...evaluation.settings, data_fields: updated } });
                                        }}
                                        placeholder="اسم الحقل (مثال: البريد الإلكتروني)"
                                        className="px-4 py-2 rounded-xl border border-gray-200 outline-none focus:border-[#00833e] font-bold text-sm"
                                    />
                                    <select
                                        value={field.type}
                                        onChange={e => {
                                            const updated = [...(evaluation.settings?.data_fields || [])];
                                            updated[fIdx] = { ...field, type: e.target.value as any };
                                            setEvaluation({ ...evaluation, settings: { ...evaluation.settings, data_fields: updated } });
                                        }}
                                        className="px-4 py-2 rounded-xl border border-gray-200 text-sm font-bold"
                                    >
                                        <option value="text">نص</option>
                                        <option value="number">رقم</option>
                                        <option value="tel">هاتف</option>
                                    </select>
                                    <div className="flex items-center justify-between">
                                        <label className="flex items-center gap-2 cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={field.required}
                                                onChange={e => {
                                                    const updated = [...(evaluation.settings?.data_fields || [])];
                                                    updated[fIdx] = { ...field, required: e.target.checked };
                                                    setEvaluation({ ...evaluation, settings: { ...evaluation.settings, data_fields: updated } });
                                                }}
                                                className="rounded text-[#00833e]"
                                            />
                                            <span className="text-xs font-black text-gray-500">إلزامي</span>
                                        </label>
                                        <button
                                            onClick={() => {
                                                const updated = evaluation.settings?.data_fields?.filter(f => f.id !== field.id);
                                                setEvaluation({ ...evaluation, settings: { ...evaluation.settings, data_fields: updated } });
                                            }}
                                            className="text-red-400 hover:text-red-600 transition-colors"
                                        >
                                            <Trash className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                                {field.storage_key && (
                                    <div className="absolute -top-2 -left-2 bg-blue-100 text-blue-700 text-[8px] font-black px-2 py-0.5 rounded-full">
                                        حقل أساسي للنظام
                                    </div>
                                )}
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Trigger Settings */}
            <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm space-y-6">
                <h3 className="text-xl font-black text-[#121f3e] flex items-center gap-2">
                    <SettingsIcon className="w-6 h-6 text-[#00833e]" />
                    إعدادات العرض وتوقيت التشغيل
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                        <label className="block text-sm font-black text-gray-700 mb-2">نوع المحفز (Trigger)</label>
                        <select
                            value={evaluation.trigger_type || "general"}
                            onChange={e => setEvaluation({ ...evaluation, trigger_type: (e.target.value || 'general') as any })}
                            className="w-full px-5 py-3 rounded-2xl border border-gray-200 focus:border-[#00833e] outline-none transition-all font-bold"
                        >
                            <option value="general">عام (بدون محفز)</option>
                            <option value="before">قبل المحاضرة (Before)</option>
                            <option value="during">أثناء المحاضرة (During)</option>
                            <option value="after">بعد المحاضرة (After)</option>
                        </select>
                    </div>

                    {evaluation.trigger_type && (
                        <div className="md:col-span-2">
                            <label className="block text-sm font-black text-gray-700 mb-2">المحاضرة المستهدفة</label>
                            <select
                                value={evaluation.target_lecture_id || ""}
                                onChange={e => setEvaluation({ ...evaluation, target_lecture_id: e.target.value || undefined })}
                                className="w-full px-5 py-3 rounded-2xl border border-gray-200 focus:border-[#00833e] outline-none transition-all font-bold"
                            >
                                <option value="">اختر المحاضرة...</option>
                                <optgroup label="المحاضرات المسجلة (Lessons)">
                                    {targets.lessons.map(l => (
                                        <option key={l.id} value={l.id}>{l.title}</option>
                                    ))}
                                </optgroup>
                                <optgroup label="البث المباشر (Timetable)">
                                    {targets.sessions.map(s => (
                                        <option key={s.id} value={s.id}>{s.title}</option>
                                    ))}
                                </optgroup>
                            </select>
                        </div>
                    )}

                    {evaluation.trigger_type === 'during' && (
                        <div>
                            <label className="block text-sm font-black text-gray-700 mb-2">وقت الظهور (بالثواني)</label>
                            <input
                                type="number"
                                value={evaluation.trigger_time || 0}
                                onChange={e => setEvaluation({ ...evaluation, trigger_time: parseInt(e.target.value) || 0 })}
                                className="w-full px-5 py-3 rounded-2xl border border-gray-200 focus:border-[#00833e] outline-none transition-all font-bold"
                                placeholder="مثلاً: 60 للظهور بعد دقيقة"
                            />
                        </div>
                    )}
                </div>
            </div>

            {/* Levels Section */}
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-black text-[#121f3e] flex items-center gap-2">
                        <Layout className="w-6 h-6 text-[#00833e]" />
                        محطات التقييم (المستويات)
                    </h2>
                    <button
                        onClick={addLevel}
                        className="px-5 py-2.5 bg-white border border-gray-100 text-[#121f3e] rounded-xl font-bold text-sm shadow-sm hover:shadow-md transition-all flex items-center gap-2"
                    >
                        <Plus className="w-4 h-4 text-[#00833e]" />
                        إضافة مستوى
                    </button>
                </div>

                {evaluation.levels?.map((level, lIdx) => (
                    <div key={level.id} className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden group">
                        <div className="p-4 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-lg bg-[#00833e] text-white flex items-center justify-center font-black text-sm">{lIdx + 1}</div>
                                <input
                                    type="text"
                                    value={level.name}
                                    onChange={e => {
                                        const updated = (evaluation.levels || []).map(l => l.id === level.id ? { ...l, name: e.target.value } : l);
                                        setEvaluation({ ...evaluation, levels: updated });
                                    }}
                                    className="bg-transparent border-none outline-none font-black text-[#121f3e] focus:ring-0"
                                />
                            </div>
                            <button onClick={() => removeLevel(level.id)} className="p-2 text-red-400 hover:text-red-600 transition-colors">
                                <Trash className="w-4 h-4" />
                            </button>
                        </div>

                        <div className="p-6 space-y-6">
                            {level.questions.map((q, qIdx) => (
                                <div key={q.id} className="relative p-6 rounded-2xl border-2 border-dashed border-gray-100 hover:border-[#00833e]/30 transition-all bg-gray-50/10">
                                    <div className="flex items-start gap-4">
                                        <div className="shrink-0 mt-1 cursor-grab opacity-20 hover:opacity-100">
                                            <GripVertical className="w-5 h-5" />
                                        </div>
                                        <div className="flex-1 space-y-4">
                                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                                                <div className="lg:col-span-8">
                                                    <input
                                                        type="text"
                                                        value={q.question}
                                                        onChange={e => updateQuestion(level.id, q.id, { question: e.target.value })}
                                                        placeholder="نص السؤال..."
                                                        className="w-full px-4 py-2.5 rounded-xl border border-gray-200 outline-none focus:border-[#00833e] font-bold"
                                                    />
                                                </div>
                                                <div className="lg:col-span-4">
                                                    <select
                                                        value={q.type}
                                                        onChange={e => updateQuestion(level.id, q.id, { type: e.target.value as any })}
                                                        className="w-full px-4 py-2.5 rounded-xl border border-gray-200 outline-none focus:border-[#00833e] font-semibold text-sm"
                                                    >
                                                        <option value="text">نص (إجابة حرة)</option>
                                                        <option value="number">رقم (عمر، هاتف..)</option>
                                                        <option value="choice">اختيارات متعددة</option>
                                                    </select>
                                                </div>
                                            </div>

                                            {/* Options for Choice */}
                                            {q.type === 'choice' && (
                                                <div className="space-y-2 p-4 bg-white rounded-xl border border-gray-100">
                                                    <div className="text-xs font-black text-gray-400 uppercase tracking-wider mb-2 flex items-center justify-between">
                                                        <span>الخيارات والدرجة</span>
                                                        <Info className="w-3 h-3" />
                                                    </div>
                                                    {(q.options || ["", ""]).map((opt, oIdx) => (
                                                        <div key={oIdx} className="flex items-center gap-2">
                                                            <input
                                                                type="text"
                                                                value={opt}
                                                                onChange={e => {
                                                                    const opts = [...(q.options || ["", ""])];
                                                                    opts[oIdx] = e.target.value;
                                                                    updateQuestion(level.id, q.id, { options: opts });
                                                                }}
                                                                placeholder={`خيار ${oIdx + 1}`}
                                                                className="flex-1 px-3 py-2 rounded-lg border border-gray-100 text-sm"
                                                            />
                                                            <button
                                                                onClick={() => {
                                                                    updateQuestion(level.id, q.id, { correct_answer: opt });
                                                                }}
                                                                className={`p-2 rounded-lg transition-all ${q.correct_answer === opt ? 'bg-[#00833e] text-white' : 'bg-gray-50 text-gray-300 hover:text-gray-600'}`}
                                                                title="تحديد كإجابة صحيحة"
                                                            >
                                                                <CheckCircle2 className="w-4 h-4" />
                                                            </button>

                                                            {/* Branching Dropdown */}
                                                            <div className="relative group/branch">
                                                                <select
                                                                    value={q.jump_to_level_id?.[opt] || ""}
                                                                    onChange={e => {
                                                                        const jumps = { ...(q.jump_to_level_id || {}) };
                                                                        if (e.target.value) jumps[opt] = e.target.value;
                                                                        else delete jumps[opt];
                                                                        updateQuestion(level.id, q.id, { jump_to_level_id: jumps });
                                                                    }}
                                                                    className={`px-2 py-1.5 rounded-lg border text-[10px] font-black outline-none transition-all appearance-none cursor-pointer pr-6 ${q.jump_to_level_id?.[opt] ? 'bg-orange-50 border-orange-200 text-orange-600' : 'bg-gray-50 border-gray-100 text-gray-400'}`}
                                                                >
                                                                    <option value="">انتقال عادي (Next)</option>
                                                                    {evaluation.levels?.map((l: any) => (
                                                                        <option key={l.id} value={l.id}>انتقال إلى: {l.name}</option>
                                                                    ))}
                                                                </select>
                                                                <GitBranch className={`absolute right-1.5 top-1/2 -translate-y-1/2 w-3 h-3 ${q.jump_to_level_id?.[opt] ? 'text-orange-400' : 'text-gray-300'}`} />
                                                            </div>
                                                        </div>
                                                    ))}
                                                    <button
                                                        onClick={() => updateQuestion(level.id, q.id, { options: [...(q.options || ["", ""]), ""] })}
                                                        className="text-xs font-bold text-[#00833e] hover:underline"
                                                    >
                                                        + إضافة خيار آخر
                                                    </button>
                                                </div>
                                            )}

                                            {/* Data Collection Toggle */}
                                            <div className="flex items-center justify-between pt-2">
                                                <div className="flex items-center gap-5">
                                                    <label className="flex items-center gap-2 cursor-pointer group">
                                                        <input
                                                            type="checkbox"
                                                            checked={!!q.is_data_collection}
                                                            onChange={e => updateQuestion(level.id, q.id, { is_data_collection: e.target.checked })}
                                                            className="rounded text-[#00833e]"
                                                        />
                                                        <span className="text-xs font-bold text-gray-500 group-hover:text-[#121f3e]">بيانات تواصل (لا تُحسب درجة)</span>
                                                    </label>
                                                    <label className="flex items-center gap-2 cursor-pointer group">
                                                        <input
                                                            type="checkbox"
                                                            checked={!!q.is_required}
                                                            onChange={e => updateQuestion(level.id, q.id, { is_required: e.target.checked })}
                                                            className="rounded text-[#00833e]"
                                                        />
                                                        <span className="text-xs font-bold text-gray-500 group-hover:text-[#121f3e]">سؤال إلزامي</span>
                                                    </label>
                                                </div>
                                                <button onClick={() => removeQuestion(level.id, q.id)} className="text-red-400 hover:text-red-600 p-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <Trash className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}

                            <button
                                onClick={() => addQuestion(level.id)}
                                className="w-full py-4 border-2 border-dashed border-gray-100 rounded-2xl text-gray-400 hover:text-[#00833e] hover:border-[#00833e]/20 transition-all font-bold flex items-center justify-center gap-2"
                            >
                                <Plus className="w-5 h-5" />
                                إضافة سؤال لهذا المستوى
                            </button>
                        </div>
                    </div>
                ))}

                {(!evaluation.levels || evaluation.levels.length === 0) && (
                    <div className="text-center py-20 bg-gray-50 rounded-3xl border-2 border-dashed border-gray-100">
                        <HelpCircle className="w-12 h-12 mx-auto text-gray-300 mb-4" />
                        <h3 className="font-bold text-[#121f3e]">لا توجد مستويات بعد</h3>
                        <p className="text-sm text-gray-500 mt-1 mb-6">ابدأ بإضافة أول مستوى لتنظيم أسئلة التقييم.</p>
                        <button onClick={addLevel} className="bg-[#121f3e] text-white px-8 py-3 rounded-2xl font-bold inline-flex items-center gap-2">
                            إضافة أول مستوى <Plus className="w-5 h-5" />
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
