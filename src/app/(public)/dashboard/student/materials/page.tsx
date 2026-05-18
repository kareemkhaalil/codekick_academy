'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { getActivePackageEnrollment, getMaterials, Material } from '@/lib/packages_api';
import { BookOpen, Link as LinkIcon, FileText, Video, ExternalLink, Search, Package as PackageIcon } from 'lucide-react';
import Link from 'next/link';

const TYPE_CONFIG: Record<string, { icon: React.ReactNode; label: string; color: string }> = {
    link: { icon: <LinkIcon className="w-4 h-4" />, label: 'روابط', color: 'bg-blue-50 text-blue-600 border-blue-200' },
    file: { icon: <FileText className="w-4 h-4" />, label: 'ملفات', color: 'bg-purple-50 text-purple-600 border-purple-200' },
    video: { icon: <Video className="w-4 h-4" />, label: 'فيديوهات', color: 'bg-red-50 text-red-600 border-red-200' },
    pdf: { icon: <FileText className="w-4 h-4" />, label: 'PDF', color: 'bg-orange-50 text-orange-600 border-orange-200' },
};

/** Convert Google Drive share links to embeddable / direct links */
function processUrl(url: string): string {
    // Google Drive share link e.g. https://drive.google.com/file/d/FILE_ID/view?...
    const driveMatch = url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
    if (driveMatch) {
        return `https://drive.google.com/uc?export=view&id=${driveMatch[1]}`;
    }
    return url;
}

export default function StudentMaterialsPage() {
    const [materials, setMaterials] = useState<Material[]>([]);
    const [loading, setLoading] = useState(true);
    const [enrolled, setEnrolled] = useState(false);
    const [packageTitle, setPackageTitle] = useState('');
    const [search, setSearch] = useState('');
    const [activeType, setActiveType] = useState<string>('all');

    useEffect(() => {
        const load = async () => {
            const supabase = createClient();
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) { setLoading(false); return; }

            const enrollment = await getActivePackageEnrollment(user.id);
            if (!enrollment?.package_id) { setLoading(false); return; }

            setEnrolled(true);
            setPackageTitle(enrollment.package?.title || '');

            const mats = await getMaterials({ package_id: enrollment.package_id });
            setMaterials(mats);
            setLoading(false);
        };
        load();
    }, []);

    const types = ['all', ...Array.from(new Set(materials.map(m => m.type)))];
    const filtered = materials.filter(m => {
        if (activeType !== 'all' && m.type !== activeType) return false;
        if (search && !m.title.toLowerCase().includes(search.toLowerCase())) return false;
        return true;
    });

    if (loading) {
        return (
            <div className="space-y-4" dir="rtl">
                <div className="h-8 bg-gray-100 rounded-xl animate-pulse w-48" />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[1, 2, 3, 4].map(i => <div key={i} className="h-24 bg-gray-100 rounded-2xl animate-pulse" />)}
                </div>
            </div>
        );
    }

    if (!enrolled) {
        return (
            <div className="flex flex-col items-center justify-center py-20 text-center" dir="rtl">
                <div className="w-20 h-20 rounded-3xl bg-gray-100 flex items-center justify-center mb-6">
                    <BookOpen className="w-10 h-10 text-gray-300" />
                </div>
                <h2 className="text-2xl font-black text-[#121f3e] mb-3">لا يوجد اشتراك نشط</h2>
                <p className="text-gray-500 max-w-sm mb-6">اشترك في باقة للوصول إلى المواد التعليمية والملفات.</p>
                <Link href="/packages" className="bg-[#00833e] hover:bg-[#006f34] text-white px-8 py-3 rounded-2xl font-bold transition-colors">
                    تصفح الباقات المتاحة
                </Link>
            </div>
        );
    }

    return (
        <div className="space-y-6 pb-10" dir="rtl">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-black text-[#121f3e]">المواد التعليمية</h1>
                <p className="text-gray-500 mt-1">
                    باقة: <span className="font-bold text-[#00833e]">{packageTitle}</span>
                    <span className="text-gray-300 mx-2">·</span>
                    {materials.length} مادة
                </p>
            </div>

            {/* Search + Filter */}
            <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                    <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        placeholder="ابحث في المواد..."
                        className="w-full border border-gray-200 rounded-xl pr-10 pl-4 py-2.5 text-sm focus:outline-none focus:border-[#00833e] transition-colors"
                    />
                </div>
                <div className="flex gap-2 flex-wrap">
                    {types.map(t => (
                        <button
                            key={t}
                            onClick={() => setActiveType(t)}
                            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-colors ${activeType === t ? 'bg-[#121f3e] text-white border-[#121f3e]' : 'border-gray-200 text-gray-600 hover:border-gray-300'}`}
                        >
                            {t === 'all' ? '📚 الكل' : (
                                <>
                                    {TYPE_CONFIG[t]?.icon}
                                    {TYPE_CONFIG[t]?.label || t}
                                </>
                            )}
                        </button>
                    ))}
                </div>
            </div>

            {/* Materials Grid */}
            {filtered.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-2xl border border-gray-100">
                    <BookOpen className="w-10 h-10 text-gray-200 mx-auto mb-3" />
                    <p className="text-gray-400 text-sm">لا توجد مواد تعليمية{search ? ' تطابق بحثك' : ''}</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filtered.map(mat => {
                        const cfg = TYPE_CONFIG[mat.type] || TYPE_CONFIG['link'];
                        return (
                            <a
                                key={mat.id}
                                href={processUrl(mat.url)}
                                target="_blank"
                                rel="noreferrer"
                                className="group bg-white rounded-2xl border border-gray-100 p-5 hover:shadow-md hover:border-gray-200 transition-all flex items-start gap-4"
                            >
                                <div className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 ${cfg.color}`}>
                                    {cfg.icon}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="font-black text-[#121f3e] group-hover:text-[#00833e] transition-colors leading-snug">{mat.title}</p>
                                    {mat.description && <p className="text-xs text-gray-400 mt-1 line-clamp-2">{mat.description}</p>}
                                    <div className="flex items-center gap-2 mt-2">
                                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${cfg.color}`}>{cfg.label}</span>
                                        <span className="text-[10px] text-gray-300 truncate max-w-[180px]">{mat.url}</span>
                                    </div>
                                </div>
                                <ExternalLink className="w-4 h-4 text-gray-300 group-hover:text-[#00833e] shrink-0 transition-colors mt-0.5" />
                            </a>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
