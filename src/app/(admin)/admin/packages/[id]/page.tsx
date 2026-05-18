'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'next/navigation';
import {
    getPackageById, upsertPackage, getTimetable, upsertTimetableSession, deleteTimetableSession,
    getMaterials, upsertMaterial, deleteMaterial, getPackageLinkedItems, 
    getPackageLevels, upsertPackageLevel, deletePackageLevel,
    getInstructorAccess, grantInstructorAccess, revokeInstructorAccess,
    Package, TimetableSession, Material, PackageLevel, InstructorAccess
} from '@/lib/packages_api';
import { getFullHierarchy, HierarchyNode, HierarchyType, addHierarchyJunction, deleteHierarchyJunction } from "@/lib/hierarchy_api";
import { getCourses, getPackages, Profile } from '@/lib/api';
import { adminGetInstructors } from '@/app/actions/admin-users';
import {
    ArrowRight, Save, Plus, Trash2, Edit2, Clock, Video, Link as LinkIcon,
    FileText, CalendarClock, Users, BookOpen, ExternalLink, FolderTree,
    Package as PackageIcon, Search, X, Layers
} from 'lucide-react';
import Link from 'next/link';

const TYPE_ICONS: Record<string, React.ReactNode> = {
    link: <LinkIcon className="w-4 h-4" />,
    file: <FileText className="w-4 h-4" />,
    video: <Video className="w-4 h-4" />,
    pdf: <FileText className="w-4 h-4" />,
};

const TYPE_LABELS: Record<string, string> = { link: 'رابط', file: 'ملف', video: 'فيديو', pdf: 'PDF' };

