import Link from "next/link";
import { Users, Target, Shield, Award, Briefcase, MapPin, Mail, Phone, BookOpen, ChevronLeft, Rocket, Heart } from "lucide-react";
import { getPlatformSettings, getPageBySlug } from "@/lib/api";

export default async function AboutUsPage() {
    const settings = await getPlatformSettings();
    const siteName = settings?.site_name || "CodeKick Academy";

    // Fetch dynamic content
    const pageData = await getPageBySlug("about");
    const content = pageData?.content || `
        <div class="text-center py-12">
            <h2 class="text-2xl font-black text-gray-400 font-tajawal">جاري إعداد محتوى الصفحة...</h2>
        </div>
    `;

    return (
        <div className="flex flex-col min-h-screen bg-white" dir="rtl">
            {/* ═══════════════════════════════════════════════════════
                HERO SECTION
            ═══════════════════════════════════════════════════════════ */}
            <section className="relative pt-32 pb-20 overflow-hidden bg-[#121f3e]">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-transparent to-transparent opacity-50" />
                <div className="absolute top-0 right-0 w-1/3 h-full bg-white/5 -skew-x-[15deg] translate-x-1/2" />

                <div className="max-w-7xl mx-auto px-4 xl:px-8 relative z-10 text-center space-y-8">
                    <div className="inline-flex items-center gap-3 bg-white/10 text-white rounded-full px-6 py-3 text-sm font-black border border-white/20 font-tajawal">
                        <Rocket className="w-4 h-4 text-accent" />
                        من نحن
                    </div>
                    <h1 className="text-5xl md:text-7xl font-black text-white leading-tight font-tajawal">
                        نحن نبني <span className="text-primary italic">مستقبل</span> <br /> أطفالنا الرقمي
                    </h1>
                    <p className="text-white/60 text-xl md:text-2xl font-medium max-w-3xl mx-auto leading-relaxed font-tajawal">
                        {pageData?.meta_description || `تعرف على ${siteName}، مسيرتنا، ورؤيتنا لتمكين الأجيال القادمة من خلال التكنولوجيا والإبداع.`}
                    </p>
                </div>
            </section>

            {/* ═══════════════════════════════════════════════════════
                MAIN CONTENT & STATS
            ═══════════════════════════════════════════════════════════ */}
            <div className="max-w-7xl mx-auto px-4 xl:px-8 py-24">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-20">

                    {/* Left: Dynamic Content */}
                    <div className="lg:col-span-8">
                        <div
                            className="prose prose-2xl max-w-none font-tajawal prose-headings:text-[#121f3e] prose-headings:font-black prose-p:text-gray-500 prose-p:font-medium prose-p:leading-loose prose-img:rounded-[2.5rem] prose-img:shadow-2xl"
                            dangerouslySetInnerHTML={{ __html: content }}
                        />
                    </div>

                    {/* Right: Sidebar Info */}
                    <div className="lg:col-span-4 space-y-10">
                        <div className="bg-gray-50 rounded-[2.5rem] p-10 border border-gray-100 space-y-8">
                            <h3 className="text-2xl font-black text-[#121f3e] font-tajawal flex items-center gap-3">
                                <Target className="w-6 h-6 text-primary" />
                                أهدافنا في نقاط
                            </h3>
                            <ul className="space-y-6">
                                {[
                                    { text: "تعليم البرمجة بأسلوب تفاعلي", icon: <BookOpen className="w-5 h-5" /> },
                                    { text: "بناء الثقة بالنفس والقدرة على التفكير", icon: <Heart className="w-5 h-5" /> },
                                    { text: "تحويل الاستهلاك الرقمي لإبداع حقيقي", icon: <Award className="w-5 h-5" /> }
                                ].map((goal, i) => (
                                    <li key={i} className="flex items-start gap-4 group">
                                        <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-primary shadow-sm group-hover:bg-primary group-hover:text-white transition-all shrink-0">
                                            {goal.icon}
                                        </div>
                                        <span className="font-bold text-[#121f3e] font-tajawal text-lg leading-snug">{goal.text}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* Quick CTA */}
                        <div className="bg-primary rounded-[2.5rem] p-10 text-white relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-20 h-full bg-white/10 -skew-x-12 translate-x-10" />
                            <div className="relative z-10 space-y-6">
                                <p className="text-2xl font-black font-tajawal">جاهز لتبدأ الرحلة؟</p>
                                <p className="text-white/60 font-bold font-tajawal">انضم إلى آلاف العائلات التي وثقت بنا وابدأ أول دروسك اليوم.</p>
                                <Link href="/courses" className="flex items-center justify-center gap-4 bg-white text-primary font-black py-5 rounded-2xl hover:bg-accent transition-all font-tajawal">
                                    <span>استكشف الكورسات</span>
                                    <ChevronLeft className="w-5 h-5" />
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>

                {/* ═══════════════════════════════════════════════════════
                    STATS GRID (Impact)
                ═══════════════════════════════════════════════════════════ */}
                <div className="mt-32">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-10">
                        {[
                            { value: "+1,000", label: "دورة تدريبية", icon: <BookOpen className="w-8 h-8" />, color: "text-blue-600 bg-blue-50" },
                            { value: "+5,000", label: "طالب مسجل", icon: <Users className="w-8 h-8" />, color: "text-green-600 bg-green-50" },
                            { value: "+30", label: "خبير ومدرب", icon: <Briefcase className="w-8 h-8" />, color: "text-purple-600 bg-purple-50" },
                            { value: "+100", label: "برنامج متنوع", icon: <Award className="w-8 h-8" />, color: "text-yellow-600 bg-yellow-50" }
                        ].map((stat, i) => (
                            <div key={i} className="text-center space-y-6 group">
                                <div className={`w-20 h-20 mx-auto rounded-3xl flex items-center justify-center ${stat.color} shadow-sm group-hover:scale-110 transition-transform`}>
                                    {stat.icon}
                                </div>
                                <div>
                                    <p className="text-4xl md:text-5xl font-black text-[#121f3e] font-tajawal leading-none">{stat.value}</p>
                                    <p className="text-gray-400 font-bold font-tajawal text-sm mt-3 uppercase tracking-wider">{stat.label}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
