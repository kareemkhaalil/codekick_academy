"use client";

import Link from "next/link";
import { useState } from "react";
import { Code2, BookOpen, Brain, Dumbbell, Star, ChevronDown, ChevronUp, ArrowLeft } from "lucide-react";

// ─── Program Data ─────────────────────────────────────────────────────────────
const programs = [
    {
        id: "coding",
        slug: "coding",
        emoji: "💻",
        icon: Code2,
        color: "bg-blue-50 text-blue-600",
        accent: "#3b82f6",
        title: "البرمجة للأطفال",
        tagline: "ابنِ مستقبلك الرقمي من الآن!",
        description: "برنامجنا في البرمجة يُعلّم الأطفال التفكير المنطقي وحل المشكلات من خلال لغات برمجة مناسبة لعمرهم. من Scratch البسيطة وصولًا إلى Python و JavaScript.",
        levels: [
            { name: "مبتدئ (6-9 سنوات)", desc: "Scratch — ألعاب وأنيميشن ممتع" },
            { name: "متوسط (10-13 سنة)", desc: "Python Basics — منطق وخوارزميات" },
            { name: "متقدم (14-17 سنة)", desc: "Web Development — مواقع حقيقية" },
        ],
        outcomes: [
            "بناء ألعاب وتطبيقات بسيطة",
            "فهم منطق البرمجة والخوارزميات",
            "حل المشكلات بطريقة منهجية",
            "التفكير الإبداعي والابتكاري",
        ],
        duration: "3-6 أشهر",
        sessions: "ساعتان أسبوعيًا",
        age: "6-17 سنة",
    },
    {
        id: "english",
        slug: "english",
        emoji: "🌍",
        icon: BookOpen,
        color: "bg-green-50 text-green-600",
        accent: "#00833e",
        title: "اللغة الإنجليزية",
        tagline: "افتح الأبواب للعالم كله!",
        description: "تعلّم الإنجليزية بطريقة ممتعة وتفاعلية تناسب كل مستوى. نركز على المحادثة والقراءة والكتابة من خلال أنشطة حياتية وألعاب لغوية شيقة.",
        levels: [
            { name: "مبتدئ", desc: "الحروف — الكلمات — الجمل البسيطة" },
            { name: "متوسط", desc: "محادثة يومية — قصص — جمل مركبة" },
            { name: "متقدم", desc: "تحضير لامتحانات — كتابة أكاديمية" },
        ],
        outcomes: [
            "التحدث بثقة باللغة الإنجليزية",
            "قراءة وفهم النصوص الإنجليزية",
            "كتابة رسائل ومقالات بسيطة",
            "الاستعداد للامتحانات الدولية",
        ],
        duration: "3-12 شهر",
        sessions: "ساعتان أسبوعيًا",
        age: "6-17 سنة",
    },
    {
        id: "ai",
        slug: "ai",
        emoji: "🤖",
        icon: Brain,
        color: "bg-purple-50 text-purple-600",
        accent: "#9333ea",
        title: "الذكاء الاصطناعي للأطفال",
        tagline: "قُد ثورة المستقبل وأنت صغير!",
        description: "برنامج فريد يُعرّف الأطفال على مفاهيم الذكاء الاصطناعي وتعلم الآلة بأسلوب بسيط وشيق، مع مشاريع عملية تناسب أعمارهم.",
        levels: [
            { name: "مبتدئ", desc: "ما هو الذكاء الاصطناعي؟ تطبيقات يومية" },
            { name: "متوسط", desc: "نماذج بسيطة — تصنيف الصور والبيانات" },
            { name: "متقدم", desc: "مشاريع AI حقيقية بـ Python" },
        ],
        outcomes: [
            "فهم مفهوم الذكاء الاصطناعي",
            "بناء نموذج تصنيف بسيط",
            "التفكير البياني والتحليلي",
            "مشاريع AI عملية في السيرة الذاتية",
        ],
        duration: "3-6 أشهر",
        sessions: "ساعتان أسبوعيًا",
        age: "10-17 سنة",
    },
    {
        id: "life-skills",
        slug: "life-skills",
        emoji: "🌱",
        icon: Star,
        color: "bg-amber-50 text-amber-600",
        accent: "#f59e0b",
        title: "المهارات الحياتية",
        tagline: "شخصية قوية، مستقبل أقوى!",
        description: "نُطوّر شخصية طفلك وقدراته في التواصل وحل النزاعات والتعاون والقيادة، من خلال ورش تفاعلية وأنشطة جماعية ممتعة.",
        levels: [
            { name: "صغار (6-9 سنوات)", desc: "التعاون — الاستماع — التعبير عن النفس" },
            { name: "أحداث (10-13 سنة)", desc: "القيادة — حل المشكلات — العمل الجماعي" },
            { name: "ناشئة (14-17 سنة)", desc: "مهارات التفاوض — التخطيط — الطموح" },
        ],
        outcomes: [
            "التواصل الفعّال مع الآخرين",
            "حل النزاعات بشكل إيجابي",
            "بناء الثقة بالنفس",
            "القيادة والعمل ضمن فريق",
        ],
        duration: "شهرين - 6 أشهر",
        sessions: "ساعة ونصف أسبوعيًا",
        age: "6-17 سنة",
    },
    {
        id: "math",
        slug: "math",
        emoji: "🧮",
        icon: Brain,
        color: "bg-red-50 text-red-500",
        accent: "#ef4444",
        title: "الرياضيات الممتعة",
        tagline: "اجعل الأرقام صديقك!",
        description: "نُحوّل الرياضيات من مادة يخشاها الأطفال إلى تجربة ممتعة ومثيرة، من خلال ألعاب وتحديات وأنشطة تفاعلية تُرسّخ الفهم العميق.",
        levels: [
            { name: "مبتدئ", desc: "الأعداد — الجمع والطرح — الأشكال" },
            { name: "متوسط", desc: "الكسور — المساحات — المعادلات البسيطة" },
            { name: "متقدم", desc: "الجبر — الهندسة — الاحتمالات" },
        ],
        outcomes: [
            "حب الرياضيات وعدم الخوف منها",
            "حل المسائل بطرق مختلفة",
            "التفكير الرياضي المنطقي",
            "التفوق في مادة الرياضيات المدرسية",
        ],
        duration: "3-6 أشهر",
        sessions: "ساعتان أسبوعيًا",
        age: "6-15 سنة",
    },
    {
        id: "sports-nutrition",
        slug: "sports-nutrition",
        emoji: "🏃‍♀️",
        icon: Dumbbell,
        color: "bg-teal-50 text-teal-600",
        accent: "#0d9488",
        title: "الصحة واللياقة للأطفال",
        tagline: "عقل سليم في جسم سليم!",
        description: "برنامج متكامل يُعلّم الأطفال أسس التغذية السليمة وممارسة الرياضة والعناية بالصحة النفسية لبناء عادات صحية تدوم مدى الحياة.",
        levels: [
            { name: "مبتدئ", desc: "التغذية — النوم — النشاط اليومي" },
            { name: "متوسط", desc: "الرياضة — إدارة التوتر — الصحة النفسية" },
            { name: "متقدم", desc: "خطة صحية شخصية — أهداف رياضية" },
        ],
        outcomes: [
            "عادات غذائية سليمة وصحية",
            "بناء روتين نشاط بدني منتظم",
            "التعامل مع التوتر والضغوط",
            "الوعي بالصحة النفسية",
        ],
        duration: "شهران - 3 أشهر",
        sessions: "ساعة أسبوعيًا",
        age: "6-17 سنة",
    },
];

