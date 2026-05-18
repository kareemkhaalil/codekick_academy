import Link from "next/link";
import { Search, Star, Users, PlayCircle, ChevronLeft } from "lucide-react";
import { getPlatformSettings } from "@/lib/api";

export default async function InstructorsPage() {
    const settings = await getPlatformSettings();
    const siteName = settings?.site_name || "LMS Platform";
    return (
        <div className="flex flex-col min-h-screen bg-[#f8fbff]" dir="rtl">
            {/* Header Banner */}
            <div className="bg-[#194685] py-12 relative overflow-hidden">
                <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
                <div className="container mx-auto px-4 xl:px-8 max-w-7xl relative z-10 flex flex-col items-center justify-center text-center">
                    <h1 className="text-3xl md:text-4xl font-black text-white mb-4">تعرف على محاضرين {siteName}</h1>
                    <div className="flex items-center gap-2 text-sm text-blue-200 font-semibold">
                        <Link href="/" className="hover:text-white transition-colors">الرئيسية</Link>
                        <ChevronLeft className="w-4 h-4" />
                        <span className="text-white">المحاضرين</span>
                    </div>
                </div>
            </div>

            <div className="container mx-auto px-4 xl:px-8 max-w-7xl py-10 md:py-16">

                {/* Search Bar */}
                <div className="bg-white p-4 rounded border shadow-sm mb-10 max-w-2xl mx-auto flex items-center gap-2">
                    <input
                        type="text"
                        placeholder="ابحث عن محاضر..."
                        className="flex-1 h-12 px-4 border-none focus:outline-none text-gray-700 font-semibold bg-transparent"
                    />
                    <button className="bg-[var(--primary,#028040)] text-white w-12 h-12 flex items-center justify-center rounded hover:opacity-90 transition-opacity">
                        <Search className="w-5 h-5" />
                    </button>
                </div>

                {/* Instructors Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                    {[
                        { name: "محمد الباز", img: "1", title: "مستشار التخطيط الاستراتيجي" },
                        { name: "مصطفى نوارج", img: "2", title: "خبير التسويق الرقمي" },
                        { name: "رأفت يوسف", img: "3", title: "مستشار الموارد البشرية" },
                        { name: "مروان عثمان", img: "4", title: "خبير مالي متقدم" },
                        { name: "هاني حسين", img: "5", title: "مستشار التجارة الإلكترونية" },
                        { name: "شريف شحاتة", img: "6", title: "خبير إدارة الجوّدة" },
                        { name: "أحمد عفيفي", img: "7", title: "استشاري المبيعات وخدمة العملاء" },
                        { name: "خالد زكي", img: "8", title: "استشاري تطوير الأعمال" },
                    ].map((instructor, idx) => (
                        <Link href={`/instructors/dummy-${idx}`} key={idx} className="group bg-white rounded border shadow-sm hover:shadow-md transition-shadow flex flex-col items-center text-center overflow-hidden pb-6">
                            <div className="w-full h-32 bg-gray-100 mb-12 relative border-b border-gray-200">
                                {/* Cover Background */}
                                <div className="absolute inset-0 bg-blue-50/50"></div>
                                {/* Avatar overlapping cover */}
                                <div className="absolute left-1/2 -bottom-10 transform -translate-x-1/2 w-24 h-24 rounded-full overflow-hidden border-4 border-white shadow-sm group-hover:border-blue-50 transition-colors bg-white">
                                    <img src={`https://i.pravatar.cc/150?img=${parseInt(instructor.img) + 10}`} alt={instructor.name} className="w-full h-full object-cover" />
                                </div>
                            </div>
                            <div className="px-4 w-full">
                                <h4 className="font-bold text-lg text-[#194685] mb-1 group-hover:text-[var(--primary)] transition-colors">{instructor.name}</h4>
                                <p className="text-gray-500 text-sm mb-4 font-semibold">{instructor.title}</p>

                                <div className="flex items-center justify-center gap-4 text-xs font-bold text-gray-700 bg-gray-50 py-2 rounded">
                                    <div className="flex items-center gap-1"><Star className="w-3.5 h-3.5 text-yellow-500 fill-current" /> 4.8</div>
                                    <div className="flex items-center gap-1"><Users className="w-3.5 h-3.5 text-[#194685]" /> 12K</div>
                                    <div className="flex items-center gap-1"><PlayCircle className="w-3.5 h-3.5 text-[#194685]" /> 5 دورات</div>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>

                {/* Pagination */}
                <div className="flex justify-center mt-16">
                    <div className="flex items-center gap-2">
                        <button className="w-10 h-10 flex items-center justify-center border font-bold text-gray-500 hover:text-gray-900 hover:bg-white rounded transition-colors bg-gray-50 opacity-50 cursor-not-allowed text-xl">&raquo;</button>
                        <button className="w-10 h-10 flex items-center justify-center text-white bg-[var(--primary,#028040)] rounded font-bold">1</button>
                        <button className="w-10 h-10 flex items-center justify-center border text-gray-600 hover:bg-white bg-gray-50 rounded font-bold shadow-sm">2</button>
                        <button className="w-10 h-10 flex items-center justify-center border text-gray-600 hover:bg-white bg-gray-50 rounded font-bold shadow-sm">3</button>
                        <button className="w-10 h-10 flex items-center justify-center border font-bold text-gray-900 hover:bg-white bg-gray-50 shadow-sm rounded transition-colors text-xl">&laquo;</button>
                    </div>
                </div>

            </div>
        </div>
    );
}
