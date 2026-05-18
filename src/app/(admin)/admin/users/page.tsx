"use client";

import { useEffect, useState, useTransition } from "react";
import {
    Users, UserPlus, Trash2, Edit2, Search, X, Save,
    Loader2, GraduationCap, BookOpen, Shield, Eye, EyeOff,
    ChevronDown, RefreshCw, AlertCircle
} from "lucide-react";
import {
    adminCreateUser, adminUpdateProfile, adminDeleteUser, adminGetAllProfiles,
    type CreateUserInput
} from "@/app/actions/admin-users";
import { Profile } from "@/lib/api";
import { getMediaUrl } from "@/lib/utils";

const ROLE_LABELS: Record<string, { label: string; color: string; icon: React.ElementType }> = {
    student: { label: "طالب", color: "bg-blue-50 text-blue-700", icon: BookOpen },
    instructor: { label: "محاضر", color: "bg-green-50 text-green-700", icon: GraduationCap },
    admin: { label: "مدير", color: "bg-purple-50 text-purple-700", icon: Shield },
};

const EMPTY_FORM: CreateUserInput = {
    email: "", password: "", full_name: "", role: "student", bio: "", avatar_url: ""
};

export default function AdminUsersPage() {
    const [profiles, setProfiles] = useState<Profile[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [search, setSearch] = useState("");
    const [roleFilter, setRoleFilter] = useState<"all" | "student" | "instructor" | "admin">("all");

    // Add user modal
    const [showAdd, setShowAdd] = useState(false);
    const [form, setForm] = useState<CreateUserInput>(EMPTY_FORM);
    const [showPass, setShowPass] = useState(false);
    const [addError, setAddError] = useState<string | null>(null);
    const [isPending, startTransition] = useTransition();

    // Edit user modal
    const [editUser, setEditUser] = useState<Profile | null>(null);
    const [editForm, setEditForm] = useState<{
        full_name?: string;
        role?: string;
        bio?: string;
        avatar_url?: string;
        show_in_banner?: boolean;
        display_order?: number;
    }>({});
    const [editPending, startEditTransition] = useTransition();

    // Delete confirm
    const [deleteId, setDeleteId] = useState<string | null>(null);
    const [deletePending, startDeleteTransition] = useTransition();

    const load = async () => {
        setLoading(true);
        setError(null);
        const { data, error: err } = await adminGetAllProfiles();
        if (err) {
            setError(err);
        } else {
            setProfiles((data as Profile[]) || []);
        }
        setLoading(false);
    };

    useEffect(() => { load(); }, []);

    const handleAdd = () => {
        setAddError(null);
        if (!form.email || !form.password || !form.full_name) {
            setAddError("البريد الإلكتروني وكلمة السر والاسم مطلوبة");
            return;
        }
        startTransition(async () => {
            const { error: err } = await adminCreateUser(form);
            if (err) {
                setAddError(err);
            } else {
                setShowAdd(false);
                setForm(EMPTY_FORM);
                await load();
            }
        });
    };

    const handleEdit = () => {
        if (!editUser) return;
        startEditTransition(async () => {
            const safeForm = {
                ...editForm,
                full_name: editForm.full_name ?? undefined,
                bio: editForm.bio ?? undefined,
                avatar_url: editForm.avatar_url ?? undefined,
            };
            const { error: err } = await adminUpdateProfile(editUser.id, safeForm);
            if (!err) {
                setEditUser(null);
                await load();
            }
        });
    };

    const handleDelete = (id: string) => {
        startDeleteTransition(async () => {
            await adminDeleteUser(id);
            setDeleteId(null);
            await load();
        });
    };

    const filtered = profiles.filter(p => {
        const matchesRole = roleFilter === "all" || p.role === roleFilter;
        const matchesSearch = !search || (p.full_name || "").toLowerCase().includes(search.toLowerCase());
        return matchesRole && matchesSearch;
    });

    const counts = {
        all: profiles.length,
        student: profiles.filter(p => p.role === "student").length,
        instructor: profiles.filter(p => p.role === "instructor").length,
        admin: profiles.filter(p => p.role === "admin").length,
    };

    return (
        <div className="space-y-6" dir="rtl">

            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-xl font-black text-gray-900">إدارة المستخدمين</h1>
                    <p className="text-sm text-gray-500 mt-0.5">عرض وإضافة وتعديل الطلاب والمحاضرين</p>
                </div>
                <div className="flex gap-2">
                    <button onClick={load} className="p-2 rounded-lg hover:bg-gray-100 transition-colors">
                        <RefreshCw className="w-4 h-4 text-gray-500" />
                    </button>
                    <button
                        onClick={() => { setShowAdd(true); setAddError(null); }}
                        className="flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-bold hover:opacity-90 transition-opacity"
                        style={{ backgroundColor: "var(--primary, #194685)" }}
                    >
                        <UserPlus className="w-4 h-4" /> إضافة مستخدم
                    </button>
                </div>
            </div>

            {/* Service role warning */}
            {error && error.includes("SERVICE_ROLE_KEY") && (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                    <div className="text-sm">
                        <p className="font-bold text-amber-800">يلزم إضافة Service Role Key</p>
                        <p className="text-amber-700 mt-1">
                            أضف هذا السطر في ملف <code className="bg-amber-100 px-1 rounded">.env.local</code>:
                        </p>
                        <code className="block bg-amber-100 rounded-lg px-3 py-2 mt-2 text-amber-900 text-xs">
                            SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here
                        </code>
                        <p className="text-amber-700 mt-1 text-xs">
                            من Supabase → Project Settings → API → service_role (secret)
                        </p>
                    </div>
                </div>
            )}

            {/* Stats tabs */}
            <div className="flex gap-2 flex-wrap">
                {(["all", "student", "instructor", "admin"] as const).map(r => {
                    const count = counts[r];
                    return (
                        <button
                            key={r}
                            onClick={() => setRoleFilter(r)}
                            className={`px-4 py-2 rounded-xl text-sm font-bold transition-colors ${roleFilter === r ? "text-white" : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"}`}
                            style={roleFilter === r ? { backgroundColor: "var(--primary, #194685)" } : {}}
                        >
                            {r === "all" ? "الكل" : ROLE_LABELS[r]?.label}
                            <span className={`mr-1.5 text-xs px-1.5 py-0.5 rounded-full ${roleFilter === r ? "bg-white/20 text-white" : "bg-gray-100 text-gray-500"}`}>
                                {count}
                            </span>
                        </button>
                    );
                })}
            </div>

            {/* Search */}
            <div className="relative">
                <Search className="absolute right-3 top-2.5 w-4 h-4 text-gray-400" />
                <input
                    type="text"
                    placeholder="ابحث بالاسم..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    className="w-full pr-10 pl-4 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-300"
                />
            </div>

            {/* Table */}
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                {loading ? (
                    <div className="flex items-center justify-center py-16">
                        <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
                    </div>
                ) : error && !error.includes("SERVICE_ROLE_KEY") ? (
                    <div className="py-10 text-center text-red-500 text-sm font-semibold">{error}</div>
                ) : filtered.length === 0 ? (
                    <div className="py-16 text-center">
                        <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                        <p className="text-gray-500 font-semibold">لا يوجد مستخدمون</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm min-w-[700px]">
                                <thead className="bg-gray-50 border-b border-gray-100">
                                    <tr>
                                        <th className="text-right px-5 py-3 font-bold text-gray-600">المستخدم</th>
                                        <th className="text-center px-4 py-3 font-bold text-gray-600">الدور</th>
                                        <th className="text-right px-4 py-3 font-bold text-gray-600">نبذة</th>
                                        <th className="text-center px-4 py-3 font-bold text-gray-600">البانر</th>
                                        <th className="text-center px-4 py-3 font-bold text-gray-600">تاريخ الانضمام</th>
                                        <th className="text-center px-4 py-3 font-bold text-gray-600">إجراءات</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filtered.map(prof => {
                                        const roleInfo = ROLE_LABELS[prof.role] || ROLE_LABELS.student;
                                        const RoleIcon = roleInfo.icon;
                                        return (
                                            <tr key={prof.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                                                {/* Avatar + Name */}
                                                <td className="px-5 py-4">
                                                    <div className="flex items-center gap-3">
                                                        {prof.avatar_url ? (
                                                            <img src={getMediaUrl(prof.avatar_url)} alt="" className="w-10 h-10 rounded-full object-cover border" />
                                                        ) : (
                                                            <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-black text-base shrink-0"
                                                                style={{ backgroundColor: "var(--primary, #194685)" }}>
                                                                {(prof.full_name || "؟").charAt(0)}
                                                            </div>
                                                        )}
                                                        <div>
                                                            <p className="font-bold text-gray-900 leading-tight">{prof.full_name || "بدون اسم"}</p>
                                                            <p className="text-xs text-gray-400 mt-0.5 font-mono">{prof.id.slice(0, 8)}…</p>
                                                        </div>
                                                    </div>
                                                </td>
                                                {/* Role */}
                                                <td className="px-4 py-4 text-center">
                                                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${roleInfo.color}`}>
                                                        <RoleIcon className="w-3.5 h-3.5" />
                                                        {roleInfo.label}
                                                    </span>
                                                </td>
                                                {/* Bio */}
                                                <td className="px-4 py-4 max-w-[200px]">
                                                    <p className="text-xs text-gray-500 line-clamp-2">{prof.bio || "—"}</p>
                                                </td>
                                                {/* Banner */}
                                                <td className="px-4 py-4 text-center">
                                                    {prof.show_in_banner ? (
                                                        <span className="text-xs font-bold text-green-600 bg-green-50 px-2 py-0.5 rounded-full">ظاهر</span>
                                                    ) : (
                                                        <span className="text-xs text-gray-400">—</span>
                                                    )}
                                                </td>
                                                {/* Date */}
                                                <td className="px-4 py-4 text-center text-xs text-gray-400">
                                                    {new Date(prof.created_at).toLocaleDateString("ar")}
                                                </td>
                                                {/* Actions */}
                                                <td className="px-4 py-4">
                                                    <div className="flex items-center justify-center gap-2">
                                                        <button
                                                            onClick={() => { setEditUser(prof); setEditForm({ full_name: prof.full_name || "", role: prof.role, bio: prof.bio || "", avatar_url: prof.avatar_url || "", show_in_banner: prof.show_in_banner, display_order: prof.display_order }); }}
                                                            className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-500 hover:text-blue-700 transition-colors"
                                                            title="تعديل"
                                                        >
                                                            <Edit2 className="w-4 h-4" />
                                                        </button>
                                                        <button
                                                            onClick={() => setDeleteId(prof.id)}
                                                            className="p-1.5 rounded-lg hover:bg-red-50 text-red-400 hover:text-red-600 transition-colors"
                                                            title="حذف"
                                                        >
                                                            <Trash2 className="w-4 h-4" />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>

            {/* ── Add User Modal ── */}
            {showAdd && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 space-y-4" dir="rtl">
                        <div className="flex items-center justify-between">
                            <h2 className="text-lg font-black text-gray-900">إضافة مستخدم جديد</h2>
                            <button onClick={() => setShowAdd(false)}><X className="w-5 h-5 text-gray-400" /></button>
                        </div>

                        {addError && (
                            <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700 font-semibold">
                                {addError}
                            </div>
                        )}

                        <div className="space-y-3">
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">الاسم الكامل *</label>
                                <input type="text" value={form.full_name} onChange={e => setForm(f => ({ ...f, full_name: e.target.value }))}
                                    placeholder="أحمد محمد"
                                    className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">البريد الإلكتروني *</label>
                                <input type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                                    placeholder="example@email.com" dir="ltr"
                                    className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">كلمة السر *</label>
                                <div className="relative">
                                    <input type={showPass ? "text" : "password"} value={form.password}
                                        onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                                        placeholder="8 أحرف على الأقل" dir="ltr"
                                        className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 pl-10" />
                                    <button onClick={() => setShowPass(s => !s)} type="button"
                                        className="absolute left-2 top-2.5 text-gray-400 hover:text-gray-600">
                                        {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                    </button>
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">الدور</label>
                                <div className="relative">
                                    <select value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value as CreateUserInput["role"] }))}
                                        className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 appearance-none">
                                        <option value="student">طالب</option>
                                        <option value="instructor">محاضر</option>
                                        <option value="admin">مدير</option>
                                    </select>
                                    <ChevronDown className="absolute left-3 top-3 w-4 h-4 text-gray-400 pointer-events-none" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">رابط الصورة الشخصية</label>
                                <input type="text" value={form.avatar_url} onChange={e => setForm(f => ({ ...f, avatar_url: e.target.value }))}
                                    placeholder="https://..."
                                    className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">نبذة (اختياري)</label>
                                <textarea value={form.bio} onChange={e => setForm(f => ({ ...f, bio: e.target.value }))}
                                    rows={2} placeholder="نبذة مختصرة..."
                                    className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 resize-none" />
                            </div>
                        </div>

                        <div className="flex gap-3 pt-2">
                            <button onClick={handleAdd} disabled={isPending}
                                className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-white font-bold text-sm disabled:opacity-60"
                                style={{ backgroundColor: "var(--primary, #194685)" }}>
                                {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4" />}
                                {isPending ? "جاري الإضافة..." : "إضافة المستخدم"}
                            </button>
                            <button onClick={() => setShowAdd(false)}
                                className="px-4 py-2.5 rounded-xl border border-gray-200 text-gray-600 font-bold text-sm hover:bg-gray-50">
                                إلغاء
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ── Edit User Modal ── */}
            {editUser && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 space-y-4" dir="rtl">
                        <div className="flex items-center justify-between">
                            <h2 className="text-lg font-black text-gray-900">تعديل: {editUser.full_name}</h2>
                            <button onClick={() => setEditUser(null)}><X className="w-5 h-5 text-gray-400" /></button>
                        </div>
                        <div className="space-y-3">
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">الاسم الكامل</label>
                                <input type="text" value={editForm.full_name || ""} onChange={e => setEditForm(f => ({ ...f, full_name: e.target.value }))}
                                    className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">الدور</label>
                                <div className="relative">
                                    <select value={editForm.role || "student"} onChange={e => setEditForm(f => ({ ...f, role: e.target.value as Profile["role"] }))}
                                        className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 appearance-none">
                                        <option value="student">طالب</option>
                                        <option value="instructor">محاضر</option>
                                        <option value="admin">مدير</option>
                                    </select>
                                    <ChevronDown className="absolute left-3 top-3 w-4 h-4 text-gray-400 pointer-events-none" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">رابط الصورة</label>
                                <input type="text" value={editForm.avatar_url || ""} onChange={e => setEditForm(f => ({ ...f, avatar_url: e.target.value }))}
                                    className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">نبذة</label>
                                <textarea value={editForm.bio || ""} onChange={e => setEditForm(f => ({ ...f, bio: e.target.value }))}
                                    rows={3}
                                    className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 resize-none" />
                            </div>
                            <label className="flex items-center gap-3 cursor-pointer">
                                <input type="checkbox" checked={!!editForm.show_in_banner}
                                    onChange={e => setEditForm(f => ({ ...f, show_in_banner: e.target.checked }))}
                                    className="w-4 h-4 accent-[#194685]" />
                                <span className="text-sm font-bold text-gray-700">ظهور في بانر المحاضرين (الرئيسية)</span>
                            </label>
                            {editForm.show_in_banner && (
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-1">ترتيب الظهور</label>
                                    <input type="number" value={editForm.display_order || 0}
                                        onChange={e => setEditForm(f => ({ ...f, display_order: Number(e.target.value) }))}
                                        className="w-24 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none text-center" />
                                </div>
                            )}

                            {/* Gamification Settings */}
                            <div className="pt-4 border-t border-gray-100">
                                <h3 className="text-sm font-bold text-gray-900 mb-3">إعدادات النقاط (Gamification)</h3>
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-[10px] font-bold text-gray-500 mb-1">النقاط</label>
                                        <input type="number" value={editForm.points || 0}
                                            onChange={e => setEditForm(f => ({ ...f, points: Number(e.target.value) }))}
                                            className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-bold text-gray-500 mb-1">الأيام المتتالية (Streak)</label>
                                        <input type="number" value={editForm.current_streak || 0}
                                            onChange={e => setEditForm(f => ({ ...f, current_streak: Number(e.target.value) }))}
                                            className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" />
                                    </div>
                                    <div className="col-span-2">
                                        <label className="block text-[10px] font-bold text-gray-500 mb-1">اسم الرتبة (Rank)</label>
                                        <input type="text" value={editForm.rank_title || ""}
                                            onChange={e => setEditForm(f => ({ ...f, rank_title: e.target.value }))}
                                            placeholder="مثال: مبرمج محترف"
                                            className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" />
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="flex gap-3 pt-2">
                            <button onClick={handleEdit} disabled={editPending}
                                className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-white font-bold text-sm disabled:opacity-60"
                                style={{ backgroundColor: "var(--primary, #194685)" }}>
                                {editPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                                حفظ التغييرات
                            </button>
                            <button onClick={() => setEditUser(null)}
                                className="px-4 py-2.5 rounded-xl border border-gray-200 text-gray-600 font-bold text-sm hover:bg-gray-50">
                                إلغاء
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ── Delete Confirm ── */}
            {deleteId && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 text-center space-y-4" dir="rtl">
                        <div className="w-14 h-14 bg-red-50 rounded-full flex items-center justify-center mx-auto">
                            <Trash2 className="w-7 h-7 text-red-500" />
                        </div>
                        <h2 className="text-lg font-black text-gray-900">هل أنت متأكد؟</h2>
                        <p className="text-sm text-gray-500">سيتم حذف المستخدم نهائياً مع كل بياناته</p>
                        <div className="flex gap-3">
                            <button onClick={() => handleDelete(deleteId)} disabled={deletePending}
                                className="flex-1 py-2.5 rounded-xl bg-red-500 text-white font-bold text-sm hover:bg-red-600 disabled:opacity-60">
                                {deletePending ? "جاري الحذف..." : "نعم، احذف"}
                            </button>
                            <button onClick={() => setDeleteId(null)}
                                className="flex-1 py-2.5 rounded-xl border border-gray-200 text-gray-600 font-bold text-sm hover:bg-gray-50">
                                إلغاء
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
