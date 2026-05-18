"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, Pencil, Trash2, GraduationCap, BookOpen, Award, Globe } from "lucide-react";
import { getCourses, deleteCourse, toggleCourseFlag, Course, CourseType } from "@/lib/api";
import { getMediaUrl } from "@/lib/utils";
import { useTheme } from "@/components/ThemeProvider";

const TYPE_LABELS: Record<CourseType, { label: string; color: string }> = {
    course: { label: "كورس", color: "bg-blue-100 text-blue-700" },
    diploma: { label: "دبلومة", color: "bg-purple-100 text-purple-700" },
    dba: { label: "دكتوراة DBA", color: "bg-red-100 text-red-700" },
    mba: { label: "ماجستير MBA", color: "bg-orange-100 text-orange-700" },
    international_cert: { label: "شهادة دولية", color: "bg-green-100 text-green-700" },
};

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
    return (
        <button
            onClick={() => onChange(!checked)}
            className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none ${checked ? "bg-green-500" : "bg-gray-300"}`}
        >
            <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${checked ? "translate-x-5" : "translate-x-1"}`} />
        </button>
    );
}

export default function AdminCoursesPage() {
    const router = useRouter();
    const theme = useTheme();
    const [courses, setCourses] = useState<Course[]>([]);
    const [loading, setLoading] = useState(true);
    const [deleting, setDeleting] = useState<string | null>(null);

    const load = async () => {
        const data = await getCourses();
        setCourses(data);
        setLoading(false);
    };

    useEffect(() => {
        if (theme.moduleCoursesEnabled === false) {
            router.push("/admin");
            return;
        }
        load();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [theme.moduleCoursesEnabled, router]);

    const handleToggle = async (
        id: string,
        flag: 'is_published' | 'is_popular' | 'is_recommended' | 'show_in_banner' | 'is_bestseller' | 'is_new',
        value: boolean
    ) => {
        setCourses(prev => prev.map(c => c.id === id ? { ...c, [flag]: value } : c));
        await toggleCourseFlag(id, flag, value);
    };

    const handleDelete = async (id: string) => {
        if (!confirm("هل أنت متأكد من حذف هذا الكورس؟")) return;
        setDeleting(id);
        await deleteCourse(id);
        setCourses(prev => prev.filter(c => c.id !== id));
        setDeleting(null);
    };

    return (
        <div className="space-y-6" dir="rtl">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">إدارة الكورسات والشهادات</h1>
                    <p className="text-sm text-gray-500 mt-1">أضف وعدّل ونشر أي كورس أو برنامج تدريبي</p>
                </div>
                <Link
                    href="/admin/courses/new"
                    className="inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-bold text-white shadow-sm transition-opacity hover:opacity-90"
                    style={{ backgroundColor: "var(--primary, #194685)" }}
                >
                    <Plus className="w-4 h-4" />
                    إضافة جديد
                </Link>
            </div>

            {/* Stats Summary */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                    { icon: <BookOpen className="w-5 h-5" />, label: "كورسات", count: courses.filter(c => c.type === "course").length, color: "text-blue-600" },
                    { icon: <GraduationCap className="w-5 h-5" />, label: "دبلومات", count: courses.filter(c => c.type === "diploma").length, color: "text-purple-600" },
                    { icon: <Award className="w-5 h-5" />, label: "DBA / MBA", count: courses.filter(c => c.type === "dba" || c.type === "mba").length, color: "text-red-600" },
                    { icon: <Globe className="w-5 h-5" />, label: "شهادات دولية", count: courses.filter(c => c.type === "international_cert").length, color: "text-green-600" },
                ].map((s, i) => (
                    <div key={i} className="bg-white rounded-xl border border-gray-100 p-4 flex items-center gap-3">
                        <div className={`${s.color}`}>{s.icon}</div>
                        <div>
                            <p className="text-xl font-bold text-gray-900">{s.count}</p>
                            <p className="text-xs text-gray-500">{s.label}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Table */}
            <div className="bg-white rounded-xl border border-gray-100 overflow-hidden shadow-sm">
                {loading ? (
                    <div className="p-12 text-center text-gray-400 animate-pulse">جاري التحميل...</div>
                ) : courses.length === 0 ? (
                    <div className="p-12 text-center">
                        <GraduationCap className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                        <p className="text-gray-500 font-semibold">لا يوجد كورسات بعد</p>
                        <p className="text-gray-400 text-sm mt-1">اضغط "إضافة جديد" لإنشاء أول كورس</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-gray-50 border-b border-gray-100">
                                <tr>
                                    <th className="text-right px-4 py-3 font-semibold text-gray-600">الكورس / البرنامج</th>
                                    <th className="text-center px-3 py-3 font-semibold text-gray-600">النوع</th>
                                    <th className="text-center px-3 py-3 font-semibold text-gray-600">منشور</th>
                                    <th className="text-center px-3 py-3 font-semibold text-gray-600">شائع</th>
                                    <th className="text-center px-3 py-3 font-semibold text-gray-600">في البانر</th>
                                    <th className="text-center px-3 py-3 font-semibold text-gray-600">السعر</th>
                                    <th className="text-center px-3 py-3 font-semibold text-gray-600">إجراءات</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {courses.map(course => {
                                    const typeInfo = TYPE_LABELS[course.type] || { label: course.type, color: "bg-gray-100 text-gray-700" };
                                    return (
                                        <tr key={course.id} className="hover:bg-gray-50 transition-colors">
                                            <td className="px-4 py-3">
                                                <div className="flex items-center gap-3">
                                                    {course.thumbnail_url ? (
                                                        <img src={getMediaUrl(course.thumbnail_url)} alt="" className="w-12 h-9 object-cover rounded-md border" />
                                                    ) : (
                                                        <div className="w-12 h-9 rounded-md border bg-gray-100 flex items-center justify-center">
                                                            <GraduationCap className="w-4 h-4 text-gray-400" />
                                                        </div>
                                                    )}
                                                    <div>
                                                        <p className="font-semibold text-gray-900 leading-tight">{course.title}</p>
                                                        <p className="text-xs text-gray-400 mt-0.5">/courses/{course.slug}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-3 py-3 text-center">
                                                <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-bold ${typeInfo.color}`}>
                                                    {typeInfo.label}
                                                </span>
                                            </td>
                                            <td className="px-3 py-3 text-center">
                                                <Toggle
                                                    checked={course.is_published}
                                                    onChange={v => handleToggle(course.id, 'is_published', v)}
                                                />
                                            </td>
                                            <td className="px-3 py-3 text-center">
                                                <Toggle
                                                    checked={course.is_popular}
                                                    onChange={v => handleToggle(course.id, 'is_popular', v)}
                                                />
                                            </td>
                                            <td className="px-3 py-3 text-center">
                                                <Toggle
                                                    checked={course.show_in_banner}
                                                    onChange={v => handleToggle(course.id, 'show_in_banner', v)}
                                                />
                                            </td>
                                            <td className="px-3 py-3 text-center">
                                                {course.price != null ? (
                                                    <div>
                                                        <span className="font-bold text-gray-900">{course.price} {course.currency}</span>
                                                        {course.original_price && (
                                                            <span className="block text-xs text-gray-400 line-through">{course.original_price}</span>
                                                        )}
                                                    </div>
                                                ) : (
                                                    <span className="text-gray-400">—</span>
                                                )}
                                            </td>
                                            <td className="px-3 py-3 text-center">
                                                <div className="flex items-center justify-center gap-2">
                                                    <Link
                                                        href={`/admin/courses/${course.id}`}
                                                        className="p-1.5 rounded-md text-blue-600 hover:bg-blue-50 transition-colors"
                                                        title="تعديل"
                                                    >
                                                        <Pencil className="w-4 h-4" />
                                                    </Link>
                                                    <button
                                                        onClick={() => handleDelete(course.id)}
                                                        disabled={deleting === course.id}
                                                        className="p-1.5 rounded-md text-red-500 hover:bg-red-50 transition-colors disabled:opacity-40"
                                                        title="حذف"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div >
    );
}
