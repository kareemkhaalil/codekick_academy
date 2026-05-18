"use client";

import { useState, useEffect } from "react";
import { Award, GraduationCap, Move, Square, Type as TypeIcon, Save, Image as ImageIcon, Ghost, Eye, EyeOff } from "lucide-react";
import { getMediaUrl } from "@/lib/utils";
import { CertificateConfig, CertificateConfigItem } from "@/lib/api";

type ConfigItem = CertificateConfigItem;

interface Props {
    templateUrl: string | null;
    logoUrl?: string | null;
    watermarkUrl?: string | null;
    initialConfig: CertificateConfig | null;
    textColor: string;
    onSave: (config: CertificateConfig) => void;
    saving: boolean;
}

export default function CertificateDesigner({ templateUrl, logoUrl, watermarkUrl, initialConfig, textColor, onSave, saving }: Props) {
    const defaultItem: ConfigItem = { top: "0%", left: "0%", visible: false };

    const [config, setConfig] = useState<CertificateConfig>(initialConfig || {
        name: { top: "45%", left: "50%", fontSize: "56px", color: textColor, fontWeight: "900", textAlign: "center", visible: true },
        course: { top: "62%", left: "50%", fontSize: "28px", color: textColor, fontWeight: "700", textAlign: "center", visible: true },
        serial: { top: "85%", left: "20%", fontSize: "14px", color: textColor, fontWeight: "700", textAlign: "left", visible: true },
        date: { top: "85%", left: "80%", fontSize: "14px", color: textColor, fontWeight: "700", textAlign: "right", visible: true },
        logo: { top: "15%", left: "50%", width: "120px", opacity: "1", visible: true },
        watermark: { top: "50%", left: "50%", width: "400px", opacity: "0.1", visible: false }
    });

    // Ensure defaults for logo/watermark if they are missing in initialConfig
    useEffect(() => {
        if (initialConfig) {
            const newConfig = { ...initialConfig };
            if (!newConfig.logo) {
                newConfig.logo = { top: "15%", left: "50%", width: "120px", opacity: "1", visible: true };
            }
            if (!newConfig.watermark) {
                newConfig.watermark = { top: "50%", left: "50%", width: "400px", opacity: "0.1", visible: false };
            }
            // Ensure required text elements exist and have visibility
            if (!newConfig.name) newConfig.name = { top: "45%", left: "50%", fontSize: "56px", color: textColor, fontWeight: "900", textAlign: "center", visible: true };
            if (!newConfig.course) newConfig.course = { top: "62%", left: "50%", fontSize: "28px", color: textColor, fontWeight: "700", textAlign: "center", visible: true };
            if (!newConfig.serial) newConfig.serial = { top: "85%", left: "20%", fontSize: "14px", color: textColor, fontWeight: "700", textAlign: "left", visible: true };
            if (!newConfig.date) newConfig.date = { top: "85%", left: "80%", fontSize: "14px", color: textColor, fontWeight: "700", textAlign: "right", visible: true };

            if (newConfig.name.visible === undefined) newConfig.name.visible = true;
            if (newConfig.course.visible === undefined) newConfig.course.visible = true;
            if (newConfig.serial.visible === undefined) newConfig.serial.visible = true;
            if (newConfig.date.visible === undefined) newConfig.date.visible = true;

            setConfig(newConfig);
        }
    }, [initialConfig, textColor]);

    const [activeElement, setActiveElement] = useState<keyof CertificateConfig | null>("name");

    const updateElement = (key: keyof CertificateConfig, updates: Partial<ConfigItem>) => {
        setConfig(prev => ({
            ...prev,
            [key]: { ...(prev[key] || defaultItem), ...updates }
        }));
    };

    const elements: { id: keyof CertificateConfig; label: string; icon: any }[] = [
        { id: "name", label: "اسم الطالب", icon: TypeIcon },
        { id: "course", label: "اسم الكورس", icon: GraduationCap },
        { id: "serial", label: "الرقم التسلسلي", icon: Square },
        { id: "date", label: "تاريخ الإصدار", icon: Square },
        { id: "logo", label: "شعار الشركة", icon: ImageIcon },
        { id: "watermark", label: "العلامة المائية", icon: Ghost }
    ];

    const isImageElement = activeElement === "logo" || activeElement === "watermark";
    const currentItem = activeElement ? (config[activeElement] || defaultItem) : defaultItem;

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8" dir="rtl">
            {/* Sidebar Controls */}
            <div className="lg:col-span-1 space-y-6">
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                        <Move className="w-5 h-5 text-blue-600" />
                        التحكم في العناصر
                    </h3>

                    <div className="grid grid-cols-2 gap-2">
                        {elements.map((el) => {
                            const Icon = el.icon;
                            const isVisible = config[el.id]?.visible !== false;

                            return (
                                <button
                                    key={el.id}
                                    onClick={() => setActiveElement(el.id)}
                                    className={`relative text-right p-3 rounded-xl border transition-all ${activeElement === el.id
                                        ? "bg-blue-50 border-blue-200 text-blue-700 ring-2 ring-blue-100"
                                        : "bg-gray-50 border-gray-100 text-gray-600 hover:bg-gray-100"
                                        } ${!isVisible ? 'opacity-50' : ''}`}
                                >
                                    <div className="flex items-center justify-between w-full">
                                        <Icon className="w-4 h-4 opacity-50" />
                                        {activeElement === el.id && <div className="w-2 h-2 bg-blue-600 rounded-full" />}
                                    </div>
                                    <span className="font-bold text-xs">{el.label}</span>
                                </button>
                            );
                        })}
                    </div>

                    {activeElement && (
                        <div className="mt-8 pt-8 border-t border-gray-100 space-y-4 animate-in fade-in slide-in-from-top-2">
                            {/* Visibility Toggle for all elements, but primarily for images */}
                            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                                <span className="text-sm font-bold text-gray-700">تفعيل العنصر</span>
                                <button
                                    onClick={() => updateElement(activeElement, { visible: currentItem.visible !== true })}
                                    className={`p-2 rounded-lg transition-colors ${currentItem.visible !== false ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-500'}`}
                                >
                                    {currentItem.visible !== false ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                                </button>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-400 mb-2 uppercase">موقع العنصر (عمودياً %)</label>
                                <input
                                    type="range" min="0" max="100"
                                    value={parseInt(currentItem.top || "0")}
                                    onChange={(e) => updateElement(activeElement, { top: `${e.target.value}%` })}
                                    className="w-full h-2 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
                                />
                                <div className="flex justify-between text-[10px] text-gray-400 mt-1 font-mono">
                                    <span>Top: {currentItem.top}</span>
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-400 mb-2 uppercase">موقع العنصر (أفقياً %)</label>
                                <input
                                    type="range" min="0" max="100"
                                    value={parseInt(currentItem.left || "0")}
                                    onChange={(e) => updateElement(activeElement, { left: `${e.target.value}%` })}
                                    className="w-full h-2 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
                                />
                                <div className="flex justify-between text-[10px] text-gray-400 mt-1 font-mono">
                                    <span>Left: {currentItem.left}</span>
                                </div>
                            </div>

                            {!isImageElement ? (
                                <>
                                    <div>
                                        <label className="block text-xs font-bold text-gray-400 mb-2 uppercase">حجم الخط (px)</label>
                                        <div className="flex items-center gap-3">
                                            <input
                                                type="number"
                                                value={parseInt(currentItem.fontSize || "0")}
                                                onChange={(e) => updateElement(activeElement, { fontSize: `${e.target.value}px` })}
                                                className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                                            />
                                            <span className="text-gray-400 font-mono">px</span>
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-gray-400 mb-2 uppercase">سمك الخط</label>
                                        <select
                                            value={currentItem.fontWeight || "400"}
                                            onChange={(e) => updateElement(activeElement, { fontWeight: e.target.value })}
                                            className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        >
                                            <option value="400">Normal (400)</option>
                                            <option value="600">Semi Bold (600)</option>
                                            <option value="700">Bold (700)</option>
                                            <option value="900">Black (900)</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-gray-400 mb-2 uppercase">محاذاة النص</label>
                                        <div className="flex gap-2">
                                            {(["left", "center", "right"] as const).map(align => (
                                                <button
                                                    key={align}
                                                    onClick={() => updateElement(activeElement, { textAlign: align })}
                                                    className={`flex-1 py-2 text-xs font-bold rounded-lg border transition-all ${currentItem.textAlign === align
                                                        ? "bg-blue-600 text-white border-blue-600"
                                                        : "bg-white text-gray-500 border-gray-100 hover:bg-gray-50"
                                                        }`}
                                                >
                                                    {align === "center" ? "توسيط" : align === "left" ? "يسار" : "يمين"}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <div>
                                        <label className="block text-xs font-bold text-gray-400 mb-2 uppercase">العرض (px)</label>
                                        <div className="flex items-center gap-3">
                                            <input
                                                type="number"
                                                value={parseInt(currentItem.width || "0")}
                                                onChange={(e) => updateElement(activeElement, { width: `${e.target.value}px` })}
                                                className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                                            />
                                            <span className="text-gray-400 font-mono">px</span>
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-gray-400 mb-2 uppercase">الشفافية (0-1)</label>
                                        <input
                                            type="range" min="0" max="1" step="0.05"
                                            value={parseFloat(currentItem.opacity || "1")}
                                            onChange={(e) => updateElement(activeElement, { opacity: e.target.value })}
                                            className="w-full h-2 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
                                        />
                                        <div className="flex justify-between text-[10px] text-gray-400 mt-1 font-mono">
                                            <span>Opacity: {currentItem.opacity}</span>
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                    )}

                    <button
                        onClick={() => onSave(config)}
                        disabled={saving}
                        className="w-full mt-8 flex items-center justify-center gap-2 bg-gray-900 text-white py-4 rounded-xl font-bold hover:bg-black transition-all shadow-lg disabled:opacity-50"
                    >
                        {saving ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Save className="w-5 h-5" />}
                        حفظ إعدادات التصميم
                    </button>
                </div>
            </div>

            {/* Visual Canvas Area */}
            <div className="lg:col-span-2">
                <div className="sticky top-8 bg-gray-100 rounded-3xl p-4 lg:p-8 border border-gray-200 overflow-hidden">
                    <div className="text-center mb-4">
                        <span className="bg-white/80 backdrop-blur px-4 py-1 rounded-full text-[10px] font-black tracking-widest text-gray-400 uppercase">
                            مساحة العرض المباشر (Direct Preview)
                        </span>
                    </div>

                    <div
                        className={`relative w-full aspect-[1.414/1] bg-white shadow-2xl overflow-hidden ${!templateUrl ? 'border-8 border-double border-blue-900 flex flex-col items-center justify-center' : ''}`}
                    >
                        {/* Background Template Image */}
                        {templateUrl && (
                            <img
                                src={getMediaUrl(templateUrl)}
                                alt="Template"
                                className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                                style={{ zIndex: 1 }}
                            />
                        )}
                        {/* Watermark Element */}
                        {config.watermark?.visible !== false && watermarkUrl && (
                            <img
                                src={getMediaUrl(watermarkUrl)}
                                alt="Watermark"
                                className={`absolute pointer-events-none transition-all ${activeElement === 'watermark' ? 'ring-2 ring-blue-500 ring-offset-2' : ''}`}
                                style={{
                                    top: config.watermark?.top,
                                    left: config.watermark?.left,
                                    width: config.watermark?.width,
                                    opacity: config.watermark?.opacity,
                                    transform: 'translate(-50%, -50%)',
                                    zIndex: 5
                                }}
                            />
                        )}

                        {/* Interactive Overlay Elements (Text) */}
                        {elements.filter(e => !['logo', 'watermark'].includes(e.id)).map(el => {
                            const item = config[el.id];
                            const isVisible = item?.visible !== false;
                            if (!isVisible || !item) return null;

                            return (
                                <div
                                    key={el.id}
                                    onClick={() => setActiveElement(el.id)}
                                    className={`absolute cursor-pointer transition-all ${activeElement === el.id ? 'ring-4 ring-blue-500 ring-offset-4 z-50' : 'hover:ring-2 hover:ring-blue-300 z-40'}`}
                                    style={{
                                        top: item.top,
                                        left: item.left,
                                        fontSize: item.fontSize,
                                        color: item.color || textColor,
                                        fontWeight: item.fontWeight,
                                        textAlign: item.textAlign,
                                        transform: "translate(-50%, -50%)",
                                        width: (el.id === "name" || el.id === "course") ? "80%" : "auto",
                                        whiteSpace: (el.id === "name" || el.id === "course") ? "normal" : "nowrap"
                                    }}
                                >
                                    {el.id === "name" ? "اسم الطالب بالكامل" :
                                        el.id === "course" ? "اسم الكورس المعتمد" :
                                            el.id === "serial" ? "CERT-2024-XXXX" : "01/01/2024"}
                                </div>
                            )
                        })}

                        {/* Logo Element (Usually on top) */}
                        {config.logo?.visible !== false && logoUrl && (
                            <img
                                src={getMediaUrl(logoUrl)}
                                alt="Logo"
                                onClick={() => setActiveElement('logo')}
                                className={`absolute cursor-pointer transition-all ${activeElement === 'logo' ? 'ring-4 ring-blue-500 ring-offset-4 z-50' : 'hover:ring-2 hover:ring-blue-300 z-40'}`}
                                style={{
                                    top: config.logo?.top,
                                    left: config.logo?.left,
                                    width: config.logo?.width,
                                    opacity: config.logo?.opacity,
                                    transform: 'translate(-50%, -50%)',
                                }}
                            />
                        )}

                        {/* Rulers Overlay */}
                        {activeElement && currentItem && (
                            <>
                                <div className="absolute top-0 bottom-0 border-l border-blue-500/20 z-0 pointer-events-none" style={{ left: currentItem.left }} />
                                <div className="absolute left-0 right-0 border-t border-blue-500/20 z-0 pointer-events-none" style={{ top: currentItem.top }} />
                            </>
                        )}

                        {!templateUrl && (
                            <Award className="w-32 h-32 text-blue-900/10" />
                        )}
                    </div>

                    <div className="mt-6 bg-blue-50/50 border border-blue-100 p-4 rounded-2xl">
                        <p className="text-xs text-blue-700 leading-relaxed text-center font-bold">
                            💡 نصيحة: تأكد من أن نسبة أبعاد الصورة هي A4 بالعرض (Landscape). يمكنك إضافة شعار الشركة أو علامة مائية والتحكم في شفافيتها ومكانها.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
