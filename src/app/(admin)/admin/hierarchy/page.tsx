"use client";

import { useEffect, useState } from "react";
import { Plus, FolderTree, Package, BookOpen, ScrollText, GripVertical, Trash2, ChevronRight, ChevronDown } from "lucide-react";
import { getFullHierarchy, HierarchyNode, HierarchyType, upsertLevel, addHierarchyJunction, deleteHierarchyJunction } from "@/lib/hierarchy_api";
import { getCourses, getPackages } from "@/lib/api";
import { useTheme } from "@/components/ThemeProvider";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";

export default function AdminHierarchyPage() {
    const router = useRouter();
    const [tree, setTree] = useState<HierarchyNode[]>([]);
    const [loading, setLoading] = useState(true);
    const [expanded, setExpanded] = useState<Record<string, boolean>>({});
    const theme = useTheme();

    // Linking UI State
    const [linkingParent, setLinkingParent] = useState<{ id: string; type: HierarchyType } | null>(null);
    const [searchQuery, setSearchQuery] = useState("");
    const [availableItems, setAvailableItems] = useState<any[]>([]);
    const [searching, setSearching] = useState(false);

    // Editing State (Creation)
    const [editingNode, setEditingNode] = useState<{ type: HierarchyType } | null>(null);
    const [newItemTitle, setNewItemTitle] = useState("");
    const [saving, setSaving] = useState(false);

    const load = async () => {
        setLoading(true);
        const data = await getFullHierarchy();
        setTree(data);
        setLoading(false);
    };

    useEffect(() => {
        if (theme.moduleLevelsEnabled === false) {
            router.push("/admin");
            return;
        }
        load();
    }, [theme.moduleLevelsEnabled, router]);

    const handleSearch = async () => {
        if (!linkingParent) return;
        setSearching(true);

        // Determine what types are allowed as children
        const allowedTypes: HierarchyType[] = [];
        if (linkingParent.type === 'level') allowedTypes.push('package', 'course');
        if (linkingParent.type === 'package') allowedTypes.push('course', 'lesson');
        if (linkingParent.type === 'course') allowedTypes.push('lesson');

        const results: any[] = [];

        // Parallel fetch for speed
        const fetches = [];
        if (allowedTypes.includes('package')) fetches.push(getPackages().then(data => data.map(i => ({ ...i, type: 'package' }))));
        if (allowedTypes.includes('course')) fetches.push(getCourses().then(data => data.map(i => ({ ...i, type: 'course' }))));
        // Note: Generic lessons API might be needed here, or filtered by search query

        const allFetched = await Promise.all(fetches);
        const flattened = allFetched.flat();

        const filtered = flattened.filter(item =>
            item.title.toLowerCase().includes(searchQuery.toLowerCase())
        );

        setAvailableItems(filtered);
        setSearching(false);
    };

    const handleLinkItem = async (childId: string, childType: string) => {
        if (!linkingParent) return;
        setSaving(true);
        const { error } = await addHierarchyJunction(linkingParent.id, linkingParent.type, childId, childType as any);
        if (!error) {
            setLinkingParent(null);
            setSearchQuery("");
            load();
        } else {
            alert("حدث خطأ أثناء الربط: " + (error as any).message);
        }
        setSaving(false);
    };

    const handleUnlink = async (parentId: string, childId: string) => {
        if (!confirm("هل أنت متأكد من فك هذا الارتباط؟ لن يتم حذف العنصر نفسه، فقط المحتوى المرتبط.")) return;
        const { error } = await deleteHierarchyJunction(parentId, childId);
        if (!error) load();
    };

    const handleAddLevel = async () => {
        if (!newItemTitle) return;
        setSaving(true);
        const { data } = await upsertLevel({ title: newItemTitle, is_active: true, sort_order: tree.length });
        if (data) {
            setEditingNode(null);
            setNewItemTitle("");
            load();
        }
        setSaving(false);
    };

    const toggleExpand = (id: string) => {
        setExpanded(prev => ({ ...prev, [id]: !prev[id] }));
    };

    const renderNode = (node: HierarchyNode, parentId?: string, level = 0) => {
        const isExpanded = expanded[node.id];
        const hasChildren = node.children && node.children.length > 0;

        const icons = {
            level: <FolderTree className="w-4 h-4 text-emerald-500" />,
            package: <Package className="w-4 h-4 text-purple-500" />,
            course: <BookOpen className="w-4 h-4 text-blue-500" />,
            lesson: <ScrollText className="w-4 h-4 text-amber-500" />
        };

        const typeLabels = {
            level: "مستوى",
            package: "باقة",
            course: "كورس",
            lesson: "محاضرة"
        };

        return (
            <div key={`${parentId}-${node.id}`} className="select-none">
                <div
                    className={`flex items-center gap-3 p-3 rounded-xl border transition-all hover:shadow-sm mb-2 ${level === 0 ? 'bg-white border-gray-100' : 'bg-gray-50/50 border-gray-100/50'}`}
                    style={{ marginRight: `${level * 2}rem` }}
                >
                    <div className="flex items-center gap-2 shrink-0">
                        <GripVertical className="w-4 h-4 text-gray-300 cursor-grab" />
                        <button
                            onClick={() => toggleExpand(node.id)}
                            className={`p-1 rounded-md hover:bg-gray-200/50 transition-colors ${!hasChildren && 'opacity-0 pointer-events-none'}`}
                        >
                            {isExpanded ? <ChevronDown className="w-4 h-4 text-gray-400" /> : <ChevronRight className="w-4 h-4 text-gray-400" />}
                        </button>
                    </div>

                    <div className={`p-2 rounded-lg bg-white border border-gray-100 shadow-sm`}>
                        {icons[node.type]}
                    </div>

                    <div className="flex-1">
                        <p className="font-bold text-gray-900 text-sm leading-none">{node.title}</p>
                        <p className="text-[9px] font-black uppercase tracking-wider text-gray-400 mt-1">{typeLabels[node.type]}</p>
                    </div>

                    <div className="flex items-center gap-2">
                        {parentId && (
                            <button
                                onClick={() => handleUnlink(parentId, node.id)}
                                className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                title="فك الارتباط"
                            >
                                <Trash2 className="w-4 h-4" />
                            </button>
                        )}
                    </div>
                </div>

                {isExpanded && node.children && (
                    <div className="border-r-2 border-gray-100/50 mr-6 mb-4">
                        {node.children.map(child => renderNode(child, node.id, level + 1))}
                        {node.type !== 'lesson' && node.type !== 'course' && (
                            <button
                                onClick={() => setLinkingParent({ id: node.id, type: node.type })}
                                className="flex items-center gap-2 text-[11px] font-black text-primary hover:underline px-4 py-2 mr-6 opacity-70 hover:opacity-100 transition-opacity"
                            >
                                <Plus className="w-3 h-3" />
                                ربط محتوى (باقة / كورس) بـ "{node.title}"
                            </button>
                        )}
                    </div>
                )}
            </div>
        );
    };

    return (
        <div className="space-y-6" dir="rtl">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-black text-[#121f3e]">باني هيكلة البرامج</h1>
                    <p className="text-gray-500 text-sm mt-1">اربط المستويات بالباقات والكورسات لإنشاء مسارات تعليمية مرنة</p>
                </div>
                <button
                    onClick={() => setEditingNode({ type: 'level' })}
                    className="bg-primary text-white font-bold px-6 py-3 rounded-xl shadow-lg shadow-primary/20 hover:opacity-90 transition-all flex items-center gap-2 text-sm"
                    style={{ backgroundColor: 'var(--primary)' }}
                >
                    <Plus className="w-4 h-4" />
                    إضافة مستوى جديد
                </button>
            </div>

            <div className="bg-white/50 backdrop-blur-sm rounded-3xl border border-gray-100 p-6 min-h-[600px]">
                {loading ? (
                    <div className="flex flex-col items-center justify-center h-[400px] text-gray-400 gap-4">
                        <div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
                        <p className="font-bold text-sm">جاري تحميل الهيكل المرن...</p>
                    </div>
                ) : tree.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-[400px] border-2 border-dashed border-gray-100 rounded-2xl">
                        <FolderTree className="w-12 h-12 opacity-10 mb-2" />
                        <p className="font-black text-gray-300">لا يوجد هيكل حالياً</p>
                    </div>
                ) : (
                    <div className="space-y-2">
                        {tree.map(node => renderNode(node))}
                    </div>
                )}
            </div>

            {/* Link Selector Modal */}
            {linkingParent && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl w-full max-w-xl overflow-hidden shadow-2xl flex flex-col max-h-[80vh]">
                        <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                            <h3 className="text-lg font-black text-[#121f3e]">
                                ربط محتوى بـ <span className="text-primary" style={{ color: 'var(--primary)' }}>{tree.find(n => n.id === linkingParent.id)?.title}</span>
                            </h3>
                            <button onClick={() => setLinkingParent(null)} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                                <X className="w-5 h-5 text-gray-400" />
                            </button>
                        </div>

                        <div className="p-4 bg-gray-50 border-b border-gray-100">
                            <div className="relative">
                                <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <input
                                    autoFocus
                                    type="text"
                                    value={searchQuery}
                                    onChange={e => setSearchQuery(e.target.value)}
                                    placeholder="ابحث عن باقة أو كورس..."
                                    className="w-full bg-white border border-gray-200 rounded-2xl pr-10 pl-4 py-3 outline-none focus:border-primary font-bold text-sm"
                                    onKeyUp={e => e.key === 'Enter' && handleSearch()}
                                />
                                <button
                                    onClick={handleSearch}
                                    className="absolute left-2 top-1/2 -translate-y-1/2 bg-primary text-white text-xs font-bold px-4 py-1.5 rounded-xl"
                                    style={{ backgroundColor: 'var(--primary)' }}
                                >
                                    بحث
                                </button>
                            </div>
                        </div>

                        <div className="flex-1 overflow-y-auto p-4 space-y-2">
                            {searching ? (
                                <div className="p-10 text-center text-gray-400 font-bold">جاري البحث...</div>
                            ) : availableItems.length === 0 ? (
                                <div className="p-10 text-center text-gray-400 text-sm">ابدأ البحث للعثور على عناصر لربطها.</div>
                            ) : (
                                availableItems.map(item => (
                                    <div key={item.id} className="flex items-center justify-between p-3 rounded-2xl border border-gray-100 bg-white hover:border-primary transition-all group">
                                        <div className="flex items-center gap-3">
                                            <div className={`p-2 rounded-lg ${item.type === 'package' ? 'bg-purple-50 text-purple-600' : 'bg-blue-50 text-blue-600'}`}>
                                                {item.type === 'package' ? <Package className="w-4 h-4" /> : <BookOpen className="w-4 h-4" />}
                                            </div>
                                            <div>
                                                <p className="font-bold text-gray-900 text-sm">{item.title}</p>
                                                <p className="text-[10px] text-gray-400 uppercase font-black">{item.type === 'package' ? 'باقة' : 'كورس'}</p>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => handleLinkItem(item.id, item.type)}
                                            disabled={saving}
                                            className="bg-primary/10 text-primary hover:bg-primary hover:text-white px-4 py-2 rounded-xl text-xs font-black transition-all"
                                            style={{ color: saving ? '#ccc' : '' }}
                                        >
                                            {saving ? 'جاري...' : 'ربط الآن'}
                                        </button>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Quick Add Modal (For Levels) */}
            {editingNode && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl p-6">
                        <h3 className="text-lg font-black text-[#121f3e] mb-4">إضافة مستوى جديد</h3>
                        <div className="space-y-4">
                            <div className="space-y-1">
                                <label className="text-xs font-black text-gray-500">اسم المستوى (مثال: برمجيات الأطفال)</label>
                                <input
                                    autoFocus
                                    type="text"
                                    value={newItemTitle}
                                    onChange={e => setNewItemTitle(e.target.value)}
                                    className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 outline-none focus:border-primary font-bold text-sm"
                                />
                            </div>
                            <div className="flex gap-2 pt-2">
                                <button
                                    onClick={handleAddLevel}
                                    disabled={saving || !newItemTitle}
                                    className="flex-1 bg-primary text-white font-black py-4 rounded-2xl shadow-xl shadow-primary/20"
                                    style={{ backgroundColor: 'var(--primary)' }}
                                >
                                    حفظ المستوى
                                </button>
                                <button onClick={() => setEditingNode(null)} className="px-4 font-bold text-gray-400">إلغاء</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