export default function AdminPackageDetailPage() {
    const params = useParams();
    const id = params?.id as string;

    const [pkg, setPkg] = useState<Package | null>(null);
    const [sessions, setSessions] = useState<TimetableSession[]>([]);
    const [materials, setMaterials] = useState<Material[]>([]);
    const [instructors, setInstructors] = useState<Profile[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'details' | 'timetable' | 'materials' | 'content' | 'levels' | 'instructors'>('content');

    // Session modal
    const [sessionModal, setSessionModal] = useState(false);
    const [editSession, setEditSession] = useState<Partial<TimetableSession> | null>(null);
    const [savingSession, setSavingSession] = useState(false);

    // Material modal
    const [materialModal, setMaterialModal] = useState(false);
    const [editMaterial, setEditMaterial] = useState<Partial<Material> | null>(null);
    const [savingMaterial, setSavingMaterial] = useState(false);

    const [editPkg, setEditPkg] = useState<Partial<Package>>({});
    const [savingPkg, setSavingPkg] = useState(false);

    // Hierarchy / Linking
    const [linkedItems, setLinkedItems] = useState<any[]>([]);
    const [linkingModal, setLinkingModal] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [availableItems, setAvailableItems] = useState<any[]>([]);
    const [searching, setSearching] = useState(false);
    const [levels, setLevels] = useState<PackageLevel[]>([]);

    // Level modal
    const [levelModal, setLevelModal] = useState(false);
    const [editLevel, setEditLevel] = useState<Partial<PackageLevel> | null>(null);
    const [savingLevel, setSavingLevel] = useState(false);

    // Instructor Access management
    const [assignedInstructors, setAssignedInstructors] = useState<InstructorAccess[]>([]);
    const [accessModal, setAccessModal] = useState(false);
    const [newAccess, setNewAccess] = useState<Partial<InstructorAccess>>({ access_type: 'view_only' });
    const [savingAccess, setSavingAccess] = useState(false);

    const load = useCallback(async () => {
        if (!id) return;
        setLoading(true);
        const [p, s, m, { data: instr }, linked, pkgLevels, accesses] = await Promise.all([
            getPackageById(id),
            getTimetable({ package_id: id }),
            getMaterials({ package_id: id }),
            adminGetInstructors(),
            getPackageLinkedItems(id),
            getPackageLevels(id),
            getInstructorAccess({ package_id: id })
        ]);
        setPkg(p);
        setEditPkg(p || {});
        setSessions(s);
        setMaterials(m);
        setInstructors(instr || []);
        setLinkedItems(linked || []);
        setLevels(pkgLevels);
        setAssignedInstructors(accesses);
        setLoading(false);
    }, [id]);

    useEffect(() => { load(); }, [load]);

    const handleSavePkg = async () => {
        if (!pkg || !editPkg.title?.trim()) return;
        setSavingPkg(true);
        await upsertPackage({ ...editPkg, id: pkg.id });
        setSavingPkg(false);
        load();
    };

    // Session handlers
    const openNewSession = () => {
        const now = new Date();
        const next = new Date(now.getTime() + 60 * 60000);
        setEditSession({
            package_id: id,
            title: '',
            description: '',
            instructor_id: undefined,
            start_time: now.toISOString().slice(0, 16),
            end_time: next.toISOString().slice(0, 16),
            status: 'upcoming',
            max_attendees: 100,
        });
        setSessionModal(true);
    };

    const openEditSession = (s: TimetableSession) => {
        setEditSession({
            ...s,
            start_time: new Date(s.start_time).toISOString().slice(0, 16),
            end_time: new Date(s.end_time).toISOString().slice(0, 16),
        });
        setSessionModal(true);
    };

    const handleSaveSession = async () => {
        if (!editSession?.title?.trim() || !editSession.start_time || !editSession.end_time) return;
        setSavingSession(true);
        await upsertTimetableSession({
            ...editSession,
            start_time: new Date(editSession.start_time!).toISOString(),
            end_time: new Date(editSession.end_time!).toISOString(),
        });
        setSavingSession(false);
        setSessionModal(false);
        load();
    };

    const handleDeleteSession = async (sesId: string) => {
        if (!confirm('حذف هذه الحصة؟')) return;
        await deleteTimetableSession(sesId);
        load();
    };

    // Material handlers
    const openNewMaterial = () => {
        setEditMaterial({ package_id: id, title: '', url: '', type: 'link', sort_order: materials.length });
        setMaterialModal(true);
    };

    const openEditMaterial = (m: Material) => { setEditMaterial({ ...m }); setMaterialModal(true); };

    const handleSaveMaterial = async () => {
        if (!editMaterial?.title?.trim() || !editMaterial.url?.trim()) return;
        setSavingMaterial(true);
        await upsertMaterial(editMaterial);
        setSavingMaterial(false);
        setMaterialModal(false);
        load();
    };

    const handleDeleteMaterial = async (matId: string) => {
        if (!confirm('حذف هذا المحتوى؟')) return;
        await deleteMaterial(matId);
        load();
    };

    // Linking Handlers
    const handleSearch = async () => {
        setSearching(true);
        const [pkgs, crs] = await Promise.all([getPackages(), getCourses()]);
        const all = [
            ...pkgs.map(p => ({ ...p, type: 'package' })),
            ...crs.map(c => ({ ...c, type: 'course' }))
        ];
        const filtered = all.filter(item =>
            item.title.toLowerCase().includes(searchQuery.toLowerCase()) &&
            item.id !== id // Can't link to self
        );
        setAvailableItems(filtered);
        setSearching(false);
    };

    const handleLink = async (childId: string, childType: string) => {
        setSavingPkg(true);
        const { error } = await addHierarchyJunction(id, 'package', childId, childType as any);
        if (!error) {
            setLinkingModal(false);
            setSearchQuery("");
            load();
        }
        setSavingPkg(false);
    };

    const handleUnlink = async (childId: string) => {
        if (!confirm("هل أنت متأكد من فك الارتباط؟")) return;
        await deleteHierarchyJunction(id, childId);
        load();
    };

    // Level handlers
    const openNewLevel = () => {
        setEditLevel({ package_id: id, title: '', description: '', sort_order: levels.length });
        setLevelModal(true);
    };

    const openEditLevel = (lvl: PackageLevel) => {
        setEditLevel({ ...lvl });
        setLevelModal(true);
    };

    const handleSaveLevel = async () => {
        if (!editLevel?.title?.trim()) return;
        setSavingLevel(true);
        await upsertPackageLevel(editLevel);
        setSavingLevel(false);
        setLevelModal(false);
        load();
    };

    const handleDeleteLevel = async (lvlId: string) => {
        if (!confirm('حذف هذا المستوى؟ سيؤدي ذلك لفك ارتباط الطلاب المرتبطين به.')) return;
        await deletePackageLevel(lvlId);
        load();
    };

    // Access handlers
    const handleGrantAccess = async () => {
        if (!newAccess.instructor_id) return;
        setSavingAccess(true);
        await grantInstructorAccess({ ...newAccess, package_id: id });
        setSavingAccess(false);
        setAccessModal(false);
        setNewAccess({ access_type: 'view_only' });
        load();
    };

    const handleRevokeAccess = async (accessId: string) => {
        if (!confirm('هل أنت متأكد من سحب الصلاحية من هذا المحاضر؟')) return;
        await revokeInstructorAccess(accessId);
        load();
    };

    if (loading) {
        return (
            <div className="space-y-6" dir="rtl">
                <div className="h-8 bg-gray-100 rounded-xl animate-pulse w-64" />
                <div className="h-48 bg-gray-100 rounded-2xl animate-pulse" />
            </div>
        );
    }

    if (!pkg) {
        return (
            <div className="text-center py-20" dir="rtl">
                <p className="text-gray-400">الباقة غير موجودة</p>
                <Link href="/admin/packages" className="mt-3 text-[#00833e] font-bold block hover:underline">← العودة للباقات</Link>
            </div>
        );
    }

    const tabs = [
        { key: 'content', label: 'محتوى الباقة', icon: FolderTree, count: linkedItems.length },
        { key: 'levels', label: 'المستويات', icon: Layers, count: levels.length },
        { key: 'instructors', label: 'المحاضرين', icon: Users, count: assignedInstructors.length },
        { key: 'timetable', label: 'الجدول الزمني', icon: CalendarClock, count: sessions.length },
        { key: 'materials', label: 'المواد التعليمية', icon: BookOpen, count: materials.length },
        { key: 'details', label: 'تفاصيل الباقة', icon: FileText, count: null },
    ] as const;

    return (
        <div className="space-y-6 pb-10" dir="rtl">
            {/* Breadcrumb */}
            <div className="flex items-center gap-2 text-sm text-gray-500">
                <Link href="/admin/packages" className="hover:text-[#00833e] font-bold transition-colors">الباقات</Link>
                <ArrowRight className="w-3 h-3 rotate-180" />
                <span className="text-[#121f3e] font-bold">{pkg.title}</span>
            </div>

            {/* Package header card */}
            <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-[#00833e]/10 flex items-center justify-center">
                    <BookOpen className="w-7 h-7 text-[#00833e]" />
                </div>
                <div className="flex-1">
                    <h1 className="text-2xl font-black text-[#121f3e]">{pkg.title}</h1>
                    <p className="text-gray-500 text-sm mt-0.5">
                        {pkg.price.toLocaleString()} {pkg.currency} · {pkg.duration_days} يوم
                        <span className={`mr-3 text-xs font-bold px-2 py-0.5 rounded-full ${pkg.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                            {pkg.is_active ? 'نشطة' : 'معطلة'}
                        </span>
                    </p>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-1 bg-gray-100 rounded-2xl p-1 w-fit">
                {tabs.map(tab => {
                    const Icon = tab.icon;
                    return (
                        <button
                            key={tab.key}
                            onClick={() => setActiveTab(tab.key)}
                            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all ${activeTab === tab.key ? 'bg-white text-[#121f3e] shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                        >
                            <Icon className="w-4 h-4" />
                            {tab.label}
                            {tab.count !== null && <span className={`text-xs px-1.5 rounded-full ${activeTab === tab.key ? 'bg-[#00833e]/10 text-[#00833e]' : 'bg-gray-200 text-gray-500'}`}>{tab.count}</span>}
                        </button>
                    );
                })}
            </div>

            {/* CONTENT TAB (Hierarchy) */}
            {activeTab === 'content' && (
                <div className="space-y-4">
                    <div className="flex justify-between items-center">
                        <h2 className="text-lg font-black text-[#121f3e]">محتويات الباقة (كورسات / دروس)</h2>
                        <button onClick={() => setLinkingModal(true)} className="flex items-center gap-2 bg-[#00833e] text-white px-4 py-2 rounded-xl text-sm font-bold hover:opacity-90 transition-all">
                            <Plus className="w-4 h-4" /> ربط كورس / باقة فرعية
                        </button>
                    </div>
                    {linkedItems.length === 0 ? (
                        <div className="text-center py-12 bg-white rounded-2xl border border-gray-100">
                            <FolderTree className="w-10 h-10 text-gray-200 mx-auto mb-3" />
                            <p className="text-gray-400 text-sm">لم يتم ربط أي محتوى متشعب بعد</p>
                        </div>
                    ) : (
                        <div className="space-y-2">
                            {linkedItems.map(item => (
                                <div key={item.id} className="bg-white rounded-2xl border border-gray-100 p-4 flex items-center gap-4 hover:shadow-sm transition-all">
                                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${item.type === 'package' ? 'bg-purple-50 text-purple-600' : 'bg-blue-50 text-blue-600'}`}>
                                        {item.type === 'package' ? <PackageIcon className="w-4 h-4" /> : <BookOpen className="w-4 h-4" />}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="font-bold text-[#121f3e] truncate">{item.title}</p>
                                        <p className="text-[10px] font-black uppercase text-gray-400">{item.type === 'package' ? 'باقة فرعية' : 'كورس'}</p>
                                    </div>
                                    <button onClick={() => handleUnlink(item.id)} className="w-8 h-8 border border-gray-200 rounded-lg flex items-center justify-center hover:border-red-400 hover:text-red-500 transition-colors">
                                        <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* INSTRUCTORS TAB */}
            {activeTab === 'instructors' && (
                <div className="space-y-4">
                    <div className="flex justify-between items-center">
                        <h2 className="text-lg font-black text-[#121f3e]">المحاضرون المعينون لهذه الباقة</h2>
                        <button onClick={() => setAccessModal(true)} className="flex items-center gap-2 bg-[#00833e] text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-[#006f34] transition-all">
                            <Plus className="w-4 h-4" /> تعيين محاضر
                        </button>
                    </div>
                    {assignedInstructors.length === 0 ? (
                        <div className="text-center py-12 bg-white rounded-2xl border border-gray-100">
                            <Users className="w-10 h-10 text-gray-200 mx-auto mb-3" />
                            <p className="text-gray-400 text-sm">لم يتم تعيين أي محاضرين لهذه الباقة بعد</p>
                        </div>
                    ) : (
                        <div className="space-y-2">
                            {assignedInstructors.map(acc => (
                                <div key={acc.id} className="bg-white rounded-2xl border border-gray-100 p-4 flex items-center gap-4 hover:shadow-sm transition-all">
                                    <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center overflow-hidden shrink-0">
                                        {acc.instructor?.avatar_url ? (
                                            <img src={acc.instructor.avatar_url} alt="" className="w-full h-full object-cover" />
                                        ) : (
                                            <Users className="w-5 h-5 text-gray-400" />
                                        )}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="font-bold text-[#121f3e] truncate">{acc.instructor?.full_name || 'محاضر غير معروف'}</p>
                                        <p className="text-xs text-gray-400 mt-0.5 truncate">
                                            {acc.level ? `مستوى محدد: ${acc.level.title}` : 'صلاحية على كامل الباقة'} 
                                            <span className="mx-2">•</span>
                                            <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${acc.access_type === 'full' ? 'bg-purple-50 text-purple-600' : 'bg-gray-100 text-gray-500'}`}>
                                                {acc.access_type === 'full' ? 'صلاحية كاملة' : 'مشاهدة فقط'}
                                            </span>
                                        </p>
                                    </div>
                                    <button onClick={() => handleRevokeAccess(acc.id)} className="w-8 h-8 border border-gray-200 rounded-lg flex items-center justify-center hover:border-red-400 hover:text-red-500 transition-colors">
                                        <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* LEVELS TAB */}
            {activeTab === 'levels' && (
                <div className="space-y-4">
                    <div className="flex justify-between items-center">
                        <h2 className="text-lg font-black text-[#121f3e]">مستويات الباقة</h2>
                        <button onClick={openNewLevel} className="flex items-center gap-2 bg-[#00833e] text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-[#006f34] transition-all">
                            <Plus className="w-4 h-4" /> إضافة مستوى
                        </button>
                    </div>
                    {levels.length === 0 ? (
                        <div className="text-center py-12 bg-white rounded-2xl border border-gray-100">
                            <Layers className="w-10 h-10 text-gray-200 mx-auto mb-3" />
                            <p className="text-gray-400 text-sm">لا توجد مستويات معرفة لهذه الباقة بعد</p>
                        </div>
                    ) : (
                        <div className="space-y-2">
                            {levels.map(lvl => (
                                <div key={lvl.id} className="bg-white rounded-2xl border border-gray-100 p-4 flex items-center gap-4 hover:shadow-sm transition-all">
                                    <div className="w-10 h-10 rounded-xl bg-[#00833e]/10 flex items-center justify-center shrink-0">
                                        <span className="text-sm font-black text-[#00833e]">#{lvl.sort_order + 1}</span>
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="font-bold text-[#121f3e] truncate">{lvl.title}</p>
                                        <p className="text-xs text-gray-400 mt-0.5 truncate">{lvl.description || 'لا يوجد وصف'}</p>
                                    </div>
                                    <div className="flex gap-2 shrink-0">
                                        <button onClick={() => openEditLevel(lvl)} className="w-8 h-8 border border-gray-200 rounded-lg flex items-center justify-center hover:border-[#00833e] hover:text-[#00833e] transition-colors">
                                            <Edit2 className="w-3.5 h-3.5" />
                                        </button>
                                        <button onClick={() => handleDeleteLevel(lvl.id)} className="w-8 h-8 border border-gray-200 rounded-lg flex items-center justify-center hover:border-red-400 hover:text-red-500 transition-colors">
                                            <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {activeTab === 'timetable' && (
                <div className="space-y-4">
                    <div className="flex justify-between items-center">
                        <h2 className="text-lg font-black text-[#121f3e]">حصص الجدول</h2>
                        <button onClick={openNewSession} className="flex items-center gap-2 bg-[#00833e] text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-[#006f34] transition-colors">
                            <Plus className="w-4 h-4" /> إضافة حصة
                        </button>
                    </div>
                    {sessions.length === 0 ? (
                        <div className="text-center py-12 bg-white rounded-2xl border border-gray-100">
                            <CalendarClock className="w-10 h-10 text-gray-200 mx-auto mb-3" />
                            <p className="text-gray-400 text-sm">لا توجد حصص بعد</p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {sessions.map(ses => {
                                const start = new Date(ses.start_time);
                                const end = new Date(ses.end_time);
                                const statusColors: Record<string, string> = {
                                    upcoming: 'bg-blue-50 text-blue-700',
                                    live: 'bg-red-50 text-red-600 animate-pulse',
                                    completed: 'bg-gray-100 text-gray-500',
                                    cancelled: 'bg-orange-50 text-orange-600',
                                };
                                const statusLabels: Record<string, string> = { upcoming: 'قادمة', live: 'مباشر الآن', completed: 'منتهية', cancelled: 'ملغاة' };
                                return (
                                    <div key={ses.id} className="bg-white rounded-2xl border border-gray-100 p-5 flex items-center gap-4 hover:shadow-sm transition-all">
                                        <div className="w-14 text-center shrink-0">
                                            <div className="text-2xl font-black text-[#121f3e]">{start.getDate()}</div>
                                            <div className="text-xs text-gray-400">{start.toLocaleString('ar-EG', { month: 'short' })}</div>
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 mb-1">
                                                <h3 className="font-black text-[#121f3e] truncate">{ses.title}</h3>
                                                <span className={`text-xs font-bold px-2 py-0.5 rounded-full shrink-0 ${statusColors[ses.status]}`}>{statusLabels[ses.status]}</span>
                                            </div>
                                            <div className="flex items-center gap-3 text-xs text-gray-500">
                                                <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{start.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })} – {end.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}</span>
                                                {ses.instructor && <span className="flex items-center gap-1"><Users className="w-3 h-3" />{ses.instructor.full_name}</span>}
                                            </div>
                                        </div>
                                        <div className="flex gap-2 shrink-0">
                                            <button onClick={() => openEditSession(ses)} className="w-8 h-8 border border-gray-200 rounded-lg flex items-center justify-center hover:border-[#00833e] hover:text-[#00833e] transition-colors"><Edit2 className="w-3.5 h-3.5" /></button>
                                            <button onClick={() => handleDeleteSession(ses.id)} className="w-8 h-8 border border-gray-200 rounded-lg flex items-center justify-center hover:border-red-400 hover:text-red-500 transition-colors"><Trash2 className="w-3.5 h-3.5" /></button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            )}

            {/* MATERIALS TAB */}
            {activeTab === 'materials' && (
                <div className="space-y-4">
                    <div className="flex justify-between items-center">
                        <h2 className="text-lg font-black text-[#121f3e]">المواد التعليمية</h2>
                        <button onClick={openNewMaterial} className="flex items-center gap-2 bg-[#00833e] text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-[#006f34] transition-colors">
                            <Plus className="w-4 h-4" /> إضافة مادة
                        </button>
                    </div>
                    {materials.length === 0 ? (
                        <div className="text-center py-12 bg-white rounded-2xl border border-gray-100">
                            <BookOpen className="w-10 h-10 text-gray-200 mx-auto mb-3" />
                            <p className="text-gray-400 text-sm">لا توجد مواد بعد</p>
                        </div>
                    ) : (
                        <div className="space-y-2">
                            {materials.map(mat => (
                                <div key={mat.id} className="bg-white rounded-2xl border border-gray-100 p-4 flex items-center gap-4 hover:shadow-sm transition-all">
                                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${mat.type === 'video' ? 'bg-red-50 text-red-500' : mat.type === 'pdf' ? 'bg-orange-50 text-orange-500' : 'bg-blue-50 text-blue-500'}`}>
                                        {TYPE_ICONS[mat.type]}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="font-bold text-[#121f3e] truncate">{mat.title}</p>
                                        <div className="flex items-center gap-2 text-xs text-gray-400 mt-0.5">
                                            <span className="bg-gray-100 px-2 py-0.5 rounded-full">{TYPE_LABELS[mat.type]}</span>
                                            <a href={mat.url} target="_blank" rel="noreferrer" className="truncate hover:text-[#00833e] transition-colors flex items-center gap-1">
                                                <ExternalLink className="w-3 h-3 shrink-0" />
                                                <span className="truncate max-w-[200px]">{mat.url}</span>
                                            </a>
                                        </div>
                                    </div>
                                    <div className="flex gap-2 shrink-0">
                                        <button onClick={() => openEditMaterial(mat)} className="w-8 h-8 border border-gray-200 rounded-lg flex items-center justify-center hover:border-[#00833e] hover:text-[#00833e] transition-colors"><Edit2 className="w-3.5 h-3.5" /></button>
                                        <button onClick={() => handleDeleteMaterial(mat.id)} className="w-8 h-8 border border-gray-200 rounded-lg flex items-center justify-center hover:border-red-400 hover:text-red-500 transition-colors"><Trash2 className="w-3.5 h-3.5" /></button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* DETAILS TAB */}
            {activeTab === 'details' && (
                <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-5 shadow-sm">
                    <h2 className="text-lg font-black text-[#121f3e]">تفاصيل الباقة</h2>
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1.5">اسم الباقة</label>
                        <input value={editPkg.title || ''} onChange={e => setEditPkg(p => ({ ...p, title: e.target.value }))}
                            className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#00833e] transition-colors" />
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1.5">الوصف</label>
                        <textarea value={editPkg.description || ''} onChange={e => setEditPkg(p => ({ ...p, description: e.target.value }))}
                            rows={4} className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#00833e] transition-colors resize-none" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1.5">السعر (EGP)</label>
                            <input type="number" value={editPkg.price || 0} onChange={e => setEditPkg(p => ({ ...p, price: Number(e.target.value) }))}
                                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#00833e] transition-colors" />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1.5">المدة (أيام)</label>
                            <input type="number" value={editPkg.duration_days || 30} onChange={e => setEditPkg(p => ({ ...p, duration_days: Number(e.target.value) }))}
                                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#00833e] transition-colors" />
                        </div>
                    </div>
                    <div className="flex flex-wrap gap-3 pt-2">
                        <button
                            onClick={() => setEditPkg(p => ({ ...p, is_active: !p.is_active }))}
                            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold border transition-colors ${editPkg.is_active ? 'border-green-200 bg-green-50 text-green-700' : 'border-gray-200 text-gray-500'}`}
                        >
                            {editPkg.is_active ? '✓ الباقة نشطة' : '✗ الباقة معطلة'}
                        </button>

                        <button
                            onClick={() => setEditPkg(p => ({ ...p, module_courses_enabled: !p.module_courses_enabled }))}
                            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold border transition-colors ${editPkg.module_courses_enabled ? 'border-blue-200 bg-blue-50 text-blue-700' : 'border-gray-100 text-gray-400 grayscale'}`}
                        >
                            {editPkg.module_courses_enabled ? '✓ موديول الكورسات مفعل' : '✗ موديول الكورسات معطل'}
                        </button>

                        <button
                            onClick={() => setEditPkg(p => ({ ...p, module_live_enabled: !p.module_live_enabled }))}
                            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold border transition-colors ${editPkg.module_live_enabled ? 'border-amber-200 bg-amber-50 text-amber-700' : 'border-gray-100 text-gray-400 grayscale'}`}
                        >
                            {editPkg.module_live_enabled ? '✓ البث المباشر مفعل' : '✗ البث المباشر معطل'}
                        </button>
                    </div>
                    <button onClick={handleSavePkg} disabled={savingPkg}
                        className="flex items-center gap-2 bg-[#00833e] hover:bg-[#006f34] text-white px-6 py-2.5 rounded-xl text-sm font-bold transition-colors disabled:opacity-50">
                        <Save className="w-4 h-4" /> {savingPkg ? 'جارٍ الحفظ...' : 'حفظ التغييرات'}
                    </button>
                </div>
            )}

            {/* Session Modal */}
            {sessionModal && editSession && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg" dir="rtl">
                        <div className="p-6 border-b border-gray-100">
                            <h2 className="text-xl font-black text-[#121f3e]">{editSession.id ? 'تعديل الحصة' : 'حصة جديدة'}</h2>
                        </div>
                        <div className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1.5">عنوان الحصة *</label>
                                <input value={editSession.title || ''} onChange={e => setEditSession(p => ({ ...p, title: e.target.value }))}
                                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#00833e] transition-colors"
                                    placeholder="مثال: حصة النحو والإملاء" />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1.5">المحاضر</label>
                                <select value={editSession.instructor_id || ''}
                                    onChange={e => setEditSession(p => ({ ...p, instructor_id: e.target.value || undefined }))}
                                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#00833e] transition-colors bg-white">
                                    <option value="">-- اختر المحاضر --</option>
                                    {instructors.map(i => <option key={i.id} value={i.id}>{i.full_name}</option>)}
                                </select>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-1.5">وقت البداية *</label>
                                    <input type="datetime-local" value={editSession.start_time as string || ''}
                                        onChange={e => setEditSession(p => ({ ...p, start_time: e.target.value }))}
                                        className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#00833e] transition-colors" />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-1.5">وقت النهاية *</label>
                                    <input type="datetime-local" value={editSession.end_time as string || ''}
                                        onChange={e => setEditSession(p => ({ ...p, end_time: e.target.value }))}
                                        className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#00833e] transition-colors" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1.5">الحالة</label>
                                <select value={editSession.status || 'upcoming'}
                                    onChange={e => setEditSession(p => ({ ...p, status: e.target.value as any }))}
                                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#00833e] transition-colors bg-white">
                                    <option value="upcoming">قادمة</option>
                                    <option value="live">مباشر الآن</option>
                                    <option value="completed">منتهية</option>
                                    <option value="cancelled">ملغاة</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1.5">وصف اختياري</label>
                                <textarea value={editSession.description || ''} onChange={e => setEditSession(p => ({ ...p, description: e.target.value }))}
                                    rows={2} className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#00833e] transition-colors resize-none" />
                            </div>
                        </div>
                        <div className="p-6 border-t border-gray-100 flex gap-3 justify-end">
                            <button onClick={() => setSessionModal(false)} className="px-5 py-2.5 border border-gray-200 rounded-xl text-sm font-bold text-gray-600 hover:border-gray-300 transition-colors">إلغاء</button>
                            <button onClick={handleSaveSession} disabled={savingSession || !editSession.title?.trim()}
                                className="px-6 py-2.5 bg-[#00833e] hover:bg-[#006f34] text-white rounded-xl text-sm font-bold transition-colors disabled:opacity-50">
                                {savingSession ? 'جارٍ الحفظ...' : 'حفظ'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Material Modal */}
            {materialModal && editMaterial && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md" dir="rtl">
                        <div className="p-6 border-b border-gray-100">
                            <h2 className="text-xl font-black text-[#121f3e]">{editMaterial.id ? 'تعديل المادة' : 'إضافة مادة'}</h2>
                        </div>
                        <div className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1.5">عنوان المادة *</label>
                                <input value={editMaterial.title || ''} onChange={e => setEditMaterial(p => ({ ...p, title: e.target.value }))}
                                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#00833e] transition-colors"
                                    placeholder="مثال: ملف الواجب الأسبوعي" />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1.5">النوع</label>
                                <select value={editMaterial.type || 'link'} onChange={e => setEditMaterial(p => ({ ...p, type: e.target.value as any }))}
                                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#00833e] transition-colors bg-white">
                                    <option value="link">رابط</option>
                                    <option value="file">ملف</option>
                                    <option value="video">فيديو</option>
                                    <option value="pdf">PDF</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1.5">الرابط / URL *</label>
                                <input value={editMaterial.url || ''} onChange={e => setEditMaterial(p => ({ ...p, url: e.target.value }))}
                                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#00833e] transition-colors"
                                    placeholder="https://..." />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1.5">وصف اختياري</label>
                                <textarea value={editMaterial.description || ''} onChange={e => setEditMaterial(p => ({ ...p, description: e.target.value }))}
                                    rows={2} className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#00833e] transition-colors resize-none" />
                            </div>
                        </div>
                        <div className="p-6 border-t border-gray-100 flex gap-3 justify-end">
                            <button onClick={() => setMaterialModal(false)} className="px-5 py-2.5 border border-gray-200 rounded-xl text-sm font-bold text-gray-600 hover:border-gray-300 transition-colors">إلغاء</button>
                            <button onClick={handleSaveMaterial} disabled={savingMaterial || !editMaterial.title?.trim() || !editMaterial.url?.trim()}
                                className="px-6 py-2.5 bg-[#00833e] hover:bg-[#006f34] text-white rounded-xl text-sm font-bold transition-colors disabled:opacity-50">
                                {savingMaterial ? 'جارٍ الحفظ...' : 'حفظ'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Linking Modal */}
            {linkingModal && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-md z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl flex flex-col max-h-[80vh]">
                        <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                            <h3 className="text-lg font-black text-[#121f3e]">ربط محتوى بالباقة</h3>
                            <button onClick={() => setLinkingModal(false)} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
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
                                    placeholder="ابحث عن كورس أو باقة..."
                                    className="w-full bg-white border border-gray-200 rounded-2xl pr-10 pl-4 py-3 outline-none focus:border-primary font-bold text-sm"
                                    onKeyUp={e => e.key === 'Enter' && handleSearch()}
                                />
                                <button onClick={handleSearch} className="absolute left-2 top-1/2 -translate-y-1/2 bg-[#00833e] text-white text-xs font-bold px-4 py-1.5 rounded-xl">بحث</button>
                            </div>
                        </div>
                        <div className="flex-1 overflow-y-auto p-4 space-y-2">
                            {searching ? (
                                <div className="p-10 text-center text-gray-400 font-bold">جاري البحث...</div>
                            ) : availableItems.length === 0 ? (
                                <div className="p-10 text-center text-gray-400 text-sm">ابدأ البحث للعثور على عناصر لربطها.</div>
                            ) : (
                                availableItems.map(item => (
                                    <div key={item.id} className="flex items-center justify-between p-3 rounded-2xl border border-gray-100 bg-white hover:border-blue-200 transition-all group">
                                        <div className="flex items-center gap-3">
                                            <div className={`p-2 rounded-lg ${item.type === 'package' ? 'bg-purple-50 text-purple-600' : 'bg-blue-50 text-blue-600'}`}>
                                                {item.type === 'package' ? <PackageIcon className="w-4 h-4" /> : <BookOpen className="w-4 h-4" />}
                                            </div>
                                            <div>
                                                <p className="font-bold text-gray-900 text-sm">{item.title}</p>
                                                <p className="text-[10px] text-gray-400 uppercase font-black">{item.type === 'package' ? 'باقة' : 'كورس'}</p>
                                            </div>
                                        </div>
                                        <button onClick={() => handleLink(item.id, item.type)} disabled={savingPkg} className="bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white px-4 py-2 rounded-xl text-xs font-black transition-all">
                                            {savingPkg ? '...' : 'ربط'}
                                        </button>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Level Modal */}
            {levelModal && editLevel && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden" dir="rtl">
                        <div className="p-6 border-b border-gray-100">
                            <h2 className="text-xl font-black text-[#121f3e]">{editLevel.id ? 'تعديل المستوى' : 'مستوى جديد'}</h2>
                        </div>
                        <div className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1.5">اسم المستوى *</label>
                                <input 
                                    autoFocus
                                    value={editLevel.title || ''} 
                                    onChange={e => setEditLevel(p => ({ ...p, title: e.target.value }))}
                                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm font-bold focus:outline-none focus:border-[#00833e] transition-colors"
                                    placeholder="مثال: المستوى الأول - أساسيات" 
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1.5">الترتيب</label>
                                <input 
                                    type="number"
                                    value={editLevel.sort_order ?? 0} 
                                    onChange={e => setEditLevel(p => ({ ...p, sort_order: parseInt(e.target.value) }))}
                                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm font-bold focus:outline-none focus:border-[#00833e] transition-colors"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1.5">وصف اختياري</label>
                                <textarea 
                                    value={editLevel.description || ''} 
                                    onChange={e => setEditLevel(p => ({ ...p, description: e.target.value }))}
                                    rows={3} 
                                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm font-bold focus:outline-none focus:border-[#00833e] transition-colors resize-none" 
                                />
                            </div>
                        </div>
                        <div className="p-6 border-t border-gray-100 flex gap-3 justify-end">
                            <button onClick={() => setLevelModal(false)} className="px-6 font-bold text-gray-400 hover:text-gray-600 transition-colors">إلغاء</button>
                            <button 
                                onClick={handleSaveLevel} 
                                disabled={savingLevel || !editLevel.title?.trim()}
                                className="px-8 py-3 bg-[#00833e] hover:bg-[#006f34] text-white rounded-2xl text-sm font-black transition-all disabled:opacity-50 shadow-lg shadow-green-200"
                            >
                                {savingLevel ? 'جارٍ الحفظ...' : 'حفظ المستوى'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Instructor Access Modal */}
            {accessModal && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden" dir="rtl">
                        <div className="p-6 border-b border-gray-100">
                            <h2 className="text-xl font-black text-[#121f3e]">تعيين محاضر للباقة</h2>
                        </div>
                        <div className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1.5">اختر المحاضر *</label>
                                <select 
                                    value={newAccess.instructor_id || ''} 
                                    onChange={e => setNewAccess(p => ({ ...p, instructor_id: e.target.value }))}
                                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm font-bold focus:outline-none focus:border-[#00833e] transition-colors bg-white"
                                >
                                    <option value="">-- اختر المحاضر --</option>
                                    {instructors.map(i => <option key={i.id} value={i.id}>{i.full_name}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1.5">نطاق الصلاحية</label>
                                <select 
                                    value={newAccess.level_id || ''} 
                                    onChange={e => setNewAccess(p => ({ ...p, level_id: e.target.value || undefined }))}
                                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm font-bold focus:outline-none focus:border-[#00833e] transition-colors bg-white"
                                >
                                    <option value="">كامل الباقة (جميع المستويات)</option>
                                    {levels.map(l => <option key={l.id} value={l.id}>{l.title}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1.5">نوع الوصول</label>
                                <div className="grid grid-cols-2 gap-3">
                                    <button 
                                        type="button"
                                        onClick={() => setNewAccess(p => ({ ...p, access_type: 'full' }))}
                                        className={`py-3 rounded-2xl border text-sm font-bold transition-all ${newAccess.access_type === 'full' ? 'border-[#00833e] bg-[#00833e]/5 text-[#00833e]' : 'border-gray-100 text-gray-400 rotate-0'}`}
                                    >
                                        صلاحية كاملة
                                    </button>
                                    <button 
                                        type="button"
                                        onClick={() => setNewAccess(p => ({ ...p, access_type: 'view_only' }))}
                                        className={`py-3 rounded-2xl border text-sm font-bold transition-all ${newAccess.access_type === 'view_only' ? 'border-[#00833e] bg-[#00833e]/5 text-[#00833e]' : 'border-gray-100 text-gray-400'}`}
                                    >
                                        مشاهدة فقط
                                    </button>
                                </div>
                                <p className="text-[10px] text-gray-400 mt-2 pr-1">الصلاحية الكاملة تسمح للمحاضر بكتابة التقارير والتقييمات للطلاب.</p>
                            </div>
                        </div>
                        <div className="p-6 border-t border-gray-100 flex gap-3 justify-end">
                            <button onClick={() => setAccessModal(false)} className="px-6 font-bold text-gray-400 hover:text-gray-600 transition-colors">إلغاء</button>
                            <button 
                                onClick={handleGrantAccess} 
                                disabled={savingAccess || !newAccess.instructor_id}
                                className="px-8 py-3 bg-[#00833e] hover:bg-[#006f34] text-white rounded-2xl text-sm font-black transition-all disabled:opacity-50 shadow-lg shadow-green-200"
                            >
                                {savingAccess ? 'جارٍ التعيين...' : 'تأكيد التعيين'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
