"use client";

import { useState, useEffect } from "react";
import { getPlatformSettings, updatePlatformSettings } from "@/lib/api";
import { BookOpen, Package, Save, RefreshCw, AlertTriangle, CheckCircle2, Eye, EyeOff, Radio } from "lucide-react";

type ModuleConfig = {
    id: string;
    label: string;
    description: string;
    icon: React.ElementType;
    settingKey: "module_courses_enabled" | "module_packages_enabled";
    affectedPages: string[];
    affectedAdmin: string[];
    color: string;
};

const MODULES: ModuleConfig[] = [
    {
        id: "courses",
        label: "موديول الكورسات والتسجيلات",
        description: "يشمل: صفحة الكورسات، صفحات الكورس الفردية، التسجيل، الشهادات، الدبلومات، والمحاضرين.",
        icon: BookOpen,
        settingKey: "module_courses_enabled",
        affectedPages: ["/courses", "/courses/[slug]", "/learn/[slug]", "/instructors", "/diplomas", "/Accreditation"],
        affectedAdmin: ["/admin/courses", "/admin/enrollments", "/admin/instructors"],
        color: "blue",
    },
    {
        id: "packages",
        label: "موديول الباقات والاشتراكات",
        description: "يشمل: صفحة الباقات وأسعارها، صفحة الاشتراكات، وزر 'اشترك الآن' في القائمة.",
        icon: Package,
        settingKey: "module_packages_enabled",
        affectedPages: ["/packages", "/subscriptions"],
        affectedAdmin: [],
        color: "purple",
    },
];

