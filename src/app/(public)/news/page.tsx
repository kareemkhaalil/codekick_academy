

import Link from "next/link";
import { Calendar, ArrowLeft } from "lucide-react";
import { getPlatformSettings } from "@/lib/api";

export default async function NewsPage() {
    const settings = await getPlatformSettings();
    const siteName = settings?.site_name || "LMS Platform";
    return (
        <div className="flex flex-col min-h-screen bg-[#f8fbff] font-sans" dir="rtl">
            {/* Header Banner */}
            <div className="bg-[#194685] text-white py-16 text-center relative overflow-hidden">
                <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
                <div className="relative z-10 container mx-auto px-4">
                    <h1 className="text-4xl md:text-5xl font-black mb-4">أخبارنا</h1>
                    <p className="text-xl text-blue-200 max-w-2xl mx-auto">
                        تابع أحدث أخبار الأكاديمية، الفعاليات، والندوات القادمة.
                    </p>
                </div>
            </div>

            <div className="container mx-auto px-4 xl:px-8 max-w-7xl py-12 md:py-20 lg:py-24">

                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {[1, 2, 3, 4, 5, 6].map((i) => (
                        <div key={i} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg transition-shadow flex flex-col group cursor-pointer">
                            {/* Image Placeholder */}
                            <div className="h-48 bg-gray-200 relative overflow-hidden">
                                <img
                                    src={`https://images.unsplash.com/photo-1542744094-24638ea0b3b5?q=80&w=600&auto=format&fit=crop&sig=${i}`}
                                    alt="News Thumbnail"
                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                />
                                <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm text-[#194685] text-xs font-bold px-3 py-1.5 rounded-full flex items-center gap-1.5">
                                    <Calendar className="w-3.5 h-3.5" />
                                    15 أكتوبر 2024
                                </div>
                            </div>

                            {/* Content */}
                            <div className="p-6 flex-1 flex flex-col">
                                <span className="text-[var(--primary)] text-xs font-bold mb-3 tracking-wider uppercase">بيان صحفي</span>
                                <h3 className="text-xl font-black text-gray-900 mb-3 group-hover:text-[var(--primary)] transition-colors line-clamp-2">
                                    {i % 2 === 0
                                        ? `${siteName} تطلق برنامج الماجستير المهني المصغر بالتعاون مع جامعة دولية`
                                        : "توقيع اتفاقية شراكة استراتيجية مع كبرى شركات التقنية لتطوير المحتوى التعليمي"}
                                </h3>
                                <p className="text-gray-600 font-semibold mb-6 line-clamp-3 text-sm leading-relaxed">
                                    في إطار سعينا المستمر لتطوير الجانب العملي والأكاديمي للمتدربين، أعلنت إدارة الأكاديمية عن إطلاق حزمة جديدة من البرامج والتحديثات التي تهدف إلى جسر الفجوة بين التعليم الأكاديمي ومتطلبات سوق العمل المتغيرة.
                                </p>

                                <div className="mt-auto flex justify-end">
                                    <Link href="#" className="inline-flex items-center gap-2 text-sm font-bold text-[#194685] group-hover:text-[var(--primary)] transition-colors">
                                        اقرأ المزيد
                                        <ArrowLeft className="w-4 h-4 transform group-hover:-translate-x-1 transition-transform" />
                                    </Link>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Pagination (Visual only) */}
                <div className="flex justify-center items-center gap-2 mt-16">
                    <button className="w-10 h-10 rounded border border-gray-200 flex items-center justify-center text-gray-400 cursor-not-allowed">
                        <ArrowLeft className="w-4 h-4 transform rotate-180" />
                    </button>
                    <button className="w-10 h-10 rounded bg-[var(--primary)] text-white font-bold shadow-md">1</button>
                    <button className="w-10 h-10 rounded border border-gray-200 text-gray-600 font-bold hover:bg-gray-50 transition-colors">2</button>
                    <button className="w-10 h-10 rounded border border-gray-200 text-gray-600 font-bold hover:bg-gray-50 transition-colors">3</button>
                    <button className="w-10 h-10 rounded border border-gray-200 flex items-center justify-center text-[#194685] hover:bg-gray-50 transition-colors cursor-pointer">
                        <ArrowLeft className="w-4 h-4" />
                    </button>
                </div>
            </div>
        </div>
    );
}
