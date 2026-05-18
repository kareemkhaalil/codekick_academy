"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, ChevronRight, Star, Users, Package as PackageIcon, PlayCircle, Phone } from "lucide-react";
import { Course } from "@/lib/api";
import { Package } from "@/lib/packages_api";
import { getMediaUrl } from "@/lib/utils";
import { useTheme } from "@/components/ThemeProvider";
import { useMotionValue, useSpring, useTransform } from "framer-motion";
import { useRef } from "react";

// Minimalist Course Card for the renderer
function MiniCourseCard({ course }: { course: Course }) {
    const x = useMotionValue(0);
    const y = useMotionValue(0);
    const mouseXSpring = useSpring(x);
    const mouseYSpring = useSpring(y);
    const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["10deg", "-10deg"]);
    const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-10deg", "10deg"]);

    const handleMouseMove = (e: React.MouseEvent<HTMLAnchorElement>) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const xPct = (e.clientX - rect.left) / rect.width - 0.5;
        const yPct = (e.clientY - rect.top) / rect.height - 0.5;
        x.set(xPct);
        y.set(yPct);
    };

    return (
        <motion.div style={{ rotateX, rotateY, transformStyle: "preserve-3d" }} transition={{ type: "spring", stiffness: 300, damping: 20 }} className="h-full">
            <Link href={`/courses/${course.slug || course.id}`} onMouseMove={handleMouseMove} onMouseLeave={() => { x.set(0); y.set(0); }} className="group bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-2xl transition-all block h-full flex flex-col">
                <div className="relative aspect-video overflow-hidden">
                    <img src={getMediaUrl(course.thumbnail_url || course.banner_image_url)} alt={course.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#121f3e]/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <div className="p-6 flex flex-col flex-1">
                    <h3 className="font-black text-[#121f3e] text-xl mb-2 line-clamp-2 leading-tight group-hover:text-primary transition-colors">{course.title}</h3>
                    <p className="text-gray-500 text-sm line-clamp-2 mb-6 flex-1">{course.short_desc || course.description || ''}</p>
                    <div className="flex items-center justify-between text-[#121f3e] font-black w-full border-t border-gray-100 pt-4">
                        <span className="text-lg">{course.price ? `${course.price} ${course.currency || 'EGP'}` : 'مجانًا'}</span>
                        <div className="w-10 h-10 rounded-2xl bg-gray-50 flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-all">
                            <ChevronRight className="w-5 h-5 rotate-180" />
                        </div>
                    </div>
                </div>
            </Link>
        </motion.div>
    );
}

// Minimalist Package Card for the renderer
function MiniPackageCard({ pkg }: { pkg: Package }) {
    const x = useMotionValue(0);
    const y = useMotionValue(0);
    const mouseXSpring = useSpring(x);
    const mouseYSpring = useSpring(y);
    const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["10deg", "-10deg"]);
    const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-10deg", "10deg"]);

    return (
        <motion.div style={{ rotateX, rotateY, transformStyle: "preserve-3d" }} transition={{ type: "spring", stiffness: 300, damping: 20 }} className="h-full">
            <Link href={`/packages/${pkg.id}`} onMouseMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                x.set((e.clientX - rect.left) / rect.width - 0.5);
                y.set((e.clientY - rect.top) / rect.height - 0.5);
            }} onMouseLeave={() => { x.set(0); y.set(0); }} className="group bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-2xl transition-all block h-full flex flex-col">
                <div className="relative aspect-video bg-[#121f3e] p-8 flex flex-col justify-end">
                    <div className="relative z-10 text-white">
                        <PackageIcon className="w-10 h-10 text-primary mb-4" />
                        <h3 className="font-black text-2xl mb-1">{pkg.title}</h3>
                    </div>
                </div>
                <div className="p-6 flex flex-col flex-1">
                    <p className="text-gray-500 text-sm line-clamp-3 mb-6 flex-1">{pkg.description}</p>
                    <div className="flex items-center justify-between font-black w-full border-t border-gray-100 pt-4">
                        <span className="text-xl text-[#121f3e]">{pkg.price} {pkg.currency || 'EGP'}</span>
                        <div className="w-10 h-10 rounded-2xl bg-gray-50 flex items-center justify-center group-hover:bg-[#121f3e] group-hover:text-white transition-all">
                            <ArrowLeft className="w-5 h-5" />
                        </div>
                    </div>
                </div>
            </Link>
        </motion.div>
    );
}

