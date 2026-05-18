"use client";

import { useState, useEffect } from "react";
import { getPlatformSettings, updatePlatformSettings } from "@/lib/api";
import {
    Sliders, Type, ToggleLeft, ToggleRight, Palette, Zap,
    Save, Eye, RefreshCw, ChevronDown, ChevronUp, Info
} from "lucide-react";

// ─── Section Wrapper ──────────────────────────────────────────────────────────
function Section({ title, icon: Icon, children, defaultOpen = true }: {
    title: string; icon: React.ElementType; children: React.ReactNode; defaultOpen?: boolean
}) {
    const [open, setOpen] = useState(defaultOpen);
    return (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <button
                onClick={() => setOpen(!open)}
                className="w-full flex items-center justify-between p-6 hover:bg-gray-50 transition-colors"
            >
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-[#00833e]/10 rounded-xl flex items-center justify-center">
                        <Icon className="w-5 h-5 text-[#00833e]" />
                    </div>
                    <h3 className="font-bold text-[#121f3e]">{title}</h3>
                </div>
                {open ? <ChevronUp className="w-5 h-5 text-gray-400" /> : <ChevronDown className="w-5 h-5 text-gray-400" />}
            </button>
            {open && <div className="px-6 pb-6 border-t border-gray-50">{children}</div>}
        </div>
    );
}

// ─── Toggle Switch ────────────────────────────────────────────────────────────
function Toggle({ value, onChange, label, desc }: { value: boolean; onChange: (v: boolean) => void; label: string; desc?: string }) {
    return (
        <div className="flex items-center justify-between py-3">
            <div>
                <p className="font-medium text-[#121f3e] text-sm">{label}</p>
                {desc && <p className="text-xs text-gray-400 mt-0.5">{desc}</p>}
            </div>
            <button
                onClick={() => onChange(!value)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${value ? "bg-[#00833e]" : "bg-gray-200"}`}
            >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${value ? "translate-x-6" : "translate-x-1"}`} />
            </button>
        </div>
    );
}

// ─── Input ────────────────────────────────────────────────────────────────────
function InputField({ label, value, onChange, type = "text", placeholder = "" }: {
    label: string; value: string; onChange: (v: string) => void; type?: string; placeholder?: string
}) {
    return (
        <div className="space-y-1.5 mt-4">
            <label className="text-sm font-medium text-gray-700">{label}</label>
            <input
                type={type}
                value={value}
                onChange={e => onChange(e.target.value)}
                placeholder={placeholder}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#00833e] transition-colors"
            />
        </div>
    );
}

// ─── Color Picker ────────────────────────────────────────────────────────────
function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
    return (
        <div className="flex items-center justify-between mt-4">
            <label className="text-sm font-medium text-gray-700">{label}</label>
            <div className="flex items-center gap-3">
                <span className="text-sm text-gray-500 font-mono">{value}</span>
                <input
                    type="color"
                    value={value}
                    onChange={e => onChange(e.target.value)}
                    className="w-10 h-10 rounded-xl border-2 border-gray-200 cursor-pointer p-0.5"
                />
            </div>
        </div>
    );
}

