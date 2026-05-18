"use client";

import { useState, useEffect } from "react";
import { Save, AlertCircle, FileText, LayoutTemplate, RotateCcw, Plus, Edit2, Trash2, Check, X, Globe } from "lucide-react";
import { getPageBySlug, updatePage, createPage, deletePage, getPages, getCourses, DynamicPage, Course } from "@/lib/api";
import { getPackages, Package } from "@/lib/packages_api";
import Link from "next/link";
import LandingPageBuilderAdmin from "@/components/LandingPageBuilderAdmin";

type ToastMessage = {
    message: string;
    type: "success" | "error";
};

type PageSlug = "about" | "faq" | "privacy" | "terms" | "custom";

const PAGE_TABS: { id: PageSlug, label: string, icon: React.ReactNode }[] = [
    { id: "about", label: "من نحن", icon: <LayoutTemplate className="w-4 h-4" /> },
    { id: "faq", label: "الأسئلة الشائعة", icon: <AlertCircle className="w-4 h-4" /> },
    { id: "privacy", label: "سياسة الخصوصية", icon: <FileText className="w-4 h-4" /> },
    { id: "terms", label: "الشروط والأحكام", icon: <FileText className="w-4 h-4" /> },
    { id: "custom", label: "الصفحات المخصصة", icon: <Globe className="w-4 h-4" /> },
];

