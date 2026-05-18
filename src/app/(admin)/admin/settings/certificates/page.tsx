"use client";

import { useState, useEffect } from "react";
import { getPlatformSettings, type PlatformSettings, type CertificateConfig } from "@/lib/api";
import { createClient } from "@/lib/supabase/client";
import { Loader2, Award, Save, Image as ImageIcon, Layout, Ghost } from "lucide-react";
import toast from "react-hot-toast";
import CertificateDesigner from "@/components/admin/CertificateDesigner";

export default function AdminCertificatesSettingsPage() {
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [customUrl, setCustomUrl] = useState("");
    const [logoUrl, setLogoUrl] = useState("");
    const [watermarkUrl, setWatermarkUrl] = useState("");
    const [textColor, setTextColor] = useState("#194685");
    const [config, setConfig] = useState<CertificateConfig | null>(null);

    useEffect(() => {
        const loadSettings = async () => {
            const settings = await getPlatformSettings();
            if (settings) {
                if (settings.certificate_template_url) setCustomUrl(settings.certificate_template_url);
                if (settings.certificate_logo_url) setLogoUrl(settings.certificate_logo_url);
                if (settings.certificate_watermark_url) setWatermarkUrl(settings.certificate_watermark_url);
                if (settings.certificate_text_color) setTextColor(settings.certificate_text_color);
                if (settings.certificate_config) setConfig(settings.certificate_config);
            }
            setLoading(false);
        };
        loadSettings();
    }, []);

    const handleSave = async (updatedConfig?: any) => {
        setSaving(true);
        const supabase = createClient();

        const { data: currentSettings } = await supabase.from('platform_settings').select('id').maybeSingle();

        const payload = {
            certificate_template_url: customUrl || null,
            certificate_logo_url: logoUrl || null,
            certificate_watermark_url: watermarkUrl || null,
            certificate_text_color: textColor,
            certificate_config: updatedConfig || config
        };

        if (currentSettings?.id) {
            const { error } = await supabase
                .from('platform_settings')
                .update(payload)
                .eq('id', currentSettings.id);

            if (error) {
                toast.error("حدث خطأ أثناء حفظ الإعدادات");
                console.error(error);
            } else {
                toast.success("تم حفظ إعدادات الشهادات بنجاح");
                if (updatedConfig) setConfig(updatedConfig);
            }
        } else {
            const { error } = await supabase
                .from('platform_settings')
                .insert(payload);

            if (error) {
                toast.error("حدث خطأ أثناء حفظ الإعدادات");
                console.error(error);
            } else {
                toast.success("تم حفظ إعدادات الشهادات بنجاح");
                if (updatedConfig) setConfig(updatedConfig);
            }
        }

        setSaving(false);
    };

    if (loading) {
        return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-blue-600" /></div>;
    }

    return (
        <div className="space-y-8 max-w-7xl mx-auto" dir="rtl">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-black text-gray-900 flex items-center gap-3">
                        <Award className="w-8 h-8 text-blue-600" />
                        منشئ الشهادات المتقدم
                    </h1>
                    <p className="text-sm text-gray-500 mt-1">قم بتصميم وتنسيق شهاداتك الاحترافية بشكل مرئي ودقيق</p>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-8">
                {/* Basic Settings Card */}
                <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8">
                    <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                        <ImageIcon className="w-6 h-6 text-blue-600" />
                        الإعدادات الأساسية للقالب والأصول
                    </h2>

                    <div className="space-y-8">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            <div className="space-y-4">
                                <label className="block text-sm font-bold text-gray-700">رابط قالب الشهادة (PNG أو JPG)</label>
                                <div className="relative">
                                    <ImageIcon className="absolute right-3 top-3 w-5 h-5 text-gray-400" />
                                    <input
                                        type="text"
                                        value={customUrl}
                                        onChange={(e) => setCustomUrl(e.target.value)}
                                        placeholder="https://drive.google.com/file/d/..."
                                        className="w-full pr-10 pl-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-xs"
                                        dir="ltr"
                                    />
                                </div>
                            </div>

                            <div className="space-y-4">
                                <label className="block text-sm font-bold text-gray-700">شعار الشركة (اختياري)</label>
                                <div className="relative">
                                    <ImageIcon className="absolute right-3 top-3 w-5 h-5 text-gray-400" />
                                    <input
                                        type="text"
                                        value={logoUrl}
                                        onChange={(e) => setLogoUrl(e.target.value)}
                                        placeholder="رابط شعار الشركة المباشر"
                                        className="w-full pr-10 pl-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-xs"
                                        dir="ltr"
                                    />
                                </div>
                            </div>

                            <div className="space-y-4">
                                <label className="block text-sm font-bold text-gray-700">العلامة المائية (اختياري)</label>
                                <div className="relative">
                                    <Ghost className="absolute right-3 top-3 w-5 h-5 text-gray-400" />
                                    <input
                                        type="text"
                                        value={watermarkUrl}
                                        onChange={(e) => setWatermarkUrl(e.target.value)}
                                        placeholder="رابط العلامة المائية المباشر"
                                        className="w-full pr-10 pl-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-xs"
                                        dir="ltr"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-col md:flex-row gap-8 items-end border-t pt-8">
                            <div className="flex-1 space-y-4 w-full">
                                <label className="block text-sm font-bold text-gray-700">اللون الافتراضي للنصوص</label>
                                <div className="flex gap-4 items-center">
                                    <input
                                        type="color"
                                        value={textColor}
                                        onChange={(e) => setTextColor(e.target.value)}
                                        className="w-12 h-12 rounded-xl cursor-pointer border-none p-0 overflow-hidden"
                                    />
                                    <input
                                        type="text"
                                        value={textColor}
                                        onChange={(e) => setTextColor(e.target.value)}
                                        className="flex-1 px-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-left uppercase font-mono"
                                        dir="ltr"
                                    />
                                </div>
                            </div>

                            <button
                                onClick={() => handleSave()}
                                disabled={saving}
                                className="bg-blue-600 text-white px-12 py-3 rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 disabled:opacity-50 h-[52px]"
                            >
                                {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : "حفظ الأصول والإعدادات"}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Advanced Designer Card */}
                <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8">
                    <h2 className="text-xl font-bold mb-8 flex items-center gap-2">
                        <Layout className="w-6 h-6 text-blue-600" />
                        المصمم المرئي (Visual Designer)
                    </h2>

                    <CertificateDesigner
                        templateUrl={customUrl}
                        logoUrl={logoUrl}
                        watermarkUrl={watermarkUrl}
                        initialConfig={config}
                        textColor={textColor}
                        onSave={handleSave}
                        saving={saving}
                    />
                </div>
            </div>
        </div>
    );
}
