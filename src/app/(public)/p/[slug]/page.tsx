"use client";

import { useEffect, useState, use } from "react";
import { getPageBySlug, getCourses, getUserEnrollments, Course, CourseType, DynamicPage } from "@/lib/api";
import { getPackages, Package } from "@/lib/packages_api";
import { createClient } from "@/lib/supabase/client";
import { Loader2, GraduationCap, ChevronLeft, Search, Star, PlayCircle, Clock, Users } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getMediaUrl } from "@/lib/utils";
import LandingPageRenderer from "@/components/LandingPageRenderer";

// -- Reusable Components -- 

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

function CourseCard({ course, isEnrolled }: { course: Course, isEnrolled?: boolean }) {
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
                                href={course.cta_url || `/courses/${course.slug}`}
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

// -- Main Page Template Switcher --

export default function DynamicCustomPage({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = use(params);

    const [page, setPage] = useState<DynamicPage | null>(null);
    const [courses, setCourses] = useState<Course[]>([]);
    const [packages, setPackages] = useState<Package[]>([]);
    const [enrolledIds, setEnrolledIds] = useState<Set<string>>(new Set());
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");

    useEffect(() => {
        loadData();
    }, [slug]);

    const loadData = async () => {
        const pData = await getPageBySlug(slug);

        if (!pData || !pData.is_published) {
            setLoading(false);
            return;
        }

        setPage(pData);

        if (pData.template === 'course_collection' && pData.course_ids && pData.course_ids.length > 0) {
            const allCourses = await getCourses({ is_published: true });
            // Filter only selected courses
            const selectedCourses = allCourses.filter(c => pData.course_ids!.includes(c.id));
            setCourses(selectedCourses);

            // Check enrollment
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
            setEnrolledIds(enrolledSet);
        } else if (pData.template === 'landing_page') {
            const [allCourses, allPackages] = await Promise.all([
                getCourses({ is_published: true }),
                getPackages(true)
            ]);
            setCourses(allCourses);
            setPackages(allPackages);
        }

        setLoading(false);
    };

    if (loading) {
        return (
            <div className="flex h-screen items-center justify-center">
                <Loader2 className="w-10 h-10 animate-spin text-[#194685]" />
            </div>
        );
    }

    if (!page) {
        notFound();
    }

    const { settings } = page;
    const bgColor = String(settings?.bgColor || "var(--primary, #194685)");
    const textColor = String(settings?.textColor || "#ffffff");
    const subtitle = String(settings?.subtitle || "");

    // Template: Course Collection
    if (page.template === 'course_collection') {
        const filtered = courses.filter(c => !search || c.title.includes(search) || (c.short_desc || "").includes(search));

        return (
            <div className="flex flex-col min-h-screen bg-[#f8fbff]" dir="rtl">
                {/* Custom Hero Section */}
                <div className="py-14 relative overflow-hidden transition-colors" style={{ backgroundColor: bgColor }}>
                    <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]" />
                    <div className="container mx-auto px-4 xl:px-8 max-w-7xl relative z-10 text-center">
                        <h1 className="text-3xl md:text-5xl font-black mb-4 transition-colors" style={{ color: textColor }}>
                            {page.title}
                        </h1>
                        {subtitle && <p className="text-lg opacity-90 transition-colors mb-6" style={{ color: textColor }}>{subtitle}</p>}
                        <div className="flex items-center justify-center gap-2 text-sm font-semibold" style={{ color: textColor }}>
                            <Link href="/" className="opacity-70 hover:opacity-100 transition-opacity">الرئيسية</Link>
                            <ChevronLeft className="w-4 h-4 opacity-70" />
                            <span className="opacity-100">{page.title}</span>
                        </div>
                    </div>
                </div>

                <div className="container mx-auto px-4 xl:px-8 max-w-7xl py-10">
                    {/* Search Bar */}
                    <div className="max-w-xl mx-auto mb-10">
                        <div className="relative shadow-sm rounded-xl overflow-hidden bg-white border border-gray-100 p-2 flex items-center">
                            <input
                                type="text"
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                placeholder="ابحث في هذه التجميعة..."
                                className="w-full h-10 pr-4 pl-12 bg-transparent text-sm focus:outline-none"
                            />
                            <div className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 bg-blue-50 rounded flex items-center justify-center text-[#194685]">
                                <Search className="w-4 h-4" />
                            </div>
                        </div>
                    </div>

                    {/* Courses Grid */}
                    {filtered.length === 0 ? (
                        <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-gray-200">
                            <GraduationCap className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                            <p className="text-gray-500 font-bold text-lg">لم يتم العثور على دورات</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                            {filtered.map(course => (
                                <CourseCard key={course.id} course={course} isEnrolled={enrolledIds.has(course.id)} />
                            ))}
                        </div>
                    )}

                    {/* Additional Content (Optional) */}
                    {page.content && (
                        <div className="mt-12 p-8 bg-white rounded-2xl border border-gray-100 shadow-sm prose prose-blue max-w-none text-gray-700">
                            <div dangerouslySetInnerHTML={{ __html: page.content }} />
                        </div>
                    )}
                </div>
            </div>
        );
    }

    // Template: Advanced Landing Page
    if (page.template === 'landing_page') {
        let blocks: any[] = [];
        if (page.settings && Array.isArray(page.settings.blocks)) {
            blocks = page.settings.blocks;
        }
        return (
            <div className="min-h-screen bg-white flex flex-col">
                <LandingPageRenderer blocks={blocks} allCourses={courses} allPackages={packages} />
            </div>
        );
    }

    // Template: Default (Simple Text Page)
    return (
        <div className="min-h-screen bg-gray-50 py-16" dir="rtl">
            <div className="container mx-auto px-4 max-w-4xl">
                <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="p-8 md:p-12 border-b border-gray-50 text-center" style={{ backgroundColor: 'var(--primary, #194685)' }}>
                        <h1 className="text-3xl md:text-4xl font-black text-white">{page.title}</h1>
                    </div>
                    <div className="p-8 md:p-12 prose prose-blue prose-lg max-w-none text-gray-700 leading-relaxed">
                        <div dangerouslySetInnerHTML={{ __html: page.content || "<p>لا يوجد محتوى</p>" }} />
                    </div>
                </div>
            </div>
        </div>
    );
}
