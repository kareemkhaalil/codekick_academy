"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import {
    getPlatformSettings,
    type PlatformSettings,
    type NavLink,
    type NavLinkChild,
    type FooterLink,
    type FooterContact,
    type HomeSection,
    type HomeSectionItem,
    type ContactPageSettings,
    getAllInstructors,
    upsertProfile,
    type Profile,
} from "@/lib/api";
import { getMediaUrl } from "@/lib/utils";

// ─── Default data (mirrors ThemeProvider defaults) ─────────────────────────
const defaultNavLinks: NavLink[] = [
    { id: "1", label: "الدورات", href: "/courses", visible: true, order: 1, children: [] },
    { id: "2", label: "الدبلومات", href: "/diplomas", visible: true, order: 2, children: [] },
    { id: "3", label: "الشهادات الدولية", href: "/internationaldiplomas", visible: true, order: 3, children: [] },
    { id: "4", label: "الماجستير المهني", href: "/NEW-MBA", visible: true, order: 4, children: [] },
    { id: "5", label: "الدكتوراه المهنية", href: "/DBA", visible: true, order: 5, children: [] },
    {
        id: "6", label: "عن الأكاديمية", href: "#", visible: true, order: 6, children: [
            { id: "6-1", label: "من نحن", href: "/aboutus", visible: true },
            { id: "6-2", label: "اعتماداتنا", href: "/Accreditation", visible: true },
            { id: "6-3", label: "أخبارنا", href: "/news", visible: true },
            { id: "6-4", label: "اتصل بنا", href: "/contactus", visible: true },
        ]
    },
    {
        id: "7", label: "اشترك الآن", href: "#", visible: true, order: 7, children: [
            { id: "7-1", label: "إشتراك الأفراد", href: "/subscriptions", visible: true },
            { id: "7-2", label: "إشتراك الشركات", href: "/companySubscription", visible: true },
        ]
    },
];

const defaultFooterLinks: FooterLink[] = [
    { id: "1", label: "الرئيسية", href: "/", visible: true, order: 1 },
    { id: "2", label: "من نحن", href: "/aboutus", visible: true, order: 2 },
    { id: "3", label: "الأسئلة الشائعة", href: "/faq", visible: true, order: 3 },
    { id: "4", label: "سياسة الخصوصية", href: "/privacy", visible: true, order: 4 },
    { id: "5", label: "الشروط والأحكام", href: "/terms", visible: true, order: 5 },
    { id: "6", label: "اتصل بنا", href: "/contactus", visible: true, order: 6 },
];

const defaultHomeSections: HomeSection[] = [
    {
        id: "hero", visible: true, order: 1, title: "أكثر من 1000 دورة تدريبية متنوعة باللغة العربية", buttonText: "بحث", items: [
            { id: "dba", label: "الدكتوراه المهنية", href: "/DBA", icon: "GraduationCap", visible: true },
            { id: "mba", label: "الماجستير المهني", href: "/NEW-MBA", icon: "BookOpen", visible: true },
            { id: "diplomas", label: "الدبلومات", href: "/diplomas", icon: "BookText", visible: true },
            { id: "intl", label: "الشهادات الدولية", href: "/internationaldiplomas", icon: "Award", visible: true },
            { id: "courses", label: "الدورات التدريبية", href: "/courses", icon: "BookOpen", visible: true },
        ]
    },
    { id: "popular_courses", visible: true, order: 2, title: "الدورات الأكثر شيوعاً", buttonText: "اكتشف جميع الدورات", buttonLink: "/courses" },
    { id: "partners", visible: true, order: 3, title: "شركاء النجاح" },
    { id: "instructors", visible: true, order: 4, title: "تعرف على المحاضرين", buttonText: "تعرف على جميع المحاضرين", buttonLink: "/instructors" },
    { id: "categories", visible: true, order: 5, title: "تصفح جميع المجالات", description: "نقدم لك مجموعة شاملة من الدورات المتنوعة، التي تمكنك من اكتساب المهارة والخبرة المطلوبة في سوق العمل.", buttonText: "اكتشف جميع المجالات التدريبية", buttonLink: "/categories" },
    {
        id: "cta", visible: true, order: 6, title: "تعلم... تميز... إنجح!", description: "استمتع بمجموعة متنوعة من الخدمات التي تتيح لك تعزيز مهاراتك وتحقيق أهدافك المهنية بكفاءة.", buttonText: "تصفح جميع الدورات", buttonLink: "/courses", items: [
            { id: "meetings", label: "لقاءات و ندوات", icon: "Users", visible: true },
            { id: "summaries", label: "ملخصات كتب", icon: "BookHeart", visible: true },
            { id: "mini", label: "ملخصات مصغرة", icon: "Files", visible: true },
            { id: "templates", label: "نماذج عملية", icon: "Presentation", visible: true },
            { id: "success", label: "قصص نجاح", icon: "Award", visible: true },
            { id: "articles", label: "مقالات", icon: "BookOpen", visible: true },
        ]
    },
];

const SECTION_LABELS: Record<string, string> = {
    hero: "البانر الرئيسي",
    popular_courses: "الدورات الأكثر شيوعاً",
    partners: "شركاء النجاح",
    instructors: "المحاضرين",
    categories: "المجالات التدريبية",
    cta: "قسم الحث على الفعل (CTA)",
};

