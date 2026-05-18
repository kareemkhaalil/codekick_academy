"use client";

import { useState, useEffect } from "react";
import {
    Users, Plus, Trash2, CalendarDays, UserPlus, Edit3,
    AlertCircle, ChevronDown, ChevronUp, Video, Loader2
} from "lucide-react";
import {
    getGroups,
    deleteGroup,
    getInstructorsForGroups,
    getCoursesForGroups,
    getPackagesForGroups,
} from "@/app/actions/groups";
import type { Group } from "@/types/database";
import GroupFormModal from "@/components/admin/GroupFormModal";
import AssignStudentModal from "@/components/admin/AssignStudentModal";

const DAY_NAMES_AR: Record<number, string> = {
    0: "الأحد",
    1: "الإثنين",
    2: "الثلاثاء",
    3: "الأربعاء",
    4: "الخميس",
    5: "الجمعة",
    6: "السبت",
};

const STATUS_CONFIG: Record<string, { label: string; color: string }> = {
    pending: { label: "قيد الإعداد", color: "bg-amber-100 text-amber-700" },
    active: { label: "نشطة", color: "bg-emerald-100 text-emerald-700" },
    completed: { label: "مكتملة", color: "bg-gray-100 text-gray-600" },
};

export default function AdminGroupsPage() {
    const [groups, setGroups] = useState<Group[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [showFormModal, setShowFormModal] = useState(false);
    const [editingGroup, setEditingGroup] = useState<Group | null>(null);
    const [assignGroup, setAssignGroup] = useState<Group | null>(null);
    const [expandedGroup, setExpandedGroup] = useState<string | null>(null);
    const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

    // Dropdown data
    const [instructors, setInstructors] = useState<any[]>([]);
    const [courses, setCourses] = useState<any[]>([]);
    const [packages, setPackages] = useState<any[]>([]);

    const fetchAll = async () => {
        setLoading(true);
        const [groupsRes, instrRes, courseRes, pkgRes] = await Promise.all([
            getGroups(),
            getInstructorsForGroups(),
            getCoursesForGroups(),
            getPackagesForGroups(),
        ]);
        if (groupsRes.data) setGroups(groupsRes.data);
        if (groupsRes.error) setError(groupsRes.error);
        if (instrRes.data) setInstructors(instrRes.data);
        if (courseRes.data) setCourses(courseRes.data);
        if (pkgRes.data) setPackages(pkgRes.data);
        setLoading(false);
    };

    useEffect(() => {
        fetchAll();
    }, []);

    const handleDelete = async (id: string) => {
        const res = await deleteGroup(id);
        if (res.error) {
            setError(res.error);
        } else {
            setGroups((prev) => prev.filter((g) => g.id !== id));
            setDeleteConfirm(null);
        }
    };

    const handleFormClose = () => {
        setShowFormModal(false);
        setEditingGroup(null);
        fetchAll();
    };

    const handleAssignClose = () => {
        setAssignGroup(null);
        fetchAll();
    };

    return (
        <div className="space-y-8 pb-10" dir="rtl">
            {/* ── Header ── */}
            <div className="flex items-center justify-between flex-wrap gap-4">
                <div>
                    <h1 className="text-3xl font-black text-demi-secondary">
                        إدارة المجموعات
                    </h1>
                    <p className="text-demi-text-muted font-bold mt-1">
                        إنشاء المجموعات الدراسية وتسكين الطلاب وتحديد المواعيد
                    </p>
                </div>
                <button
                    onClick={() => {
                        setEditingGroup(null);
                        setShowFormModal(true);
                    }}
                    className="flex items-center gap-2 bg-demi-primary text-white font-black text-sm px-6 py-3.5 rounded-2xl shadow-lg shadow-demi-primary/20 hover:scale-105 transition-transform"
                >
                    <Plus className="w-5 h-5" />
                    إنشاء مجموعة جديدة
                </button>
            </div>

            {/* ── Error Banner ── */}
            {error && (
                <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-center gap-3 text-red-700">
                    <AlertCircle className="w-5 h-5 shrink-0" />
                    <p className="text-sm font-bold">{error}</p>
                    <button
                        onClick={() => setError(null)}
                        className="mr-auto text-xs font-black bg-red-100 px-3 py-1 rounded-lg hover:bg-red-200 transition-colors"
                    >
                        إغلاق
                    </button>
                </div>
            )}

            {/* ── Loading ── */}
            {loading && (
                <div className="flex justify-center py-20">
                    <Loader2 className="w-10 h-10 animate-spin text-demi-primary" />
                </div>
            )}

            {/* ── Empty State ── */}
            {!loading && groups.length === 0 && (
                <div className="bg-white rounded-[40px] p-20 border border-dashed border-demi-border text-center">
                    <div className="w-20 h-20 bg-demi-bg rounded-full flex items-center justify-center mx-auto mb-6">
                        <Users className="text-demi-border w-10 h-10" />
                    </div>
                    <h3 className="font-black text-demi-secondary text-xl mb-2">
                        لا توجد مجموعات بعد
                    </h3>
                    <p className="text-demi-text-muted text-sm font-bold mb-8">
                        أنشئ أول مجموعة دراسية وابدأ بتسكين الطلاب
                    </p>
                    <button
                        onClick={() => setShowFormModal(true)}
                        className="bg-demi-primary text-white px-8 py-4 rounded-2xl font-black text-sm shadow-xl shadow-demi-primary/20 hover:scale-105 transition-transform"
                    >
                        إنشاء مجموعة جديدة
                    </button>
                </div>
            )}

            {/* ── Groups Grid ── */}
            {!loading && groups.length > 0 && (
                <div className="space-y-5">
                    {groups.map((group) => {
                        const isFull =
                            (group.student_count || 0) >= group.max_capacity;
                        const statusCfg =
                            STATUS_CONFIG[group.status] || STATUS_CONFIG.pending;
                        const isExpanded = expandedGroup === group.id;

                        return (
                            <div
                                key={group.id}
                                className="bg-white rounded-[32px] border border-demi-border/30 shadow-sm hover:shadow-lg transition-all overflow-hidden"
                            >
                                {/* Main Row */}
                                <div className="p-6 flex items-center gap-6 flex-wrap">
                                    {/* Icon */}
                                    <div className="w-14 h-14 rounded-2xl bg-demi-primary/10 flex items-center justify-center shrink-0">
                                        <Users className="w-7 h-7 text-demi-primary" />
                                    </div>

                                    {/* Info */}
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-3 flex-wrap mb-1">
                                            <h3 className="font-black text-demi-secondary text-lg truncate">
                                                {group.name}
                                            </h3>
                                            <span
                                                className={`text-[10px] font-black px-2.5 py-1 rounded-lg ${statusCfg.color}`}
                                            >
                                                {statusCfg.label}
                                            </span>
                                            {isFull && (
                                                <span className="text-[10px] font-black px-2.5 py-1 rounded-lg bg-red-100 text-red-600">
                                                    المجموعة ممتلئة
                                                </span>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-4 text-xs text-demi-text-muted font-bold flex-wrap">
                                            <span>
                                                المعلم:{" "}
                                                <span className="text-demi-secondary">
                                                    {group.instructor?.full_name || "—"}
                                                </span>
                                            </span>
                                            {group.course && (
                                                <span>
                                                    الكورس:{" "}
                                                    <span className="text-demi-secondary">
                                                        {group.course.title}
                                                    </span>
                                                </span>
                                            )}
                                            {group.package && (
                                                <span>
                                                    الباقة:{" "}
                                                    <span className="text-demi-secondary">
                                                        {group.package.title}
                                                    </span>
                                                </span>
                                            )}
                                            {group.level && (
                                                <span>
                                                    المستوى:{" "}
                                                    <span className="text-demi-secondary">
                                                        {group.level.title}
                                                    </span>
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    {/* Capacity Badge */}
                                    <div className="flex flex-col items-center gap-1 shrink-0">
                                        <div
                                            className={`text-2xl font-black ${
                                                isFull
                                                    ? "text-red-500"
                                                    : "text-demi-secondary"
                                            }`}
                                        >
                                            {group.student_count || 0}
                                            <span className="text-sm text-demi-text-muted font-bold">
                                                /{group.max_capacity}
                                            </span>
                                        </div>
                                        <span className="text-[10px] text-demi-text-muted font-bold">
                                            طالب
                                        </span>
                                    </div>

                                    {/* Actions */}
                                    <div className="flex items-center gap-2 shrink-0">
                                        <button
                                            onClick={() => setAssignGroup(group)}
                                            disabled={isFull}
                                            className={`flex items-center gap-1.5 text-xs font-black px-4 py-2.5 rounded-xl transition-all ${
                                                isFull
                                                    ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                                                    : "bg-demi-primary/10 text-demi-primary hover:bg-demi-primary hover:text-white"
                                            }`}
                                        >
                                            <UserPlus className="w-4 h-4" />
                                            تسكين طالب
                                        </button>
                                        <button
                                            onClick={() => {
                                                setEditingGroup(group);
                                                setShowFormModal(true);
                                            }}
                                            className="p-2.5 rounded-xl bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors"
                                            title="تعديل"
                                        >
                                            <Edit3 className="w-4 h-4" />
                                        </button>
                                        {deleteConfirm === group.id ? (
                                            <div className="flex items-center gap-1">
                                                <button
                                                    onClick={() => handleDelete(group.id)}
                                                    className="text-[10px] font-black bg-red-500 text-white px-3 py-2 rounded-xl"
                                                >
                                                    تأكيد الحذف
                                                </button>
                                                <button
                                                    onClick={() => setDeleteConfirm(null)}
                                                    className="text-[10px] font-black bg-gray-100 text-gray-600 px-3 py-2 rounded-xl"
                                                >
                                                    إلغاء
                                                </button>
                                            </div>
                                        ) : (
                                            <button
                                                onClick={() =>
                                                    setDeleteConfirm(group.id)
                                                }
                                                className="p-2.5 rounded-xl bg-red-50 text-red-500 hover:bg-red-100 transition-colors"
                                                title="حذف"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        )}
                                        <button
                                            onClick={() =>
                                                setExpandedGroup(
                                                    isExpanded ? null : group.id
                                                )
                                            }
                                            className="p-2.5 rounded-xl bg-demi-bg text-demi-text-muted hover:bg-gray-200 transition-colors"
                                        >
                                            {isExpanded ? (
                                                <ChevronUp className="w-4 h-4" />
                                            ) : (
                                                <ChevronDown className="w-4 h-4" />
                                            )}
                                        </button>
                                    </div>
                                </div>

                                {/* Expanded Details */}
                                {isExpanded && (
                                    <div className="border-t border-demi-border/30 bg-demi-bg/30 p-6 space-y-6">
                                        {/* Schedules */}
                                        <div>
                                            <h4 className="font-black text-demi-secondary text-sm mb-3 flex items-center gap-2">
                                                <CalendarDays className="w-4 h-4 text-demi-primary" />
                                                المواعيد
                                            </h4>
                                            {group.schedules &&
                                            group.schedules.length > 0 ? (
                                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                                                    {group.schedules.map((s) => (
                                                        <div
                                                            key={s.id}
                                                            className="bg-white rounded-2xl p-4 border border-demi-border/30 flex items-center gap-3"
                                                        >
                                                            <div className="w-10 h-10 rounded-xl bg-demi-primary/10 flex items-center justify-center text-demi-primary shrink-0">
                                                                <CalendarDays className="w-5 h-5" />
                                                            </div>
                                                            <div>
                                                                <p className="font-black text-demi-secondary text-sm">
                                                                    {DAY_NAMES_AR[s.day_of_week]}
                                                                </p>
                                                                <p className="text-[11px] text-demi-text-muted font-bold" dir="ltr">
                                                                    {s.start_time.slice(0, 5)} — {s.end_time.slice(0, 5)}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            ) : (
                                                <p className="text-sm text-demi-text-muted font-bold">
                                                    لا توجد مواعيد محددة
                                                </p>
                                            )}
                                        </div>

                                        {/* Zoom Link */}
                                        {group.zoom_join_url && (
                                            <div className="flex items-center gap-3 bg-blue-50 rounded-2xl p-4 border border-blue-100">
                                                <Video className="w-5 h-5 text-blue-600 shrink-0" />
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-xs font-black text-blue-700 mb-0.5">
                                                        رابط Zoom الدائم
                                                    </p>
                                                    <p className="text-[11px] text-blue-500 font-bold truncate" dir="ltr">
                                                        {group.zoom_join_url}
                                                    </p>
                                                </div>
                                            </div>
                                        )}

                                        {/* Students List */}
                                        <div>
                                            <h4 className="font-black text-demi-secondary text-sm mb-3 flex items-center gap-2">
                                                <Users className="w-4 h-4 text-demi-primary" />
                                                الطلاب المسجلين ({group.student_count || 0})
                                            </h4>
                                            {group.students &&
                                            group.students.length > 0 ? (
                                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                                                    {group.students.map((gs: any) => (
                                                        <div
                                                            key={gs.student_id}
                                                            className="bg-white rounded-2xl p-3 border border-demi-border/30 flex items-center gap-3"
                                                        >
                                                            <div className="w-9 h-9 rounded-xl bg-demi-bg flex items-center justify-center text-demi-primary shrink-0 overflow-hidden">
                                                                {gs.student?.avatar_url ? (
                                                                    <img
                                                                        src={gs.student.avatar_url}
                                                                        alt=""
                                                                        className="w-full h-full object-cover"
                                                                    />
                                                                ) : (
                                                                    <Users className="w-4 h-4" />
                                                                )}
                                                            </div>
                                                            <div className="min-w-0">
                                                                <p className="font-black text-demi-secondary text-xs truncate">
                                                                    {gs.student?.full_name || "—"}
                                                                </p>
                                                                <p className="text-[10px] text-demi-text-muted font-bold truncate">
                                                                    {gs.student?.email || ""}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            ) : (
                                                <p className="text-sm text-demi-text-muted font-bold">
                                                    لم يتم تسكين أي طالب بعد
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}

            {/* ── Modals ── */}
            {showFormModal && (
                <GroupFormModal
                    group={editingGroup}
                    instructors={instructors}
                    courses={courses}
                    packages={packages}
                    onClose={handleFormClose}
                />
            )}

            {assignGroup && (
                <AssignStudentModal
                    group={assignGroup}
                    onClose={handleAssignClose}
                />
            )}
        </div>
    );
}