// ─── Main Landing Page Settings Component ─────────────────────────────────────
export default function LandingPageSettingsPage() {
    const [settings, setSettings] = useState<Record<string, unknown>>({});
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);

    // Tape Settings
    const [tapeEnabled, setTapeEnabled] = useState(true);
    const [tapePrimaryColor, setTapePrimaryColor] = useState("#00833e");
    const [tapeSecondaryColor, setTapeSecondaryColor] = useState("#121f3e");
    const [tapeSpeed, setTapeSpeed] = useState("30");
    const [tapeItems, setTapeItems] = useState([
        "تعليم البرمجة للأطفال",
        "مهارات التفكير",
        "اللغة الإنجليزية",
        "الذكاء الاصطناعي للأطفال",
        "التفكير الإبداعي",
        "تطوير الذات للأطفال",
        "مهارات اللغة",
        "الرياضيات الممتعة",
        "مهارات التواصل",
        "الاستكشاف الرقمي",
    ]);

    // Hero Settings
    const [heroTitle1, setHeroTitle1] = useState("تبدأ");
    const [heroTitle2, setHeroTitle2] = useState("من هنا رحلة");
    const [heroTitle3, setHeroTitle3] = useState("طفلك نحو التعلم");
    const [heroSubtitle, setHeroSubtitle] = useState("منصة CodeKick Academy تجمع بين البرمجة، اللغة الإنجليزية، الرياضة، التغذية، والدعم النفسي لتطوير مهارات طفلك في بيئة تعليمية آمنة وممتعة.");
    const [heroCta1, setHeroCta1] = useState("اكتشف كورساتنا");
    const [heroCta2, setHeroCta2] = useState("تواصل معنا");
    const [heroSocialProof, setHeroSocialProof] = useState("انضم لأكثر من 5000 طالب سعيد");

    // WhatsApp Settings
    const [whatsappEnabled, setWhatsappEnabled] = useState(true);
    const [whatsappNumber, setWhatsappNumber] = useState("201552748725");

    useEffect(() => {
        getPlatformSettings().then(s => {
            if (s) {
                setTapeEnabled(s.tape_enabled ?? true);
                setTapePrimaryColor(s.tape_primary_color ?? "#00833e");
                setTapeSecondaryColor(s.tape_secondary_color ?? "#121f3e");
                setTapeSpeed(String(s.tape_speed ?? 30));
                if (s.tape_items?.length) setTapeItems(s.tape_items);
            }
            setLoading(false);
        });
    }, []);

    const handleSave = async () => {
        setSaving(true);
        await updatePlatformSettings({
            tape_enabled: tapeEnabled,
            tape_primary_color: tapePrimaryColor,
            tape_secondary_color: tapeSecondaryColor,
            tape_speed: Number(tapeSpeed),
            tape_items: tapeItems,
        });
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
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-black text-[#121f3e]">الصفحة الرئيسية</h1>
                    <p className="text-gray-500 text-sm mt-1">تحكم في كافة عناصر الصفحة الرئيسية للموقع</p>
                </div>
                <div className="flex gap-3">
                    <a href="/" target="_blank" className="flex items-center gap-2 px-4 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:border-[#00833e] hover:text-[#00833e] transition-colors">
                        <Eye className="w-4 h-4" />
                        معاينة
                    </a>
                    <button
                        onClick={handleSave}
                        disabled={saving}
                        className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${saved
                            ? "bg-green-50 text-green-700 border border-green-200"
                            : "bg-[#00833e] hover:bg-[#006f34] text-white"
                            }`}
                    >
                        {saving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                        {saved ? "تم الحفظ ✓" : saving ? "جاري الحفظ..." : "حفظ التغييرات"}
                    </button>
                </div>
            </div>

            <div className="bg-[#00833e]/5 border border-[#00833e]/20 rounded-xl p-4 flex items-start gap-3">
                <Info className="w-5 h-5 text-[#00833e] shrink-0 mt-0.5" />
                <p className="text-sm text-[#00833e]">التغييرات تظهر للزوار فور الحفظ. استخدم المعاينة للتحقق قبل النشر.</p>
            </div>

            {/* ─── Moving Tapes (Marquee) ─── */}
            <Section title="الأشرطة المتحركة (Tapes)" icon={Sliders}>
                <div className="pt-4 space-y-0">
                    <Toggle
                        value={tapeEnabled}
                        onChange={setTapeEnabled}
                        label="تفعيل الأشرطة المتحركة"
                        desc="عرض الأشرطة المتحركة بين قسم الهيرو والأقسام الأخرى"
                    />

                    {tapeEnabled && (
                        <>
                            <div className="grid grid-cols-2 gap-4 mt-4">
                                <ColorField label="لون الشريط الأول" value={tapePrimaryColor} onChange={setTapePrimaryColor} />
                                <ColorField label="لون الشريط الثاني" value={tapeSecondaryColor} onChange={setTapeSecondaryColor} />
                            </div>

                            <div className="mt-4 space-y-1.5">
                                <label className="text-sm font-medium text-gray-700">سرعة الحركة (ثانية)</label>
                                <div className="flex items-center gap-4">
                                    <input
                                        type="range"
                                        min="5"
                                        max="60"
                                        value={tapeSpeed}
                                        onChange={e => setTapeSpeed(e.target.value)}
                                        className="flex-1 accent-[#00833e]"
                                    />
                                    <div className="w-16 text-center bg-gray-100 rounded-xl px-3 py-1.5 font-mono text-sm font-bold">
                                        {tapeSpeed}s
                                    </div>
                                </div>
                                <p className="text-xs text-gray-400">أقل = أسرع، أكثر = أبطأ</p>
                            </div>

                            <div className="mt-5 space-y-1.5">
                                <label className="text-sm font-medium text-gray-700">نصوص الشريط (كل سطر = عنصر)</label>
                                <textarea
                                    value={tapeItems.join("\n")}
                                    onChange={e => setTapeItems(e.target.value.split("\n").filter(Boolean))}
                                    rows={8}
                                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm font-mono focus:outline-none focus:border-[#00833e] transition-colors resize-none"
                                    dir="rtl"
                                />
                                <p className="text-xs text-gray-400">{tapeItems.length} عنصر</p>
                            </div>

                            {/* Preview */}
                            <div className="mt-4 rounded-xl overflow-hidden border border-gray-100">
                                <p className="text-xs font-bold text-gray-500 px-3 py-2 bg-gray-50 border-b border-gray-100">معاينة الشريط</p>
                                <div className="h-12 flex items-center overflow-hidden" style={{ backgroundColor: tapePrimaryColor }}>
                                    <div className="flex gap-6 whitespace-nowrap animate-tapes-forward" style={{ animationDuration: `${tapeSpeed}s` }}>
                                        {[...tapeItems, ...tapeItems, ...tapeItems].map((item, i) => (
                                            <span key={i} className="text-white font-bold text-sm">{item} ⚡</span>
                                        ))}
                                    </div>
                                </div>
                                <div className="h-12 flex items-center overflow-hidden" style={{ backgroundColor: tapeSecondaryColor }}>
                                    <div className="flex gap-6 whitespace-nowrap animate-tapes-reverse" style={{ animationDuration: `${tapeSpeed}s` }}>
                                        {[...tapeItems, ...tapeItems, ...tapeItems].map((item, i) => (
                                            <span key={i} className="text-white font-bold text-sm">⭐ {item}</span>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </Section>

            {/* ─── Hero Section ─── */}
            <Section title="قسم الهيرو (Hero)" icon={Type}>
                <div className="pt-2">
                    <div className="grid grid-cols-2 gap-4">
                        <InputField label="الجزء الأول من العنوان" value={heroTitle1} onChange={setHeroTitle1} placeholder="تبدأ" />
                        <InputField label="الجزء الثاني (بالأخضر)" value={heroTitle2} onChange={setHeroTitle2} placeholder="من هنا رحلة" />
                    </div>
                    <InputField label="الجزء الثالث من العنوان" value={heroTitle3} onChange={setHeroTitle3} placeholder="طفلك نحو التعلم" />
                    <div className="mt-4 space-y-1.5">
                        <label className="text-sm font-medium text-gray-700">النص التوضيحي</label>
                        <textarea
                            value={heroSubtitle}
                            onChange={e => setHeroSubtitle(e.target.value)}
                            rows={3}
                            className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#00833e] transition-colors resize-none"
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <InputField label="نص زر CTA الأول" value={heroCta1} onChange={setHeroCta1} placeholder="اكتشف كورساتنا" />
                        <InputField label="نص زر CTA الثاني" value={heroCta2} onChange={setHeroCta2} placeholder="تواصل معنا" />
                    </div>
                    <InputField label="نص الدليل الاجتماعي (Social Proof)" value={heroSocialProof} onChange={setHeroSocialProof} />
                </div>
            </Section>

            {/* ─── WhatsApp Button ─── */}
            <Section title="زر واتساب العائم" icon={Zap} defaultOpen={false}>
                <div className="pt-2">
                    <Toggle
                        value={whatsappEnabled}
                        onChange={setWhatsappEnabled}
                        label="إظهار زر واتساب"
                        desc="زر واتساب عائم في أسفل الصفحة"
                    />
                    {whatsappEnabled && (
                        <InputField
                            label="رقم واتساب (بكود الدولة بدون +)"
                            value={whatsappNumber}
                            onChange={setWhatsappNumber}
                            placeholder="201552748725"
                        />
                    )}
                </div>
            </Section>

            {/* Save Button (sticky at bottom) */}
            <div className="sticky bottom-4 flex justify-end">
                <button
                    onClick={handleSave}
                    disabled={saving}
                    className={`flex items-center gap-2 px-8 py-3 rounded-xl font-bold shadow-lg transition-all ${saved
                        ? "bg-green-500 text-white"
                        : "bg-[#00833e] hover:bg-[#006f34] text-white shadow-[#00833e]/30"
                        }`}
                >
                    {saving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                    {saved ? "تم الحفظ ✓" : "حفظ جميع التغييرات"}
                </button>
            </div>
        </div>
    );
}
