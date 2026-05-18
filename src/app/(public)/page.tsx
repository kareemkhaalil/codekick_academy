"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { useTheme } from "@/components/ThemeProvider";
import { getCourses, type Course } from "@/lib/api";
import { getMediaUrl } from "@/lib/utils";
import { Star, ChevronDown, ChevronUp, Phone, Users, BookOpen, Award, PlayCircle, ChevronLeft } from "lucide-react";

// ─── Types ─────────────────────────────────────────────────────────────────────
type Testimonial = { id: number; name: string; role: string; comment: string; rating: number };
type FAQ = { question: string; answer: string };

// ─── Data (static placeholders – can be made dynamic later) ─────────────────
const testimonials: Testimonial[] = [
    { id: 1, name: "ريان السعيد", role: "طالب مهتم بالبرمجة", comment: "الشرح كان بسيط وواضح، والأنشطة التفاعلية خلتني أفهم بشكل أسرع. المنصة آمنة وسهلة التعامل للأطفال.", rating: 5 },
    { id: 2, name: "سارة محمد", role: "طالبة - مستوى مبتدئ", comment: "كورس اللغة الإنجليزية كان ممتع جداً! أصبحت أتحدث بثقة أكبر مع زملائي في المدرسة.", rating: 5 },
    { id: 3, name: "أحمد الزهراني", role: "طالب برمجة", comment: "بنيت أول لعبة بالكود وأنا في 10 سنوات! الأساتذة صبورون ومتحمسون.", rating: 5 },
    { id: 4, name: "منى عبدالله", role: "أم طالب", comment: "أرى تحسناً واضحاً في قدرة ابني على التفكير المنطقي بعد الانضمام لكود كيك.", rating: 5 },
    { id: 5, name: "يوسف حمدان", role: "طالب ذكاء اصطناعي", comment: "تعلمت كيف أصنع نموذج ذكاء اصطناعي بسيط. كورسات ممتعة وعملية.", rating: 5 },
    { id: 6, name: "نورا فريد", role: "طالبة رياضيات", comment: "الرياضيات أصبحت مادتي المفضلة بعد الكورس! طريقة الشرح رائعة.", rating: 5 },
];

const faqs: FAQ[] = [
    { question: "ما الفئة العمرية المناسبة للانضمام إلى CodeKick Academy؟", answer: "تستقبل الأكاديمية الأطفال من سن 6 إلى 17 سنة، مع برامج مصممة خصيصاً لكل مرحلة عمرية لضمان تجربة تعليمية مناسبة وفعّالة." },
    { question: "هل يحتاج الطفل إلى خبرة مسبقة في البرمجة؟", answer: "لا، لا يحتاج أي خبرة مسبقة! نوفر برامج للمبتدئين تبدأ من الأساسيات وتتدرج بشكل سلس حتى المستويات المتقدمة." },
    { question: "ما هي المهارات التي سيتعلمها طفلي؟", answer: "يتعلم طفلك البرمجة، اللغة الإنجليزية، مهارات التفكير الإبداعي، الذكاء الاصطناعي، الرياضيات، والمهارات الحياتية في بيئة تعليمية ممتعة." },
    { question: "كيف يتم ضمان سلامة الطفل أثناء التعلم أونلاين؟", answer: "نوفر بيئة رقمية آمنة ومحمية مع إشراف مستمر من المعلمين المتخصصين، وضوابط صارمة للمحتوى لضمان تجربة تعليمية آمنة." },
    { question: "هل يمكن للوالدين متابعة تقدم الطفل؟", answer: "نعم! نوفر لوحة تحكم خاصة بالوالدين لمتابعة التقدم الدراسي والحضور وإنجازات الطفل بشكل دوري." },
    { question: "ما هي طرق الدفع المتاحة؟", answer: "نقبل التحويل البنكي، البطاقات الائتمانية، والمحافظ الرقمية. كما نوفر خطط دفع مرنة لتناسب جميع الميزانيات." },
];