export default function AdminModulesPage() {
    const [modules, setModules] = useState<{
        module_courses_enabled: boolean;
        module_packages_enabled: boolean;
        live_provider: 'zoom' | 'livekit';
    }>({
        module_courses_enabled: true,
        module_packages_enabled: true,
        live_provider: 'zoom',
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);

    useEffect(() => {
        getPlatformSettings().then(s => {
            if (s) {
                setModules({
                    module_courses_enabled: s.module_courses_enabled !== false,
                    module_packages_enabled: s.module_packages_enabled !== false,
                    live_provider: s.live_provider || 'zoom',
                });
            }
            setLoading(false);
        });
    }, []);

    const handleSave = async () => {
        setSaving(true);
        await updatePlatformSettings({
            module_courses_enabled: modules.module_courses_enabled,
            module_packages_enabled: modules.module_packages_enabled,
            live_provider: modules.live_provider,
        } as any);
        setSaving(false);
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <RefreshCw className="w-6 h-6 animate-spin text-[#00833e]" />
            </div>
        );
    }

    return (
        <div dir="rtl" className="max-w-3xl mx-auto space-y-6 pb-10">
            {/* Header */}
            <div className="flex items-center justify-between flex-wrap gap-4">
                <div>
                    <h1 className="text-2xl font-black text-[#121f3e]">إدارة الموديولات</h1>
                    <p className="text-gray-500 text-sm mt-1">تفعيل أو إيقاف أقسام كاملة من الموقع</p>
                </div>
                <button onClick={handleSave} disabled={saving}
                    className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${saved ? "bg-green-50 text-green-700 border border-green-200" : "bg-[#00833e] hover:bg-[#006f34] text-white"}`}>
                    {saving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                    {saved ? "تم الحفظ ✓" : "حفظ"}
                </button>
            </div>

            {/* Warning */}
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div className="text-sm text-amber-800">
                    <p className="font-bold">تحذير مهم</p>
                    <p className="mt-0.5">إيقاف موديول يُخفيه من الموقع والقائمة تلقائيًا. الطلاب الحاليين لن يفقدوا بياناتهم، فقط تختفي الصفحات مؤقتًا.</p>
                </div>
            </div>

            {/* Live Provider Setting */}
            <div className="bg-white rounded-2xl border shadow-sm p-6 space-y-4">
                <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
                        <Radio className="w-6 h-6" />
                    </div>
                    <div className="flex-1">
                        <h3 className="font-black text-[#121f3e] text-lg">مزود البث المباشر (التسكين والمجموعات)</h3>
                        <p className="text-gray-500 text-sm mt-1 mb-4 leading-relaxed">
                            اختر التقنية المفضلة لإدارة حصص المجموعات المباشرة. سيتم توجيه الطلاب تلقائيًا للمزود المختار.
                        </p>
                        <select
                            value={modules.live_provider}
                            onChange={(e) => setModules(m => ({ ...m, live_provider: e.target.value as 'zoom' | 'livekit' }))}
                            className="w-full md:w-1/2 px-4 py-3 rounded-xl border border-gray-200 text-sm font-bold bg-gray-50 focus:outline-none focus:border-[#00833e]"
                        >
                            <option value="zoom">Zoom (جلسات خارجية مدمجة)</option>
                            <option value="livekit">LiveKit (بث داخلي للمنصة)</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Module Cards */}
            {MODULES.map(mod => {
                const enabled = modules[mod.settingKey];
                const Icon = mod.icon;
                const colorMap: Record<string, string> = {
                    blue: enabled ? "border-blue-200 bg-blue-50/30" : "border-gray-100",
                    purple: enabled ? "border-purple-200 bg-purple-50/30" : "border-gray-100",
                };
                const iconColorMap: Record<string, string> = {
                    blue: "bg-blue-100 text-blue-600",
                    purple: "bg-purple-100 text-purple-600",
                };

                return (
                    <div key={mod.id} className={`bg-white rounded-2xl border shadow-sm transition-all ${colorMap[mod.color]}`}>
                        <div className="p-6 space-y-5">
                            {/* Header row */}
                            <div className="flex items-start justify-between gap-4">
                                <div className="flex items-start gap-4">
                                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${iconColorMap[mod.color]}`}>
                                        <Icon className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <h3 className="font-black text-[#121f3e] text-lg">{mod.label}</h3>
                                        <p className="text-gray-500 text-sm mt-1 leading-relaxed">{mod.description}</p>
                                    </div>
                                </div>

                                {/* Toggle */}
                                <div className="flex flex-col items-center gap-2 shrink-0">
                                    <button
                                        onClick={() => setModules(m => ({ ...m, [mod.settingKey]: !m[mod.settingKey] }))}
                                        className={`relative inline-flex h-7 w-14 items-center rounded-full transition-colors ${enabled ? "bg-[#00833e]" : "bg-gray-200"}`}
                                    >
                                        <span className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${enabled ? "translate-x-8" : "translate-x-1"}`} />
                                    </button>
                                    <div className={`flex items-center gap-1 text-xs font-bold ${enabled ? "text-[#00833e]" : "text-gray-400"}`}>
                                        {enabled ? <><Eye className="w-3 h-3" />مفعّل</> : <><EyeOff className="w-3 h-3" />موقوف</>}
                                    </div>
                                </div>
                            </div>

                            <div className="h-px bg-gray-100" />

                            {/* Affected pages */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <p className="text-xs font-bold text-gray-500 mb-2">الصفحات المتأثرة</p>
                                    <div className="space-y-1">
                                        {mod.affectedPages.map(p => (
                                            <div key={p} className="flex items-center gap-2">
                                                {enabled
                                                    ? <CheckCircle2 className="w-3.5 h-3.5 text-[#00833e] shrink-0" />
                                                    : <EyeOff className="w-3.5 h-3.5 text-gray-300 shrink-0" />
                                                }
                                                <code className={`text-xs ${enabled ? "text-gray-600" : "text-gray-300 line-through"}`}>{p}</code>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                {mod.affectedAdmin.length > 0 && (
                                    <div>
                                        <p className="text-xs font-bold text-gray-500 mb-2">الأدمن المتأثر</p>
                                        <div className="space-y-1">
                                            {mod.affectedAdmin.map(p => (
                                                <div key={p} className="flex items-center gap-2">
                                                    {enabled
                                                        ? <CheckCircle2 className="w-3.5 h-3.5 text-[#00833e] shrink-0" />
                                                        : <EyeOff className="w-3.5 h-3.5 text-gray-300 shrink-0" />
                                                    }
                                                    <code className={`text-xs ${enabled ? "text-gray-600" : "text-gray-300 line-through"}`}>{p}</code>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Status Banner */}
                            {!enabled && (
                                <div className="bg-red-50 border border-red-100 rounded-xl p-3 text-sm text-red-700 font-medium flex items-center gap-2">
                                    <EyeOff className="w-4 h-4" />
                                    هذا الموديول موقوف حاليًا. الصفحات المرتبطة مخفية من الموقع.
                                </div>
                            )}
                        </div>
                    </div>
                );
            })}

            {/* Save sticky */}
            <div className="sticky bottom-4 flex justify-end">
                <button onClick={handleSave} disabled={saving}
                    className={`flex items-center gap-2 px-8 py-3 rounded-xl font-bold shadow-lg transition-all ${saved ? "bg-green-500 text-white" : "bg-[#00833e] hover:bg-[#006f34] text-white shadow-[#00833e]/30"}`}>
                    {saving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                    {saved ? "تم الحفظ ✓" : "حفظ التغييرات"}
                </button>
            </div>
        </div>
    );
}