export default function AdminPagesSettingsPage() {
    const [activeTab, setActiveTab] = useState<PageSlug>("about");
    const [pageData, setPageData] = useState<Record<string, DynamicPage>>({});
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [toast, setToast] = useState<ToastMessage | null>(null);

    // Custom Pages State
    const [customPages, setCustomPages] = useState<DynamicPage[]>([]);
    const [courses, setCourses] = useState<Course[]>([]);
    const [packages, setPackages] = useState<Package[]>([]);
    const [editingCustom, setEditingCustom] = useState<Partial<DynamicPage> | null>(null);

    // Fetch initial data
    useEffect(() => {
        loadAllData();
    }, []);

    const loadAllData = async () => {
        setLoading(true);
        const data: Record<string, DynamicPage> = {};
        for (const tab of PAGE_TABS.filter(t => t.id !== "custom")) {
            const page = await getPageBySlug(tab.id);
            if (page) {
                data[tab.id] = page;
            } else {
                data[tab.id] = { slug: tab.id, title: tab.label, content: "", meta_description: "" };
            }
        }
        setPageData(data);

        // Load custom pages and courses
        const [pData, cData, pkgData] = await Promise.all([
            getPages(),
            getCourses({ is_published: true }),
            getPackages(true)
        ]);

        // Filter out the static ones
        const staticSlugs = ["about", "faq", "privacy", "terms"];
        setCustomPages(pData.filter(p => !staticSlugs.includes(p.slug)));
        setCourses(cData);
        setPackages(pkgData);

        setLoading(false);
    };

    // ... Handle Toast
    useEffect(() => {
        if (toast) {
            const timer = setTimeout(() => setToast(null), 5000);
            return () => clearTimeout(timer);
        }
    }, [toast]);

    const handleStaticFieldChange = (field: keyof DynamicPage, value: string) => {
        setPageData(prev => ({
            ...prev,
            [activeTab]: {
                ...prev[activeTab],
                [field]: value
            }
        }));
    };

    const handleStaticSave = async () => {
        setSaving(true);
        const { error } = await updatePage(activeTab, {
            title: pageData[activeTab].title,
            content: pageData[activeTab].content,
            meta_description: pageData[activeTab].meta_description
        });

        if (error) {
            console.error("Error saving page:", error);
            const msg = (error as any)?.message || JSON.stringify(error);
            setToast({ message: `❌ حدث خطأ أثناء الحفظ: ${msg}`, type: "error" });
        } else {
            setToast({ message: `✅ تم حفظ تعديلات صفحة (${PAGE_TABS.find(t => t.id === activeTab)?.label}) بنجاح!`, type: "success" });
        }
        setSaving(false);
    };

    // Custom Pages Handlers
    const handleCustomSave = async () => {
        if (!editingCustom?.slug || !editingCustom?.title) {
            alert("يرجى إدخال الرابط والاسم للصفحة.");
            return;
        }

        setSaving(true);
        const isNew = !customPages.find(p => p.slug === editingCustom.slug);

        const payload: any = {
            slug: editingCustom.slug,
            title: editingCustom.title,
            content: editingCustom.content || "",
            meta_description: editingCustom.meta_description || "",
            template: editingCustom.template || "default",
            settings: editingCustom.settings || {},
            is_published: editingCustom.is_published ?? true
        };

        if (editingCustom.course_ids && editingCustom.course_ids.length > 0) {
            payload.course_ids = editingCustom.course_ids;
        }

        let result;
        if (isNew) {
            result = await createPage(payload);
        } else {
            result = await updatePage(editingCustom.slug, payload);
        }

        setSaving(false);
        if (result.error) {
            console.error(result.error);
            const msg = (result.error as any)?.message || (result.error as any)?.details || JSON.stringify(result.error);
            setToast({ message: `❌ خطأ في الحفظ:\n${msg}\n(تأكد من تطبيق جداول قاعدة البيانات add_page_builder_columns.sql)`, type: "error" });
        } else {
            setToast({ message: `✅ تم الحفظ بنجاح!`, type: "success" });
            setEditingCustom(null);
            loadAllData();
        }
    };

    const handleCustomDelete = async (slug: string) => {
        if (!confirm("هل أنت متأكد من حذف هذه الصفحة؟")) return;
        setLoading(true);
        const { error } = await deletePage(slug);
        if (error) {
            const msg = (error as any)?.message || JSON.stringify(error);
            setToast({ message: `❌ خطأ في الحذف: ${msg}`, type: "error" });
        }
        loadAllData();
    };

    const toggleCourseSelection = (courseId: string) => {
        if (!editingCustom) return;
        const currentIds = editingCustom.course_ids || [];
        const newIds = currentIds.includes(courseId)
            ? currentIds.filter(id => id !== courseId)
            : [...currentIds, courseId];
        setEditingCustom({ ...editingCustom, course_ids: newIds });
    };

    if (loading && !saving) {
        return (
            <div className="flex items-center justify-center h-64 text-[#194685] font-bold">
                <RotateCcw className="w-6 h-6 animate-spin ml-2" /> جارِ تحميل بيانات الصفحات...
            </div>
        );
    }

    return (
        <div className="max-w-6xl mx-auto space-y-6 pb-20" dir="rtl">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-2xl shadow-sm border">
                <div>
                    <h1 className="text-2xl font-black text-[#194685] mb-2">إدارة الصفحات</h1>
                    <p className="text-gray-500 text-sm font-semibold">تحكم في محتوى الصفحات الثابتة والمخصصة في الموقع</p>
                </div>
                {activeTab !== "custom" && (
                    <button
                        onClick={handleStaticSave}
                        disabled={saving}
                        className="flex items-center gap-2 bg-[var(--primary,#028040)] hover:bg-green-700 text-white px-6 py-2.5 rounded-lg font-bold transition-all shadow-sm disabled:opacity-50"
                    >
                        {saving ? <RotateCcw className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                        {saving ? "جاري الحفظ..." : "حفظ التعديلات للصفحة المحددة"}
                    </button>
                )}
            </div>

            {toast && (
                <div className={`p-4 rounded-xl shadow-sm flex items-start gap-3 flex-col sm:flex-row font-bold border ${toast.type === "success" ? "bg-green-50 text-green-700 border-green-200" : "bg-red-50 text-red-700 border-red-200"
                    }`}>
                    <div className="flex gap-3 w-full">
                        <AlertCircle className="w-5 h-5 shrink-0" />
                        <span className="whitespace-pre-wrap">{toast.message}</span>
                    </div>
                </div>
            )}

            {/* Tabs */}
            <div className="flex gap-2 overflow-x-auto pb-2 border-b">
                {PAGE_TABS.map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => { setActiveTab(tab.id); setEditingCustom(null); }}
                        className={`flex items-center gap-2 px-6 py-3 rounded-t-xl font-bold transition-all whitespace-nowrap ${activeTab === tab.id
                            ? "bg-white text-[#194685] border-t-2 border-x-2 border-b-0 border-[#194685] shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]"
                            : "bg-gray-50 text-gray-500 border border-transparent hover:bg-gray-100 hover:text-gray-900"
                            }`}
                    >
                        {tab.icon}
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Content Area */}
            {activeTab !== "custom" ? (
                // STATIC PAGES EDITOR
                pageData[activeTab] && (
                    <div className="bg-white rounded-b-2xl rounded-tl-2xl border p-6 shadow-sm space-y-6">
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">عنوان الصفحة (H1)</label>
                            <input
                                type="text"
                                value={pageData[activeTab].title}
                                onChange={(e) => handleStaticFieldChange("title", e.target.value)}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[var(--primary)] focus:border-[var(--primary)] font-semibold"
                                placeholder="مثال: من نحن"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">محتوى الصفحة (يدعم عناصر HTML مثل &lt;p&gt;, &lt;h2&gt;, &lt;ul&gt;)</label>
                            <p className="text-xs text-gray-400 mb-3 font-medium">يمكنك كتابة نصوص عادية،، أو إدخال عناصر HTML كاملة.</p>
                            <textarea
                                value={pageData[activeTab].content}
                                onChange={(e) => handleStaticFieldChange("content", e.target.value)}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[var(--primary)] focus:border-[var(--primary)] font-mono text-sm min-h-[400px]"
                                placeholder="<div class='space-y-4'>...محتوى الصفحة...</div>"
                                dir="ltr"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">الوصف المختصر (Meta Description) - يفيد في محركات البحث SEO</label>
                            <textarea
                                value={pageData[activeTab].meta_description || ""}
                                onChange={(e) => handleStaticFieldChange("meta_description", e.target.value)}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[var(--primary)] focus:border-[var(--primary)] font-semibold min-h-[100px]"
                                placeholder="وصف مختصر يظهر في نتائح بحث جوجل..."
                            />
                        </div>
                    </div>
                )
            ) : (
                // CUSTOM PAGES EDITOR
                <div className="space-y-6">
                    {!editingCustom ? (
                        <div className="bg-white rounded-b-2xl rounded-tl-2xl border p-6 shadow-sm space-y-6">
                            <div className="flex justify-between items-center mb-6 border-b pb-4">
                                <div>
                                    <h2 className="text-lg font-bold text-gray-900">الصفحات والدبلومات المستقلة</h2>
                                    <p className="text-sm text-gray-500 mt-1">تتيح لك بناء صفحة كاملة تجمع كورسات معينة بلون وتصميم مختلف.</p>
                                </div>
                                <button
                                    onClick={() => setEditingCustom({ slug: "", title: "", template: "course_collection", settings: { bgColor: "#194685", textColor: "#ffffff", subtitle: "" }, course_ids: [], is_published: true, content: "" })}
                                    className="flex items-center gap-2 bg-[#194685] hover:bg-blue-800 text-white px-4 py-2 rounded-lg transition-colors font-bold text-sm"
                                >
                                    <Plus className="w-4 h-4" /> إنشـاء صفحة جديدة
                                </button>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {customPages.map(page => (
                                    <div key={page.slug} className="bg-gray-50 rounded-xl border border-gray-200 p-5 flex flex-col hover:border-[#194685] transition-colors shadow-sm">
                                        <div className="flex items-start justify-between mb-4">
                                            <div className="flex items-center gap-3">
                                                <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-white ${page.template === 'course_collection' ? 'bg-purple-500' : 'bg-blue-500'}`}>
                                                    <FileText className="w-5 h-5" />
                                                </div>
                                                <div>
                                                    <h3 className="font-bold text-gray-900">{page.title}</h3>
                                                    <div className="text-xs text-blue-600 font-mono mt-0.5" dir="ltr">/p/{page.slug}</div>
                                                </div>
                                            </div>
                                            <div className="flex bg-white rounded-lg p-1 border border-gray-200 shadow-sm">
                                                <button onClick={() => setEditingCustom(page)} className="p-1.5 text-gray-500 hover:text-blue-600 rounded transition-colors" title="تعديل">
                                                    <Edit2 className="w-4 h-4" />
                                                </button>
                                                <button onClick={() => handleCustomDelete(page.slug)} className="p-1.5 text-gray-500 hover:text-red-600 rounded transition-colors" title="حذف">
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>
                                        <div className="flex-1 mb-4">
                                            <p className="text-xs text-gray-500 line-clamp-2">{page.meta_description || "لا يوجد وصف"}</p>
                                        </div>
                                        <div className="pt-3 border-t border-gray-200 flex items-center justify-between text-xs font-semibold">
                                            <span className="text-gray-400">{page.template === 'course_collection' ? 'تجميعة كورسات' : 'صفحة نصية'}</span>
                                            <Link
                                                href={`/p/${page.slug}`}
                                                target="_blank"
                                                className="flex items-center gap-1.5 text-blue-600 hover:underline"
                                            >
                                                <Globe className="w-3.5 h-3.5" /> عرض
                                            </Link>
                                        </div>
                                    </div>
                                ))}
                                {customPages.length === 0 && (
                                    <div className="col-span-full py-10 text-center text-gray-500">
                                        لا توجد صفحات مخصصة بعد. اضغط على الزر لإنشاء واحدة.
                                    </div>
                                )}
                            </div>
                        </div>
                    ) : (
                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 animate-in fade-in">
                            <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-100">
                                <div className="flex items-center gap-3">
                                    <button onClick={() => setEditingCustom(null)} className="p-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-full transition-colors">
                                        <X className="w-5 h-5" />
                                    </button>
                                    <h2 className="text-xl font-bold text-gray-900">
                                        {customPages.find(p => p.slug === editingCustom.slug) ? "تعديل الصفحة المخصصة" : "إنشاء صفحة مخصصة جديدة"}
                                    </h2>
                                </div>
                                <button
                                    onClick={handleCustomSave}
                                    disabled={saving}
                                    className="flex items-center gap-2 bg-[#194685] hover:bg-blue-800 text-white font-bold py-2.5 px-6 rounded-lg transition-all shadow-md disabled:opacity-70"
                                >
                                    {saving ? <RotateCcw className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                                    حـفـظ الصــفـحــة
                                </button>
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                                <div className="lg:col-span-2 space-y-5">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-bold text-gray-700 mb-1.5">اسم الصفحة (العنوان)</label>
                                            <input
                                                type="text"
                                                value={editingCustom.title || ""}
                                                onChange={e => setEditingCustom({ ...editingCustom, title: e.target.value })}
                                                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#194685]"
                                                placeholder="مثال: دبلومات التسويق"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-bold text-gray-700 mb-1.5">الرابط (Slug)</label>
                                            <div className="flex relative items-center">
                                                <span className="text-xs text-gray-400 absolute left-3" dir="ltr">/p/</span>
                                                <input
                                                    type="text"
                                                    value={editingCustom.slug || ""}
                                                    onChange={e => setEditingCustom({ ...editingCustom, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-') })}
                                                    disabled={!!customPages.find(p => p.slug === editingCustom.slug)}
                                                    className="w-full pl-10 pr-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#194685] text-left font-mono"
                                                    dir="ltr"
                                                    placeholder="marketing-diplomas"
                                                />
                                            </div>
                                            <p className="text-[10px] text-gray-500 mt-1">بدون مسافات وباللغة الإنجليزية (يتم تنظيف الرابط تلقائياً)</p>
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-1.5">قالب الصفحة</label>
                                        <select
                                            value={editingCustom.template || "default"}
                                            onChange={e => setEditingCustom({ ...editingCustom, template: e.target.value })}
                                            className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#194685]"
                                        >
                                            <option value="landing_page">صفحة هبوط (Landing Page) متطورة</option>
                                            <option value="course_collection">تجميعة دورات / تخصص معين</option>
                                            <option value="default">صفحة نصية بسيطة (كلاسيك)</option>
                                        </select>
                                    </div>

                                    {/* Template Specific Content */}
                                    {editingCustom.template === 'course_collection' ? (
                                        <div className="space-y-4 p-5 bg-blue-50/50 rounded-xl border border-blue-100">
                                            <h3 className="text-sm font-bold text-[#194685] border-b border-blue-200 pb-2 mb-4">إعدادات قالب التخصصات</h3>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div>
                                                    <label className="block text-xs font-bold text-gray-600 mb-1">لون الخلفية العلوي</label>
                                                    <div className="flex gap-2">
                                                        <input
                                                            type="color"
                                                            value={String(editingCustom.settings?.bgColor || "#194685")}
                                                            onChange={e => setEditingCustom({ ...editingCustom, settings: { ...editingCustom.settings, bgColor: e.target.value } })}
                                                            className="w-10 h-10 border-0 rounded cursor-pointer p-0"
                                                        />
                                                        <input
                                                            type="text"
                                                            value={String(editingCustom.settings?.bgColor || "#194685")}
                                                            onChange={e => setEditingCustom({ ...editingCustom, settings: { ...editingCustom.settings, bgColor: e.target.value } })}
                                                            className="w-full px-3 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#194685]"
                                                            dir="ltr"
                                                        />
                                                    </div>
                                                </div>
                                                <div>
                                                    <label className="block text-xs font-bold text-gray-600 mb-1">لون العنوان</label>
                                                    <div className="flex gap-2">
                                                        <input
                                                            type="color"
                                                            value={String(editingCustom.settings?.textColor || "#ffffff")}
                                                            onChange={e => setEditingCustom({ ...editingCustom, settings: { ...editingCustom.settings, textColor: e.target.value } })}
                                                            className="w-10 h-10 border-0 rounded cursor-pointer p-0"
                                                        />
                                                        <input
                                                            type="text"
                                                            value={String(editingCustom.settings?.textColor || "#ffffff")}
                                                            onChange={e => setEditingCustom({ ...editingCustom, settings: { ...editingCustom.settings, textColor: e.target.value } })}
                                                            className="w-full px-3 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#194685]"
                                                            dir="ltr"
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                            <div>
                                                <label className="block text-xs font-bold text-gray-600 mb-1">وصف أو نص أسفل العنوان</label>
                                                <input
                                                    type="text"
                                                    value={String(editingCustom.settings?.subtitle || "")}
                                                    onChange={e => setEditingCustom({ ...editingCustom, settings: { ...editingCustom.settings, subtitle: e.target.value } })}
                                                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#194685]"
                                                    placeholder="مثال: استكشف أفضل الدورات لتطوير أعمالك"
                                                />
                                            </div>
                                            <div className="mt-6 pt-4 border-t border-blue-200">
                                                <label className="block text-sm font-bold text-gray-700 mb-3">حدد الكورسات المرتبطة بهذه الصفحة</label>
                                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-64 overflow-y-auto p-2 border border-gray-200 rounded-xl bg-white shadow-inner">
                                                    {courses.map(course => {
                                                        const isSelected = (editingCustom.course_ids || []).includes(course.id);
                                                        return (
                                                            <label
                                                                key={course.id}
                                                                className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${isSelected ? "border-blue-400 bg-blue-50" : "border-gray-200 hover:bg-gray-50"}`}
                                                            >
                                                                <input
                                                                    type="checkbox"
                                                                    checked={isSelected}
                                                                    onChange={() => toggleCourseSelection(course.id)}
                                                                    className="w-4 h-4 text-blue-600 focus:ring-blue-500 rounded border-gray-300"
                                                                />
                                                                <div className="flex-1 min-w-0">
                                                                    <p className="text-sm font-bold text-gray-900 truncate">{course.title}</p>
                                                                    <p className="text-[10px] text-gray-500 truncate">{course.type}</p>
                                                                </div>
                                                            </label>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        </div>
                                    ) : editingCustom.template === 'landing_page' ? (
                                        <div className="space-y-4 pt-4 border-t border-gray-100">
                                            <h3 className="text-sm font-bold text-[#194685] mb-4">بناء وتخصيص صفحة الهبوط</h3>
                                            <LandingPageBuilderAdmin
                                                blocks={(editingCustom.settings?.blocks as any[]) || []}
                                                onChange={blocks => setEditingCustom({ ...editingCustom, settings: { ...editingCustom.settings, blocks } })}
                                                courses={courses}
                                                packages={packages}
                                            />
                                        </div>
                                    ) : (
                                        <div>
                                            <label className="block text-sm font-bold text-gray-700 mb-1.5">محتوى الصفحة (HTML)</label>
                                            <textarea
                                                value={editingCustom.content || ""}
                                                onChange={e => setEditingCustom({ ...editingCustom, content: e.target.value })}
                                                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#194685] font-mono text-sm h-64 resize-y"
                                                dir="ltr"
                                            />
                                        </div>
                                    )}
                                </div>

                                <div className="lg:col-span-1 border-r border-gray-100 pr-6 space-y-5">
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-1.5">الوصف المختصر (Meta Description)</label>
                                        <textarea
                                            value={editingCustom.meta_description || ""}
                                            onChange={e => setEditingCustom({ ...editingCustom, meta_description: e.target.value })}
                                            className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#194685] resize-y h-24"
                                            placeholder="وصف لاستخدامه في محركات البحث (SEO)"
                                        />
                                    </div>

                                    <div className="pt-4 border-t border-gray-100">
                                        <h3 className="text-sm font-bold text-gray-900 mb-4">حالة النشر</h3>
                                        <label className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl border border-gray-200 mb-6 cursor-pointer hover:bg-gray-100 transition-colors">
                                            <input
                                                type="checkbox"
                                                checked={editingCustom.is_published ?? true}
                                                onChange={(e) => setEditingCustom({ ...editingCustom, is_published: e.target.checked })}
                                                className="w-5 h-5 text-green-600 rounded focus:ring-green-500"
                                            />
                                            <div>
                                                <div className="font-bold text-sm text-gray-900">نشر الصفحة للعامة</div>
                                                <div className="text-xs text-gray-500 mt-0.5">ألغِ التحديد لإخفاء الصفحة مؤقتاً</div>
                                            </div>
                                        </label>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