// ─── Home Page Component ─────────────────────────────────────────────────────
export default function HomePage() {
    const theme = useTheme();
    const [courses, setCourses] = useState<Course[]>([]);
    const [faqOpen, setFaqOpen] = useState<number | null>(null);
    const [videoOpen, setVideoOpen] = useState(false);

    useEffect(() => {
        getCourses({ is_published: true }).then(data => setCourses(data.slice(0, 6)));
    }, []);

    const tapeItems = theme.tapeItems;
    const tapeSpeed = theme.tapeSpeed;

    return (
        <div dir="rtl" className="overflow-x-hidden">

            {/* ═══════════════════════════════════════════════════════
                SECTION 1: HERO (Two Columns - Pixel Perfect)
            ═══════════════════════════════════════════════════════════ */}
            <section className="relative min-h-[90vh] flex items-center pt-20 pb-32 overflow-hidden bg-white">
                {/* Background Decoration */}
                <div className="absolute top-0 right-0 w-1/3 h-full bg-[#f8fafc] -skew-x-[15deg] translate-x-1/4" />
                <div className="absolute top-20 right-1/3 w-20 h-20 bg-primary/5 rounded-full blur-3xl" />

                <div className="max-w-7xl mx-auto px-4 xl:px-8 w-full relative z-10">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">

                        {/* Left Content */}
                        <div className="order-2 lg:order-1 space-y-12">
                            {/* Hybrid Badge */}
                            <div className="inline-flex items-center gap-3 bg-[#121f3e]/5 rounded-full p-2 pr-6 border border-[#121f3e]/10 group cursor-pointer hover:bg-[#121f3e]/10 transition-all">
                                <div className="flex items-center gap-2 bg-primary rounded-full px-5 py-2 shadow-lg shadow-primary/20">
                                    <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
                                    <span className="text-white text-xs font-black font-tajawal">مرحباً بك في الأكاديمية</span>
                                </div>
                                <span className="text-sm font-bold text-[#121f3e] font-tajawal">استكشف برامجنا التعليمية</span>
                                <ChevronLeft className="w-4 h-4 text-[#121f3e] group-hover:translate-x-1 transition-transform" />
                            </div>

                            {/* Headline */}
                            <div className="space-y-4">
                                <h1 className="text-6xl md:text-8xl font-black text-[#121f3e] leading-[1.1] font-tajawal">
                                    <span className="relative inline-block">
                                        تبدأ
                                        <div className="absolute bottom-4 left-0 w-full h-4 bg-primary/10 -rotate-2 -z-10" />
                                    </span>{" "}
                                    <span className="text-primary italic">رحلة</span>
                                    <br />
                                    <span className="tracking-tight">تمكين طفلك</span>
                                </h1>
                                <p className="text-gray-500 text-xl md:text-2xl font-medium leading-relaxed max-w-2xl font-tajawal">
                                    نحن نؤمن بأن كل طفل مبدع بالفطرة. CodeKick تمنحهم الأدوات والبيئة المناسبة لتحويل هذا الإبداع إلى مهارات رقمية وحياتية حقيقية.
                                </p>
                            </div>

                            {/* CTA Buttons */}
                            <div className="flex flex-wrap gap-6 pt-4">
                                <Link href="/courses" className="btn-flip-effect flex items-center justify-center gap-4 bg-primary text-white font-black px-12 py-6 rounded-3xl text-xl shadow-2xl shadow-primary/30 transition-all hover:scale-105" data-text="ابدأ رحلة التعلم الآن">
                                    <span>ابدأ رحلة التعلم الآن</span>
                                    <PlayCircle className="w-7 h-7" />
                                </Link>
                                <Link href="/contact" className="flex items-center justify-center gap-4 border-2 border-[#121f3e] text-[#121f3e] font-black px-12 py-6 rounded-3xl hover:bg-[#121f3e] hover:text-white transition-all text-xl shadow-xl shadow-black/5 font-tajawal">
                                    <span>تواصل معنا</span>
                                    <Phone className="w-6 h-6" />
                                </Link>
                            </div>

                            {/* Trust Badge */}
                            <div className="flex items-center gap-6 pt-8">
                                <div className="flex -space-x-4 rtl:space-x-reverse">
                                    {[1, 2, 3, 4].map(i => (
                                        <div key={i} className="w-14 h-14 rounded-full border-4 border-white bg-gray-200 flex items-center justify-center font-black text-[#121f3e] text-xs">
                                            {i}
                                        </div>
                                    ))}
                                </div>
                                <div className="space-y-1">
                                    <div className="flex items-center gap-1">
                                        {[...Array(5)].map((_, i) => (
                                            <Star key={i} className="w-5 h-5 text-accent fill-accent" />
                                        ))}
                                    </div>
                                    <p className="text-lg font-black text-[#121f3e] font-tajawal leading-none">انضم لـ 5,000+ عائلة تثق بنا</p>
                                </div>
                            </div>
                        </div>

                        {/* Right Content: Refined Image Case */}
                        <div className="order-1 lg:order-2 relative group">
                            <div className="relative z-10 w-full aspect-square rounded-[4rem] overflow-hidden shadow-[0_50px_100px_-20px_rgba(0,0,0,0.15)] transition-transform duration-700 group-hover:scale-[1.02]">
                                <img
                                    src="/hero-main.png"
                                    alt="Learning Hero"
                                    className="w-full h-full object-cover"
                                />
                                {/* Overlay Decorations */}
                                <div className="absolute inset-0 bg-gradient-to-tr from-[#121f3e]/20 via-transparent to-transparent" />

                                {/* Floating Badge - TOP LEFT */}
                                <div className="absolute top-10 left-10 bg-white/90 backdrop-blur rounded-[2rem] p-6 shadow-2xl border border-white/50 animate-bounce transition-all duration-[3000ms]">
                                    <div className="flex items-center gap-4">
                                        <div className="w-14 h-14 bg-accent/20 rounded-2xl flex items-center justify-center text-3xl">💻</div>
                                        <div>
                                            <p className="font-black text-[#121f3e] text-xl font-tajawal leading-none">تعلم البرمجة</p>
                                            <p className="text-gray-500 font-bold font-tajawal text-sm mt-1">بطرق تفاعلية</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Background Decorations */}
                            <div className="absolute -top-10 -right-10 w-40 h-40 bg-accent rounded-full opacity-20 blur-3xl -z-10" />
                            <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-primary rounded-full opacity-10 blur-[100px] -z-10" />

                            {/* Floating Badge - BOTTOM RIGHT */}
                            <div className="absolute -bottom-10 -right-10 bg-[#121f3e] rounded-[2rem] p-8 shadow-2xl border border-white/10 z-20">
                                <div className="flex items-center gap-6">
                                    <div className="flex flex-col items-center">
                                        <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center">
                                            <Users className="w-8 h-8 text-white" />
                                        </div>
                                    </div>
                                    <div>
                                        <p className="text-white text-4xl font-black leading-none font-tajawal tracking-tight">+5,000</p>
                                        <p className="text-white/40 font-bold font-tajawal text-lg mt-2 uppercase tracking-widest">طالب متميز</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                    </div>
                </div>
            </section>

            {/* ═══════════════════════════════════════════════════════
                SECTION 2: TAPES (Moving Lines) - Admin Controlled
            ═══════════════════════════════════════════════════════════ */}
            {theme.tapeEnabled && (
                <section className="relative h-24 md:h-32 overflow-hidden my-0 z-20 bg-white">
                    {/* Tape 1 (Primary Color) */}
                    <div
                        className="absolute inset-x-0 top-0 h-16 md:h-20 flex items-center overflow-hidden shadow-[0_15px_30px_-10px_rgba(0,131,62,0.3)]"
                        style={{
                            backgroundColor: theme.tapePrimaryColor || "#00833e",
                            transform: "rotate(-2.5deg) scaleX(1.1)",
                        }}
                    >
                        <div
                            className="animate-tapes-forward flex whitespace-nowrap items-center gap-12"
                            style={{ animationDuration: `${tapeSpeed}s` }}
                        >
                            {[...Array(4)].map((_, loop) => (
                                <div key={loop} className="flex gap-12 items-center shrink-0">
                                    {tapeItems.map((item, idx) => (
                                        <div key={`${loop}-${idx}`} className="flex items-center gap-6">
                                            <span className="text-white font-black text-xl md:text-3xl whitespace-nowrap font-tajawal tracking-tight">{item}</span>
                                            <div className="w-3 h-3 rounded-full bg-white/40 ring-4 ring-white/10" />
                                        </div>
                                    ))}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Tape 2 (Secondary Color) */}
                    <div
                        className="absolute inset-x-0 top-2 md:top-4 h-16 md:h-20 flex items-center overflow-hidden shadow-[0_25px_50px_-15px_rgba(18,31,62,0.4)]"
                        style={{
                            backgroundColor: theme.tapeSecondaryColor || "#121f3e",
                            transform: "rotate(1.5deg) scaleX(1.1)",
                        }}
                    >
                        <div
                            className="animate-tapes-reverse flex whitespace-nowrap items-center gap-12"
                            style={{ animationDuration: `${tapeSpeed}s` }}
                        >
                            {[...Array(4)].map((_, loop) => (
                                <div key={loop} className="flex gap-12 items-center shrink-0">
                                    {[...tapeItems].reverse().map((item, idx) => (
                                        <div key={`${loop}-${idx}`} className="flex items-center gap-6">
                                            <span className="text-white font-black text-xl md:text-3xl whitespace-nowrap font-tajawal tracking-tight">{item}</span>
                                            <Star className="w-6 h-6 text-accent fill-accent animate-pulse" />
                                        </div>
                                    ))}
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            )}



            {/* ═══════════════════════════════════════════════════════
                SECTION 3: ABOUT (Why Choose Us - High End)
            ═══════════════════════════════════════════════════════════ */}
            <section className="py-32 relative bg-white overflow-hidden">
                <div className="max-w-7xl mx-auto px-4 xl:px-8">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-24 items-center">

                        {/* Images Side with Composition */}
                        <div className="relative">
                            <div className="relative z-10 rounded-[3rem] overflow-hidden shadow-2xl transition-transform hover:rotate-1 duration-700">
                                <div className="bg-gradient-to-br from-primary/5 to-[#121f3e]/5 p-20 flex items-center justify-center min-h-[500px]">
                                    <div className="text-center space-y-8 animate-in slide-in-from-bottom-10">
                                        <div className="text-[12rem] opacity-20 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 font-black text-primary select-none pointer-events-none">Code</div>
                                        <div className="text-9xl drop-shadow-2xl">🎓</div>
                                        <div className="space-y-2">
                                            <p className="text-4xl font-black text-[#121f3e] font-tajawal">تعليم متميز</p>
                                            <p className="text-primary font-bold font-tajawal text-xl tracking-widest uppercase">للأطفال المبدعين</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Floating Stats Overlay */}
                            <div className="absolute -bottom-10 -left-10 bg-white rounded-3xl shadow-[0_30px_60px_-15px_rgba(0,0,0,0.2)] p-8 border border-gray-100 z-20 max-w-[260px] animate-in zoom-in-90 duration-1000">
                                <div className="flex items-center gap-6">
                                    <div className="w-16 h-16 bg-accent rounded-2xl flex items-center justify-center text-4xl shadow-lg shadow-accent/20">🏆</div>
                                    <div>
                                        <p className="font-black text-[#121f3e] text-3xl font-tajawal leading-none">+25</p>
                                        <p className="text-gray-500 font-bold font-tajawal text-sm mt-2">برنامج تعليمي متطور</p>
                                    </div>
                                </div>
                            </div>

                            {/* Decorative Elements */}
                            <div className="absolute top-1/4 -right-20 w-40 h-40 bg-primary/10 rounded-full blur-3xl -z-10" />
                        </div>

                        {/* Content Side */}
                        <div className="space-y-10">
                            <div className="inline-flex items-center gap-3 bg-primary/5 text-primary rounded-full px-6 py-3 text-sm font-black border border-primary/10 font-tajawal">
                                <span className="w-2 h-2 bg-primary rounded-full" />
                                لماذا نحن؟
                            </div>
                            <h2 className="text-5xl md:text-6xl font-black text-[#121f3e] leading-[1.15] font-tajawal">
                                بيئة تعليمية ذكية <br className="hidden md:block" /> تجعل التعلم <span className="text-primary italic">مغامرة</span> ممتعة
                            </h2>
                            <p className="text-gray-500 text-xl font-medium leading-relaxed font-tajawal">
                                في CodeKick، نحن لا نُدرّس المهارات فحسب، بل نبني الثقة. برامجنا مُصممة لتناسب وتيرة طفلك الخاصة، مع التركيز على التعلم بالممارسة والترفيه الهادف.
                            </p>

                            {/* Features Grid */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
                                {[
                                    { title: "الأمان والمرونة", desc: "بيئة آمنة تماماً للأطفال مع جداول مرنة تناسب العائلة." },
                                    { title: "دعم مخصص", desc: "نظام متابعة دوري مع الوالدين لضمان أفضل نتائج." }
                                ].map((feat, i) => (
                                    <div key={i} className="space-y-3 group cursor-default">
                                        <div className="flex items-center gap-3">
                                            <div className="w-2 h-8 bg-primary rounded-full group-hover:h-10 transition-all" />
                                            <h4 className="text-xl font-black text-[#121f3e] font-tajawal">{feat.title}</h4>
                                        </div>
                                        <p className="text-gray-400 font-medium leading-relaxed font-tajawal pl-5">{feat.desc}</p>
                                    </div>
                                ))}
                            </div>

                            <div className="pt-8 flex flex-wrap gap-6">
                                <Link href="/register" className="btn-flip-effect flex items-center gap-4 bg-primary text-white font-black px-12 py-5 rounded-3xl transition-all shadow-xl shadow-primary/20" data-text="انضم إلينا الآن">
                                    <span className="font-tajawal">انضم إلينا الآن</span>
                                    <PlayCircle className="w-6 h-6" />
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ═══════════════════════════════════════════════════════
                SECTION 4: JOURNEY (The Experience Card)
            ═══════════════════════════════════════════════════════════ */}
            <section className="py-20 relative bg-[#f8fafc] overflow-hidden">
                <div className="max-w-7xl mx-auto px-4 xl:px-8">
                    <div className="bg-white rounded-[4rem] shadow-[0_50px_100px_-30px_rgba(0,0,0,0.1)] border border-gray-100/50 overflow-hidden relative group">
                        {/* Interactive Mask Overlay */}
                        <div className="absolute top-0 right-0 w-1/3 h-full bg-primary/5 -skew-x-[20deg] translate-x-1/2 transition-transform duration-1000 group-hover:translate-x-1/3" />

                        <div className="grid grid-cols-1 lg:grid-cols-2 relative z-10">

                            {/* Content */}
                            <div className="p-12 md:p-20 space-y-10">
                                <div className="flex items-center gap-6">
                                    <div className="w-20 h-20 bg-primary/10 rounded-3xl flex items-center justify-center shadow-inner group-hover:rotate-6 transition-transform">
                                        <BookOpen className="w-10 h-10 text-primary" />
                                    </div>
                                    <div className="w-px h-12 bg-gray-100" />
                                    <div className="bg-[#121f3e] text-white font-black px-6 py-2.5 rounded-full text-xs font-tajawal tracking-wider uppercase">
                                        اكتشف التجربة
                                    </div>
                                </div>

                                <div className="space-y-6">
                                    <h2 className="text-4xl md:text-5xl font-black text-[#121f3e] leading-[1.2] font-tajawal">
                                        رحلة تعليمية <br /> متكاملة لبناء <span className="text-primary italic">عقل مبتكر</span>
                                    </h2>
                                    <p className="text-gray-500 text-lg font-medium leading-relaxed font-tajawal">
                                        من خلال نهجنا التعليمي المبتكر، نهدف لتحويل طفلك من مجرد مُستهلك للتكنولوجيا إلى صانع لها. نركز على المنطق، الرياضيات، واللغة كقاعدة صلبة للمستقبل الرقمي.
                                    </p>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {[
                                        "مشاريع تعليمية واقعية",
                                        "تطوير التفكير المنطقي",
                                        "تعلّم من الصفر للاحتراف",
                                        "تعزيز المهارات الحياتية"
                                    ].map(item => (
                                        <div key={item} className="flex items-center gap-3 bg-gray-50/50 rounded-2xl p-4 border border-gray-100 hover:bg-white hover:shadow-lg transition-all">
                                            <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center shrink-0 shadow-lg shadow-primary/20">
                                                <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 16 16"><path d="M3 7.5L6.2 11 13 4" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>
                                            </div>
                                            <span className="font-bold text-[#121f3e] font-tajawal">{item}</span>
                                        </div>
                                    ))}
                                </div>

                                <div className="pt-6">
                                    <Link href={theme.moduleCoursesEnabled ? "/courses" : "/packages"} className="btn-flip-effect flex items-center justify-center md:inline-flex gap-4 bg-[#121f3e] text-white font-black px-12 py-5 rounded-3xl transition-all shadow-2xl shadow-black/20" data-text={theme.moduleCoursesEnabled ? "استكشف كورساتنا" : "استكشف باقاتنا"}>
                                        <span className="font-tajawal">{theme.moduleCoursesEnabled ? "استكشف كورساتنا" : "استكشف باقاتنا"}</span>
                                        <ChevronLeft className="w-6 h-6" />
                                    </Link>
                                </div>
                            </div>

                            {/* Image Side - Visual Composition */}
                            <div className="bg-[#121f3e] flex items-center justify-center p-20 min-h-[450px] relative overflow-hidden">
                                <div className="absolute inset-0 bg-gradient-to-br from-primary/30 to-transparent" />
                                {/* Modern Abstract Elements */}
                                <div className="absolute top-0 left-0 w-full h-full">
                                    <div className="absolute top-10 right-10 w-32 h-32 border-4 border-white/5 rounded-full" />
                                    <div className="absolute bottom-1/4 left-10 w-20 h-20 bg-accent/20 rounded-3xl rotate-12 blur-xl" />
                                </div>

                                <div className="relative z-10 text-center space-y-8 animate-in zoom-in-95 duration-700">
                                    <div className="text-[10rem] leading-none drop-shadow-[0_20px_50px_rgba(255,255,255,0.1)]">🚀</div>
                                    <div className="space-y-2">
                                        <p className="text-4xl font-black text-white font-tajawal tracking-tight">ابدأ اليوم!</p>
                                        <div className="w-32 h-2 bg-primary rounded-full mx-auto" />
                                        <p className="text-white/40 font-bold group-hover:text-white/60 transition-colors uppercase tracking-[0.2em] pt-4">Your CodeKick Story</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ═══════════════════════════════════════════════════════
                SECTION 5: COURSES GRID (Modern Cards)
            ═══════════════════════════════════════════════════════════ */}
            {(theme.moduleCoursesEnabled || theme.modulePackagesEnabled) && (
                <section className="py-32 relative bg-primary overflow-hidden">
                    {/* Background Pattern */}
                    <div className="absolute inset-0 opacity-10 pointer-events-none">
                        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:40px_40px]" />
                    </div>

                    <div className="max-w-7xl mx-auto px-4 xl:px-8 relative z-10">
                        {/* Header */}
                        <div className="flex flex-col md:flex-row justify-between items-end gap-10 mb-20 text-right">
                            <div className="space-y-6 max-w-2xl">
                                <div className="inline-flex items-center gap-3 bg-white/10 text-white rounded-full px-6 py-3 text-sm font-black border border-white/20 font-tajawal">
                                    <span className="w-2 h-2 bg-accent rounded-full animate-pulse" />
                                    برامجنا التعليمية
                                </div>
                                <h2 className="text-5xl md:text-6xl font-black text-white leading-tight font-tajawal">
                                    اكتشف مسار <br /> الإبداع الخاص بطفلك
                                </h2>
                            </div>
                            <Link href="/courses" className="hidden md:flex items-center gap-4 bg-white text-primary font-black px-10 py-5 rounded-3xl hover:bg-accent hover:text-white transition-all shadow-2xl shadow-black/10 font-tajawal">
                                <span>عرض جميع المسارات</span>
                                <ChevronLeft className="w-6 h-6" />
                            </Link>
                        </div>

                        {/* Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                            {courses.slice(0, 6).map((course, idx) => (
                                <div key={course.id} className="group bg-white rounded-[2.5rem] overflow-hidden shadow-2xl transition-all duration-500 hover:-translate-y-4 border border-white/10 flex flex-col h-full">
                                    {/* Thumbnail */}
                                    <div className="relative aspect-[16/10] overflow-hidden">
                                        <img
                                            src={getMediaUrl(course.thumbnail_url || course.banner_image_url)}
                                            alt={course.title}
                                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                                        {/* Category Badge */}
                                        <div className="absolute top-6 right-6">
                                            <div className="bg-white/90 backdrop-blur text-primary font-black px-5 py-2 rounded-2xl text-xs shadow-xl font-tajawal uppercase tracking-wider">
                                                {course.category || "عام"}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Content */}
                                    <div className="p-10 space-y-6 flex-1 flex flex-col">
                                        <div className="space-y-3">
                                            <h3 className="text-2xl font-black text-[#121f3e] leading-tight font-tajawal group-hover:text-primary transition-colors line-clamp-2">
                                                {course.title}
                                            </h3>
                                            <p className="text-gray-500 font-medium font-tajawal line-clamp-2 leading-relaxed">
                                                {course.short_desc || "تعلم مهارات جديدة بطرق ممتعة وتفاعلية مع نخبة من الخبراء."}
                                            </p>
                                        </div>

                                        {/* Footer */}
                                        <div className="pt-6 mt-auto border-t border-gray-100 flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <div className="flex items-center gap-1">
                                                    <Star className="w-4 h-4 text-accent fill-accent" />
                                                    <span className="text-[#121f3e] font-black text-sm">{course.rating?.toFixed(1) || "5.0"}</span>
                                                </div>
                                                <span className="text-gray-400 text-xs font-bold">({course.reviews_count || 120} تقييم)</span>
                                            </div>
                                            <Link href={`/courses/${course.id}`} className="w-12 h-12 rounded-2xl bg-primary/5 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all shadow-inner">
                                                <ChevronLeft className="w-6 h-6" />
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Mobile CTA */}
                        <div className="mt-16 text-center md:hidden">
                            <Link href="/courses" className="inline-flex items-center gap-4 bg-white text-primary font-black px-12 py-5 rounded-3xl font-tajawal">
                                <span>عرض الكل</span>
                                <ChevronLeft className="w-6 h-6" />
                            </Link>
                        </div>
                    </div>
                </section>
            )}

            {/* ═══════════════════════════════════════════════════════
                SECTION 6: ACHIEVEMENTS (The Impact)
            ═══════════════════════════════════════════════════════════ */}
            <section className="py-32 bg-white relative overflow-hidden">
                <div className="max-w-7xl mx-auto px-4 xl:px-8">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-24 items-center">

                        <div className="space-y-12">
                            <div className="space-y-6">
                                <span className="text-primary font-black tracking-[0.2em] uppercase text-sm font-tajawal">إنجازاتنا</span>
                                <h2 className="text-5xl md:text-6xl font-black text-[#121f3e] leading-tight font-tajawal">
                                    نصنع مستقبلاً <br /> أفضل <span className="text-primary italic">بكل فخر</span>
                                </h2>
                                <p className="text-gray-500 text-xl font-medium leading-relaxed font-tajawal">
                                    نحن ملتزمون بتقديم تعليم عالي الجودة يُحدث فرقاً حقيقياً في حياة الطلاب. أرقامنا تعكس شغفنا والتزامنا بالتميز.
                                </p>
                            </div>

                            <div className="grid grid-cols-2 gap-10">
                                {[
                                    { value: "+150", label: "كورس تفاعلي", icon: "📚", color: "bg-blue-50 text-blue-600" },
                                    { value: "+30", label: "مدرب معتمد", icon: "👨‍🏫", color: "bg-green-50 text-green-600" },
                                    { value: "4.9/5", label: "تقييم العائلات", icon: "⭐️", color: "bg-yellow-50 text-yellow-600" },
                                    { value: "24/7", label: "دعم مستمر", icon: "💬", color: "bg-purple-50 text-purple-600" }
                                ].map((item, i) => (
                                    <div key={i} className="space-y-4 group">
                                        <div className={`w-16 h-16 ${item.color} rounded-2xl flex items-center justify-center text-3xl shadow-sm group-hover:scale-110 transition-transform`}>
                                            {item.icon}
                                        </div>
                                        <div>
                                            <p className="text-4xl font-black text-[#121f3e] font-tajawal leading-none">{item.value}</p>
                                            <p className="text-gray-400 font-bold font-tajawal text-sm mt-2">{item.label}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="relative">
                            <div className="relative z-10 rounded-[4rem] overflow-hidden shadow-2xl border-8 border-gray-50 bg-[#121f3e] aspect-square flex items-center justify-center p-20">
                                <div className="text-center space-y-8">
                                    <div className="text-[12rem] opacity-10 absolute inset-0 flex items-center justify-center font-black text-white select-none">Impact</div>
                                    <Award className="w-32 h-32 text-accent" />
                                    <p className="text-3xl font-black text-white font-tajawal">شهادات معتمدة</p>
                                    <p className="text-white/40 font-medium font-tajawal">يحصل الطلاب على شهادات تكريم عند إتمام المسارات التعليمية بنجاح.</p>
                                </div>
                            </div>

                            {/* Decorative Background Circles */}
                            <div className="absolute -top-10 -left-10 w-40 h-40 bg-accent/20 rounded-full blur-3xl" />
                            <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-primary/20 rounded-full blur-3xl" />
                        </div>

                    </div>
                </div>
            </section>

            {/* ═══════════════════════════════════════════════════════
                SECTION 7: TESTIMONIALS (Modern Sliders)
            ═══════════════════════════════════════════════════════════ */}
            <section className="py-32 bg-[#f8fafc] overflow-hidden relative">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/2 h-1/2 bg-primary/5 blur-[120px] rounded-full -z-10" />

                <div className="max-w-7xl mx-auto px-4 xl:px-8">
                    <div className="text-center mb-24 space-y-6">
                        <div className="inline-flex items-center gap-3 bg-accent/20 text-[#121f3e] rounded-full px-6 py-3 text-sm font-black font-tajawal">
                            العائلات تثق بنا ❤️
                        </div>
                        <h2 className="text-5xl md:text-6xl font-black text-[#121f3e] leading-tight font-tajawal">
                            قصص نجاح من <br /> <span className="text-primary italic">عائلة</span> CodeKick
                        </h2>
                    </div>

                    {/* Row 1 (→) */}
                    <div className="flex overflow-hidden pb-10" dir="ltr">
                        <div className="animate-testimonials-forward flex gap-8">
                            {[...testimonials, ...testimonials].map((t, i) => (
                                <TestimonialCard key={`r1-${i}`} testimonial={t} />
                            ))}
                        </div>
                    </div>

                    {/* Row 2 (←) */}
                    <div className="flex overflow-hidden mt-10" dir="ltr">
                        <div className="animate-testimonials-reverse flex gap-8">
                            {[...testimonials, ...testimonials].reverse().map((t, i) => (
                                <TestimonialCard key={`r2-${i}`} testimonial={t} />
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* ═══════════════════════════════════════════════════════
                SECTION 8: VIDEO SECTION (The Big Reveal)
            ═══════════════════════════════════════════════════════════ */}
            <section className="py-20 bg-[#121f3e] relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-transparent to-transparent" />

                <div className="max-w-6xl mx-auto px-4 xl:px-8 relative z-10">
                    <div className="text-center space-y-8 mb-16">
                        <div className="w-20 h-2 bg-primary rounded-full mx-auto" />
                        <h2 className="text-5xl md:text-6xl font-black text-white leading-tight font-tajawal">شاهد التجربة <br /> <span className="text-accent">التعليمية</span> بنفسك</h2>
                        <p className="text-white/40 text-xl font-medium max-w-2xl mx-auto font-tajawal">نأخذكم في جولة سريعة داخل حصصنا التفاعلية لنرى كيف يستجيب الأطفال للمحتوى التعليمي المبتكر.</p>
                    </div>

                    {/* Video Case */}
                    <div className="relative p-4 md:p-8 bg-white/5 rounded-[4rem] border border-white/10 backdrop-blur-xl shadow-2xl">
                        <div className="relative aspect-video rounded-[3rem] overflow-hidden bg-black/40 group">
                            {videoOpen ? (
                                <iframe
                                    src="https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1"
                                    className="w-full h-full"
                                    allow="autoplay; fullscreen"
                                    title="CodeKick Academy Video"
                                />
                            ) : (
                                <>
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                                    <div className="absolute inset-0 flex items-center justify-center">
                                        <button
                                            onClick={() => setVideoOpen(true)}
                                            className="w-32 h-32 bg-primary rounded-full flex items-center justify-center hover:scale-110 transition-all shadow-[0_0_50px_rgba(0,131,62,0.5)] group-hover:shadow-[0_0_80px_rgba(0,131,62,0.7)]"
                                        >
                                            <PlayCircle className="w-16 h-16 text-white fill-white animate-pulse" />
                                        </button>
                                    </div>
                                    <div className="absolute bottom-12 left-12 right-12 flex justify-between items-end">
                                        <div className="space-y-2">
                                            <p className="text-white text-3xl font-black font-tajawal">رحلة في عالم البرمجة</p>
                                            <p className="text-white/60 font-medium font-tajawal">فيديو توضيحي • 3 دقائق</p>
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </section>

            {/* ═══════════════════════════════════════════════════════
                SECTION 9: FAQ (Accordion Refined)
            ═══════════════════════════════════════════════════════════ */}
            <section className="py-32 bg-white">
                <div className="max-w-4xl mx-auto px-4 xl:px-8">
                    <div className="text-center mb-24 space-y-6">
                        <div className="inline-flex items-center gap-3 bg-primary/5 text-primary rounded-full px-6 py-3 text-sm font-black border border-primary/10 font-tajawal">
                            لديك استفسار؟
                        </div>
                        <h2 className="text-5xl md:text-6xl font-black text-[#121f3e] leading-tight font-tajawal">الأسئلة الشائعة</h2>
                    </div>

                    <div className="space-y-6">
                        {faqs.map((faq, idx) => (
                            <div key={idx} className={`rounded-3xl transition-all duration-500 border ${faqOpen === idx ? "bg-gray-50 border-primary/20 shadow-xl shadow-primary/5" : "bg-white border-gray-100 hover:border-gray-200"}`}>
                                <button
                                    onClick={() => setFaqOpen(faqOpen === idx ? null : idx)}
                                    className="w-full flex items-center justify-between p-8 text-right font-black text-xl text-[#121f3e] font-tajawal"
                                >
                                    <span>{faq.question}</span>
                                    <div className={`w-10 h-10 rounded-2xl flex items-center justify-center transition-all ${faqOpen === idx ? "bg-primary text-white rotate-180" : "bg-gray-100 text-gray-400"}`}>
                                        {faqOpen === idx ? <ChevronUp className="w-6 h-6" /> : <ChevronDown className="w-6 h-6" />}
                                    </div>
                                </button>
                                <div className={`overflow-hidden transition-all duration-500 ${faqOpen === idx ? "max-h-[500px] opacity-100" : "max-h-0 opacity-0"}`}>
                                    <div className="px-8 pb-8 text-gray-500 font-medium text-lg leading-relaxed font-tajawal border-t border-gray-100/50 pt-6">
                                        {faq.answer}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="mt-20 p-12 bg-[#121f3e] rounded-[3rem] text-center space-y-8 relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-32 h-full bg-primary/20 -skew-x-[20deg] translate-x-12" />
                        <div className="relative z-10 space-y-4">
                            <h3 className="text-3xl font-black text-white font-tajawal">لم تجد إجابتك؟</h3>
                            <p className="text-white/40 font-medium font-tajawal text-lg">نحن هنا للمساعدة! تواصل معنا مباشرة عبر الواتساب أو عبر نموذج التواصل.</p>
                            <div className="flex flex-wrap justify-center gap-6 pt-4">
                                <Link href="/contact" className="bg-white text-[#121f3e] font-black px-10 py-5 rounded-3xl hover:bg-accent transition-all font-tajawal shadow-2xl shadow-black/20">تواصل معنا الآن</Link>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ═══════════════════════════════════════════════════════
                WhatsApp Floating Button
            ═══════════════════════════════════════════════════════════ */}
            {theme.showWhatsAppButton && theme.whatsAppNumber && (
                <a
                    href={`https://wa.me/${theme.whatsAppNumber}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="fixed bottom-6 left-6 z-50 w-14 h-14 bg-[#25D366] rounded-full flex items-center justify-center shadow-2xl hover:scale-110 transition-transform"
                    aria-label="Chat on WhatsApp"
                >
                    <svg className="w-7 h-7 fill-white" viewBox="0 0 448 512">
                        <path d="M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480l117.7-30.9c32.4 17.7 68.9 27 106.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157z" />
                    </svg>
                </a>
            )}
        </div>
    );
}

// ─── Testimonial Card Component ───────────────────────────────────────────────
function TestimonialCard({ testimonial }: { testimonial: Testimonial }) {
    return (
        <div className="min-w-[400px] max-w-[400px] bg-white rounded-[2.5rem] p-10 border border-gray-100 shadow-2xl flex flex-col gap-8 transition-transform hover:-translate-y-2" dir="rtl">
            <div className="flex gap-1">
                {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="w-5 h-5 text-accent fill-accent" />
                ))}
            </div>

            <div className="text-[#121f3e] text-xl font-bold font-tajawal leading-relaxed italic opacity-80">
                &ldquo;{testimonial.comment}&rdquo;
            </div>

            <div className="flex items-center gap-5 mt-auto pt-6 border-t border-gray-50">
                <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center font-black text-primary text-2xl shadow-inner font-tajawal uppercase">
                    {testimonial.name[0]}
                </div>
                <div>
                    <p className="font-black text-[#121f3e] text-xl font-tajawal">{testimonial.name}</p>
                    <p className="text-gray-400 font-bold font-tajawal text-sm mt-1">{testimonial.role}</p>
                </div>
            </div>
        </div>
    );
}