export default function LandingPageRenderer({ blocks, allCourses = [], allPackages = [] }: { blocks: any[]; allCourses: Course[]; allPackages?: Package[] }) {
    if (!blocks || !blocks.length) return null;

    const renderHero = (data: any, id: string) => {
        if (!data) return null;
        return (
            <section key={id} className="relative bg-white pt-12 pb-24 overflow-hidden">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-12 items-center">
                    {/* Text Content */}
                    <motion.div
                        initial={{ opacity: 0, x: -50 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.8 }}
                        className="order-2 lg:order-1"
                    >
                        <div className="inline-flex items-center gap-2 bg-green-50 text-green-700 px-4 py-1.5 rounded-full text-xs font-bold mb-6">
                            <span className="bg-green-600 text-white px-2 py-0.5 rounded-full text-[10px]">جديد</span>
                            {data.badge || "مسارات احترافية لتعليم الأطفال"}
                        </div>
                        <h1 className="text-5xl lg:text-7xl font-black text-slate-800 leading-tight mb-6" style={{ fontFamily: 'var(--font-cairo), sans-serif' }}>
                            {data.title || "تبدأ من هنا رحلة طفلك نحو التعلم"}
                        </h1>
                        <p className="text-lg text-gray-500 mb-8 max-w-lg leading-relaxed">
                            {data.subtitle}
                        </p>
                        <div className="flex flex-wrap gap-4">
                            {data.ctaText && (
                                <Link href={data.ctaLink || "#"} className="bg-green-600 text-white px-8 py-4 rounded-2xl font-bold flex items-center gap-3 hover:bg-green-700 transition-all shadow-lg shadow-green-100">
                                    <span>{data.ctaText}</span>
                                    <ArrowLeft className="w-5 h-5 rotate-180" />
                                </Link>
                            )}
                            {data.secondaryCtaText && (
                                <Link href={data.secondaryCtaLink || "#"} className="border-2 border-gray-100 text-slate-700 px-8 py-4 rounded-2xl font-bold flex items-center gap-3 hover:bg-gray-50 transition-all">
                                    <PlayCircle className="w-5 h-5 text-green-600" />
                                    <span>{data.secondaryCtaText}</span>
                                </Link>
                            )}
                        </div>

                        <div className="mt-12 flex items-center gap-4">
                            <div className="flex -space-x-3 space-x-reverse">
                                {[1, 2, 3].map(i => (
                                    <img key={i} alt="User" className="w-10 h-10 rounded-full border-2 border-white shadow-sm" src={`https://i.pravatar.cc/100?u=${i + 10}`} />
                                ))}
                            </div>
                            <div className="text-xs">
                                <div className="flex items-center text-yellow-400 gap-0.5 mb-0.5">
                                    {[1, 2, 3, 4, 5].map(i => <Star key={i} className="w-3 h-3 fill-current" />)}
                                </div>
                                <p className="font-bold text-slate-800">{data.statsText || "انضم لأكثر من 5000 طالب سعيد"}</p>
                            </div>
                        </div>
                    </motion.div>

                    {/* Hero Image */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.8 }}
                        className="order-1 lg:order-2 relative"
                    >
                        <div className="absolute -top-10 -right-10 w-72 h-72 bg-yellow-100 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse"></div>
                        <div className="absolute -bottom-10 -left-10 w-72 h-72 bg-green-100 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse"></div>
                        <div className="relative z-10 rounded-[60px] overflow-hidden border-[16px] border-white shadow-2xl rotate-2 aspect-[4/5]">
                            <img src={data.heroImage || "https://images.unsplash.com/photo-1543269865-cbf427effbad?q=80&w=1000"} alt="Kid Learning" className="w-full h-full object-cover" />

                            {/* Floating UI elements */}
                            {data.floatingBadge && (
                                <motion.div
                                    animate={{ y: [0, -10, 0] }}
                                    transition={{ duration: 3, repeat: Infinity }}
                                    className="absolute top-8 left-8 bg-white/90 backdrop-blur p-4 rounded-3xl shadow-lg border border-white/50"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center text-white">
                                            <CheckCircle2 className="w-4 h-4" />
                                        </div>
                                        <div>
                                            <p className="text-[10px] text-gray-500 font-bold leading-none">{data.floatingBadge.topText}</p>
                                            <p className="text-xs font-black text-slate-800 uppercase">{data.floatingBadge.bottomText}</p>
                                        </div>
                                    </div>
                                </motion.div>
                            )}
                        </div>
                        {/* Decorative item */}
                        <div className="absolute -bottom-6 -right-6 w-24 h-24 bg-yellow-400 rounded-full flex items-center justify-center text-white font-black text-3xl shadow-xl z-20">
                            {"{ }"}
                        </div>
                    </motion.div>
                </div>
            </section>
        );
    };

    const renderMarquee = (data: any, id: string) => {
        if (!data) return null;
        const items = data.items || ["مهارات التواصل", "البرمجة والابتكار", "الرياضيات الممتعة", "تطوير الذات"];
        return (
            <div key={id} className="bg-emerald-900 py-6 overflow-hidden relative">
                <div className="flex whitespace-nowrap gap-12 items-center animate-marquee">
                    {[...items, ...items].map((item, i) => (
                        <span key={i} className="text-white/90 font-bold text-sm flex items-center gap-3">
                            <span className="text-green-400">•</span> {item}
                        </span>
                    ))}
                </div>
                <style jsx>{`
                    @keyframes marquee {
                        0% { transform: translateX(0%); }
                        100% { transform: translateX(50%); }
                    }
                    .animate-marquee {
                        animation: marquee 30s linear infinite;
                    }
                `}</style>
            </div>
        );
    };

    const renderFeatures = (data: any, id: string) => {
        if (!data) return null;
        return (
            <section key={id} className="py-24 bg-[#f8fbff]">
                <div className="container mx-auto px-4">
                    <div className="text-center mb-16 space-y-4">
                        <h2 className="text-4xl md:text-5xl font-black text-[#121f3e]">{data.title}</h2>
                        <p className="text-gray-500 text-xl max-w-2xl mx-auto">{data.subtitle}</p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {(data.items || []).map((item: any, i: number) => (
                            <motion.div key={i} whileHover={{ y: -10 }} className="bg-white p-10 rounded-[2.5rem] shadow-xl border border-gray-100 space-y-6">
                                <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center text-3xl">⭐</div>
                                <h3 className="text-2xl font-black text-[#121f3e]">{item.title}</h3>
                                <p className="text-gray-500 leading-relaxed">{item.description}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>
        );
    };

    const renderCourses = (data: any, id: string) => {
        if (!data) return null;
        const selected = allCourses.filter(c => (data.courseIds || []).includes(c.id));
        if (selected.length === 0) return null;
        return (
            <section key={id} className="py-24 bg-white">
                <div className="container mx-auto px-4">
                    <div className="flex justify-between items-end mb-16">
                        <div className="space-y-4">
                            <h2 className="text-4xl md:text-5xl font-black text-[#121f3e]">{data.title}</h2>
                            <p className="text-gray-500 text-xl">{data.subtitle}</p>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {selected.map(course => <MiniCourseCard key={course.id} course={course} />)}
                    </div>
                </div>
            </section>
        );
    };

    const renderPackages = (data: any, id: string) => {
        if (!data) return null;
        const selected = allPackages.filter(p => (data.packageIds || []).includes(p.id));
        if (selected.length === 0) return null;
        return (
            <section key={id} className="py-24 bg-[#121f3e]">
                <div className="container mx-auto px-4">
                    <div className="text-center mb-16 space-y-4">
                        <h2 className="text-4xl md:text-5xl font-black text-white">{data.title}</h2>
                        <p className="text-white/60 text-xl">{data.subtitle}</p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {selected.map(pkg => <MiniPackageCard key={pkg.id} pkg={pkg} />)}
                    </div>
                </div>
            </section>
        );
    };

    const renderHybridInfo = (data: any, id: string) => {
        if (!data) return null;
        return (
            <section key={id} className="py-24 bg-gray-50 overflow-hidden">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid lg:grid-cols-2 gap-16 items-center">
                        <motion.div
                            initial={{ opacity: 0, x: -50 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            className="relative"
                        >
                            <div className="absolute inset-0 bg-green-200/50 rounded-full scale-110 filter blur-3xl"></div>
                            <img src={data.image1 || "https://i.pravatar.cc/500"} alt="Creative" className="relative z-10 w-full max-w-md mx-auto" />
                        </motion.div>
                        <motion.div
                            initial={{ opacity: 0, x: 50 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            className="text-right"
                        >
                            <span className="bg-white px-4 py-1.5 rounded-full text-xs font-bold text-green-600 border border-green-100 mb-6 inline-block">
                                {data.badge || "عن الأكاديمية"}
                            </span>
                            <h2 className="text-4xl font-black text-slate-800 mb-8 leading-tight">
                                {data.title}
                            </h2>
                            <p className="text-gray-600 mb-10 leading-relaxed max-w-xl">
                                {data.description}
                            </p>
                            <div className="grid grid-cols-2 gap-6 mb-10">
                                {(data.stats || []).map((stat: any, i: number) => (
                                    <div key={i} className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
                                        <h3 className="text-3xl font-black text-green-600 mb-1">{stat.value}</h3>
                                        <p className="text-sm font-bold text-slate-700">{stat.label}</p>
                                        <p className="text-[10px] text-gray-400 mt-2">{stat.description}</p>
                                    </div>
                                ))}
                            </div>
                            <Link href={data.ctaLink || "#"} className="bg-emerald-600 text-white px-8 py-4 rounded-2xl font-bold inline-flex items-center gap-3 hover:bg-emerald-700 transition-all">
                                <span>{data.ctaText || "ابدأ التعلم الآن"}</span>
                                <ArrowLeft className="w-5 h-5" />
                            </Link>
                        </motion.div>
                    </div>
                </div>
            </section>
        );
    };

    const renderStats = (data: any, id: string) => {
        if (!data) return null;
        return (
            <section key={id} className="py-24 bg-slate-900 text-white rounded-[100px] my-20 mx-4 lg:mx-20 relative overflow-hidden">
                <div className="absolute inset-0 opacity-10">
                    <div className="absolute top-0 left-0 w-96 h-96 bg-green-500 rounded-full blur-[120px]"></div>
                    <div className="absolute bottom-0 right-0 w-96 h-96 bg-blue-500 rounded-full blur-[120px]"></div>
                </div>
                <div className="max-w-7xl mx-auto px-4 relative z-10">
                    <div className="text-center mb-16">
                        <span className="text-green-400 text-xs font-bold tracking-widest uppercase mb-4 block">{data.badge || "إنجازاتنا"}</span>
                        <h2 className="text-4xl lg:text-5xl font-black mb-4">{data.title}</h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                        {(data.items || []).map((item: any, i: number) => (
                            <motion.div
                                key={i}
                                whileHover={{ y: -5 }}
                                className="bg-white/5 backdrop-blur border border-white/10 p-8 rounded-3xl text-right"
                            >
                                <div className="w-12 h-12 bg-green-500/20 rounded-2xl flex items-center justify-center mb-6 text-green-400">
                                    <Star className="w-6 h-6" />
                                </div>
                                <h3 className="text-3xl font-black mb-2 text-green-400">{item.value}</h3>
                                <p className="text-gray-400 text-sm leading-relaxed">{item.label}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>
        );
    };

    const renderFaq = (data: any, id: string) => {
        if (!data) return null;
        return (
            <section key={id} className="py-24 bg-gray-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-16 items-start">
                    <div>
                        <span className="bg-green-100 px-4 py-1.5 rounded-full text-xs font-bold text-green-700 mb-6 inline-block">
                            {data.badge || "الأسئلة الشائعة"}
                        </span>
                        <h2 className="text-4xl font-black text-slate-800 mb-6 leading-tight">{data.title}</h2>
                        <p className="text-gray-500 mb-10 leading-relaxed">{data.subtitle}</p>
                        <button className="bg-emerald-600 text-white px-8 py-4 rounded-2xl font-bold flex items-center gap-3 hover:bg-emerald-700 transition-all">
                            <Phone className="w-5 h-5" />
                            <span>تواصل معنا</span>
                        </button>
                    </div>
                    <div className="space-y-4">
                        {(data.items || []).map((item: any, i: number) => (
                            <details key={i} className="group bg-white rounded-3xl p-6 border border-gray-100 shadow-sm">
                                <summary className="flex items-center justify-between cursor-pointer list-none">
                                    <h4 className="font-bold text-slate-800">{item.question}</h4>
                                    <ChevronRight className="w-5 h-5 text-green-600 transition-transform group-open:rotate-90" />
                                </summary>
                                <p className="mt-4 text-gray-500 text-sm leading-relaxed">{item.answer}</p>
                            </details>
                        ))}
                    </div>
                </div>
            </section>
        );
    };

    const renderCta = (data: any, id: string) => {
        if (!data) return null;
        return (
            <section key={id} className="py-24">
                <div className="container mx-auto px-4">
                    <div className="rounded-[4rem] p-12 md:p-24 text-center space-y-8 relative overflow-hidden" style={{ backgroundColor: data.bgColor || '#194685' }}>
                        <div className="relative z-10 space-y-6">
                            <h2 className="text-4xl md:text-6xl font-black" style={{ color: data.textColor || '#ffffff' }}>{data.title}</h2>
                            <p className="text-xl opacity-80 max-w-2xl mx-auto" style={{ color: data.textColor || '#ffffff' }}>{data.subtitle}</p>
                            <Link href={data.ctaLink || "/signup"} className="inline-flex items-center gap-4 bg-white text-[#121f3e] font-black px-12 py-5 rounded-3xl text-xl shadow-2xl hover:scale-105 transition-all">
                                {data.ctaText}
                            </Link>
                        </div>
                    </div>
                </div>
            </section>
        );
    };

    const renderTextImage = (data: any, id: string) => {
        if (!data) return null;
        const isLeft = data.imageAlign === 'left';
        return (
            <section key={id} className={`py-24 bg-white ${isLeft ? '' : 'bg-gray-50'}`}>
                <div className="container mx-auto px-4">
                    <div className={`flex flex-col ${isLeft ? 'lg:flex-row' : 'lg:flex-row-reverse'} items-center gap-20`}>
                        <div className="lg:w-1/2 space-y-8">
                            <h2 className="text-4xl md:text-5xl font-black text-[#121f3e] leading-tight">{data.title}</h2>
                            <p className="text-gray-500 text-xl leading-relaxed">{data.description}</p>
                        </div>
                        <div className="lg:w-1/2">
                            <div className="rounded-[3rem] overflow-hidden shadow-[0_50px_100px_-20px_rgba(0,0,0,0.15)] aspect-[4/3]">
                                <img src={data.imageUrl || "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=1000"} alt={data.title} className="w-full h-full object-cover" />
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        );
    };

    return (
        <div dir="rtl">
            {blocks.map((block: any) => {
                const { type, data, id } = block;
                switch (type) {
                    case 'hero': return renderHero(data, id);
                    case 'features': return renderFeatures(data, id);
                    case 'courses': return renderCourses(data, id);
                    case 'packages': return renderPackages(data, id);
                    case 'hybrid_info': return renderHybridInfo(data, id);
                    case 'cta': return renderCta(data, id);
                    case 'text_image': return renderTextImage(data, id);
                    case 'marquee': return renderMarquee(data, id);
                    case 'stats': return renderStats(data, id);
                    case 'faq': return renderFaq(data, id);
                    default: return null;
                }
            })}
        </div>
    );
}
