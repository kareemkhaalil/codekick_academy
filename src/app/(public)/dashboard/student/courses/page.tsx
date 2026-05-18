"use client";

import { useState, useEffect } from "react";
import StudentLayout from "@/components/dashboard/StudentLayout";
import { 
    Search, 
    Filter, 
    Play, 
    Clock, 
    GraduationCap,
    BookOpen
} from "lucide-react";
import { motion } from "framer-motion";
import { createClient } from "@/lib/supabase/client";
import { getUserEnrollments, Enrollment } from "@/lib/api";
import { getMediaUrl } from "@/lib/utils";
import Link from "next/link";

export default function MyCoursesPage() {
    const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const supabase = createClient();

    useEffect(() => {
        const fetchEnrollments = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                const enr = await getUserEnrollments(user.id, 'active');
                setEnrollments(enr);
            }
            setLoading(false);
        };
        fetchEnrollments();
    }, []);

    const filteredEnrollments = enrollments.filter(e => 
        e.course?.title.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const container = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: { staggerChildren: 0.1 }
        }
    };

    const item = {
        hidden: { y: 20, opacity: 0 },
        show: { y: 0, opacity: 1 }
    };

    return (
        <StudentLayout>
            <div className="space-y-8">
                {/* ── Header ── */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-black text-demi-secondary tracking-tight">كورساتي التعليمية</h1>
                        <p className="text-demi-text-muted font-bold mt-1 text-sm">لديك {enrollments.length} كورس في مكتبتك.</p>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="relative group flex-1 md:w-64">
                            <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-demi-text-muted group-focus-within:text-demi-primary transition-colors" />
                            <input 
                                type="text"
                                placeholder="ابحث عن كورس..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full bg-white border border-demi-border/50 rounded-2xl pr-11 pl-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-demi-primary/20 focus:border-demi-primary transition-all font-bold"
                            />
                        </div>
                        <button className="bg-white p-3 rounded-2xl text-demi-secondary hover:bg-demi-bg transition-colors shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
                            <Filter className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                {/* ── Course Grid ── */}
                {loading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="bg-white rounded-[40px] p-4 h-[420px] animate-pulse shadow-[0_8px_30px_rgb(0,0,0,0.04)]" />
                        ))}
                    </div>
                ) : filteredEnrollments.length > 0 ? (
                    <motion.div 
                        variants={container}
                        initial="hidden"
                        animate="show"
                        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
                    >
                        {filteredEnrollments.map((e) => (
                            <motion.div 
                                key={e.id}
                                variants={item}
                                whileHover={{ y: -10 }}
                                className="bg-white rounded-[40px] p-4 flex flex-col group transition-all duration-300 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] hover:-translate-y-2 relative"
                            >
                                {/* Thumbnail */}
                                <div className="aspect-[4/3] rounded-[32px] overflow-hidden mb-6 relative">
                                    {e.course?.thumbnail_url ? (
                                        <img src={getMediaUrl(e.course.thumbnail_url)} alt={e.course.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                                    ) : (
                                        <div className="w-full h-full bg-demi-bg flex items-center justify-center">
                                            <GraduationCap className="w-16 h-16 text-demi-border/50" />
                                        </div>
                                    )}
                                    <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-xl text-[10px] font-black text-demi-primary shadow-lg uppercase tracking-wider">
                                        {e.course?.category || 'بـرمجـة'}
                                    </div>
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                        <Link href={`/dashboard/student/courses/${e.course?.slug}`} className="w-16 h-16 rounded-full bg-white text-demi-primary flex items-center justify-center shadow-2xl scale-50 group-hover:scale-100 transition-transform duration-500">
                                            <Play className="w-8 h-8 ml-1 fill-demi-primary" />
                                        </Link>
                                    </div>
                                </div>

                                {/* Content */}
                                <div className="px-2 flex-1 flex flex-col">
                                    <h3 className="text-xl font-black text-demi-secondary leading-tight mb-2 line-clamp-2 min-h-[56px]">{e.course?.title}</h3>
                                    <p className="text-sm text-demi-text-muted font-bold flex items-center gap-2 mb-6 opacity-70">
                                        <span className="w-6 h-6 rounded-full bg-demi-bg" />
                                        {e.course?.instructor_name || 'مدرب كود كيك'}
                                    </p>

                                    {/* Progress Area */}
                                    <div className="mt-auto space-y-4">
                                        <div className="flex items-center justify-between text-xs font-black">
                                            <div className="flex items-center gap-2 text-demi-text-muted">
                                                <Clock className="w-4 h-4" />
                                                <span>تم إنجاز {e.progress}%</span>
                                            </div>
                                            <span className="text-demi-primary">
                                                {(e.progress / 100 * 20).toFixed(0)}/20 درس
                                            </span>
                                        </div>
                                        
                                        <div className="relative h-3 w-full bg-demi-bg rounded-full overflow-hidden shadow-inner">
                                            <motion.div 
                                                initial={{ width: 0 }}
                                                animate={{ width: `${e.progress}%` }}
                                                transition={{ duration: 1.5, ease: "easeOut" }}
                                                className="absolute top-0 right-0 h-full bg-gradient-to-l from-demi-primary to-blue-400 rounded-full shadow-lg shadow-demi-primary/30"
                                            />
                                        </div>

                                        <Link 
                                            href={`/dashboard/student/courses/${e.course?.slug}`}
                                            className="w-full bg-demi-primary-soft text-demi-primary group-hover:bg-demi-primary group-hover:text-white py-4 rounded-[20px] font-black text-sm flex items-center justify-center gap-2 transition-all shadow-sm group-hover:shadow-xl group-hover:shadow-demi-primary/30"
                                        >
                                            مواصلة التعلم
                                            <Play className="w-3 h-3 fill-current" />
                                        </Link>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </motion.div>
                ) : (
                    <div className="bg-white rounded-[40px] p-24 text-center shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
                        <div className="w-24 h-24 bg-demi-bg rounded-full flex items-center justify-center mx-auto mb-8 animate-bounce">
                            <BookOpen className="text-demi-border w-12 h-12" />
                        </div>
                        <h3 className="font-black text-demi-secondary text-2xl mb-3">لم نجد أي كورسات! 🔍</h3>
                        <p className="text-demi-text-muted text-sm font-bold mb-10 max-w-md mx-auto leading-relaxed">ربما لم تشترك في كورسات بهذا الاسم بعد، أو لا توجد اشتراكات نشطة حالياً.</p>
                        <Link href="/courses" className="bg-demi-primary text-white px-10 py-5 rounded-2xl font-black text-sm shadow-2xl shadow-demi-primary/20 hover:scale-105 transition-transform inline-block">تصفح الدورات المتوفرة</Link>
                    </div>
                )}
            </div>
        </StudentLayout>
    );
}
