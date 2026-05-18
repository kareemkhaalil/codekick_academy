"use client";

import { useState } from "react";
import { Plus, Trash2, ArrowUp, ArrowDown, Image as ImageIcon, Type, Layout, MousePointerClick, Star, GraduationCap } from "lucide-react";
import { Course } from "@/lib/api";
import { Package } from "@/lib/packages_api";

export type LandingBlockType = 'hero' | 'features' | 'text_image' | 'cta' | 'courses' | 'packages' | 'hybrid_info' | 'marquee' | 'stats' | 'faq';

export type LandingBlock = {
    id: string;
    type: LandingBlockType;
    data: any;
};

const DEFAULT_BLOCKS: Record<LandingBlockType, any> = {
    hero: {
        badge: "جديد",
        title: "تبدأ من هنا رحلة طفلك نحو التعلم",
        subtitle: "منصة CodeKick Academy تجمع بين البرمجة، اللغة الإنجليزية، الرياضة، والتدريب النفسي...",
        ctaText: "اكتشف كورساتنا",
        ctaLink: "/courses",
        secondaryCtaText: "تواصل معنا",
        secondaryCtaLink: "/contact",
        statsText: "انضم لأكثر من 5000 طالب سعيد",
        heroImage: "",
        floatingBadge: { topText: "إكمال المستوى", bottomText: "البرمجة للمبتدئين" }
    },
    features: {
        title: "مميزاتنا الأساسية",
        subtitle: "ما نتميز به عن غيرنا",
        items: [
            { icon: "Star", title: "ميزة 1", description: "وصف الميزة الأولى" },
            { icon: "Star", title: "ميزة 2", description: "وصف الميزة الثانية" },
        ]
    },
    text_image: {
        title: "نص وصورة توضيحية",
        description: "شرح تفصيلي للمحتوى...",
        imageUrl: "",
        imageAlign: "left"
    },
    cta: {
        title: "هل أنت مستعد للبدء؟",
        subtitle: "انضم إلينا اليوم وغير مستقبلك",
        ctaText: "انضم الآن",
        ctaLink: "/signup",
        bgColor: "#194685",
        textColor: "#ffffff"
    },
    courses: {
        title: "أحدث دوراتنا",
        subtitle: "استكشف أفضل الكورسات المختارة لك",
        courseIds: []
    },
    packages: {
        title: "أحدث الباقات",
        subtitle: "استكشف الباقات الشاملة للتوفير",
        packageIds: []
    },
    hybrid_info: {
        badge: "عن الأكاديمية",
        title: "ليه تختار CodeKick Academy لطفلك؟",
        description: "نحن نوفر بيئة تعليمية متكاملة تجمع بين العلم والمتعة...",
        image1: "",
        stats: [
            { value: "+5000", label: "طفل سعيد", description: "استمتعوا معنا برحلة تعليم ممتعة وغنية" },
            { value: "+25", label: "برنامج تعليمي", description: "برامج متنوعة تشمل البرمجة والمهارات الحياتية" }
        ],
        ctaText: "ابدأ الآن مجاناً",
        ctaLink: "/signup"
    },
    marquee: {
        items: ["مهارات التواصل", "البرمجة والابتكار", "الرياضيات الممتعة", "تطوير الذات للأطفال"]
    },
    stats: {
        badge: "إنجازات أكاديميتنا",
        title: "رحلة نجاح ممتدة... نتائج نفتخر بها",
        items: [
            { value: "+5,000", label: "طفل وزيادة في نجاحنا" },
            { value: "+120", label: "مشروع تم تطويره بنجاح" }
        ]
    },
    faq: {
        badge: "كل ما تحتاج معرفته",
        title: "إجابات لأكثر الأسئلة الشائعة حول CodeKick Academy",
        subtitle: "جمعنا لك أهم الأسئلة التي تصلنا يومياً من أولياء الأمور مع إجابات واضحة...",
        items: [
            { question: "هل المحتوى مناسب لجميع المستويات؟", answer: "نعم، لدينا مستويات متعددة تبدأ من المبتدئين تماماً..." }
        ]
    }
};

