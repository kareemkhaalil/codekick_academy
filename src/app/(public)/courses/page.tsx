"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Search, PlayCircle, Clock, Users, Star, ChevronLeft, GraduationCap } from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";
import { getCourses, getUserEnrollments, Course, CourseType } from "@/lib/api";
import { createClient } from "@/lib/supabase/client";
import { getMediaUrl } from "@/lib/utils";

const TYPE_LABELS: Record<CourseType, string> = {
    course: "كورس",
    diploma: "دبلومة",
    dba: "دكتوراة DBA",
    mba: "ماجستير MBA",
    international_cert: "شهادة دولية",
};

const TYPE_COLORS: Record<CourseType, string> = {
    course: "bg-blue-100 text-blue-700",
    diploma: "bg-purple-100 text-purple-700",
    dba: "bg-red-100 text-red-700",
    mba: "bg-orange-100 text-orange-700",
    international_cert: "bg-green-100 text-green-700",
};

const FILTERS: { value: string; label: string }[] = [
    { value: "", label: "الكل" },
    { value: "course", label: "كورسات" },
    { value: "diploma", label: "دبلومات" },
    { value: "dba", label: "دكتوراة DBA" },
    { value: "mba", label: "ماجستير MBA" },
    { value: "international_cert", label: "شهادات دولية" },
];

