"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
    Star, Users, PlayCircle, Clock, Globe, RefreshCw,
    CheckCircle2, ChevronDown, ChevronUp, Play,
    MonitorPlay, FileText, Smartphone, Infinity as InfinityIcon,
    Trophy, Award, Loader2, GraduationCap
} from "lucide-react";
import { getCourseBySlug, getCourses, getUserEnrollments, Course, CourseType } from "@/lib/api";
import { createClient } from "@/lib/supabase/client";
import { getMediaUrl, getEmbedUrl } from "@/lib/utils";
import { useTheme } from "@/components/ThemeProvider";
import { useRouter } from "next/navigation";

// ─────────────── helpers ────────────────────────────────────────────────────

const ICON_MAP: Record<string, React.ElementType> = {
    MonitorPlay, FileText, Smartphone, Infinity: InfinityIcon,
    Trophy, Award, Users, Clock, PlayCircle, Globe
};

function StarRating({ rating }: { rating: number }) {
    return (
        <div className="flex items-center gap-0.5">
            {[1, 2, 3, 4, 5].map(i => (
                <Star key={i} className={`w-4 h-4 ${i <= Math.round(rating) ? "text-yellow-400 fill-current" : "text-gray-300"}`} />
            ))}
        </div>
    );
}

// ─────────────── Course Detail View (Normal Course) ─────────────────────────

