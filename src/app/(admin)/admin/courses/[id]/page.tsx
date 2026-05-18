"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import {
    ArrowRight, Save, Plus, Trash2, GripVertical, Eye, EyeOff,
    ChevronDown, ChevronUp, Loader2
} from "lucide-react";
import {
    getCourseById, upsertCourse,
    Course, CourseType, Profile
} from "@/lib/api";
import { adminGetInstructors } from "@/app/actions/admin-users";
import { getMediaUrl } from "@/lib/utils";

// ─────────────────────────── Helper Components ───────────────────────────────

function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
    return (
        <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">{label}</label>
            {children}
            {hint && <p className="text-xs text-gray-400 mt-1">{hint}</p>}
        </div>
    );
}

function Input({ value, onChange, placeholder, type = "text", disabled }: {
    value: string | number | undefined; onChange: (v: string) => void;
    placeholder?: string; type?: string; disabled?: boolean;
}) {
    return (
        <input
            type={type} value={value ?? ""} onChange={e => onChange(e.target.value)}
            placeholder={placeholder} disabled={disabled}
            className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50 disabled:text-gray-400"
        />
    );
}

function Textarea({ value, onChange, placeholder, rows = 3 }: {
    value: string | undefined; onChange: (v: string) => void;
    placeholder?: string; rows?: number;
}) {
    return (
        <textarea
            value={value ?? ""} onChange={e => onChange(e.target.value)}
            placeholder={placeholder} rows={rows}
            className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
        />
    );
}

function Select({ value, onChange, options }: {
    value: string | undefined; onChange: (v: string) => void;
    options: { value: string; label: string }[];
}) {
    return (
        <select
            value={value ?? ""} onChange={e => onChange(e.target.value)}
            className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
            {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
    );
}

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
    return (
        <label className="flex items-center gap-3 cursor-pointer">
            <button
                type="button"
                onClick={() => onChange(!checked)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${checked ? "bg-green-500" : "bg-gray-200"}`}
            >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${checked ? "translate-x-6" : "translate-x-1"}`} />
            </button>
            <span className="text-sm font-semibold text-gray-700">{label}</span>
        </label>
    );
}

function SectionCard({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-4 shadow-sm">
            <h3 className="font-bold text-gray-800 text-base border-b pb-3">{title}</h3>
            {children}
        </div>
    );
}

// ─────────────────────────── Main Component ──────────────────────────────────

const DEFAULT_COURSE: Partial<Course> = {
    title: "", slug: "", type: "course", currency: "EGP", cta_text: "اشترك الآن",
    language: "العربية", rating: 0, reviews_count: 0, students_count: 0, videos_count: 0,
    is_published: false, is_popular: false, is_recommended: false,
    show_in_banner: false, is_bestseller: false, is_new: false, display_order: 0,
    what_you_learn: [], modules: [], includes: [], requirements: [],
    why_us: [], accreditations: [], program_tabs: [], stats: [],
};

const TABS = [
    { id: "basic", label: "المعلومات الأساسية" },
    { id: "media", label: "الوسائط" },
    { id: "content", label: "محتوى الكورس" },
    { id: "about", label: "عن البرنامج" },
    { id: "features", label: "شروط وميزات" },
    { id: "program", label: "تفاصيل البرنامج" },
    { id: "instructor", label: "المحاضر" },
    { id: "sidebar", label: "السايدبار" },
    { id: "stats", label: "الإحصائيات" },
    { id: "visibility", label: "الظهور" },
] as const;

type TabId = (typeof TABS)[number]["id"];