function CourseCard({ course, isEnrolled }: { course: Course; isEnrolled?: boolean }) {
    const typeInfo = TYPE_LABELS[course.type];
    const typeColor = TYPE_COLORS[course.type];

    return (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm flex flex-col group overflow-hidden hover:shadow-md transition-shadow">
            <Link href={`/courses/${course.slug}`} className="relative block aspect-video overflow-hidden">
                {course.thumbnail_url ? (
                    <img
                        src={getMediaUrl(course.thumbnail_url)}
                        alt={course.title}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                ) : (
                    <div className="w-full h-full bg-gradient-to-br from-[#194685] to-[#0d6efd] flex items-center justify-center">
                        <GraduationCap className="w-16 h-16 text-white opacity-40" />
                    </div>
                )}
                {/* Badges */}
                <div className="absolute top-3 right-3 flex gap-1">
                    {course.is_bestseller && (
                        <span className="bg-yellow-400 text-yellow-900 text-xs font-bold px-2 py-0.5 rounded">الأكثر مبيعاً</span>
                    )}
                    {course.is_new && (
                        <span className="bg-green-500 text-white text-xs font-bold px-2 py-0.5 rounded">جديد</span>
                    )}
                    {course.is_recommended && (
                        <span className="bg-blue-500 text-white text-xs font-bold px-2 py-0.5 rounded">موصى به</span>
                    )}
                </div>
                <span className={`absolute bottom-3 left-3 text-xs font-bold px-2 py-0.5 rounded-full ${typeColor}`}>
                    {typeInfo}
                </span>
            </Link>

            <div className="p-4 flex-1 flex flex-col">
                <Link href={`/courses/${course.slug}`}>
                    <h5 className="font-bold text-[#194685] text-base mb-2 line-clamp-2 leading-snug group-hover:text-[var(--primary)] transition-colors">
                        {course.title}
                    </h5>
                </Link>
                {course.short_desc && (
                    <p className="text-gray-500 text-sm line-clamp-2 mb-3 flex-1">{course.short_desc}</p>
                )}

                <div className="mt-auto space-y-3">
                    {/* Instructor */}
                    {course.instructor_name && (
                        <div className="flex items-center gap-2 pb-2 border-b">
                            {course.instructor_image_url ? (
                                <img src={getMediaUrl(course.instructor_image_url)} alt={course.instructor_name} className="w-8 h-8 rounded-full object-cover" />
                            ) : (
                                <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-xs font-bold text-gray-500">
                                    {course.instructor_name.charAt(0)}
                                </div>
                            )}
                            <span className="text-sm font-semibold text-gray-700">{course.instructor_name}</span>
                        </div>
                    )}

                    {/* Stats */}
                    <div className="flex items-center justify-between text-xs text-gray-500 flex-wrap gap-2">
                        {course.rating > 0 && (
                            <div className="flex items-center gap-1">
                                <Star className="w-3.5 h-3.5 text-yellow-400 fill-current" />
                                <span className="font-bold">{course.rating}</span>
                            </div>
                        )}
                        {course.videos_count > 0 && (
                            <div className="flex items-center gap-1"><PlayCircle className="w-3.5 h-3.5" /> {course.videos_count} فيديو</div>
                        )}
                        {course.duration_hours && (
                            <div className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {course.duration_hours}</div>
                        )}
                        {course.students_count > 0 && (
                            <div className="flex items-center gap-1"><Users className="w-3.5 h-3.5" /> {course.students_count.toLocaleString()}</div>
                        )}
                    </div>

                    {/* Price + CTA */}
                    <div className="flex items-center justify-between">
                        {course.price != null && (
                            <div>
                                <span className="font-black text-lg text-[#194685]">{course.price} {course.currency}</span>
                                {course.original_price && (
                                    <span className="text-xs text-gray-400 line-through mr-2">{course.original_price}</span>
                                )}
                            </div>
                        )}
                        {isEnrolled ? (
                            <Link
                                href={`/learn/${course.slug}`}
                                className="px-4 py-2 rounded text-white text-sm font-bold hover:opacity-90 transition-opacity"
                                style={{ backgroundColor: "var(--primary, #194685)" }}
                            >
                                متابعة الكورس
                            </Link>
                        ) : (
                            <Link
                                href={course.cta_url && course.cta_url !== '#' ? course.cta_url : `/courses/${course.slug}`}
                                className="px-4 py-2 rounded text-white text-sm font-bold hover:opacity-90 transition-opacity"
                                style={{ backgroundColor: "var(--primary, #194685)" }}
                            >
                                {course.cta_text || "اشترك الآن"}
                            </Link>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function CourseCatalogPage() {
    const router = useRouter();
    const theme = useTheme();
    const [courses, setCourses] = useState<Course[]>([]);
    const [enrolledIds, setEnrolledIds] = useState<Set<string>>(new Set());
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [typeFilter, setTypeFilter] = useState("");

    useEffect(() => {
        if (theme.moduleCoursesEnabled === false) {
            router.push("/");
            return;
        }

        const fetchData = async () => {
            const data = await getCourses({ is_published: true });

            const supabase = createClient();
            const { data: authData } = await supabase.auth.getUser();
            const user = authData?.user;

            let enrolledSet = new Set<string>();
            if (user) {
                const userEnrollments = await getUserEnrollments(user.id);
                userEnrollments.forEach(e => {
                    if (e.course_id) enrolledSet.add(e.course_id);
                });
            }

            setCourses(data);
            setEnrolledIds(enrolledSet);
            setLoading(false);
        };

        fetchData();
    }, []);

    const filtered = courses.filter(c => {
        const matchSearch = !search || c.title.includes(search) || (c.short_desc || "").includes(search);
        const matchType = !typeFilter || c.type === typeFilter;
        return matchSearch && matchType;
    });

    return (
        <div className="flex flex-col min-h-screen bg-[#f8fbff]" dir="rtl">
            {/* Page Header */}
            <div className="py-12 relative overflow-hidden" style={{ backgroundColor: "var(--primary, #194685)" }}>
                <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]" />
                <div className="container mx-auto px-4 xl:px-8 max-w-7xl relative z-10 text-center">
                    <h1 className="text-3xl md:text-4xl font-black text-white mb-4">الدورات والبرامج التدريبية</h1>
                    <div className="flex items-center justify-center gap-2 text-sm text-blue-200 font-semibold">
                        <Link href="/" className="hover:text-white transition-colors">الرئيسية</Link>
                        <ChevronLeft className="w-4 h-4" />
                        <span className="text-white">الدورات</span>
                    </div>
                </div>
            </div>

            <div className="container mx-auto px-4 xl:px-8 max-w-7xl py-10 flex flex-col lg:flex-row gap-8">
                {/* Sidebar Filters */}
                <aside className="w-full lg:w-64 shrink-0 space-y-5">
                    <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
                        <h3 className="font-bold text-[#194685] mb-3">بحث</h3>
                        <div className="relative">
                            <input
                                type="text"
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                placeholder="ابحث عن دورة..."
                                className="w-full h-10 pr-9 pl-3 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-[var(--primary)]"
                            />
                            <Search className="w-4 h-4 text-gray-400 absolute right-3 top-3" />
                        </div>
                    </div>
                    <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
                        <h3 className="font-bold text-[#194685] mb-3">نوع البرنامج</h3>
                        <div className="space-y-2">
                            {FILTERS.map(f => (
                                <button
                                    key={f.value}
                                    onClick={() => setTypeFilter(f.value)}
                                    className={`w-full text-right text-sm font-semibold px-3 py-2 rounded-lg transition-colors ${typeFilter === f.value
                                        ? "text-white"
                                        : "text-gray-600 hover:bg-gray-50"
                                        }`}
                                    style={typeFilter === f.value ? { backgroundColor: "var(--primary, #194685)" } : {}}
                                >
                                    {f.label}
                                </button>
                            ))}
                        </div>
                    </div>
                </aside>

                {/* Main Grid */}
                <div className="flex-1">
                    <div className="flex items-center justify-between mb-6">
                        <p className="text-sm font-semibold text-gray-600">
                            عرض <span className="font-bold text-[#194685]">{filtered.length}</span> نتيجة
                        </p>
                    </div>

                    {loading ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                            {[1, 2, 3, 4, 5, 6].map(i => (
                                <div key={i} className="bg-white rounded-xl border border-gray-100 h-80 animate-pulse" />
                            ))}
                        </div>
                    ) : filtered.length === 0 ? (
                        <div className="text-center py-20">
                            <GraduationCap className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                            <p className="text-gray-500 font-semibold text-lg">لا توجد نتائج</p>
                            {search && <p className="text-gray-400 text-sm mt-1">جرب كلمة بحث مختلفة</p>}
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                            {filtered.map(course => (
                                <CourseCard key={course.id} course={course} isEnrolled={enrolledIds.has(course.id)} />
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