function CourseView({ course, isEnrolled }: { course: Course, isEnrolled: boolean }) {
    const [openModule, setOpenModule] = useState<number | null>(0);

    return (
        <div className="bg-[#f8fbff] min-h-screen" dir="rtl">
            {/* Banner */}
            <div
                className="py-14 relative overflow-hidden"
                style={{ backgroundColor: "var(--primary, #194685)" }}
            >
                {course.banner_image_url && (
                    <img src={getMediaUrl(course.banner_image_url)} alt="" className="absolute inset-0 w-full h-full object-cover opacity-20" />
                )}
                <div className="container mx-auto px-4 xl:px-8 max-w-7xl relative z-10">
                    <div className="lg:max-w-[60%]">
                        <p className="text-blue-300 text-sm font-semibold mb-2">{course.category || "تدريب"}</p>
                        <h1 className="text-2xl md:text-4xl font-black text-white leading-snug mb-3">{course.title}</h1>
                        {course.subtitle && <p className="text-blue-200 mb-3">{course.subtitle}</p>}
                        {course.description && <p className="text-blue-100 text-sm leading-relaxed mb-5 max-w-2xl">{course.description}</p>}
                        <div className="flex flex-wrap items-center gap-4 text-sm text-blue-200">
                            {course.rating > 0 && (
                                <div className="flex items-center gap-1">
                                    <StarRating rating={course.rating} />
                                    <span className="font-bold text-white">{course.rating}</span>
                                    {course.reviews_count > 0 && <span>({course.reviews_count.toLocaleString()} تقييم)</span>}
                                </div>
                            )}
                            {course.students_count > 0 && <span><Users className="w-4 h-4 inline ml-1" />{course.students_count.toLocaleString()} طالب</span>}
                            {course.language && <span><Globe className="w-4 h-4 inline ml-1" />{course.language}</span>}
                            {course.last_updated && <span><RefreshCw className="w-4 h-4 inline ml-1" />آخر تحديث: {course.last_updated}</span>}
                        </div>
                    </div>
                </div>
            </div>

            <div className="container mx-auto px-4 xl:px-8 max-w-7xl py-10">
                <div className="flex flex-col lg:flex-row gap-8">
                    {/* Main Content */}
                    <main className="flex-1 space-y-8 order-2 lg:order-1">
                        {/* What you'll learn */}
                        {(course.what_you_learn || []).length > 0 && (
                            <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                                <h2 className="text-xl font-black text-[#194685] mb-5">ماذا ستتعلم؟</h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    {course.what_you_learn.map((item, i) => (
                                        <div key={i} className="flex items-start gap-2">
                                            <CheckCircle2 className="w-5 h-5 text-green-500 mt-0.5 shrink-0" />
                                            <span className="text-sm text-gray-700">{item.text}</span>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )}

                        {/* Course Content (Modules) */}
                        {(course.modules || []).length > 0 && (
                            <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                                <h2 className="text-xl font-black text-[#194685] mb-2">محتوى الدورة</h2>
                                <p className="text-sm text-gray-500 mb-5">
                                    {course.modules.length} وحدة •{" "}
                                    {course.modules.reduce((sum, m) => sum + (m.lectures || []).length, 0)} محاضرة
                                </p>
                                <div className="space-y-2">
                                    {course.modules.map((mod, i) => (
                                        <div key={i} className="border border-gray-100 rounded-xl overflow-hidden">
                                            <button
                                                onClick={() => setOpenModule(openModule === i ? null : i)}
                                                className="w-full flex items-center justify-between gap-3 px-5 py-4 bg-gray-50 hover:bg-gray-100 transition-colors text-right"
                                            >
                                                <span className="font-bold text-gray-900 text-sm">{mod.title}</span>
                                                <div className="flex items-center gap-3 shrink-0 text-gray-500 text-xs">
                                                    <span>{(mod.lectures || []).length} محاضرة</span>
                                                    <span>{mod.duration}</span>
                                                    {openModule === i ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                                                </div>
                                            </button>
                                            {openModule === i && (
                                                <ul className="divide-y divide-gray-50">
                                                    {(mod.lectures || []).map((lec, li) => (
                                                        <li key={li} className="px-5 py-3 flex items-center justify-between gap-3">
                                                            <div className="flex items-center gap-2">
                                                                <Play className="w-4 h-4 text-gray-400" />
                                                                <span className="text-sm text-gray-700">{lec.title}</span>
                                                                {lec.preview && (
                                                                    <span className="text-xs text-blue-500 font-bold">معاينة مجانية</span>
                                                                )}
                                                            </div>
                                                            <span className="text-xs text-gray-400 shrink-0">{lec.time}</span>
                                                        </li>
                                                    ))}
                                                </ul>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )}

                        {/* Instructor */}
                        {course.instructor_name && (
                            <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                                <h2 className="text-xl font-black text-[#194685] mb-5">عن المحاضر</h2>
                                <div className="flex items-start gap-4">
                                    {course.instructor_image_url ? (
                                        <img src={getMediaUrl(course.instructor_image_url)} alt={course.instructor_name} className="w-20 h-20 rounded-full object-cover" />
                                    ) : (
                                        <div className="w-20 h-20 rounded-full bg-[#194685] flex items-center justify-center text-white text-2xl font-black">
                                            {course.instructor_name.charAt(0)}
                                        </div>
                                    )}
                                    <div>
                                        <h3 className="text-lg font-black text-[#194685]">{course.instructor_name}</h3>
                                        {course.instructor_title && <p className="text-sm text-gray-500 mb-2">{course.instructor_title}</p>}
                                        <div className="flex flex-wrap gap-4 text-sm text-gray-600 mb-3">
                                            {course.instructor_rating && (
                                                <span className="flex items-center gap-1">
                                                    <Star className="w-4 h-4 text-yellow-400 fill-current" /> {course.instructor_rating} تقييم
                                                </span>
                                            )}
                                            {course.instructor_students_count && (
                                                <span className="flex items-center gap-1">
                                                    <Users className="w-4 h-4" /> {course.instructor_students_count.toLocaleString()} طالب
                                                </span>
                                            )}
                                            {course.instructor_courses_count && (
                                                <span className="flex items-center gap-1">
                                                    <PlayCircle className="w-4 h-4" /> {course.instructor_courses_count} دورة
                                                </span>
                                            )}
                                        </div>
                                        {course.instructor_bio && <p className="text-sm text-gray-700 leading-relaxed">{course.instructor_bio}</p>}
                                    </div>
                                </div>
                            </section>
                        )}
                    </main>

                    {/* Sticky Sidebar */}
                    <aside className="w-full lg:w-80 xl:w-96 shrink-0 order-1 lg:order-2">
                        <div className="sticky top-24 bg-white rounded-2xl border border-gray-100 shadow-lg overflow-hidden">
                            {/* Video Preview */}
                            {course.preview_video_url ? (
                                <div className="relative aspect-video bg-black">
                                    <iframe
                                        src={getEmbedUrl(course.preview_video_url)}
                                        className="w-full h-full"
                                        allowFullScreen
                                    />
                                </div>
                            ) : course.thumbnail_url ? (
                                <img src={getMediaUrl(course.thumbnail_url)} alt={course.title} className="w-full aspect-video object-cover" />
                            ) : null}

                            <div className="p-5">
                                {/* Price */}
                                {course.price != null && !isEnrolled && (
                                    <div className="mb-4">
                                        <span className="text-3xl font-black text-[#194685]">{course.price} {course.currency}</span>
                                        {course.original_price && (
                                            <span className="text-gray-400 line-through text-lg mr-3">{course.original_price}</span>
                                        )}
                                    </div>
                                )}
                                {/* CTA Button */}
                                {isEnrolled ? (
                                    <Link
                                        href={`/learn/${course.slug}`}
                                        className="block text-center py-3.5 px-6 rounded-xl text-white font-black text-base mb-3 hover:opacity-90 transition-opacity"
                                        style={{ backgroundColor: "var(--primary, #194685)" }}
                                    >
                                        متابعة مشاهدة الكورس
                                    </Link>
                                ) : (
                                    <Link
                                        href={course.cta_url && course.cta_url !== '#' ? course.cta_url : `/checkout/${course.id}`}
                                        className="block text-center py-3.5 px-6 rounded-xl text-white font-black text-base mb-3 hover:opacity-90 transition-opacity"
                                        style={{ backgroundColor: "var(--primary, #194685)" }}
                                    >
                                        {course.cta_text || "اشترك الآن"}
                                    </Link>
                                )}
                                <Link
                                    href={`/learn/${course.slug}`}
                                    className="block flex items-center justify-center gap-2 text-center py-3.5 px-6 rounded-xl text-[#194685] bg-[#f0f5ff] font-bold text-base mb-3 hover:bg-[#e4edff] transition-colors border border-blue-100"
                                >
                                    <MonitorPlay className="w-5 h-5" />
                                    الدخول لغرفة الدروس
                                </Link>
                                {/* Includes */}
                                {(course.includes || []).length > 0 && (
                                    <div className="mt-5 space-y-3">
                                        <p className="font-bold text-gray-800 text-sm">هذه الدورة تشمل:</p>
                                        {course.includes.map((item, i) => {
                                            const Icon = ICON_MAP[item.icon] || PlayCircle;
                                            return (
                                                <div key={i} className="flex items-center gap-2 text-sm text-gray-600">
                                                    <Icon className="w-4 h-4 text-gray-400 shrink-0" />
                                                    <span>{item.text}</span>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        </div>
                    </aside>
                </div>
            </div>
        </div>
    );
}

// ─────────────── Certification/Program View ─────────────────────────────────

function ProgramView({ course, relatedCourses, isEnrolled }: { course: Course; relatedCourses: Course[], isEnrolled: boolean }) {
    const [activeTab, setActiveTab] = useState(0);
    const embedUrl = getEmbedUrl(course.about_video_url);

    return (
        <div className="bg-white min-h-screen" dir="rtl">
            {/* Hero Banner */}
            <div className="py-16 relative overflow-hidden" style={{ backgroundColor: "var(--primary, #194685)" }}>
                {course.banner_image_url && (
                    <img src={getMediaUrl(course.banner_image_url)} alt="" className="absolute inset-0 w-full h-full object-cover opacity-10" />
                )}
                <div className="container mx-auto px-4 xl:px-8 max-w-7xl relative z-10 text-center">
                    <h1 className="text-3xl md:text-5xl font-black text-white leading-tight mb-4">{course.title}</h1>
                    {course.subtitle && <p className="text-blue-200 text-lg mb-6">{course.subtitle}</p>}
                    {course.description && <p className="text-blue-100 max-w-2xl mx-auto leading-relaxed mb-8">{course.description}</p>}
                    {course.cta_url && course.cta_url !== '#' ? (
                        <Link
                            href={course.cta_url}
                            className="inline-block px-8 py-4 rounded-xl text-base font-black text-white bg-green-500 hover:bg-green-600 transition-colors shadow-lg"
                        >
                            {course.cta_text || "اشترك الآن"}
                        </Link>
                    ) : (
                        <Link
                            href={`/checkout/${course.id}`}
                            className="inline-block px-8 py-4 rounded-xl text-base font-black text-white bg-green-500 hover:bg-green-600 transition-colors shadow-lg"
                        >
                            {course.cta_text || "اشترك الآن"}
                        </Link>
                    )}
                </div>
            </div>

            {/* Stats Bar */}
            {(course.stats || []).length > 0 && (
                <div className="bg-[#f0f5ff] py-8">
                    <div className="container mx-auto px-4 xl:px-8 max-w-7xl">
                        <div className="flex flex-wrap justify-center gap-8 md:divide-x divide-x-reverse divide-[#194685]/20">
                            {course.stats.map((stat, i) => (
                                <div key={i} className="text-center px-6">
                                    <p className="text-3xl font-black text-[#194685]">{stat.value}</p>
                                    <p className="text-sm text-gray-600 font-semibold mt-1">{stat.label}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* About Section */}
            {(course.about_text || course.about_video_url) && (
                <section className="py-16 px-4">
                    <div className="container mx-auto max-w-7xl">
                        <h2 className="text-2xl font-black text-center text-[#194685] mb-10">
                            عن {course.title}
                        </h2>
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
                            {course.about_text && (
                                <div className="prose prose-gray max-w-none text-gray-700 leading-relaxed">
                                    {course.about_text.split("\n").map((p, i) => p.trim() && <p key={i}>{p}</p>)}
                                </div>
                            )}
                            {embedUrl && (
                                <div className="rounded-2xl overflow-hidden shadow-xl aspect-video">
                                    <iframe src={embedUrl} className="w-full h-full" allowFullScreen />
                                </div>
                            )}
                        </div>
                    </div>
                </section>
            )}

            {/* Requirements */}
            {(course.requirements || []).length > 0 && (
                <section className="py-14 bg-[#f8fbff] px-4">
                    <div className="container mx-auto max-w-7xl">
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">
                            <div>
                                <h2 className="text-2xl font-black text-[#194685] mb-4">شروط القبول</h2>
                                <p className="text-gray-600 mb-6 leading-relaxed">
                                    بمجرد نجاح الدارس في اجتياز المواد الدراسية المؤهلة، يبدأ في مرحلة تطبيقية متقدمة بإشراف متخصص.
                                </p>
                            </div>
                            <div className="space-y-4">
                                {course.requirements.map((req, i) => (
                                    <div key={i} className="flex items-start gap-3 bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
                                        <div className="w-8 h-8 rounded-lg bg-[#194685] flex items-center justify-center shrink-0 mt-0.5">
                                            <CheckCircle2 className="w-4 h-4 text-white" />
                                        </div>
                                        <span className="text-gray-700 text-sm leading-relaxed">{req.text}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>
            )}

            {/* Why Us */}
            {(course.why_us || []).length > 0 && (
                <section className="py-14 px-4">
                    <div className="container mx-auto max-w-7xl">
                        <h2 className="text-2xl font-black text-[#194685] text-center mb-10">لماذا {course.title}؟</h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                            {course.why_us.map((item, i) => (
                                <div key={i} className="text-center p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                                    <div className="w-14 h-14 rounded-2xl bg-[#f0f5ff] flex items-center justify-center mx-auto mb-4">
                                        <Award className="w-7 h-7 text-[#194685]" />
                                    </div>
                                    <h3 className="font-black text-[#194685] text-lg mb-2">{item.title}</h3>
                                    <p className="text-gray-600 text-sm leading-relaxed">{item.description}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* Accreditations */}
            {(course.accreditations || []).length > 0 && (
                <section className="py-12 bg-[#f8fbff] px-4">
                    <div className="container mx-auto max-w-7xl">
                        <h2 className="text-2xl font-black text-[#194685] text-center mb-8">الاعتمادات والتوثيقات</h2>
                        <div className="flex flex-wrap justify-center gap-6">
                            {course.accreditations.map((acc, i) => (
                                <a
                                    key={i}
                                    href={acc.link || "#"}
                                    target="_blank"
                                    className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 flex items-center justify-center w-36 h-24 hover:shadow-md transition-shadow"
                                >
                                    {acc.logo_url ? (
                                        <img src={getMediaUrl(acc.logo_url)} alt={acc.name} className="max-h-16 max-w-full object-contain" />
                                    ) : (
                                        <span className="text-sm font-bold text-gray-600">{acc.name}</span>
                                    )}
                                </a>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* Program Tabs (Course Cards) */}
            {(course.program_tabs || []).length > 0 && (
                <section className="py-14 px-4">
                    <div className="container mx-auto max-w-7xl">
                        <h2 className="text-2xl font-black text-[#194685] text-center mb-8">تفاصيل البرنامج</h2>
                        {/* Tab buttons */}
                        <div className="flex gap-2 overflow-x-auto pb-2 mb-6">
                            {course.program_tabs.map((tab, i) => (
                                <button
                                    key={i}
                                    onClick={() => setActiveTab(i)}
                                    className={`whitespace-nowrap px-5 py-2.5 rounded-lg text-sm font-bold transition-colors ${activeTab === i ? "text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                                        }`}
                                    style={activeTab === i ? { backgroundColor: "var(--primary, #194685)" } : {}}
                                >
                                    {tab.title}
                                </button>
                            ))}
                        </div>
                        {/* Tab courses */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                            {(course.program_tabs[activeTab]?.course_slugs || []).map(slug => {
                                const related = relatedCourses.find(c => c.slug === slug);
                                if (!related) return (
                                    <div key={slug} className="bg-gray-50 rounded-xl border p-5 text-center text-gray-400 text-sm">
                                        {slug}
                                    </div>
                                );
                                return (
                                    <div key={slug} className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden flex flex-col group hover:shadow-md transition-shadow">
                                        {related.thumbnail_url && (
                                            <div className="aspect-video overflow-hidden">
                                                <img src={getMediaUrl(related.thumbnail_url)} alt={related.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                                            </div>
                                        )}
                                        <div className="p-4 flex-1 flex flex-col">
                                            <h5 className="font-bold text-[#194685] text-sm mb-2 line-clamp-2">{related.title}</h5>
                                            <div className="flex items-center gap-3 text-xs text-gray-500 mt-auto pt-2 border-t">
                                                {related.videos_count > 0 && <span><PlayCircle className="w-3 h-3 inline ml-1" />{related.videos_count} فيديو</span>}
                                                {related.duration_hours && <span><Clock className="w-3 h-3 inline ml-1" />{related.duration_hours}</span>}
                                                {related.students_count > 0 && <span><Users className="w-3 h-3 inline ml-1" />{related.students_count.toLocaleString()}</span>}
                                            </div>
                                            {isEnrolled ? (
                                                <Link
                                                    href={`/learn/${related.slug}`}
                                                    className="mt-3 block text-center py-2 rounded-lg text-white text-xs font-bold hover:opacity-90 transition-opacity"
                                                    style={{ backgroundColor: "var(--primary, #194685)" }}
                                                >
                                                    متابعة الكورس
                                                </Link>
                                            ) : (
                                                <Link
                                                    href={course.cta_url && course.cta_url !== '#' ? course.cta_url : `/checkout/${related.id}`}
                                                    className="mt-3 block text-center py-2 rounded-lg text-white text-xs font-bold hover:opacity-90 transition-opacity"
                                                    style={{ backgroundColor: "var(--primary, #194685)" }}
                                                >
                                                    {course.cta_text || "اشترك الآن"}
                                                </Link>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </section>
            )}

            {/* Price Section */}
            {course.price != null && !isEnrolled && (
                <section className="py-14 px-4" style={{ backgroundColor: "var(--primary, #194685)" }}>
                    <div className="container mx-auto max-w-7xl text-center">
                        <h2 className="text-2xl font-black text-white mb-4">اشترك في {course.title}</h2>
                        <div className="mb-6">
                            <span className="text-5xl font-black text-white">{course.price}</span>
                            <span className="text-xl text-blue-200 mr-2">{course.currency}</span>
                            {course.original_price && (
                                <div className="text-blue-300 line-through text-2xl mt-1">{course.original_price} {course.currency}</div>
                            )}
                        </div>
                        <Link
                            href={course.cta_url && course.cta_url !== '#' ? course.cta_url : `/checkout/${course.id}`}
                            className="inline-block px-10 py-4 rounded-xl font-black text-lg text-white bg-green-500 hover:bg-green-600 transition-colors shadow-lg"
                        >
                            {course.cta_text || "اشترك الآن"}
                        </Link>
                    </div>
                </section>
            )}

            {isEnrolled && (
                <section className="py-14 px-4" style={{ backgroundColor: "var(--primary, #194685)" }}>
                    <div className="container mx-auto max-w-7xl text-center">
                        <h2 className="text-2xl font-black text-white mb-4">لقد سجلت مسبقًا في {course.title}</h2>
                        <Link
                            href={`/learn/${course.slug}`}
                            className="inline-block px-10 py-4 rounded-xl font-black text-lg text-[#194685] bg-white hover:bg-gray-100 transition-colors shadow-lg"
                        >
                            متابعة الدورة
                        </Link>
                    </div>
                </section>
            )}
        </div>
    );
}

// ─────────────── Page Entry ─────────────────────────────────────────────────

const PROGRAM_TYPES: CourseType[] = ["dba", "mba", "diploma", "international_cert"];

export default function CourseDetailPage() {
    const params = useParams();
    const slug = params.slug as string;
    const router = useRouter();
    const theme = useTheme();

    const [course, setCourse] = useState<Course | null>(null);
    const [allCourses, setAllCourses] = useState<Course[]>([]);
    const [isEnrolled, setIsEnrolled] = useState(false);
    const [loading, setLoading] = useState(true);
    const [notFound, setNotFound] = useState(false);

    useEffect(() => {
        if (theme.moduleCoursesEnabled === false) {
            router.push("/");
            return;
        }

        const fetchCourseData = async () => {
            const [data, all] = await Promise.all([
                getCourseBySlug(slug),
                getCourses({ is_published: true }),
            ]);

            if (!data) {
                setNotFound(true);
                setLoading(false);
                return;
            }

            setCourse(data);
            setAllCourses(all);

            // Check enrollment logic
            const supabase = createClient();
            const { data: authData } = await supabase.auth.getUser();
            const user = authData?.user;

            if (user && data.id) {
                const userEnrollments = await getUserEnrollments(user.id, 'active');
                // See if user is enrolled in THIS course specifically
                if (userEnrollments.find(e => e.course_id === data.id)) {
                    setIsEnrolled(true);
                }
            }

            setLoading(false);
        };

        fetchCourseData();
    }, [slug]);

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <Loader2 className="w-10 h-10 animate-spin text-[#194685]" />
            </div>
        );
    }

    if (notFound || !course) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen gap-4" dir="rtl">
                <GraduationCap className="w-20 h-20 text-gray-300" />
                <h2 className="text-2xl font-black text-gray-700">لم يتم العثور على الكورس</h2>
                <Link href="/courses" className="text-[#194685] font-semibold hover:underline">العودة لقائمة الدورات</Link>
            </div>
        );
    }

    if (PROGRAM_TYPES.includes(course.type)) {
        return <ProgramView course={course} relatedCourses={allCourses} isEnrolled={isEnrolled} />;
    }

    return <CourseView course={course} isEnrolled={isEnrolled} />;
}