const BLOCK_LABELS: Record<LandingBlockType, string> = {
    hero: "قسم الهيرو (الواجهة)",
    features: "المميزات",
    text_image: "نص وصورة",
    cta: "دعوة للإجراء (CTA)",
    courses: "مجموعة دورات",
    packages: "مجموعة باقات",
    hybrid_info: "قسم المعلومات الهجين (4 صور)",
    marquee: "شريط متحرك (Marquee)",
    stats: "قسم الإحصائيات (Slate)",
    faq: "الأسئلة الشائعة (Accordion)"
};

export default function LandingPageBuilderAdmin({
    blocks = [],
    onChange,
    courses = [],
    packages = []
}: {
    blocks: LandingBlock[];
    onChange: (blocks: LandingBlock[]) => void;
    courses: Course[];
    packages?: Package[];
}) {

    const addBlock = (type: LandingBlockType) => {
        const newBlock: LandingBlock = {
            id: Math.random().toString(36).substring(7),
            type,
            data: JSON.parse(JSON.stringify(DEFAULT_BLOCKS[type]))
        };
        onChange([...blocks, newBlock]);
    };

    const updateBlock = (index: number, data: any) => {
        const newBlocks = [...blocks];
        newBlocks[index].data = { ...newBlocks[index].data, ...data };
        onChange(newBlocks);
    };

    const removeBlock = (index: number) => {
        const newBlocks = [...blocks];
        newBlocks.splice(index, 1);
        onChange(newBlocks);
    };

    const moveBlock = (index: number, direction: 'up' | 'down') => {
        if (direction === 'up' && index === 0) return;
        if (direction === 'down' && index === blocks.length - 1) return;

        const newBlocks = [...blocks];
        const swapIndex = direction === 'up' ? index - 1 : index + 1;
        [newBlocks[index], newBlocks[swapIndex]] = [newBlocks[swapIndex], newBlocks[index]];
        onChange(newBlocks);
    };

    const renderHeroEditor = (block: LandingBlock, index: number) => {
        if (!block.data) return <div className="p-4 text-red-500">بيانات القسم غير متوفرة</div>;
        return (
            <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <div className="col-span-2">
                        <label className="block text-xs font-bold text-gray-600 mb-1">Badge (نص صغير فوق العنوان)</label>
                        <input type="text" value={block.data.badge} onChange={e => updateBlock(index, { badge: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" />
                    </div>
                    <div className="col-span-2">
                        <label className="block text-xs font-bold text-gray-600 mb-1">العنوان الرئيسي</label>
                        <input type="text" value={block.data.title} onChange={e => updateBlock(index, { title: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" />
                    </div>
                    <div className="col-span-2">
                        <label className="block text-xs font-bold text-gray-600 mb-1">النص الفرعي</label>
                        <textarea value={block.data.subtitle} onChange={e => updateBlock(index, { subtitle: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm h-20" />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-gray-600 mb-1">نص الزر الأول</label>
                        <input type="text" value={block.data.ctaText} onChange={e => updateBlock(index, { ctaText: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-gray-600 mb-1">رابط الزر الأول</label>
                        <input type="text" value={block.data.ctaLink} onChange={e => updateBlock(index, { ctaLink: e.target.value })} dir="ltr" className="w-full px-3 py-2 border rounded-lg text-sm text-left" />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-gray-600 mb-1">نص الزر الثاني (اختياري)</label>
                        <input type="text" value={block.data.secondaryCtaText} onChange={e => updateBlock(index, { secondaryCtaText: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-gray-600 mb-1">رابط الزر الثاني</label>
                        <input type="text" value={block.data.secondaryCtaLink} onChange={e => updateBlock(index, { secondaryCtaLink: e.target.value })} dir="ltr" className="w-full px-3 py-2 border rounded-lg text-sm text-left" />
                    </div>
                    <div className="col-span-2">
                        <label className="block text-xs font-bold text-gray-600 mb-1">نص الإحصائيات (تحت الصور المصغرة)</label>
                        <input type="text" value={block.data.statsText} onChange={e => updateBlock(index, { statsText: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" />
                    </div>
                    <div className="col-span-2">
                        <label className="block text-xs font-bold text-gray-600 mb-1">رابط صورة الهيرو الرئيسية</label>
                        <input type="text" value={block.data.heroImage} onChange={e => updateBlock(index, { heroImage: e.target.value })} dir="ltr" className="w-full px-3 py-2 border rounded-lg text-sm text-left" />
                    </div>
                    <div className="col-span-2 border-t pt-2">
                        <label className="block text-xs font-bold text-blue-600 mb-1">Badge عائم (على الصورة)</label>
                        <div className="grid grid-cols-2 gap-2">
                            <input type="text" value={block.data.floatingBadge?.topText} onChange={e => updateBlock(index, { floatingBadge: { ...block.data.floatingBadge, topText: e.target.value } })} className="px-3 py-2 border rounded-lg text-xs" placeholder="النص الصغير" />
                            <input type="text" value={block.data.floatingBadge?.bottomText} onChange={e => updateBlock(index, { floatingBadge: { ...block.data.floatingBadge, bottomText: e.target.value } })} className="px-3 py-2 border rounded-lg text-xs" placeholder="النص الكبير" />
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    const renderTextImgEditor = (block: LandingBlock, index: number) => {
        if (!block.data) return <div className="p-4 text-red-500">بيانات القسم غير متوفرة</div>;
        return (
            <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <div className="col-span-2">
                        <label className="block text-xs font-bold text-gray-600 mb-1">العنوان</label>
                        <input type="text" value={block.data.title} onChange={e => updateBlock(index, { title: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" />
                    </div>
                    <div className="col-span-2">
                        <label className="block text-xs font-bold text-gray-600 mb-1">الوصف (يمكن كتابة HTML)</label>
                        <textarea value={block.data.description} onChange={e => updateBlock(index, { description: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm h-24" />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-gray-600 mb-1">رابط الصورة الخارجية</label>
                        <input type="text" value={block.data.imageUrl} onChange={e => updateBlock(index, { imageUrl: e.target.value })} dir="ltr" className="w-full px-3 py-2 border rounded-lg text-sm text-left" placeholder="https://..." />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-gray-600 mb-1">محاذاة الصورة</label>
                        <select value={block.data.imageAlign} onChange={e => updateBlock(index, { imageAlign: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm">
                            <option value="left">الصورة على اليسار (والنص يميناً)</option>
                            <option value="right">الصورة على اليمين (والنص يساراً)</option>
                        </select>
                    </div>
                </div>
            </div>
        );
    };

    const renderCtaEditor = (block: LandingBlock, index: number) => {
        if (!block.data) return <div className="p-4 text-red-500">بيانات القسم غير متوفرة</div>;
        return (
            <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <div className="col-span-2">
                        <label className="block text-xs font-bold text-gray-600 mb-1">العنوان الرئيسي</label>
                        <input type="text" value={block.data.title} onChange={e => updateBlock(index, { title: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" />
                    </div>
                    <div className="col-span-2">
                        <label className="block text-xs font-bold text-gray-600 mb-1">النص أو الوصف الفرعي</label>
                        <input type="text" value={block.data.subtitle} onChange={e => updateBlock(index, { subtitle: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-gray-600 mb-1">نص الزر</label>
                        <input type="text" value={block.data.ctaText} onChange={e => updateBlock(index, { ctaText: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-gray-600 mb-1">رابط الزر</label>
                        <input type="text" value={block.data.ctaLink} onChange={e => updateBlock(index, { ctaLink: e.target.value })} dir="ltr" className="w-full px-3 py-2 border rounded-lg text-sm text-left" />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-gray-600 mb-1">لون الخلفية</label>
                        <div className="flex gap-2">
                            <input type="color" value={block.data.bgColor} onChange={e => updateBlock(index, { bgColor: e.target.value })} className="w-8 h-8 rounded border-0 p-0" />
                            <input type="text" value={block.data.bgColor} onChange={e => updateBlock(index, { bgColor: e.target.value })} dir="ltr" className="flex-1 px-3 py-1 border rounded text-xs" />
                        </div>
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-gray-600 mb-1">لون النص</label>
                        <div className="flex gap-2">
                            <input type="color" value={block.data.textColor} onChange={e => updateBlock(index, { textColor: e.target.value })} className="w-8 h-8 rounded border-0 p-0" />
                            <input type="text" value={block.data.textColor} onChange={e => updateBlock(index, { textColor: e.target.value })} dir="ltr" className="flex-1 px-3 py-1 border rounded text-xs" />
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    const renderFeaturesEditor = (block: LandingBlock, index: number) => {
        if (!block.data) return <div className="p-4 text-red-500">بيانات القسم غير متوفرة</div>;
        return (
            <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs font-bold text-gray-600 mb-1">عنوان القسم</label>
                        <input type="text" value={block.data.title} onChange={e => updateBlock(index, { title: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-gray-600 mb-1">الوصف الفرعي</label>
                        <input type="text" value={block.data.subtitle} onChange={e => updateBlock(index, { subtitle: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" />
                    </div>
                </div>

                <div className="space-y-3 mt-4">
                    <label className="block text-sm font-bold text-gray-800">العناصر (المميزات)</label>
                    {(block.data.items || []).map((item: any, i: number) => (
                        <div key={i} className="flex gap-2 items-start bg-gray-50 p-3 rounded-lg border border-gray-200">
                            <div className="flex-1 space-y-2">
                                <input type="text" value={item.title} onChange={e => {
                                    const newItems = [...block.data.items];
                                    newItems[i].title = e.target.value;
                                    updateBlock(index, { items: newItems });
                                }} className="w-full px-2 py-1 text-sm border rounded" placeholder="عنوان الميزة" />
                                <input type="text" value={item.description} onChange={e => {
                                    const newItems = [...block.data.items];
                                    newItems[i].description = e.target.value;
                                    updateBlock(index, { items: newItems });
                                }} className="w-full px-2 py-1 text-sm border rounded" placeholder="شرح الميزة" />
                            </div>
                            <button onClick={() => {
                                const newItems = [...block.data.items];
                                newItems.splice(i, 1);
                                updateBlock(index, { items: newItems });
                            }} className="p-2 text-red-500 hover:bg-red-50 rounded">
                                <Trash2 className="w-4 h-4" />
                            </button>
                        </div>
                    ))}
                    <button
                        onClick={() => {
                            const newItems = [...(block.data.items || []), { icon: 'Star', title: 'ميزة جديدة', description: 'توضيح...' }];
                            updateBlock(index, { items: newItems });
                        }}
                        className="text-sm font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1"
                    >
                        <Plus className="w-4 h-4" /> إضافة ميزة أخرى
                    </button>
                </div>
            </div>
        );
    };

    const renderCoursesEditor = (block: LandingBlock, index: number) => {
        if (!block.data) return <div className="p-4 text-red-500">بيانات القسم غير متوفرة</div>;
        const toggleCourse = (cId: string) => {
            const current = block.data.courseIds || [];
            const newIds = current.includes(cId) ? current.filter((id: string) => id !== cId) : [...current, cId];
            updateBlock(index, { courseIds: newIds });
        };
        return (
            <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs font-bold text-gray-600 mb-1">عنوان القسم</label>
                        <input type="text" value={block.data.title} onChange={e => updateBlock(index, { title: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-gray-600 mb-1">النص الفرعي</label>
                        <input type="text" value={block.data.subtitle} onChange={e => updateBlock(index, { subtitle: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" />
                    </div>
                </div>
                <div className="mt-4 border-t pt-4">
                    <label className="block text-xs font-bold text-gray-600 mb-2">اختر الدورات لعرضها في هذا القسم ({(block.data.courseIds || []).length} مختارة)</label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto p-2 border rounded-lg bg-gray-50">
                        {courses.map(course => (
                            <label key={course.id} className="flex items-center gap-2 p-2 bg-white rounded border hover:border-blue-300 cursor-pointer">
                                <input type="checkbox" checked={(block.data.courseIds || []).includes(course.id)} onChange={() => toggleCourse(course.id)} className="w-4 h-4" />
                                <span className="text-sm truncate flex-1">{course.title}</span>
                            </label>
                        ))}
                    </div>
                </div>
            </div>
        );
    };

    const renderPackagesEditor = (block: LandingBlock, index: number) => {
        if (!block.data) return <div className="p-4 text-red-500">بيانات القسم غير متوفرة</div>;
        const togglePackage = (pId: string) => {
            const current = block.data.packageIds || [];
            const newIds = current.includes(pId) ? current.filter((id: string) => id !== pId) : [...current, pId];
            updateBlock(index, { packageIds: newIds });
        };

        const pList = packages || [];

        return (
            <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs font-bold text-gray-600 mb-1">عنوان القسم</label>
                        <input type="text" value={block.data.title} onChange={e => updateBlock(index, { title: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-gray-600 mb-1">النص الفرعي</label>
                        <input type="text" value={block.data.subtitle} onChange={e => updateBlock(index, { subtitle: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" />
                    </div>
                </div>
                <div className="mt-4 border-t pt-4">
                    <label className="block text-xs font-bold text-gray-600 mb-2">اختر الباقات لعرضها في هذا القسم ({(block.data.packageIds || []).length} مختارة)</label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto p-2 border rounded-lg bg-gray-50">
                        {pList.length === 0 && <div className="text-sm text-gray-500 p-2">لا توجد باقات متاحة.</div>}
                        {pList.map(pkg => (
                            <label key={pkg.id} className="flex items-center gap-2 p-2 bg-white rounded border hover:border-blue-300 cursor-pointer">
                                <input type="checkbox" checked={(block.data.packageIds || []).includes(pkg.id)} onChange={() => togglePackage(pkg.id)} className="w-4 h-4" />
                                <span className="text-sm truncate flex-1">{pkg.title}</span>
                            </label>
                        ))}
                    </div>
                </div>
            </div>
        );
    };

    const renderHybridInfoEditor = (block: LandingBlock, index: number) => {
        if (!block.data) return <div className="p-4 text-red-500">بيانات القسم غير متوفرة</div>;
        return (
            <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs font-bold text-gray-600 mb-1">شارة القسم (Badge)</label>
                        <input type="text" value={block.data.badge} onChange={e => updateBlock(index, { badge: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-gray-600 mb-1">العنوان</label>
                        <input type="text" value={block.data.title} onChange={e => updateBlock(index, { title: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" />
                    </div>
                    <div className="col-span-2">
                        <label className="block text-xs font-bold text-gray-600 mb-1">الوصف (يمكن كتابة HTML)</label>
                        <textarea value={block.data.description} onChange={e => updateBlock(index, { description: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm h-24" />
                    </div>
                    <div className="col-span-2">
                        <label className="block text-xs font-bold text-gray-600 mb-2">النقاط (Bullet Points)</label>
                        <div className="space-y-2">
                            {(block.data.points || []).map((point: string, pi: number) => (
                                <div key={pi} className="flex gap-2">
                                    <input type="text" value={point} onChange={e => {
                                        const newPoints = [...block.data.points];
                                        newPoints[pi] = e.target.value;
                                        updateBlock(index, { points: newPoints });
                                    }} className="flex-1 px-3 py-1 border rounded text-sm" />
                                    <button onClick={() => {
                                        const newPoints = block.data.points.filter((_: any, i: number) => i !== pi);
                                        updateBlock(index, { points: newPoints });
                                    }} className="text-red-500 p-1"><Trash2 className="w-4 h-4" /></button>
                                </div>
                            ))}
                            <button onClick={() => {
                                const newPoints = [...(block.data.points || []), "نقطة جديدة"];
                                updateBlock(index, { points: newPoints });
                            }} className="text-xs font-bold text-blue-600 flex items-center gap-1"><Plus className="w-3 h-3" /> إضافة نقطة</button>
                        </div>
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-gray-600 mb-1">الصورة 1 (الرئيسية)</label>
                        <input type="text" value={block.data.image1} onChange={e => updateBlock(index, { image1: e.target.value })} dir="ltr" className="w-full px-3 py-2 border rounded-lg text-sm text-left" />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-gray-600 mb-1">الصورة 2 (علوية يمنى)</label>
                        <input type="text" value={block.data.image2} onChange={e => updateBlock(index, { image2: e.target.value })} dir="ltr" className="w-full px-3 py-2 border rounded-lg text-sm text-left" />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-gray-600 mb-1">الصورة 3 (سفلية يسرى)</label>
                        <input type="text" value={block.data.image3} onChange={e => updateBlock(index, { image3: e.target.value })} dir="ltr" className="w-full px-3 py-2 border rounded-lg text-sm text-left" />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-gray-600 mb-1">الصورة 4 (صغيرة عائمة)</label>
                        <input type="text" value={block.data.image4} onChange={e => updateBlock(index, { image4: e.target.value })} dir="ltr" className="w-full px-3 py-2 border rounded-lg text-sm text-left" />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-gray-600 mb-1">نص الزر</label>
                        <input type="text" value={block.data.ctaText} onChange={e => updateBlock(index, { ctaText: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-gray-600 mb-1">رابط الزر</label>
                        <input type="text" value={block.data.ctaLink} onChange={e => updateBlock(index, { ctaLink: e.target.value })} dir="ltr" className="w-full px-3 py-2 border rounded-lg text-sm text-left" />
                    </div>
                </div>
            </div>
        );
    };

    const renderMarqueeEditor = (block: LandingBlock, index: number) => {
        if (!block.data) return null;
        return (
            <div className="space-y-4">
                <label className="block text-xs font-bold text-gray-600 mb-1">العناصر المتحركة (افصل بينها بفاصلة)</label>
                <textarea
                    value={(block.data.items || []).join(', ')}
                    onChange={e => updateBlock(index, { items: e.target.value.split(',').map(s => s.trim()) })}
                    className="w-full px-3 py-2 border rounded-lg text-sm h-24"
                />
            </div>
        );
    };

    const renderStatsSectionEditor = (block: LandingBlock, index: number) => {
        if (!block.data) return null;
        return (
            <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs font-bold text-gray-600 mb-1">شارة القسم</label>
                        <input type="text" value={block.data.badge} onChange={e => updateBlock(index, { badge: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-gray-600 mb-1">العنوان</label>
                        <input type="text" value={block.data.title} onChange={e => updateBlock(index, { title: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" />
                    </div>
                </div>
                <div className="space-y-3">
                    <label className="block text-sm font-bold text-gray-800">بيانات الإحصائيات</label>
                    {(block.data.items || []).map((item: any, i: number) => (
                        <div key={i} className="flex gap-2 items-start bg-gray-50 p-3 rounded-lg border">
                            <input type="text" value={item.value} onChange={e => {
                                const newItems = [...block.data.items];
                                newItems[i].value = e.target.value;
                                updateBlock(index, { items: newItems });
                            }} className="w-24 px-2 py-1 text-sm border rounded" placeholder="القيمة" />
                            <input type="text" value={item.label} onChange={e => {
                                const newItems = [...block.data.items];
                                newItems[i].label = e.target.value;
                                updateBlock(index, { items: newItems });
                            }} className="flex-1 px-2 py-1 text-sm border rounded" placeholder="الوصف" />
                            <button onClick={() => {
                                const newItems = block.data.items.filter((_: any, idx: number) => idx !== i);
                                updateBlock(index, { items: newItems });
                            }} className="text-red-500"><Trash2 className="w-4 h-4" /></button>
                        </div>
                    ))}
                    <button onClick={() => updateBlock(index, { items: [...(block.data.items || []), { value: '0', label: 'إحصائية جديدة' }] })} className="text-sm font-bold text-blue-600 flex items-center gap-1"><Plus className="w-4 h-4" /> إضافة</button>
                </div>
            </div>
        );
    };

    const renderFaqEditor = (block: LandingBlock, index: number) => {
        if (!block.data) return null;
        return (
            <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <div className="col-span-2">
                        <label className="block text-xs font-bold text-gray-600 mb-1">العنوان</label>
                        <input type="text" value={block.data.title} onChange={e => updateBlock(index, { title: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" />
                    </div>
                    <div className="col-span-2">
                        <label className="block text-xs font-bold text-gray-600 mb-1">النص الفرعي</label>
                        <textarea value={block.data.subtitle} onChange={e => updateBlock(index, { subtitle: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm h-20" />
                    </div>
                </div>
                <div className="space-y-3">
                    <label className="block text-sm font-bold text-gray-800">الأسئلة</label>
                    {(block.data.items || []).map((item: any, i: number) => (
                        <div key={i} className="space-y-2 bg-gray-50 p-3 rounded-lg border">
                            <div className="flex justify-between">
                                <span className="text-xs font-bold">سؤال {i + 1}</span>
                                <button onClick={() => {
                                    const newItems = block.data.items.filter((_: any, idx: number) => idx !== i);
                                    updateBlock(index, { items: newItems });
                                }} className="text-red-500"><Trash2 className="w-4 h-4" /></button>
                            </div>
                            <input type="text" value={item.question} onChange={e => {
                                const newItems = [...block.data.items];
                                newItems[i].question = e.target.value;
                                updateBlock(index, { items: newItems });
                            }} className="w-full px-2 py-1 text-sm border rounded" placeholder="السؤال" />
                            <textarea value={item.answer} onChange={e => {
                                const newItems = [...block.data.items];
                                newItems[i].answer = e.target.value;
                                updateBlock(index, { items: newItems });
                            }} className="w-full px-2 py-1 text-sm border rounded h-16" placeholder="الإجابة" />
                        </div>
                    ))}
                    <button onClick={() => updateBlock(index, { items: [...(block.data.items || []), { question: 'سؤال جديد؟', answer: 'الإجابة هنا...' }] })} className="text-sm font-bold text-blue-600 flex items-center gap-1"><Plus className="w-4 h-4" /> إضافة سؤال</button>
                </div>
            </div>
        );
    };

    const getBlockRenderer = (type: LandingBlockType) => {
        switch (type) {
            case 'hero': return renderHeroEditor;
            case 'text_image': return renderTextImgEditor;
            case 'hybrid_info': return renderHybridInfoEditor;
            case 'cta': return renderCtaEditor;
            case 'features': return renderFeaturesEditor;
            case 'courses': return renderCoursesEditor;
            case 'packages': return renderPackagesEditor;
            case 'marquee': return renderMarqueeEditor;
            case 'stats': return renderStatsSectionEditor;
            case 'faq': return renderFaqEditor;
            default: return () => <div>محرر غير متوفر لهذا القسم</div>;
        }
    };

    return (
        <div className="space-y-6">
            {/* Header / Add Block row */}
            <div className="flex flex-wrap items-center gap-2 mb-6 pb-6 border-b border-gray-200">
                <span className="text-sm font-bold text-gray-700 ml-2">إضافة قسم:</span>
                <button onClick={() => addBlock('hero')} className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 rounded-lg text-sm font-bold transition-colors"><Layout className="w-4 h-4" /> هيرو</button>
                <button onClick={() => addBlock('features')} className="flex items-center gap-1.5 px-3 py-1.5 bg-purple-50 text-purple-700 border border-purple-200 hover:bg-purple-100 rounded-lg text-sm font-bold transition-colors"><Star className="w-4 h-4" /> مميزات</button>
                <button onClick={() => addBlock('text_image')} className="flex items-center gap-1.5 px-3 py-1.5 bg-green-50 text-green-700 border border-green-200 hover:bg-green-100 rounded-lg text-sm font-bold transition-colors"><ImageIcon className="w-4 h-4" /> نص وصورة</button>
                <button onClick={() => addBlock('courses')} className="flex items-center gap-1.5 px-3 py-1.5 bg-orange-50 text-orange-700 border border-orange-200 hover:bg-orange-100 rounded-lg text-sm font-bold transition-colors"><GraduationCap className="w-4 h-4" /> دورات</button>
                <button onClick={() => addBlock('packages')} className="flex items-center gap-1.5 px-3 py-1.5 bg-cyan-50 text-cyan-700 border border-cyan-200 hover:bg-cyan-100 rounded-lg text-sm font-bold transition-colors"><Layout className="w-4 h-4" /> باقات</button>
                <button onClick={() => addBlock('hybrid_info')} className="flex items-center gap-1.5 px-3 py-1.5 bg-pink-50 text-pink-700 border border-pink-200 hover:bg-pink-100 rounded-lg text-sm font-bold transition-colors"><Layout className="w-4 h-4" /> هجين (4 صور)</button>
                <button onClick={() => addBlock('marquee')} className="flex items-center gap-1.5 px-3 py-1.5 bg-yellow-50 text-yellow-700 border border-yellow-200 hover:bg-yellow-100 rounded-lg text-sm font-bold transition-colors"><Layout className="w-4 h-4" /> شريط متحرك</button>
                <button onClick={() => addBlock('stats')} className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 text-slate-700 border border-slate-200 hover:bg-slate-200 rounded-lg text-sm font-bold transition-colors"><Star className="w-4 h-4" /> إحصائيات</button>
                <button onClick={() => addBlock('faq')} className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-50 text-gray-700 border border-gray-200 hover:bg-gray-100 rounded-lg text-sm font-bold transition-colors"><Plus className="w-4 h-4" /> أسئلة شائعة</button>
                <button onClick={() => addBlock('cta')} className="flex items-center gap-1.5 px-3 py-1.5 bg-red-50 text-red-700 border border-red-200 hover:bg-red-100 rounded-lg text-sm font-bold transition-colors"><MousePointerClick className="w-4 h-4" /> دعوة للحجز</button>
            </div>

            {/* Blocks List */}
            {blocks.length === 0 ? (
                <div className="text-center py-10 bg-gray-50 border border-dashed border-gray-200 rounded-xl">
                    <p className="text-gray-500 font-bold mb-2">لا يوجد أي أقسام في الصفحة حالياً.</p>
                    <p className="text-sm text-gray-400">اختر من الأقسام بالأعلى للبدء في بناء صفحة الهبوط الخاصة بك.</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {blocks.map((block, index) => (
                        <div key={block.id} className="border border-gray-200 rounded-xl bg-white shadow-sm overflow-hidden animate-in slide-in-from-bottom-2">
                            {/* Block Header */}
                            <div className="flex items-center justify-between px-4 py-3 bg-gray-50 border-b border-gray-200">
                                <div className="flex items-center gap-2">
                                    <span className="bg-gray-200 text-gray-600 font-bold text-xs w-6 h-6 flex items-center justify-center rounded-full">{index + 1}</span>
                                    <h4 className="font-black text-gray-800">{BLOCK_LABELS[block.type]}</h4>
                                </div>
                                <div className="flex items-center bg-white rounded-lg border border-gray-200 p-0.5">
                                    <button onClick={() => moveBlock(index, 'up')} disabled={index === 0} className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded disabled:opacity-30"><ArrowUp className="w-4 h-4" /></button>
                                    <div className="w-px h-4 bg-gray-200 mx-0.5"></div>
                                    <button onClick={() => moveBlock(index, 'down')} disabled={index === blocks.length - 1} className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded disabled:opacity-30"><ArrowDown className="w-4 h-4" /></button>
                                    <div className="w-px h-4 bg-gray-200 mx-0.5"></div>
                                    <button onClick={() => removeBlock(index)} className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded"><Trash2 className="w-4 h-4" /></button>
                                </div>
                            </div>

                            {/* Block Editor Content */}
                            <div className="p-4 bg-white">
                                {getBlockRenderer(block.type)(block, index)}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