export default function CourseEditPage() {
    const router = useRouter();
    const params = useParams();
    const courseId = params.id as string;
    const isNew = courseId === "new";

    const [course, setCourse] = useState<Partial<Course>>(DEFAULT_COURSE);
    const [loading, setLoading] = useState(!isNew);
    const [saving, setSaving] = useState(false);
    const [activeTab, setActiveTab] = useState<TabId>("basic");
    const [saved, setSaved] = useState(false);
    const [instructors, setInstructors] = useState<Profile[]>([]);

    useEffect(() => {
        adminGetInstructors().then(({ data }) => setInstructors(data || []));
        if (!isNew) {
            getCourseById(courseId).then(data => {
                if (data) setCourse(data);
                setLoading(false);
            });
        }
    }, [courseId, isNew]);

    const set = useCallback(<K extends keyof Course>(key: K, value: Course[K]) => {
        setCourse(prev => ({ ...prev, [key]: value }));
    }, []);

    const handleSave = async () => {
        setSaving(true);
        const { data, error } = await upsertCourse(isNew ? course : { ...course, id: courseId });
        if (!error && data && isNew) {
            router.replace(`/admin/courses/${data.id}`);
        }
        setSaved(true);
        setTimeout(() => setSaved(false), 2500);
        setSaving(false);
    };

    if (loading) {
        return <div className="flex items-center justify-center h-64 text-gray-400">
            <Loader2 className="w-8 h-8 animate-spin" />
        </div>;
    }

    const isCourse = course.type === "course";

    return (
        <div className="space-y-6" dir="rtl">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <Link href="/admin/courses" className="p-2 rounded-lg hover:bg-gray-100 transition-colors">
                        <ArrowRight className="w-5 h-5 text-gray-600" />
                    </Link>
                    <div>
                        <h1 className="text-xl font-bold text-gray-900">
                            {isNew ? "إضافة كورس/برنامج جديد" : (course.title || "تعديل الكورس")}
                        </h1>
                        <p className="text-xs text-gray-400">{isNew ? "" : `/courses/${course.slug}`}</p>
                    </div>
                </div>
                <button
                    onClick={handleSave}
                    disabled={saving}
                    className="inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-bold text-white shadow transition-opacity disabled:opacity-60"
                    style={{ backgroundColor: saved ? "#16a34a" : "var(--primary, #194685)" }}
                >
                    {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                    {saved ? "تم الحفظ ✓" : "حفظ"}
                </button>
            </div>

            {/* Tabs */}
            <div className="flex gap-1 overflow-x-auto pb-1 border-b border-gray-200">
                {TABS.map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`whitespace-nowrap px-4 py-2 text-sm font-semibold rounded-t-lg transition-colors ${activeTab === tab.id
                            ? "text-white"
                            : "text-gray-600 hover:bg-gray-100"
                            }`}
                        style={activeTab === tab.id ? { backgroundColor: "var(--primary, #194685)" } : {}}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Tab Content */}
            <div className="space-y-5">

                {/* ── Tab: Basic Info ─────────────────────────────────── */}
                {activeTab === "basic" && (
                    <>
                        <SectionCard title="المعلومات الأساسية">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <Field label="العنوان *">
                                    <Input value={course.title} onChange={v => set("title", v)} placeholder="عنوان الكورس أو البرنامج" />
                                </Field>
                                <Field label="السلاج (Slug) *" hint="يستخدم في رابط الصفحة: /courses/[slug]">
                                    <Input value={course.slug} onChange={v => set("slug", v.toLowerCase().replace(/\s+/g, "-"))} placeholder="course-slug" />
                                </Field>
                                <Field label="النوع">
                                    <Select
                                        value={course.type}
                                        onChange={v => set("type", v as CourseType)}
                                        options={[
                                            { value: "course", label: "كورس عادي" },
                                            { value: "diploma", label: "دبلومة" },
                                            { value: "dba", label: "دكتوراة مهنية DBA" },
                                            { value: "mba", label: "ماجستير مهني MBA" },
                                            { value: "international_cert", label: "شهادة دولية" },
                                        ]}
                                    />
                                </Field>
                                <Field label="الفئة">
                                    <Input value={course.category} onChange={v => set("category", v)} placeholder="مثال: إدارة الأعمال" />
                                </Field>
                            </div>
                        </SectionCard>
                        <SectionCard title="الوصف">
                            <Field label="وصف قصير (يظهر في كاردة الكورس)">
                                <Textarea value={course.short_desc} onChange={v => set("short_desc", v)} placeholder="وصف مختصر..." rows={2} />
                            </Field>
                            <Field label="وصف كامل (بانر الصفحة)">
                                <Textarea value={course.description} onChange={v => set("description", v)} placeholder="وصف تفصيلي..." rows={4} />
                            </Field>
                            <Field label="العنوان الفرعي">
                                <Input value={course.subtitle} onChange={v => set("subtitle", v)} placeholder="عنوان فرعي تحت العنوان الرئيسي" />
                            </Field>
                        </SectionCard>
                        <SectionCard title="التسعير">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <Field label="السعر">
                                    <Input type="number" value={course.price} onChange={v => set("price", Number(v))} placeholder="0" />
                                </Field>
                                <Field label="السعر الأصلي (قبل الخصم)">
                                    <Input type="number" value={course.original_price} onChange={v => set("original_price", Number(v))} placeholder="0" />
                                </Field>
                                <Field label="العملة">
                                    <Select
                                        value={course.currency}
                                        onChange={v => set("currency", v)}
                                        options={[
                                            { value: "EGP", label: "جنيه مصري EGP" },
                                            { value: "SAR", label: "ريال سعودي SAR" },
                                            { value: "USD", label: "دولار USD" },
                                        ]}
                                    />
                                </Field>
                                <Field label="نص زر الاشتراك">
                                    <Input value={course.cta_text} onChange={v => set("cta_text", v)} placeholder="اشترك الآن" />
                                </Field>
                                <Field label="رابط زر الاشتراك (اختياري)">
                                    <Input value={course.cta_url} onChange={v => set("cta_url", v)} placeholder="https://..." />
                                </Field>
                            </div>
                        </SectionCard>
                        <SectionCard title="تفاصيل إضافية">
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                <Field label="اللغة">
                                    <Input value={course.language} onChange={v => set("language", v)} placeholder="العربية" />
                                </Field>
                                <Field label="آخر تحديث">
                                    <Input value={course.last_updated} onChange={v => set("last_updated", v)} placeholder="أكتوبر 2025" />
                                </Field>
                                <Field label="التقييم (من 5)">
                                    <Input type="number" value={course.rating} onChange={v => set("rating", Number(v))} placeholder="4.8" />
                                </Field>
                                <Field label="عدد التقييمات">
                                    <Input type="number" value={course.reviews_count} onChange={v => set("reviews_count", Number(v))} placeholder="0" />
                                </Field>
                                <Field label="عدد الطلاب">
                                    <Input type="number" value={course.students_count} onChange={v => set("students_count", Number(v))} placeholder="0" />
                                </Field>
                                <Field label="عدد الفيديوهات">
                                    <Input type="number" value={course.videos_count} onChange={v => set("videos_count", Number(v))} placeholder="0" />
                                </Field>
                                <Field label="المدة الزمنية">
                                    <Input value={course.duration_hours} onChange={v => set("duration_hours", v)} placeholder="15 ساعة" />
                                </Field>
                                <Field label="ترتيب الظهور">
                                    <Input type="number" value={course.display_order} onChange={v => set("display_order", Number(v))} placeholder="0" />
                                </Field>
                            </div>
                        </SectionCard>
                    </>
                )}

                {/* ── Tab: Media ──────────────────────────────────────── */}
                {activeTab === "media" && (
                    <SectionCard title="الوسائط">
                        <div className="space-y-5">
                            <Field label="رابط صورة الكورس (Thumbnail)" hint="يُستخدم في كاردة الكورس وبانر الصفحة">
                                <Input value={course.thumbnail_url} onChange={v => set("thumbnail_url", v)} placeholder="https://..." />
                                {course.thumbnail_url && (
                                    <img src={getMediaUrl(course.thumbnail_url)} alt="" className="mt-3 rounded-lg border w-48 h-32 object-cover" />
                                )}
                            </Field>
                            <Field label="رابط صورة البانر (اختياري)" hint="صورة خلفية كبيرة لبانر الصفحة">
                                <Input value={course.banner_image_url} onChange={v => set("banner_image_url", v)} placeholder="https://..." />
                                {course.banner_image_url && (
                                    <img src={getMediaUrl(course.banner_image_url)} alt="" className="mt-3 rounded-lg border w-full h-32 object-cover" />
                                )}
                            </Field>
                            <Field label="رابط فيديو البريفيو (YouTube أو Google Drive)" hint="يظهر في السايدبار عند الضغط على Play (للكورسات)">
                                <Input value={course.preview_video_url} onChange={v => set("preview_video_url", v)} placeholder="https://youtube.com/..." />
                            </Field>
                            <Field label="رابط الفيديو التعريفي (للبرامج والشهادات)" hint="يظهر في قسم 'عن البرنامج' جانب النص التعريفي">
                                <Input value={course.about_video_url} onChange={v => set("about_video_url", v)} placeholder="https://youtube.com/embed/..." />
                            </Field>
                        </div>
                    </SectionCard>
                )}

                {/* ── Tab: Course Content ─────────────────────────────── */}
                {activeTab === "content" && (
                    <>
                        {/* What you'll learn */}
                        <SectionCard title="ماذا ستتعلم؟ (What You'll Learn)">
                            <div className="space-y-2">
                                {(course.what_you_learn || []).map((item, i) => (
                                    <div key={i} className="flex gap-2 items-center">
                                        <Input
                                            value={item.text}
                                            onChange={v => {
                                                const updated = [...(course.what_you_learn || [])];
                                                updated[i] = { text: v };
                                                set("what_you_learn", updated);
                                            }}
                                            placeholder="نقطة تعليمية..."
                                        />
                                        <button onClick={() => set("what_you_learn", (course.what_you_learn || []).filter((_, j) => j !== i))}
                                            className="p-2 text-red-400 hover:text-red-600">
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                ))}
                                <button
                                    onClick={() => set("what_you_learn", [...(course.what_you_learn || []), { text: "" }])}
                                    className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 font-semibold mt-2"
                                >
                                    <Plus className="w-4 h-4" /> إضافة نقطة
                                </button>
                            </div>
                        </SectionCard>

                        {/* Modules */}
                        <SectionCard title="وحدات ومحاضرات الكورس">
                            <div className="space-y-4">
                                {(course.modules || []).map((mod, mi) => (
                                    <div key={mi} className="border border-gray-200 rounded-lg overflow-hidden">
                                        <div className="flex items-center gap-3 bg-gray-50 px-4 py-3">
                                            <GripVertical className="w-4 h-4 text-gray-400" />
                                            <Input
                                                value={mod.title}
                                                onChange={v => {
                                                    const updated = [...(course.modules || [])];
                                                    updated[mi] = { ...mod, title: v };
                                                    set("modules", updated);
                                                }}
                                                placeholder="عنوان الوحدة..."
                                            />
                                            <Input
                                                value={mod.duration}
                                                onChange={v => {
                                                    const updated = [...(course.modules || [])];
                                                    updated[mi] = { ...mod, duration: v };
                                                    set("modules", updated);
                                                }}
                                                placeholder="45 دقيقة"
                                            />
                                            <button onClick={() => set("modules", (course.modules || []).filter((_, j) => j !== mi))}
                                                className="p-1 text-red-400 hover:text-red-600">
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                        <div className="p-3 space-y-2">
                                            {(mod.lectures || []).map((lec, li) => (
                                                <div key={li} className="flex items-center gap-2">
                                                    <Input
                                                        value={lec.title}
                                                        onChange={v => {
                                                            const mods = [...(course.modules || [])];
                                                            const lecs = [...(mod.lectures || [])];
                                                            lecs[li] = { ...lec, title: v };
                                                            mods[mi] = { ...mod, lectures: lecs };
                                                            set("modules", mods);
                                                        }}
                                                        placeholder="عنوان المحاضرة"
                                                    />
                                                    <Input
                                                        value={lec.time}
                                                        onChange={v => {
                                                            const mods = [...(course.modules || [])];
                                                            const lecs = [...(mod.lectures || [])];
                                                            lecs[li] = { ...lec, time: v };
                                                            mods[mi] = { ...mod, lectures: lecs };
                                                            set("modules", mods);
                                                        }}
                                                        placeholder="10:24"
                                                    />
                                                    <Input
                                                        value={lec.video_url}
                                                        onChange={v => {
                                                            const mods = [...(course.modules || [])];
                                                            const lecs = [...(mod.lectures || [])];
                                                            lecs[li] = { ...lec, video_url: v };
                                                            mods[mi] = { ...mod, lectures: lecs };
                                                            set("modules", mods);
                                                        }}
                                                        placeholder="رابط الفيديو (YouTube/Drive)"
                                                    />
                                                    <label className="flex items-center gap-1 text-xs text-gray-500 whitespace-nowrap">
                                                        <input type="checkbox" checked={lec.preview}
                                                            onChange={e => {
                                                                const mods = [...(course.modules || [])];
                                                                const lecs = [...(mod.lectures || [])];
                                                                lecs[li] = { ...lec, preview: e.target.checked };
                                                                mods[mi] = { ...mod, lectures: lecs };
                                                                set("modules", mods);
                                                            }}
                                                        /> معاينة
                                                    </label>
                                                    <button onClick={() => {
                                                        const mods = [...(course.modules || [])];
                                                        mods[mi] = { ...mod, lectures: mod.lectures.filter((_, j) => j !== li) };
                                                        set("modules", mods);
                                                    }} className="text-red-400 hover:text-red-600">
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            ))}
                                            <button
                                                onClick={() => {
                                                    const mods = [...(course.modules || [])];
                                                    mods[mi] = { ...mod, lectures: [...(mod.lectures || []), { title: "", time: "", preview: false }] };
                                                    set("modules", mods);
                                                }}
                                                className="text-sm text-blue-600 flex items-center gap-1 font-semibold mt-1"
                                            >
                                                <Plus className="w-3 h-3" /> إضافة محاضرة
                                            </button>
                                        </div>
                                    </div>
                                ))}
                                <button
                                    onClick={() => set("modules", [...(course.modules || []), { title: "", lectures_count: 0, duration: "", lectures: [] }])}
                                    className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 font-semibold"
                                >
                                    <Plus className="w-4 h-4" /> إضافة وحدة
                                </button>
                            </div>
                        </SectionCard>
                    </>
                )}

                {/* ── Tab: About (For Certifications) ────────────────── */}
                {activeTab === "about" && (
                    <SectionCard title="عن البرنامج (للشهادات والبرامج)">
                        <Field label="النص التعريفي (يظهر جانب الفيديو)">
                            <Textarea value={course.about_text} onChange={v => set("about_text", v)} placeholder="اكتب نصاً تعريفياً عن البرنامج..." rows={6} />
                        </Field>
                        <Field label="رابط الفيديو التعريفي (YouTube Embed)" hint="استخدم رابط embed مثل: https://www.youtube.com/embed/VIDEO_ID">
                            <Input value={course.about_video_url} onChange={v => set("about_video_url", v)} placeholder="https://www.youtube.com/embed/..." />
                        </Field>
                    </SectionCard>
                )}

                {/* ── Tab: Features (Requirements + Why Us) ──────────── */}
                {activeTab === "features" && (
                    <>
                        <SectionCard title="شروط القبول">
                            <div className="space-y-2">
                                {(course.requirements || []).map((item, i) => (
                                    <div key={i} className="flex gap-2">
                                        <Input
                                            value={item.text}
                                            onChange={v => {
                                                const updated = [...(course.requirements || [])];
                                                updated[i] = { text: v };
                                                set("requirements", updated);
                                            }}
                                            placeholder="شرط قبول..."
                                        />
                                        <button onClick={() => set("requirements", (course.requirements || []).filter((_, j) => j !== i))}
                                            className="text-red-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
                                    </div>
                                ))}
                                <button onClick={() => set("requirements", [...(course.requirements || []), { text: "" }])}
                                    className="flex items-center gap-2 text-sm text-blue-600 font-semibold mt-2">
                                    <Plus className="w-4 h-4" /> إضافة شرط
                                </button>
                            </div>
                        </SectionCard>

                        <SectionCard title="لماذا هذا البرنامج؟ (3 بطاقات مميزات)">
                            <div className="space-y-4">
                                {(course.why_us || []).map((item, i) => (
                                    <div key={i} className="border border-gray-100 rounded-lg p-4 space-y-2">
                                        <div className="flex justify-between items-center">
                                            <span className="text-xs font-bold text-gray-500">بطاقة {i + 1}</span>
                                            <button onClick={() => set("why_us", (course.why_us || []).filter((_, j) => j !== i))}
                                                className="text-red-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
                                        </div>
                                        <Input value={item.title} onChange={v => {
                                            const u = [...(course.why_us || [])]; u[i] = { ...item, title: v }; set("why_us", u);
                                        }} placeholder="عنوان الميزة" />
                                        <Textarea value={item.description} onChange={v => {
                                            const u = [...(course.why_us || [])]; u[i] = { ...item, description: v }; set("why_us", u);
                                        }} placeholder="وصف الميزة..." rows={2} />
                                    </div>
                                ))}
                                <button onClick={() => set("why_us", [...(course.why_us || []), { title: "", description: "" }])}
                                    className="flex items-center gap-2 text-sm text-blue-600 font-semibold">
                                    <Plus className="w-4 h-4" /> إضافة بطاقة
                                </button>
                            </div>
                        </SectionCard>

                        <SectionCard title="الاعتمادات والتوثيقات">
                            <div className="space-y-3">
                                {(course.accreditations || []).map((item, i) => (
                                    <div key={i} className="grid grid-cols-3 gap-2 items-center">
                                        <Input value={item.name} onChange={v => {
                                            const u = [...(course.accreditations || [])]; u[i] = { ...item, name: v }; set("accreditations", u);
                                        }} placeholder="اسم الجهة" />
                                        <Input value={item.logo_url} onChange={v => {
                                            const u = [...(course.accreditations || [])]; u[i] = { ...item, logo_url: v }; set("accreditations", u);
                                        }} placeholder="رابط اللوجو" />
                                        <div className="flex flex-col gap-2">
                                            <div className="flex gap-2">
                                                <Input value={item.link} onChange={v => {
                                                    const u = [...(course.accreditations || [])]; u[i] = { ...item, link: v }; set("accreditations", u);
                                                }} placeholder="رابط الاعتماد" />
                                                <button onClick={() => set("accreditations", (course.accreditations || []).filter((_, j) => j !== i))}
                                                    className="text-red-400"><Trash2 className="w-4 h-4" /></button>
                                            </div>
                                            {item.logo_url && (
                                                <div className="h-10 w-20 border rounded overflow-hidden">
                                                    <img src={getMediaUrl(item.logo_url)} alt="" className="w-full h-full object-contain" />
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))}
                                <button onClick={() => set("accreditations", [...(course.accreditations || []), { name: "", logo_url: "" }])}
                                    className="flex items-center gap-2 text-sm text-blue-600 font-semibold">
                                    <Plus className="w-4 h-4" /> إضافة اعتماد
                                </button>
                            </div>
                        </SectionCard>
                    </>
                )}

                {/* ── Tab: Program Details (Tabs + Course cards) ──────── */}
                {activeTab === "program" && (
                    <SectionCard title="تابز تفاصيل البرنامج">
                        <p className="text-xs text-gray-400 mb-3">أضف تابز تحتوي على سلاجات كورسات تُدرج كبطاقات داخل كل تاب (مثل: المواد التمهيدية، الرسالة البحثية...)</p>
                        <div className="space-y-4">
                            {(course.program_tabs || []).map((tab, i) => (
                                <div key={i} className="border border-gray-200 rounded-lg p-4 space-y-3">
                                    <div className="flex gap-2 items-center">
                                        <Input value={tab.title} onChange={v => {
                                            const u = [...(course.program_tabs || [])];
                                            u[i] = { ...tab, title: v };
                                            set("program_tabs", u);
                                        }} placeholder="عنوان التاب" />
                                        <button onClick={() => set("program_tabs", (course.program_tabs || []).filter((_, j) => j !== i))}
                                            className="text-red-400"><Trash2 className="w-4 h-4" /></button>
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500 mb-1 font-semibold">سلاجات الكورسات (كل سلاج في سطر)</p>
                                        <Textarea
                                            value={(tab.course_slugs || []).join("\n")}
                                            onChange={v => {
                                                const u = [...(course.program_tabs || [])];
                                                u[i] = { ...tab, course_slugs: v.split("\n").filter(Boolean) };
                                                set("program_tabs", u);
                                            }}
                                            placeholder={"course-slug-1\ncourse-slug-2"}
                                            rows={3}
                                        />
                                    </div>
                                </div>
                            ))}
                            <button onClick={() => set("program_tabs", [...(course.program_tabs || []), { title: "", course_slugs: [] }])}
                                className="flex items-center gap-2 text-sm text-blue-600 font-semibold">
                                <Plus className="w-4 h-4" /> إضافة تاب
                            </button>
                        </div>
                    </SectionCard>
                )}

                {/* ── Tab: Instructor ─────────────────────────────────── */}
                {activeTab === "instructor" && (
                    <SectionCard title="بيانات المحاضر">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Field label="اختيار محاضر مسجل (للتعبئة التلقائية)" hint="أو يمكنك كتابة التفاصيل يدوياً لمحاضر جديد">
                                <select
                                    className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50"
                                    onChange={(e) => {
                                        const inst = instructors.find(i => i.id === e.target.value);
                                        if (inst) {
                                            set("instructor_user_id", inst.id);
                                            set("instructor_name", inst.full_name || "");
                                            set("instructor_image_url", inst.avatar_url || "");
                                            set("instructor_bio", inst.bio || "");
                                        } else {
                                            set("instructor_user_id", undefined);
                                        }
                                    }}
                                >
                                    <option value="">-- اختار محاضر --</option>
                                    {instructors.map(i => (
                                        <option key={i.id} value={i.id}>{i.full_name || "بدون اسم"}</option>
                                    ))}
                                </select>
                            </Field>
                            <Field label="الرقم التعريفي للمحاضر بالمنصة (User ID)" hint="يتم ملؤه تلقائياً عند اختيار محاضر، أو أدخله يدوياً لربط الكورس بحساب المحاضر">
                                <Input value={course.instructor_user_id} onChange={v => set("instructor_user_id", v)} placeholder="مثال: efe42-..." />
                            </Field>
                            <Field label="اسم المحاضر">
                                <Input value={course.instructor_name} onChange={v => set("instructor_name", v)} placeholder="أحمد محمد" />
                            </Field>
                            <Field label="اللقب المهني">
                                <Input value={course.instructor_title} onChange={v => set("instructor_title", v)} placeholder="خبير إداري وتسويقي دولي" />
                            </Field>
                            <Field label="رابط صورة المحاضر">
                                <Input value={course.instructor_image_url} onChange={v => set("instructor_image_url", v)} placeholder="https://..." />
                                {course.instructor_image_url && (
                                    <img src={getMediaUrl(course.instructor_image_url)} alt="" className="mt-2 w-16 h-16 rounded-full object-cover border" />
                                )}
                            </Field>
                            <Field label="تقييم المحاضر">
                                <Input type="number" value={course.instructor_rating} onChange={v => set("instructor_rating", Number(v))} placeholder="4.8" />
                            </Field>
                            <Field label="عدد المراجعات">
                                <Input type="number" value={course.instructor_reviews_count} onChange={v => set("instructor_reviews_count", Number(v))} />
                            </Field>
                            <Field label="عدد الطلاب">
                                <Input type="number" value={course.instructor_students_count} onChange={v => set("instructor_students_count", Number(v))} />
                            </Field>
                            <Field label="عدد الكورسات">
                                <Input type="number" value={course.instructor_courses_count} onChange={v => set("instructor_courses_count", Number(v))} />
                            </Field>
                        </div>
                        <Field label="نبذة عن المحاضر">
                            <Textarea value={course.instructor_bio} onChange={v => set("instructor_bio", v)} placeholder="نبذة عن خلفية المحاضر وخبراته..." rows={4} />
                        </Field>
                    </SectionCard>
                )}

                {/* ── Tab: Sidebar (Includes) ─────────────────────────── */}
                {activeTab === "sidebar" && (
                    <SectionCard title="قائمة 'هذه الدورة تشمل' (السايدبار)">
                        <div className="space-y-2">
                            {(course.includes || []).map((item, i) => (
                                <div key={i} className="flex gap-2">
                                    <Input value={item.icon} onChange={v => {
                                        const u = [...(course.includes || [])]; u[i] = { ...item, icon: v }; set("includes", u);
                                    }} placeholder="اسم الأيقونة (مثال: MonitorPlay)" />
                                    <Input value={item.text} onChange={v => {
                                        const u = [...(course.includes || [])]; u[i] = { ...item, text: v }; set("includes", u);
                                    }} placeholder="نص العنصر" />
                                    <button onClick={() => set("includes", (course.includes || []).filter((_, j) => j !== i))}
                                        className="text-red-400"><Trash2 className="w-4 h-4" /></button>
                                </div>
                            ))}
                            <button onClick={() => set("includes", [...(course.includes || []), { icon: "", text: "" }])}
                                className="flex items-center gap-2 text-sm text-blue-600 font-semibold mt-2">
                                <Plus className="w-4 h-4" /> إضافة عنصر
                            </button>
                        </div>
                        <p className="text-xs text-gray-400 mt-3">أسماء الأيقونات المتاحة: MonitorPlay, FileText, Smartphone, Infinity, Trophy, Award, Users, Clock</p>
                    </SectionCard>
                )}

                {/* ── Tab: Stats (Counters) ───────────────────────────── */}
                {activeTab === "stats" && (
                    <SectionCard title="أرقام وإحصائيات (كاونترات)">
                        <p className="text-xs text-gray-400 mb-3">{'هذه الكاونترات تظهر في قسم "أرقام وإحصائيات" في صفحات الشهادات والبرامج.'}</p>
                        <div className="space-y-3">
                            {(course.stats || []).map((item, i) => (
                                <div key={i} className="flex gap-3 items-center">
                                    <Input value={item.value} onChange={v => {
                                        const u = [...(course.stats || [])]; u[i] = { ...item, value: v }; set("stats", u);
                                    }} placeholder="القيمة (مثال: +1000)" />
                                    <Input value={item.label} onChange={v => {
                                        const u = [...(course.stats || [])]; u[i] = { ...item, label: v }; set("stats", u);
                                    }} placeholder="التسمية (مثال: متدرب)" />
                                    <button onClick={() => set("stats", (course.stats || []).filter((_, j) => j !== i))}
                                        className="text-red-400"><Trash2 className="w-4 h-4" /></button>
                                </div>
                            ))}
                            <button onClick={() => set("stats", [...(course.stats || []), { value: "", label: "" }])}
                                className="flex items-center gap-2 text-sm text-blue-600 font-semibold">
                                <Plus className="w-4 h-4" /> إضافة رقم
                            </button>
                        </div>
                    </SectionCard>
                )}

                {/* ── Tab: Visibility Flags ───────────────────────────── */}
                {activeTab === "visibility" && (
                    <SectionCard title="إعدادات الظهور">
                        <div className="space-y-4">
                            <Toggle checked={!!course.is_published} onChange={v => set("is_published", v)} label="منشور (مرئي للزوار)" />
                            <Toggle checked={!!course.is_popular} onChange={v => set("is_popular", v)} label='يظهر في قسم "الدورات الأكثر شيوعاً" في الرئيسية' />
                            <Toggle checked={!!course.show_in_banner} onChange={v => set("show_in_banner", v)} label="يظهر في البانر الرئيسي (Hero Section)" />
                            <Toggle checked={!!course.is_recommended} onChange={v => set("is_recommended", v)} label='يظهر باج "موصى به"' />
                            <Toggle checked={!!course.is_bestseller} onChange={v => set("is_bestseller", v)} label='يظهر باج "الأكثر مبيعاً"' />
                            <Toggle checked={!!course.is_new} onChange={v => set("is_new", v)} label='يظهر باج "جديد"' />
                        </div>
                        <div className="mt-6 pt-4 border-t">
                            <Field label="ترتيب الظهور في القوائم (الأقل يظهر أولاً)">
                                <Input type="number" value={course.display_order} onChange={v => set("display_order", Number(v))} placeholder="0" />
                            </Field>
                        </div>
                    </SectionCard>
                )}

            </div>

            {/* Bottom Save */}
            <div className="flex justify-end pt-4 border-t">
                <button
                    onClick={handleSave}
                    disabled={saving}
                    className="inline-flex items-center gap-2 rounded-lg px-6 py-3 text-sm font-bold text-white shadow transition-opacity disabled:opacity-60"
                    style={{ backgroundColor: saved ? "#16a34a" : "var(--primary, #194685)" }}
                >
                    {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                    {saved ? "تم الحفظ ✓" : "حفظ التغييرات"}
                </button>
            </div>
        </div>
    );
}