// ─── Helper: Toggle Switch ─────────────────────────────────────────────────
function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
    return (
        <button
            type="button"
            onClick={() => onChange(!checked)}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${checked ? "bg-green-500" : "bg-gray-300"}`}
        >
            <span className={`inline-block h-4 w-4 rounded-full bg-white shadow transform transition-transform ${checked ? "-translate-x-6" : "-translate-x-1"}`} />
        </button>
    );
}

// ─── Helper: Input Field ───────────────────────────────────────────────────
function InputField({ label, value, onChange, placeholder, type = "text", hint }: {
    label: string; value: string; onChange: (v: string) => void;
    placeholder?: string; type?: string; hint?: string;
}) {
    return (
        <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-gray-700">{label}</label>
            <input
                type={type}
                value={value}
                onChange={e => onChange(e.target.value)}
                placeholder={placeholder}
                className="px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)] bg-white"
            />
            {hint && <p className="text-xs text-gray-400">{hint}</p>}
        </div>
    );
}

// ─── Helper: Textarea ──────────────────────────────────────────────────────
function TextareaField({ label, value, onChange, placeholder, rows = 3 }: {
    label: string; value: string; onChange: (v: string) => void;
    placeholder?: string; rows?: number;
}) {
    return (
        <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-gray-700">{label}</label>
            <textarea
                value={value}
                onChange={e => onChange(e.target.value)}
                placeholder={placeholder}
                rows={rows}
                className="px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)] bg-white resize-none"
            />
        </div>
    );
}

// ─── Helper: Color Field ───────────────────────────────────────────────────
function ColorField({ label, value, onChange, hint }: {
    label: string; value: string; onChange: (v: string) => void; hint?: string;
}) {
    return (
        <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-gray-700">{label}</label>
            <div className="flex items-center gap-3">
                <input
                    type="color"
                    value={value}
                    onChange={e => onChange(e.target.value)}
                    className="h-10 w-16 cursor-pointer rounded border bg-white p-0.5"
                />
                <span className="font-mono text-sm uppercase text-gray-600 bg-gray-50 px-2 py-1 rounded border">{value}</span>
            </div>
            {hint && <p className="text-xs text-gray-400">{hint}</p>}
        </div>
    );
}

// ─── Helper: Section Card ──────────────────────────────────────────────────
function SectionCard({ section, index, total, onUpdate, onMove, linkedInstructors = [], onUpdateInstructor }: {
    section: HomeSection;
    index: number;
    total: number;
    onUpdate: (s: HomeSection) => void;
    onMove: (from: number, to: number) => void;
    linkedInstructors?: Profile[];
    onUpdateInstructor?: (id: string, patch: Partial<Profile>) => void;
}) {
    const [expanded, setExpanded] = useState(false);

    const update = (patch: Partial<HomeSection>) => onUpdate({ ...section, ...patch });

    const updateItem = (itemId: string, patch: Partial<HomeSectionItem>) => {
        const items = (section.items || []).map(i => i.id === itemId ? { ...i, ...patch } : i);
        update({ items });
    };

    return (
        <div className={`border rounded-xl overflow-hidden transition-all ${section.visible ? "bg-white" : "bg-gray-50 opacity-70"}`}>
            {/* Header Row */}
            <div className="flex items-center gap-3 p-4">
                {/* Order Arrows */}
                <div className="flex flex-col gap-0.5">
                    <button
                        disabled={index === 0}
                        onClick={() => onMove(index, index - 1)}
                        className="text-gray-400 hover:text-gray-700 disabled:opacity-30 text-xs px-1 py-0.5 rounded hover:bg-gray-100"
                        title="تحريك لأعلى"
                    >▲</button>
                    <button
                        disabled={index === total - 1}
                        onClick={() => onMove(index, index + 1)}
                        className="text-gray-400 hover:text-gray-700 disabled:opacity-30 text-xs px-1 py-0.5 rounded hover:bg-gray-100"
                        title="تحريك لأسفل"
                    >▼</button>
                </div>

                {/* Order Badge */}
                <span className="text-xs font-bold bg-gray-100 text-gray-500 rounded px-2 py-1 shrink-0">{index + 1}</span>

                {/* Title */}
                <div className="flex-1 min-w-0">
                    <p className="font-bold text-gray-800 truncate">{SECTION_LABELS[section.id] || section.id}</p>
                    {section.title && <p className="text-xs text-gray-400 truncate">{section.title}</p>}
                </div>

                {/* Toggle Visibility */}
                <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs text-gray-500">{section.visible ? "ظاهر" : "مخفي"}</span>
                    <Toggle checked={section.visible} onChange={v => update({ visible: v })} />
                </div>

                {/* Expand Button */}
                <button
                    onClick={() => setExpanded(!expanded)}
                    className="text-xs px-3 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 font-semibold text-gray-600 transition-colors shrink-0"
                >
                    {expanded ? "إغلاق ▲" : "تعديل ▼"}
                </button>
            </div>

            {/* Expanded Editor */}
            {expanded && (
                <div className="border-t p-4 space-y-4 bg-gray-50/50">
                    <InputField label="العنوان" value={section.title || ""} onChange={v => update({ title: v })} placeholder="عنوان القسم" />
                    {["hero", "categories", "cta"].includes(section.id) && (
                        <TextareaField label="الوصف" value={section.description || ""} onChange={v => update({ description: v })} placeholder="وصف القسم" />
                    )}
                    {section.id === "hero" && (
                        <>
                            <InputField label="نص زر البحث" value={section.buttonText || ""} onChange={v => update({ buttonText: v })} placeholder="بحث" />
                            <InputField label="رابط صورة البانر" value={section.imageUrl || ""} onChange={v => update({ imageUrl: v })} placeholder="https://..." />
                        </>
                    )}
                    {["popular_courses", "instructors", "categories"].includes(section.id) && (
                        <>
                            <InputField label="نص الزر" value={section.buttonText || ""} onChange={v => update({ buttonText: v })} placeholder="مثال: اكتشف المزيد" />
                            <InputField label="رابط الزر" value={section.buttonLink || ""} onChange={v => update({ buttonLink: v })} placeholder="/courses" />
                        </>
                    )}
                    {section.id === "cta" && (
                        <>
                            <InputField label="نص الزر" value={section.buttonText || ""} onChange={v => update({ buttonText: v })} placeholder="تصفح جميع الدورات" />
                            <InputField label="رابط الزر" value={section.buttonLink || ""} onChange={v => update({ buttonLink: v })} placeholder="/courses" />
                        </>
                    )}

                    {/* Sub-Items */}
                    <div className="mt-4 border-t pt-4">
                        <div className="flex items-center justify-between mb-3">
                            <p className="text-sm font-bold text-gray-700">العناصر الفرعية المضافة يدوياً</p>
                            <button
                                onClick={() => {
                                    const newItem = { id: Date.now().toString(), label: "عنصر جديد", visible: true };
                                    update({ items: [...(section.items || []), newItem] });
                                }}
                                className="text-xs px-2 py-1 bg-green-50 text-green-600 rounded font-bold hover:bg-green-100"
                            >
                                + إضافة عنصر يدوي
                            </button>
                        </div>
                        {(!section.items || section.items.length === 0) && (
                            <p className="text-xs text-gray-400 text-center py-2">لا توجد عناصر يدوية</p>
                        )}
                        <div className="space-y-3">
                            {(section.items || []).map((item, i) => (
                                <div key={item.id} className="flex flex-col gap-2 p-3 bg-white rounded-lg border shadow-sm">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <span className="text-gray-500 text-xs font-bold px-1.5 py-0.5 bg-gray-100 rounded">{i + 1}</span>
                                            <Toggle checked={item.visible} onChange={v => updateItem(item.id, { visible: v })} />
                                        </div>
                                        <button onClick={() => {
                                            update({ items: (section.items || []).filter(curr => curr.id !== item.id) });
                                        }} className="text-red-400 hover:text-red-500 text-xs font-bold px-1.5 hover:bg-red-50 rounded py-0.5 transition-colors">
                                            ✕ حذف
                                        </button>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-2">
                                        <input
                                            type="text"
                                            value={item.label || ""}
                                            onChange={e => updateItem(item.id, { label: e.target.value })}
                                            className="px-2 py-1.5 border rounded text-sm focus:outline-none focus:ring-1 focus:ring-[var(--primary)] text-gray-700"
                                            placeholder="الاسم / العنوان"
                                        />
                                        <input
                                            type="text"
                                            value={item.href || ""}
                                            onChange={e => updateItem(item.id, { href: e.target.value })}
                                            className="px-2 py-1.5 border rounded text-sm focus:outline-none focus:ring-1 focus:ring-[var(--primary)] text-gray-700"
                                            placeholder="رابط الصفحة أو الدورة"
                                        />
                                        <input
                                            type="text"
                                            value={item.imageUrl || ""}
                                            onChange={e => updateItem(item.id, { imageUrl: e.target.value })}
                                            className="px-2 py-1.5 border rounded text-sm focus:outline-none focus:ring-1 focus:ring-[var(--primary)] text-gray-700 col-span-1 md:col-span-2"
                                            placeholder="رابط الصورة https://..."
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Linked Instructors Section (Special for instructors section) */}
                    {section.id === "instructors" && linkedInstructors.length > 0 && (
                        <div className="mt-8 border-t pt-6">
                            <div className="flex items-center justify-between mb-4">
                                <div>
                                    <p className="text-sm font-bold text-blue-800">🔗 المحاضرون المرتبطون (من قائمة المستخدمين)</p>
                                    <p className="text-[10px] text-gray-500">يتم تحميل هذه القائمة تلقائياً من المستخدمين الذين لديهم دور "محاضر"</p>
                                </div>
                            </div>
                            <div className="grid grid-cols-1 gap-3">
                                {linkedInstructors.map(inst => (
                                    <div key={inst.id} className="flex items-center justify-between p-3 bg-blue-50/30 rounded-xl border border-blue-100 hover:bg-blue-50/50 transition-colors">
                                        <div className="flex items-center gap-3">
                                            {inst.avatar_url ? (
                                                <img src={getMediaUrl(inst.avatar_url)} alt="" className="w-10 h-10 rounded-full object-cover border-2 border-white shadow-sm" />
                                            ) : (
                                                <div className="w-10 h-10 rounded-full bg-[#194685] flex items-center justify-center text-white font-bold text-sm border-2 border-white shadow-sm">
                                                    {(inst.full_name || "؟").charAt(0)}
                                                </div>
                                            )}
                                            <div>
                                                <p className="font-bold text-sm text-gray-800">{inst.full_name || "بدون اسم"}</p>
                                                <p className="text-[10px] text-gray-500 line-clamp-1 max-w-[200px]">{inst.bio || "لا يوجد نبذة تعريفية"}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-6">
                                            <div className="flex flex-col items-center">
                                                <span className="text-[10px] text-gray-400 mb-1">الترتيب</span>
                                                <input
                                                    type="number"
                                                    value={inst.display_order}
                                                    onChange={e => onUpdateInstructor?.(inst.id, { display_order: Number(e.target.value) })}
                                                    className="w-12 text-center border rounded-lg py-1 text-xs focus:outline-none focus:ring-1 focus:ring-blue-300"
                                                />
                                            </div>
                                            <div className="flex flex-col items-center">
                                                <span className="text-[10px] text-gray-400 mb-1">ظهور</span>
                                                <Toggle checked={inst.show_in_banner} onChange={v => onUpdateInstructor?.(inst.id, { show_in_banner: v })} />
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

// ─── Nav Link Editor ───────────────────────────────────────────────────────
function NavLinkEditor({ link, index, total, onUpdate, onMove, onDelete }: {
    link: NavLink;
    index: number;
    total: number;
    onUpdate: (l: NavLink) => void;
    onMove: (from: number, to: number) => void;
    onDelete: (id: string) => void;
}) {
    const [expanded, setExpanded] = useState(false);
    const update = (patch: Partial<NavLink>) => onUpdate({ ...link, ...patch });

    const updateChild = (childId: string, patch: Partial<NavLinkChild>) => {
        const children = link.children.map(c => c.id === childId ? { ...c, ...patch } : c);
        update({ children });
    };
    const deleteChild = (childId: string) => update({ children: link.children.filter(c => c.id !== childId) });
    const addChild = () => {
        const newChild: NavLinkChild = { id: Date.now().toString(), label: "رابط فرعي جديد", href: "/", visible: true };
        update({ children: [...link.children, newChild] });
    };

    return (
        <div className="border rounded-xl overflow-hidden bg-white">
            <div className="flex items-center gap-3 p-3">
                <div className="flex flex-col gap-0.5">
                    <button disabled={index === 0} onClick={() => onMove(index, index - 1)} className="text-gray-400 hover:text-gray-700 disabled:opacity-30 text-xs px-1 rounded hover:bg-gray-100">▲</button>
                    <button disabled={index === total - 1} onClick={() => onMove(index, index + 1)} className="text-gray-400 hover:text-gray-700 disabled:opacity-30 text-xs px-1 rounded hover:bg-gray-100">▼</button>
                </div>
                <span className="text-xs bg-gray-100 text-gray-500 rounded px-1.5 py-0.5 shrink-0">{index + 1}</span>
                <div className="flex-1 min-w-0">
                    <p className="font-bold text-sm text-gray-800 truncate">{link.label}</p>
                    <p className="text-xs text-gray-400 truncate">{link.href}</p>
                </div>
                {link.children.length > 0 && (
                    <span className="text-xs bg-blue-50 text-blue-600 rounded px-1.5 py-0.5 shrink-0">{link.children.length} فرعي</span>
                )}
                <Toggle checked={link.visible} onChange={v => update({ visible: v })} />
                <button onClick={() => setExpanded(!expanded)} className="text-xs px-2 py-1 rounded bg-gray-100 hover:bg-gray-200 font-semibold text-gray-600 shrink-0">{expanded ? "إغلاق" : "تعديل"}</button>
                <button onClick={() => onDelete(link.id)} className="text-xs px-2 py-1 rounded bg-red-50 hover:bg-red-100 text-red-500 font-semibold shrink-0">حذف</button>
            </div>

            {expanded && (
                <div className="border-t p-4 bg-gray-50 space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                        <InputField label="الاسم" value={link.label} onChange={v => update({ label: v })} placeholder="اسم الرابط" />
                        <InputField label="الرابط" value={link.href} onChange={v => update({ href: v })} placeholder="/courses" />
                    </div>

                    {/* Children */}
                    <div>
                        <div className="flex items-center justify-between mb-2">
                            <p className="text-sm font-bold text-gray-700">روابط فرعية (Dropdown)</p>
                            <button onClick={addChild} className="text-xs px-2 py-1 bg-green-50 text-green-600 rounded font-semibold hover:bg-green-100">+ إضافة</button>
                        </div>
                        {link.children.length === 0 && (
                            <p className="text-xs text-gray-400 text-center py-2">لا توجد روابط فرعية</p>
                        )}
                        {link.children.map(child => (
                            <div key={child.id} className="flex items-center gap-2 mb-2 bg-white p-2 rounded border">
                                <Toggle checked={child.visible} onChange={v => updateChild(child.id, { visible: v })} />
                                <input type="text" value={child.label} onChange={e => updateChild(child.id, { label: e.target.value })}
                                    className="flex-1 px-2 py-1 text-sm border rounded focus:outline-none focus:ring-1 focus:ring-[var(--primary)]" placeholder="الاسم" />
                                <input type="text" value={child.href} onChange={e => updateChild(child.id, { href: e.target.value })}
                                    className="flex-1 px-2 py-1 text-sm border rounded focus:outline-none focus:ring-1 focus:ring-[var(--primary)]" placeholder="الرابط" />
                                <button onClick={() => deleteChild(child.id)} className="text-red-400 hover:text-red-600 text-xs px-1.5">✕</button>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

// ─── Footer Link Editor ────────────────────────────────────────────────────
function FooterLinkEditor({ link, index, total, onUpdate, onMove, onDelete }: {
    link: FooterLink; index: number; total: number;
    onUpdate: (l: FooterLink) => void; onMove: (from: number, to: number) => void; onDelete: (id: string) => void;
}) {
    const update = (patch: Partial<FooterLink>) => onUpdate({ ...link, ...patch });
    return (
        <div className="flex items-center gap-2 p-3 bg-white rounded-lg border">
            <div className="flex flex-col gap-0.5">
                <button disabled={index === 0} onClick={() => onMove(index, index - 1)} className="text-gray-400 hover:text-gray-700 disabled:opacity-30 text-xs hover:bg-gray-100 rounded px-1">▲</button>
                <button disabled={index === total - 1} onClick={() => onMove(index, index + 1)} className="text-gray-400 hover:text-gray-700 disabled:opacity-30 text-xs hover:bg-gray-100 rounded px-1">▼</button>
            </div>
            <Toggle checked={link.visible} onChange={v => update({ visible: v })} />
            <input type="text" value={link.label} onChange={e => update({ label: e.target.value })}
                className="flex-1 px-2 py-1.5 text-sm border rounded focus:outline-none focus:ring-1 focus:ring-[var(--primary)]" placeholder="الاسم" />
            <input type="text" value={link.href} onChange={e => update({ href: e.target.value })}
                className="w-40 px-2 py-1.5 text-sm border rounded focus:outline-none focus:ring-1 focus:ring-[var(--primary)]" placeholder="/about" />
            <button onClick={() => onDelete(link.id)} className="text-red-400 hover:text-red-600 text-xs px-1.5">✕</button>
        </div>
    );
}

// ─── TABS ──────────────────────────────────────────────────────────────────
const TABS = [
    { id: "identity", label: "🎨 الهوية والألوان" },
    { id: "homepage", label: "🏠 الصفحة الرئيسية" },
    { id: "header", label: "📋 القائمة (Header)" },
    { id: "footer", label: "🦶 الفوتر" },
    { id: "contactus", label: "📞 اتصل بنا" },
];

// ─── Main Page ─────────────────────────────────────────────────────────────
export default function AdminSettingsPage() {
    const [activeTab, setActiveTab] = useState("identity");
    const [isSaving, setIsSaving] = useState(false);
    const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);
    const supabase = createClient();

    // ── State: Identity ──────────────────────────────
    const [siteName, setSiteName] = useState("");
    const [logoUrl, setLogoUrl] = useState("");
    const [faviconUrl, setFaviconUrl] = useState("");
    const [primaryColor, setPrimaryColor] = useState("#028040");
    const [secondaryColor, setSecondaryColor] = useState("#194685");
    const [headerBgColor, setHeaderBgColor] = useState("#ffffff");
    const [headerTextColor, setHeaderTextColor] = useState("#194685");
    const [footerBgColor, setFooterBgColor] = useState("#ffffff");
    const [footerTextColor, setFooterTextColor] = useState("#194685");

    // ── State: Advanced Branding ─────────────────────
    const [showSiteNameWithLogo, setShowSiteNameWithLogo] = useState(false);
    const [siteNamePosition, setSiteNamePosition] = useState<"right" | "left">("right");
    const [logoHeight, setLogoHeight] = useState("48px");
    const [logoBgColor, setLogoBgColor] = useState("transparent");
    const [siteNameFontSize, setSiteNameFontSize] = useState("1.5rem");

    // ── State: Typography ────────────────────────────
    const [baseFontSize, setBaseFontSize] = useState("16px");
    const [headingFontSize, setHeadingFontSize] = useState("2.25rem");
    const [showWhatsAppButton, setShowWhatsAppButton] = useState(true);
    const [whatsAppNumber, setWhatsAppNumber] = useState("201234567890");

    // ── State: Home Sections ─────────────────────────
    const [homeSections, setHomeSections] = useState<HomeSection[]>(defaultHomeSections);
    const [searchCategories, setSearchCategories] = useState<string[]>([]);
    const [instructors, setInstructors] = useState<Profile[]>([]);

    // ── State: Nav Links ─────────────────────────────
    const [navLinks, setNavLinks] = useState<NavLink[]>(defaultNavLinks);

    // ── State: Footer ────────────────────────────────
    const [footerLinks, setFooterLinks] = useState<FooterLink[]>(defaultFooterLinks);
    const [footerDescription, setFooterDescription] = useState("");
    const [copyrightText, setCopyrightText] = useState("");
    const [footerContact, setFooterContact] = useState<FooterContact>({
        phone1: "+20 100 000 0000", phone2: "+20 111 111 1111",
        email: "",
        facebook: "",
        instagram: "",
        linkedin: "",
        twitter: "",
        youtube: "",
        playStoreLink: "#", appStoreLink: "#",
    });

    // ── State: Contact Page ──────────────────────────
    const [contactPage, setContactPage] = useState<ContactPageSettings>({
        title: "اتصل بنا",
        subtitle: "نحن هنا لمساعدتك والإجابة على استفساراتك. لا تتردد في التواصل معنا.",
        phones: ["+20 123 456 7890", "+20 987 654 3210"],
        emails: ["info@domain.com", "support@domain.com"],
        address: "المقر الرئيسي: 123 شارع التسعين، التجمع الخامس\nالقاهرة، جمهورية مصر العربية",
        workingHours: "الأحد - الخميس: 9:00 صباحاً - 5:00 مساءً\nالجمعة والسبت: مغلق",
        mapIframe: "",
    });

    // ── Load from DB ─────────────────────────────────
    useEffect(() => {
        async function load() {
            const settings = await getPlatformSettings();
            if (!settings) return;
            if (settings.primary_color) setPrimaryColor(settings.primary_color);
            if (settings.secondary_color) setSecondaryColor(settings.secondary_color);
            if (settings.logo_url) setLogoUrl(settings.logo_url);
            if (settings.site_name) setSiteName(settings.site_name);
            if (settings.header_bg_color) setHeaderBgColor(settings.header_bg_color);
            if (settings.header_text_color) setHeaderTextColor(settings.header_text_color);
            if (settings.footer_bg_color) setFooterBgColor(settings.footer_bg_color);
            if (settings.footer_text_color) setFooterTextColor(settings.footer_text_color);
            if (settings.base_font_size) setBaseFontSize(settings.base_font_size);
            if (settings.heading_font_size) setHeadingFontSize(settings.heading_font_size);
            if (settings.show_whatsapp_button !== undefined) setShowWhatsAppButton(settings.show_whatsapp_button);
            if (settings.whatsapp_number) setWhatsAppNumber(settings.whatsapp_number);

            if (settings.show_site_name_with_logo !== undefined) setShowSiteNameWithLogo(settings.show_site_name_with_logo);
            if (settings.site_name_position) setSiteNamePosition(settings.site_name_position as "right" | "left");
            if (settings.logo_height) setLogoHeight(settings.logo_height);
            if (settings.logo_bg_color) setLogoBgColor(settings.logo_bg_color);
            if (settings.site_name_font_size) setSiteNameFontSize(settings.site_name_font_size);

            if (settings.footer_description) setFooterDescription(settings.footer_description);
            if (settings.copyright_text) setCopyrightText(settings.copyright_text);
            if (settings.nav_links && settings.nav_links.length > 0) setNavLinks(settings.nav_links);
            if (settings.footer_contact) setFooterContact(settings.footer_contact);
            if (settings.home_sections && settings.home_sections.length > 0) setHomeSections(settings.home_sections);
            if (settings.contact_page_settings) setContactPage(settings.contact_page_settings);
            if (settings.search_categories) setSearchCategories(settings.search_categories);

            const insts = await getAllInstructors();
            setInstructors(insts);
        }
        load();
    }, []);

    const handleUpdateInstructor = async (id: string, patch: Partial<Profile>) => {
        await upsertProfile({ id, ...patch });
        setInstructors(prev => prev.map(i => i.id === id ? { ...i, ...patch } : i));
    };

    // ── Save All ────────────────────────────────────
    const handleSave = async () => {
        setIsSaving(true);
        try {
            const payload: Partial<PlatformSettings> = {
                primary_color: primaryColor,
                secondary_color: secondaryColor,
                logo_url: logoUrl || null,
                site_name: siteName,
                header_bg_color: headerBgColor,
                header_text_color: headerTextColor,
                footer_bg_color: footerBgColor,
                footer_text_color: footerTextColor,
                base_font_size: baseFontSize,
                heading_font_size: headingFontSize,
                show_site_name_with_logo: showSiteNameWithLogo,
                site_name_position: siteNamePosition,
                logo_height: logoHeight,
                logo_bg_color: logoBgColor,
                site_name_font_size: siteNameFontSize,
                footer_description: footerDescription || null,
                copyright_text: copyrightText || null,
                nav_links: navLinks,
                footer_links: footerLinks,
                footer_contact: footerContact,
                home_sections: homeSections,
                contact_page_settings: contactPage,
                show_whatsapp_button: showWhatsAppButton,
                whatsapp_number: whatsAppNumber,
                search_categories: searchCategories,
            };

            const { error } = await supabase
                .from('platform_settings')
                .update(payload as Record<string, unknown>)
                .neq('id', '00000000-0000-0000-0000-000000000000');

            if (error) throw error;

            // Apply colors immediately
            document.documentElement.style.setProperty('--primary', primaryColor);
            document.documentElement.style.setProperty('--secondary', secondaryColor);
            document.documentElement.style.setProperty('--header-bg', headerBgColor);
            document.documentElement.style.setProperty('--header-text', headerTextColor);
            document.documentElement.style.setProperty('--footer-bg', footerBgColor);
            document.documentElement.style.setProperty('--footer-text', footerTextColor);
            document.documentElement.style.setProperty('--base-font-size', baseFontSize);
            document.documentElement.style.setProperty('--heading-font-size', headingFontSize);
            document.documentElement.style.setProperty('--logo-height', logoHeight);
            document.documentElement.style.setProperty('--logo-bg', logoBgColor);
            document.documentElement.style.setProperty('--site-name-fs', siteNameFontSize);

            setToast({ message: "✅ تم الحفظ بنجاح! حدّث الصفحة الأمامية لرؤية التغييرات.", type: "success" });
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
        } catch (err: any) {
            setToast({ message: "❌ فشل الحفظ: " + (err.message || "خطأ غير معروف"), type: "error" });
        } finally {
            setIsSaving(false);
            setTimeout(() => setToast(null), 5000);
        }
    };

    // ── Section helpers ──────────────────────────────
    const updateSection = (updated: HomeSection) => {
        setHomeSections(prev => prev.map(s => s.id === updated.id ? updated : s));
    };
    const moveSection = (from: number, to: number) => {
        const sorted = [...homeSections].sort((a, b) => a.order - b.order);
        const [moved] = sorted.splice(from, 1);
        sorted.splice(to, 0, moved);
        setHomeSections(sorted.map((s, i) => ({ ...s, order: i + 1 })));
    };

    // ── Nav Link helpers ─────────────────────────────
    const updateNavLink = (updated: NavLink) => setNavLinks(prev => prev.map(l => l.id === updated.id ? updated : l));
    const moveNavLink = (from: number, to: number) => {
        const sorted = [...navLinks].sort((a, b) => a.order - b.order);
        const [moved] = sorted.splice(from, 1);
        sorted.splice(to, 0, moved);
        setNavLinks(sorted.map((l, i) => ({ ...l, order: i + 1 })));
    };
    const deleteNavLink = (id: string) => setNavLinks(prev => prev.filter(l => l.id !== id));
    const addNavLink = () => {
        const maxOrder = navLinks.reduce((m, l) => Math.max(m, l.order), 0);
        setNavLinks(prev => [...prev, { id: Date.now().toString(), label: "رابط جديد", href: "/", visible: true, order: maxOrder + 1, children: [] }]);
    };

    // ── Footer Link helpers ──────────────────────────
    const updateFooterLink = (updated: FooterLink) => setFooterLinks(prev => prev.map(l => l.id === updated.id ? updated : l));
    const moveFooterLink = (from: number, to: number) => {
        const sorted = [...footerLinks].sort((a, b) => a.order - b.order);
        const [moved] = sorted.splice(from, 1);
        sorted.splice(to, 0, moved);
        setFooterLinks(sorted.map((l, i) => ({ ...l, order: i + 1 })));
    };
    const deleteFooterLink = (id: string) => setFooterLinks(prev => prev.filter(l => l.id !== id));
    const addFooterLink = () => {
        const maxOrder = footerLinks.reduce((m, l) => Math.max(m, l.order), 0);
        setFooterLinks(prev => [...prev, { id: Date.now().toString(), label: "رابط جديد", href: "/", visible: true, order: maxOrder + 1 }]);
    };

    const sortedSections = [...homeSections].sort((a, b) => a.order - b.order);
    const sortedNav = [...navLinks].sort((a, b) => a.order - b.order);
    const sortedFooterLinks = [...footerLinks].sort((a, b) => a.order - b.order);

    return (
        <div className="space-y-6 max-w-5xl mx-auto" dir="rtl">
            {/* Toast */}
            {toast && (
                <div className={`fixed top-5 left-1/2 -translate-x-1/2 z-50 px-6 py-3 rounded-xl shadow-xl text-white font-bold text-sm transition-all ${toast.type === "success" ? "bg-green-500" : "bg-red-500"}`}>
                    {toast.message}
                </div>
            )}

            {/* Page Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">إعدادات الموقع</h1>
                    <p className="text-gray-500 mt-1">تحكم كامل في مظهر وتفاصيل الموقع</p>
                </div>
                <button
                    onClick={handleSave}
                    disabled={isSaving}
                    className="px-8 py-3 rounded-xl text-white font-bold text-sm shadow-lg focus:outline-none disabled:opacity-50 transition-all hover:scale-105 active:scale-95"
                    style={{ backgroundColor: "var(--primary)" }}
                >
                    {isSaving ? "⏳ جاري الحفظ..." : "💾 حفظ التغييرات"}
                </button>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 border-b overflow-x-auto pb-0 scrollbar-hide">
                {TABS.map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`px-4 py-3 text-sm font-bold whitespace-nowrap border-b-2 transition-colors ${activeTab === tab.id
                            ? "border-[var(--primary)] text-[var(--primary)]"
                            : "border-transparent text-gray-500 hover:text-gray-700"
                            }`}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* ════════════════ TAB 1: IDENTITY ════════════════ */}
            {activeTab === "identity" && (
                <div className="space-y-6">
                    {/* Branding */}
                    <div className="bg-white rounded-2xl border p-6 shadow-sm space-y-5">
                        <h2 className="text-lg font-bold border-b pb-3">🏷️ الهوية والعلامة التجارية</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <InputField label="اسم الموقع" value={siteName} onChange={setSiteName} placeholder="أكاديمية تعليمية" hint="يظهر عند عدم وجود لوجو" />
                            <InputField label="رابط اللوجو" value={logoUrl} onChange={setLogoUrl} placeholder="https://..." hint="صورة PNG أو SVG مع خلفية شفافة مثالي" />
                            <InputField label="رابط الـ Favicon" value={faviconUrl} onChange={setFaviconUrl} placeholder="https://.../favicon.ico" hint="16x16 أو 32x32 px" />
                        </div>
                        {logoUrl && (
                            <div className="p-4 bg-gray-50 rounded-xl border inline-block">
                                <p className="text-xs text-gray-400 mb-2">معاينة اللوجو</p>
                                <img src={getMediaUrl(logoUrl)} alt="Logo Preview" className="h-12 object-contain" />
                            </div>
                        )}
                    </div>

                    {/* Colors */}
                    <div className="bg-white rounded-2xl border p-6 shadow-sm space-y-5">
                        <h2 className="text-lg font-bold border-b pb-3">🎨 ألوان الموقع</h2>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-5">
                            <ColorField label="اللون الأساسي" value={primaryColor} onChange={v => { setPrimaryColor(v); document.documentElement.style.setProperty('--primary', v); }} hint="الأزرار والروابط النشطة" />
                            <ColorField label="اللون الثانوي" value={secondaryColor} onChange={v => { setSecondaryColor(v); document.documentElement.style.setProperty('--secondary', v); }} hint="العناوين الرئيسية" />
                        </div>
                    </div>

                    {/* Advanced Branding */}
                    <div className="bg-white rounded-2xl border p-6 shadow-sm space-y-5">
                        <h2 className="text-lg font-bold border-b pb-3">🏷️ عرض الشعار واسم الموقع بالتفصيل</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div className="flex flex-col gap-1.5 p-3 border rounded-xl bg-gray-50/50">
                                <label className="text-sm font-bold text-gray-700">إظهار اسم الموقع بجانب الشعار؟</label>
                                <div className="mt-2 flex items-center gap-3">
                                    <Toggle checked={showSiteNameWithLogo} onChange={setShowSiteNameWithLogo} />
                                    <span className="text-sm text-gray-500">{showSiteNameWithLogo ? "نعم، إظهار الاسم" : "لا، إخفاء الاسم طالما يوجد شعار"}</span>
                                </div>
                            </div>

                            {showSiteNameWithLogo && (
                                <div className="flex flex-col gap-1.5 p-3 border rounded-xl bg-gray-50/50">
                                    <label className="text-sm font-bold text-gray-700">موضع اسم الموقع بجانب الشعار</label>
                                    <select
                                        value={siteNamePosition}
                                        onChange={(e) => setSiteNamePosition(e.target.value as "right" | "left")}
                                        className="mt-2 px-3 py-2 border rounded-lg text-sm bg-white"
                                    >
                                        <option value="right">يمين الشعار</option>
                                        <option value="left">يسار الشعار</option>
                                    </select>
                                </div>
                            )}

                            <InputField label="ارتفاع الشعار (مثال: 48px أو 3rem)" value={logoHeight} onChange={v => { setLogoHeight(v); document.documentElement.style.setProperty('--logo-height', v); }} placeholder="48px" />
                            <ColorField label="لون خلفية الشعار (مفيد للوجو غامق)" value={logoBgColor} onChange={v => { setLogoBgColor(v); document.documentElement.style.setProperty('--logo-bg', v); }} hint="لإلغاء الخلفية اكتب transparent" />

                            {showSiteNameWithLogo && (
                                <InputField label="حجم خط اسم الموقع أعلى الصفحة" value={siteNameFontSize} onChange={v => { setSiteNameFontSize(v); document.documentElement.style.setProperty('--site-name-fs', v); }} placeholder="1.5rem" hint="حجم اسم الموقع بجانب اللوجو" />
                            )}
                        </div>
                    </div>

                    {/* Typography */}
                    <div className="bg-white rounded-2xl border p-6 shadow-sm space-y-5">
                        <h2 className="text-lg font-bold border-b pb-3">✍️ أحجام الخطوط</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <InputField label="حجم الخط الأساسي (للنصوص العادية)" value={baseFontSize} onChange={v => { setBaseFontSize(v); document.documentElement.style.setProperty('--base-font-size', v); }} placeholder="16px" hint="يُفضل استخدام px أو rem" />
                            <InputField label="حجم خط العناوين (H1, H2)" value={headingFontSize} onChange={v => { setHeadingFontSize(v); document.documentElement.style.setProperty('--heading-font-size', v); }} placeholder="2.25rem" hint="يُفضل استخدام px أو rem" />
                        </div>
                    </div>

                    {/* Header Colors */}
                    <div className="bg-white rounded-2xl border p-6 shadow-sm space-y-5">
                        <h2 className="text-lg font-bold border-b pb-3">📋 ألوان الهيدر (القائمة العلوية)</h2>
                        <div className="grid grid-cols-2 gap-5">
                            <ColorField label="لون خلفية الهيدر" value={headerBgColor} onChange={v => { setHeaderBgColor(v); document.documentElement.style.setProperty('--header-bg', v); }} />
                            <ColorField label="لون نص الهيدر" value={headerTextColor} onChange={v => { setHeaderTextColor(v); document.documentElement.style.setProperty('--header-text', v); }} />
                        </div>
                    </div>

                    {/* Footer Colors */}
                    <div className="bg-white rounded-2xl border p-6 shadow-sm space-y-5">
                        <h2 className="text-lg font-bold border-b pb-3">🦶 ألوان الفوتر</h2>
                        <div className="grid grid-cols-2 gap-5">
                            <ColorField label="لون خلفية الفوتر" value={footerBgColor} onChange={v => { setFooterBgColor(v); document.documentElement.style.setProperty('--footer-bg', v); }} />
                            <ColorField label="لون نص الفوتر" value={footerTextColor} onChange={v => { setFooterTextColor(v); document.documentElement.style.setProperty('--footer-text', v); }} />
                        </div>
                    </div>
                </div>
            )}

            {/* ════════════════ TAB 2: HOME SECTIONS ════════════════ */}
            {activeTab === "homepage" && (
                <div className="space-y-4">
                    <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-sm text-blue-700 font-medium">
                        💡 اسحب الأقسام لإعادة ترتيبها، أو استخدم الأسهم. اضغط &quot;تعديل&quot; للتحكم في محتوى كل قسم.
                    </div>

                    <div className="bg-white rounded-2xl border p-6 shadow-sm space-y-5">
                        <div className="flex items-center justify-between border-b pb-3">
                            <h2 className="text-lg font-bold">🔍 قائمة مجالات البحث (Homepage Hero)</h2>
                            <button
                                onClick={() => setSearchCategories([...searchCategories, ""])}
                                className="text-xs px-3 py-1.5 bg-green-50 text-green-600 rounded-lg font-bold hover:bg-green-100"
                            >
                                + إضافة مجال بحث
                            </button>
                        </div>
                        <p className="text-xs text-gray-400">هذه هي القائمة التي تظهر في منسدلة البحث في الهيرو بالصفحة الرئيسية. إذا كانت القائمة فارغة، سيتم إظهار جميع المجالات المضافة لكل الكورسات تلقائياً.</p>

                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                            {searchCategories.map((cat, idx) => (
                                <div key={idx} className="flex items-center gap-2 bg-gray-50 p-2 rounded-lg border group">
                                    <input
                                        type="text"
                                        value={cat}
                                        onChange={(e) => {
                                            const newCats = [...searchCategories];
                                            newCats[idx] = e.target.value;
                                            setSearchCategories(newCats);
                                        }}
                                        className="flex-1 bg-white border rounded px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-[var(--primary)]"
                                        placeholder="اسم المجال (مثال: الإدارة)"
                                    />
                                    <button
                                        onClick={() => setSearchCategories(searchCategories.filter((_, i) => i !== idx))}
                                        className="text-red-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity"
                                    >
                                        ✕
                                    </button>
                                </div>
                            ))}
                        </div>
                        {searchCategories.length === 0 && (
                            <div className="text-center py-4 border-2 border-dashed rounded-xl text-gray-400 text-sm">
                                القائمة فارغة حالياً - سيتم استخدام التدوير التلقائي للمجالات
                            </div>
                        )}
                    </div>

                    {sortedSections.map((section, index) => (
                        <SectionCard
                            key={section.id}
                            section={section}
                            index={index}
                            total={sortedSections.length}
                            onUpdate={updateSection}
                            onMove={moveSection}
                            linkedInstructors={section.id === "instructors" ? instructors : []}
                            onUpdateInstructor={handleUpdateInstructor}
                        />
                    ))}
                </div>
            )}

            {/* ════════════════ TAB 3: HEADER NAV ════════════════ */}
            {activeTab === "header" && (
                <div className="space-y-4">
                    <div className="bg-white rounded-2xl border p-6 shadow-sm space-y-4">
                        <div className="flex items-center justify-between border-b pb-3">
                            <h2 className="text-lg font-bold">روابط القائمة الرئيسية</h2>
                            <button
                                onClick={addNavLink}
                                className="px-4 py-2 bg-[var(--primary)] text-white rounded-lg font-bold text-sm hover:opacity-90 transition-opacity"
                            >
                                + إضافة رابط
                            </button>
                        </div>
                        <p className="text-sm text-gray-500">هذه الروابط تظهر في الهيدر (Desktop) والقائمة (Mobile) معاً.</p>
                        <div className="space-y-3">
                            {sortedNav.map((link, index) => (
                                <NavLinkEditor
                                    key={link.id}
                                    link={link}
                                    index={index}
                                    total={sortedNav.length}
                                    onUpdate={updateNavLink}
                                    onMove={moveNavLink}
                                    onDelete={deleteNavLink}
                                />
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* ════════════════ TAB 4: FOOTER ════════════════ */}
            {activeTab === "footer" && (
                <div className="space-y-6">
                    {/* Footer Text */}
                    <div className="bg-white rounded-2xl border p-6 shadow-sm space-y-4">
                        <h2 className="text-lg font-bold border-b pb-3">📝 نصوص الفوتر</h2>
                        <TextareaField label="وصف الأكاديمية" value={footerDescription} onChange={setFooterDescription} rows={4} placeholder="نص تعريفي يظهر في الفوتر..." />
                        <InputField label="نص الحقوق (Copyright)" value={copyrightText} onChange={setCopyrightText} placeholder="جميع الحقوق محفوظة © 2026" />
                    </div>

                    {/* Contact Info */}
                    <div className="bg-white rounded-2xl border p-6 shadow-sm space-y-4">
                        <h2 className="text-lg font-bold border-b pb-3">📞 معلومات التواصل</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <InputField label="رقم الهاتف 1" value={footerContact.phone1 || ""} onChange={v => setFooterContact(p => ({ ...p, phone1: v }))} placeholder="+20 100 000 0000" />
                            <InputField label="رقم الهاتف 2" value={footerContact.phone2 || ""} onChange={v => setFooterContact(p => ({ ...p, phone2: v }))} placeholder="+20 111 111 1111" />
                            <InputField label="البريد الإلكتروني" value={footerContact.email || ""} onChange={v => setFooterContact(p => ({ ...p, email: v }))} placeholder="info@example.com" type="email" />
                            <InputField label="واتساب" value={footerContact.whatsapp || ""} onChange={v => setFooterContact(p => ({ ...p, whatsapp: v }))} placeholder="+201000000000" />
                        </div>
                    </div>

                    {/* Social Links */}
                    <div className="bg-white rounded-2xl border p-6 shadow-sm space-y-4">
                        <h2 className="text-lg font-bold border-b pb-3">📱 روابط السوشيال ميديا</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <InputField label="فيسبوك" value={footerContact.facebook || ""} onChange={v => setFooterContact(p => ({ ...p, facebook: v }))} placeholder="https://facebook.com/..." />
                            <InputField label="إنستجرام" value={footerContact.instagram || ""} onChange={v => setFooterContact(p => ({ ...p, instagram: v }))} placeholder="https://instagram.com/..." />
                            <InputField label="لينكدإن" value={footerContact.linkedin || ""} onChange={v => setFooterContact(p => ({ ...p, linkedin: v }))} placeholder="https://linkedin.com/..." />
                            <InputField label="تويتر / X" value={footerContact.twitter || ""} onChange={v => setFooterContact(p => ({ ...p, twitter: v }))} placeholder="https://twitter.com/..." />
                            <InputField label="يوتيوب" value={footerContact.youtube || ""} onChange={v => setFooterContact(p => ({ ...p, youtube: v }))} placeholder="https://youtube.com/..." />
                        </div>
                    </div>

                    {/* App Links */}
                    <div className="bg-white rounded-2xl border p-6 shadow-sm space-y-4">
                        <h2 className="text-lg font-bold border-b pb-3">📲 روابط التطبيق</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <InputField label="Google Play" value={footerContact.playStoreLink || ""} onChange={v => setFooterContact(p => ({ ...p, playStoreLink: v }))} placeholder="https://play.google.com/..." />
                            <InputField label="App Store" value={footerContact.appStoreLink || ""} onChange={v => setFooterContact(p => ({ ...p, appStoreLink: v }))} placeholder="https://apps.apple.com/..." />
                        </div>
                    </div>

                    {/* Footer Quick Links */}
                    <div className="bg-white rounded-2xl border p-6 shadow-sm space-y-4">
                        <div className="flex items-center justify-between border-b pb-3">
                            <h2 className="text-lg font-bold">🔗 الروابط السريعة</h2>
                            <button onClick={addFooterLink} className="px-4 py-2 bg-[var(--primary)] text-white rounded-lg font-bold text-sm hover:opacity-90 transition-opacity">+ إضافة رابط</button>
                        </div>
                        <div className="space-y-2">
                            {sortedFooterLinks.map((link, index) => (
                                <FooterLinkEditor
                                    key={link.id}
                                    link={link}
                                    index={index}
                                    total={sortedFooterLinks.length}
                                    onUpdate={updateFooterLink}
                                    onMove={moveFooterLink}
                                    onDelete={deleteFooterLink}
                                />
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* ════════════════ TAB 5: CONTACT US ════════════════ */}
            {activeTab === "contactus" && (
                <div className="space-y-6">
                    <div className="bg-white rounded-2xl border p-6 shadow-sm space-y-4">
                        <div className="flex items-center justify-between border-b pb-3">
                            <h2 className="text-lg font-bold">💬 زر واتساب العائم</h2>
                            <Toggle checked={showWhatsAppButton} onChange={v => setShowWhatsAppButton(v)} />
                        </div>
                        <p className="text-sm text-gray-500">هذا الزر يظهر في جميع صفحات الموقع العامة ليسهل على المستخدمين التواصل معك.</p>
                        <InputField
                            label="رقم الواتساب"
                            value={whatsAppNumber}
                            onChange={v => setWhatsAppNumber(v)}
                            placeholder="201234567890"
                            hint="اكتب الرقم مع مفتاح الدولة بدون أصفار أو علامة + (مثال: 201234567890)"
                        />
                    </div>

                    <div className="bg-white rounded-2xl border p-6 shadow-sm space-y-4">
                        <h2 className="text-lg font-bold border-b pb-3">📝 نصوص الصفحة</h2>
                        <InputField label="العنوان الرئيسي" value={contactPage.title} onChange={v => setContactPage(p => ({ ...p, title: v }))} placeholder="اتصل بنا" />
                        <TextareaField label="العنوان الفرعي" value={contactPage.subtitle} onChange={v => setContactPage(p => ({ ...p, subtitle: v }))} rows={3} placeholder="نحن هنا لمساعدتك..." />
                    </div>

                    <div className="bg-white rounded-2xl border p-6 shadow-sm space-y-4">
                        <div className="flex items-center justify-between border-b pb-3">
                            <h2 className="text-lg font-bold">📞 أرقام الهاتف</h2>
                            <button onClick={() => setContactPage(p => ({ ...p, phones: [...p.phones, ""] }))} className="px-3 py-1 bg-green-50 text-green-600 rounded-lg text-xs font-bold hover:bg-green-100">+ إضافة هاتف</button>
                        </div>
                        <div className="space-y-3">
                            {contactPage.phones.map((phone, i) => (
                                <div key={i} className="flex gap-2">
                                    <input type="text" value={phone} onChange={e => {
                                        const newPhones = [...contactPage.phones]; newPhones[i] = e.target.value;
                                        setContactPage(p => ({ ...p, phones: newPhones }));
                                    }} className="flex-1 px-3 py-2 border rounded-lg text-sm bg-gray-50/50" dir="ltr" />
                                    <button onClick={() => setContactPage(p => ({ ...p, phones: p.phones.filter((_, idx) => idx !== i) }))} className="text-red-400 hover:text-red-600">✕</button>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl border p-6 shadow-sm space-y-4">
                        <div className="flex items-center justify-between border-b pb-3">
                            <h2 className="text-lg font-bold">📧 البريد الإلكتروني</h2>
                            <button onClick={() => setContactPage(p => ({ ...p, emails: [...p.emails, ""] }))} className="px-3 py-1 bg-green-50 text-green-600 rounded-lg text-xs font-bold hover:bg-green-100">+ إضافة بريد</button>
                        </div>
                        <div className="space-y-3">
                            {contactPage.emails.map((email, i) => (
                                <div key={i} className="flex gap-2">
                                    <input type="email" value={email} onChange={e => {
                                        const newEmails = [...contactPage.emails]; newEmails[i] = e.target.value;
                                        setContactPage(p => ({ ...p, emails: newEmails }));
                                    }} className="flex-1 px-3 py-2 border rounded-lg text-sm bg-gray-50/50" dir="ltr" />
                                    <button onClick={() => setContactPage(p => ({ ...p, emails: p.emails.filter((_, idx) => idx !== i) }))} className="text-red-400 hover:text-red-600">✕</button>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl border p-6 shadow-sm space-y-4">
                        <h2 className="text-lg font-bold border-b pb-3">📍 العنوان وساعات العمل</h2>
                        <TextareaField label="العنوان" value={contactPage.address} onChange={v => setContactPage(p => ({ ...p, address: v }))} rows={2} placeholder="المقر الرئيسي..." />
                        <TextareaField label="ساعات العمل" value={contactPage.workingHours} onChange={v => setContactPage(p => ({ ...p, workingHours: v }))} rows={2} placeholder="الأحد - الخميس..." />
                    </div>

                    <div className="bg-white rounded-2xl border p-6 shadow-sm space-y-4">
                        <h2 className="text-lg font-bold border-b pb-3">🗺️ خريطة الموقع (Google Maps Iframe)</h2>
                        <TextareaField label="كود الـ Iframe" value={contactPage.mapIframe} onChange={v => setContactPage(p => ({ ...p, mapIframe: v }))} rows={4} placeholder="<iframe src='...'></iframe>" />
                        <p className="text-xs text-gray-400 mt-1">انسخ كود المشاركة من خرائط جوجل والصقه هنا</p>
                        {contactPage.mapIframe && (
                            <div className="mt-4 border rounded-xl overflow-hidden aspect-video" dangerouslySetInnerHTML={{ __html: contactPage.mapIframe }}></div>
                        )}
                    </div>
                </div>
            )}

            {/* Bottom Save Button */}
            <div className="flex justify-end pb-8">
                <button
                    onClick={handleSave}
                    disabled={isSaving}
                    className="px-10 py-3 rounded-xl text-white font-bold text-sm shadow-lg focus:outline-none disabled:opacity-50 transition-all hover:scale-105 active:scale-95"
                    style={{ backgroundColor: "var(--primary)" }}
                >
                    {isSaving ? "⏳ جاري الحفظ..." : "💾 حفظ جميع التغييرات"}
                </button>
            </div>
        </div>
    );
}
