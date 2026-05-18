import Link from "next/link";
import { Star, Users, PlayCircle, ChevronLeft, Facebook, Twitter, Linkedin, Youtube, Award, Globe, BookOpen } from "lucide-react";

export default function InstructorDetailPage({ params }: { params: { slug: string } }) {
    return (
        <div className="flex flex-col min-h-screen bg-[#f8fbff]" dir="rtl">
            {/* Header Banner - Minimal for Instructor Profile */}
            <div className="bg-[#194685] py-8 relative overflow-hidden">
                <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
                <div className="container mx-auto px-4 xl:px-8 max-w-7xl relative z-10">
                    <div className="flex items-center gap-2 text-sm text-blue-200 font-semibold">
                        <Link href="/" className="hover:text-white transition-colors">الرئيسية</Link>
                        <ChevronLeft className="w-4 h-4" />
                        <Link href="/instructors" className="hover:text-white transition-colors">المحاضرين</Link>
                        <ChevronLeft className="w-4 h-4" />
                        <span className="text-white">محمد الباز</span>
                    </div>
                </div>
            </div>

            <div className="container mx-auto px-4 xl:px-8 max-w-7xl py-10 md:py-16 flex flex-col lg:flex-row gap-8">

                {/* Left Column - Sidebar (Instructor Info Card) */}
                <div className="w-full lg:w-1/3 shrink-0">
                    <div className="bg-white rounded border shadow-sm p-6 flex flex-col items-center text-center sticky top-28">
                        <div className="w-40 h-40 rounded-full overflow-hidden border-4 border-gray-50 shadow-sm mb-6">
                            <img src="https://i.pravatar.cc/150?img=11" alt="محمد الباز" className="w-full h-full object-cover" />
                        </div>
                        <h1 className="text-2xl font-black text-[#194685] mb-2">محمد الباز</h1>
                        <p className="text-[var(--primary)] font-bold mb-6">مستشار التخطيط الاستراتيجي</p>

                        <div className="w-full flex justify-between px-4 py-3 bg-gray-50 rounded mb-6 text-sm font-bold text-gray-700">
                            <div className="flex flex-col items-center gap-1">
                                <span className="text-[#194685] text-lg">4.8</span>
                                <span className="text-xs text-gray-500">تقييم المحاضر</span>
                            </div>
                            <div className="flex flex-col items-center gap-1 border-r border-l border-gray-200 px-4">
                                <span className="text-[#194685] text-lg">15,482</span>
                                <span className="text-xs text-gray-500">طالب</span>
                            </div>
                            <div className="flex flex-col items-center gap-1">
                                <span className="text-[#194685] text-lg">12</span>
                                <span className="text-xs text-gray-500">دورة</span>
                            </div>
                        </div>

                        <div className="flex gap-3 justify-center w-full mb-6">
                            <a href="#" className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center hover:bg-blue-600 hover:text-white transition-colors shadow-sm">
                                <Facebook className="w-4 h-4 fill-current" />
                            </a>
                            <a href="#" className="w-10 h-10 rounded-full bg-blue-50 text-blue-700 flex items-center justify-center hover:bg-blue-700 hover:text-white transition-colors shadow-sm">
                                <Linkedin className="w-4 h-4 fill-current" />
                            </a>
                            <a href="#" className="w-10 h-10 rounded-full bg-sky-50 text-sky-500 flex items-center justify-center hover:bg-sky-500 hover:text-white transition-colors shadow-sm">
                                <Twitter className="w-4 h-4 fill-current" />
                            </a>
                            <a href="#" className="w-10 h-10 rounded-full bg-red-50 text-red-600 flex items-center justify-center hover:bg-red-600 hover:text-white transition-colors shadow-sm">
                                <Youtube className="w-4 h-4" />
                            </a>
                        </div>

                        <a href="#" className="w-full border-2 border-[#194685] text-[#194685] py-2.5 font-bold rounded flex items-center justify-center gap-2 hover:bg-[#194685] hover:text-white transition-colors">
                            <Globe className="w-5 h-5" /> موقع المحاضر
                        </a>
                    </div>
                </div>

                {/* Right Column - Main Content */}
                <div className="flex-1 space-y-10">
                    {/* Bio Section */}
                    <div className="bg-white p-6 md:p-8 rounded border shadow-sm">
                        <h2 className="text-2xl font-black text-[#194685] mb-6">النبذة التعريفية</h2>
                        <div className="prose prose-sm sm:prose-base text-gray-600 font-semibold leading-relaxed max-w-none">
                            <p className="mb-4">
                                محمد الباز هو مستشار التخطيط الاستراتيجي وتطوير الأعمال، يمتلك خبرة تتجاوز الـ 20 عاماً في العمل مع كبرى الشركات والمؤسسات في الوطن العربي. حاصل على درجة الدكتوراه في إدارة الأعمال الاستراتيجية من جامعة هارفارد.
                            </p>
                            <p className="mb-4">
                                عمل كمدير تنفيذي لعدة شركات متعددة الجنسيات، وقدم العديد من الاستشارات الناجحة التي ساعدت الشركات على مضاعفة أرباحها وتوسيع حصتها السوقية. مؤسس لعدة مبادرات لدعم رواد الأعمال والشركات الناشئة.
                            </p>
                            <p>
                                يركز في دوراته على الجانب العملي والتطبيقي للإدارة، متجنباً الجوانب النظرية البحتة، مما يجعل دوراته من الأكثر طلباً وأعلى تقييماً على المنصة.
                            </p>
                        </div>
                    </div>

                    {/* Courses by Instructor */}
                    <div className="bg-white p-6 md:p-8 rounded border shadow-sm">
                        <h2 className="text-2xl font-black text-[#194685] mb-6 border-b pb-4">دورات المحاضر (12)</h2>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                            {[1, 2, 3, 4].map((i) => (
                                <div key={i} className="bg-white rounded border shadow-sm flex flex-col group overflow-hidden hover:shadow-md transition-shadow">
                                    <Link href={`/courses/dummy-${i}`} className="relative block h-40 overflow-hidden">
                                        <img
                                            src={`https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?q=80&w=500&auto=format&fit=crop&sig=${i + 30}`}
                                            alt="Course Image"
                                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                                        />
                                    </Link>
                                    <div className="p-4 flex-1 flex flex-col">
                                        <h5 className="font-bold text-[#194685] text-base mb-2 line-clamp-2 leading-tight group-hover:text-[var(--primary)] transition-colors">
                                            <Link href={`/courses/dummy-${i}`}>دورة تدريبية متقدمة في إدارة الأعمال والتسويق</Link>
                                        </h5>

                                        <div className="mt-auto pt-4 border-t border-gray-50 flex items-center justify-between">
                                            <div className="flex items-center gap-1 text-sm font-bold text-gray-600">
                                                <Star className="w-4 h-4 text-yellow-500 fill-current" /> 4.8
                                            </div>
                                            <div className="flex items-center gap-2 font-bold">
                                                <span className="text-[#194685]">E£489</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <button className="w-full mt-6 bg-gray-50 text-gray-700 py-3 font-bold rounded border hover:bg-gray-100 transition-colors">
                            عرض المزيد من الدورات (8)
                        </button>
                    </div>
                </div>

            </div>
        </div>
    );
}