// ─── ProgramCard ─────────────────────────────────────────────────────────────
function ProgramCard({ program, isOpen, onToggle }: {
    program: typeof programs[0]; isOpen: boolean; onToggle: () => void
}) {
    const Icon = program.icon;
    return (
        <div className={`bg-white rounded-3xl border transition-all duration-300 overflow-hidden ${isOpen ? "border-[#00833e] shadow-xl" : "border-gray-100 shadow-sm hover:shadow-md"}`}>
            {/* Header */}
            <button onClick={onToggle} className="w-full text-right p-6 flex items-center gap-4">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl shrink-0 ${program.color}`}>
                    {program.emoji}
                </div>
                <div className="flex-1 min-w-0">
                    <h3 className="font-black text-[#121f3e] text-lg">{program.title}</h3>
                    <p className="text-sm text-gray-500 mt-0.5">{program.tagline}</p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                    <span className="text-xs font-bold text-gray-400 hidden sm:block">{program.age}</span>
                    {isOpen
                        ? <ChevronUp className="w-5 h-5 text-[#00833e]" />
                        : <ChevronDown className="w-5 h-5 text-gray-400" />
                    }
                </div>
            </button>

            {/* Expanded Content */}
            {isOpen && (
                <div className="px-6 pb-7 border-t border-gray-50 pt-5 space-y-6">
                    <p className="text-gray-500 leading-relaxed">{program.description}</p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Levels */}
                        <div>
                            <h4 className="font-bold text-[#121f3e] text-sm mb-3">مستويات البرنامج</h4>
                            <div className="space-y-2">
                                {program.levels.map((l, i) => (
                                    <div key={i} className="flex items-start gap-2">
                                        <div className="w-5 h-5 rounded-full bg-[#121f3e] text-white text-xs flex items-center justify-center shrink-0 mt-0.5 font-bold">{i + 1}</div>
                                        <div>
                                            <p className="text-sm font-bold text-[#121f3e]">{l.name}</p>
                                            <p className="text-xs text-gray-500">{l.desc}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Outcomes */}
                        <div>
                            <h4 className="font-bold text-[#121f3e] text-sm mb-3">ماذا سيتعلم طفلك؟</h4>
                            <ul className="space-y-2">
                                {program.outcomes.map((o, i) => (
                                    <li key={i} className="flex items-center gap-2 text-sm text-gray-600">
                                        <div className="w-4 h-4 rounded-full bg-[#00833e]/10 flex items-center justify-center shrink-0">
                                            <svg className="w-2.5 h-2.5 text-[#00833e]" fill="none" viewBox="0 0 16 16">
                                                <path d="M3 7.5L6.2 11 13 4" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                                            </svg>
                                        </div>
                                        {o}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>

                    {/* Meta + CTA */}
                    <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-gray-50">
                        <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                            <span>⏱ {program.sessions}</span>
                            <span>📅 {program.duration}</span>
                            <span>🔢 الفئة العمرية: {program.age}</span>
                        </div>
                        <div className="flex gap-3">
                            <Link href="/courses" className="flex items-center gap-2 bg-[#00833e] hover:bg-[#006f34] text-white font-bold px-5 py-2.5 rounded-xl transition-colors text-sm">
                                سجّل الآن
                                <ArrowLeft className="w-4 h-4" />
                            </Link>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

// ─── Page ────────────────────────────────────────────────────────────────────
export default function ProgramsPage() {
    const [open, setOpen] = useState<string | null>("coding");

    return (
        <div dir="rtl" className="min-h-screen bg-[#f5f8f9]">
            {/* Hero */}
            <section className="bg-[#121f3e] py-20 text-center relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-[#00833e]/15 to-transparent" />
                <div className="max-w-3xl mx-auto px-4 relative z-10 space-y-5">
                    <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 text-white px-5 py-2 rounded-full text-sm font-bold">
                        <Star className="w-4 h-4 text-[#ffc94d]" />
                        برامجنا التعليمية
                    </div>
                    <h1 className="text-4xl md:text-5xl font-black text-white leading-tight">
                        برامج CodeKick Academy<br />
                        <span className="text-[#00833e]">المتكاملة لطفلك</span>
                    </h1>
                    <p className="text-white/60 text-lg max-w-2xl mx-auto">
                        {programs.length} برامج متنوعة تغطي البرمجة، اللغة، الذكاء الاصطناعي، المهارات الحياتية، الرياضيات، والصحة — كل ما يحتاجه طفلك ليتفوق.
                    </p>
                </div>
            </section>

            {/* Stats Bar */}
            <div className="bg-white border-b border-gray-100">
                <div className="max-w-6xl mx-auto px-4 py-5">
                    <div className="flex flex-wrap justify-center gap-8">
                        {[
                            { value: `${programs.length}`, label: "برامج متنوعة" },
                            { value: "+5000", label: "طالب مسجل" },
                            { value: "6-17", label: "الفئة العمرية" },
                            { value: "3", label: "مستويات لكل برنامج" },
                        ].map(s => (
                            <div key={s.label} className="text-center">
                                <div className="text-2xl font-black text-[#121f3e]">{s.value}</div>
                                <div className="text-xs text-gray-500">{s.label}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Programs List */}
            <section className="py-16 px-4">
                <div className="max-w-4xl mx-auto space-y-4">
                    {programs.map(prog => (
                        <ProgramCard
                            key={prog.id}
                            program={prog}
                            isOpen={open === prog.id}
                            onToggle={() => setOpen(open === prog.id ? null : prog.id)}
                        />
                    ))}
                </div>
            </section>

            {/* CTA */}
            <section className="py-16 px-4">
                <div className="max-w-4xl mx-auto bg-[#121f3e] rounded-3xl p-10 text-center relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-[#00833e]/20 to-transparent" />
                    <div className="relative z-10 space-y-4">
                        <div className="text-5xl">🎯</div>
                        <h2 className="text-3xl font-black text-white">مش عارف تختار البرنامج المناسب؟</h2>
                        <p className="text-white/60">تواصل معنا وهنساعدك تختار البرنامج المثالي لطفلك</p>
                        <div className="flex flex-wrap justify-center gap-4 pt-2">
                            <Link href="/register" className="bg-[#00833e] hover:bg-[#006f34] text-white font-bold px-8 py-3.5 rounded-xl transition-colors">
                                ابدأ الآن مجانًا
                            </Link>
                            <Link href="/contactus" className="bg-white/10 hover:bg-white/20 text-white border border-white/20 font-bold px-8 py-3.5 rounded-xl transition-colors">
                                استشارة مجانية
                            </Link>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}
