"use client";

import { useState, useEffect, useMemo } from "react";
import {
    X, UserPlus, Search, Loader2, AlertCircle, Trash2, Users, CheckCircle2
} from "lucide-react";
import {
    getStudentsForAssignment,
    assignStudentToGroup,
    removeStudentFromGroup,
} from "@/app/actions/groups";
import type { Group } from "@/types/database";

interface Props {
    group: Group;
    onClose: () => void;
}

export default function AssignStudentModal({ group, onClose }: Props) {
    const [students, setStudents] = useState<any[]>([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [assigning, setAssigning] = useState<string | null>(null);
    const [removing, setRemoving] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    // Currently assigned student IDs
    const assignedIds = useMemo(
        () => new Set((group.students || []).map((gs: any) => gs.student_id)),
        [group.students]
    );

    // Local copy of assigned students for immediate UI updates
    const [localAssigned, setLocalAssigned] = useState<Set<string>>(assignedIds);
    const [localStudentCount, setLocalStudentCount] = useState(
        group.student_count || 0
    );

    const isFull = localStudentCount >= group.max_capacity;

    useEffect(() => {
        getStudentsForAssignment().then((res) => {
            setStudents(res.data || []);
            setLoading(false);
        });
    }, []);

    // Filtered students based on search
    const filtered = useMemo(() => {
        if (!search.trim()) return students;
        const q = search.toLowerCase();
        return students.filter(
            (s) =>
                s.full_name?.toLowerCase().includes(q) ||
                s.email?.toLowerCase().includes(q)
        );
    }, [students, search]);

    const handleAssign = async (studentId: string) => {
        setError(null);
        setSuccess(null);
        setAssigning(studentId);

        const res = await assignStudentToGroup(studentId, group.id);
        if (res.error) {
            setError(res.error);
        } else {
            setLocalAssigned((prev) => new Set([...prev, studentId]));
            setLocalStudentCount((c) => c + 1);
            setSuccess("تم تسكين الطالب بنجاح");
            setTimeout(() => setSuccess(null), 3000);
        }

        setAssigning(null);
    };

    const handleRemove = async (studentId: string) => {
        setError(null);
        setRemoving(studentId);

        const res = await removeStudentFromGroup(studentId, group.id);
        if (res.error) {
            setError(res.error);
        } else {
            setLocalAssigned((prev) => {
                const next = new Set(prev);
                next.delete(studentId);
                return next;
            });
            setLocalStudentCount((c) => Math.max(0, c - 1));
        }

        setRemoving(null);
    };

    // Split into assigned and unassigned
    const assignedStudents = filtered.filter((s) => localAssigned.has(s.id));
    const unassignedStudents = filtered.filter((s) => !localAssigned.has(s.id));

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                onClick={onClose}
            />

            {/* Modal */}
            <div className="relative bg-white rounded-[32px] w-full max-w-xl max-h-[85vh] overflow-hidden shadow-2xl flex flex-col" dir="rtl">
                {/* Header */}
                <div className="px-8 py-6 border-b border-demi-border/30 shrink-0">
                    <div className="flex items-center justify-between mb-3">
                        <h2 className="text-xl font-black text-demi-secondary">
                            تسكين الطلاب
                        </h2>
                        <button
                            onClick={onClose}
                            className="w-10 h-10 rounded-xl bg-demi-bg flex items-center justify-center text-demi-text-muted hover:bg-red-50 hover:text-red-500 transition-colors"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                    <div className="flex items-center gap-3 flex-wrap">
                        <span className="text-xs font-black text-demi-primary bg-demi-primary/10 px-3 py-1.5 rounded-lg">
                            {group.name}
                        </span>
                        <span
                            className={`text-xs font-black px-3 py-1.5 rounded-lg ${
                                isFull
                                    ? "bg-red-100 text-red-600"
                                    : "bg-emerald-100 text-emerald-600"
                            }`}
                        >
                            {localStudentCount} / {group.max_capacity} طالب
                        </span>
                        {isFull && (
                            <span className="text-xs font-black text-red-600">
                                المجموعة ممتلئة
                            </span>
                        )}
                    </div>
                </div>

                {/* Messages */}
                {error && (
                    <div className="mx-8 mt-4 bg-red-50 border border-red-200 rounded-2xl p-4 flex items-start gap-3 text-red-700">
                        <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                        <p className="text-sm font-bold leading-relaxed">{error}</p>
                    </div>
                )}
                {success && (
                    <div className="mx-8 mt-4 bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-center gap-3 text-emerald-700">
                        <CheckCircle2 className="w-5 h-5 shrink-0" />
                        <p className="text-sm font-bold">{success}</p>
                    </div>
                )}

                {/* Search */}
                <div className="px-8 pt-4 shrink-0">
                    <div className="relative">
                        <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-demi-text-muted" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="ابحث بالاسم أو البريد الإلكتروني..."
                            className="w-full pr-11 pl-5 py-3 rounded-2xl border border-demi-border/50 bg-demi-bg/50 text-sm font-bold text-demi-secondary outline-none focus:border-demi-primary focus:ring-2 focus:ring-demi-primary/10 transition-all"
                        />
                    </div>
                </div>

                {/* Student List */}
                <div className="flex-1 overflow-y-auto px-8 py-4 space-y-6">
                    {loading && (
                        <div className="flex justify-center py-10">
                            <Loader2 className="w-8 h-8 animate-spin text-demi-primary" />
                        </div>
                    )}

                    {!loading && (
                        <>
                            {/* Currently Assigned */}
                            {assignedStudents.length > 0 && (
                                <div>
                                    <h3 className="text-xs font-black text-demi-text-muted uppercase tracking-wider mb-3">
                                        الطلاب المسجلين حالياً ({assignedStudents.length})
                                    </h3>
                                    <div className="space-y-2">
                                        {assignedStudents.map((s) => (
                                            <div
                                                key={s.id}
                                                className="flex items-center gap-3 bg-emerald-50/50 rounded-2xl p-3 border border-emerald-100"
                                            >
                                                <div className="w-9 h-9 rounded-xl bg-emerald-100 flex items-center justify-center shrink-0 overflow-hidden">
                                                    {s.avatar_url ? (
                                                        <img
                                                            src={s.avatar_url}
                                                            alt=""
                                                            className="w-full h-full object-cover"
                                                        />
                                                    ) : (
                                                        <Users className="w-4 h-4 text-emerald-600" />
                                                    )}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <p className="font-black text-demi-secondary text-xs truncate">
                                                        {s.full_name || "—"}
                                                    </p>
                                                    <p className="text-[10px] text-demi-text-muted font-bold truncate">
                                                        {s.email}
                                                    </p>
                                                </div>
                                                <button
                                                    onClick={() => handleRemove(s.id)}
                                                    disabled={removing === s.id}
                                                    className="p-2 rounded-xl bg-red-50 text-red-500 hover:bg-red-100 transition-colors disabled:opacity-50"
                                                    title="إزالة من المجموعة"
                                                >
                                                    {removing === s.id ? (
                                                        <Loader2 className="w-4 h-4 animate-spin" />
                                                    ) : (
                                                        <Trash2 className="w-4 h-4" />
                                                    )}
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Available Students */}
                            <div>
                                <h3 className="text-xs font-black text-demi-text-muted uppercase tracking-wider mb-3">
                                    الطلاب المتاحين ({unassignedStudents.length})
                                </h3>
                                {unassignedStudents.length === 0 ? (
                                    <p className="text-sm text-demi-text-muted font-bold text-center py-6">
                                        {search
                                            ? "لا توجد نتائج مطابقة"
                                            : "لا يوجد طلاب متاحين"}
                                    </p>
                                ) : (
                                    <div className="space-y-2">
                                        {unassignedStudents.map((s) => (
                                            <div
                                                key={s.id}
                                                className="flex items-center gap-3 bg-white rounded-2xl p-3 border border-demi-border/30 hover:border-demi-primary/30 transition-colors"
                                            >
                                                <div className="w-9 h-9 rounded-xl bg-demi-bg flex items-center justify-center shrink-0 overflow-hidden">
                                                    {s.avatar_url ? (
                                                        <img
                                                            src={s.avatar_url}
                                                            alt=""
                                                            className="w-full h-full object-cover"
                                                        />
                                                    ) : (
                                                        <Users className="w-4 h-4 text-demi-text-muted" />
                                                    )}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <p className="font-black text-demi-secondary text-xs truncate">
                                                        {s.full_name || "—"}
                                                    </p>
                                                    <p className="text-[10px] text-demi-text-muted font-bold truncate">
                                                        {s.email}
                                                    </p>
                                                </div>
                                                <button
                                                    onClick={() => handleAssign(s.id)}
                                                    disabled={
                                                        isFull || assigning === s.id
                                                    }
                                                    className={`flex items-center gap-1.5 text-[10px] font-black px-3 py-2 rounded-xl transition-all ${
                                                        isFull
                                                            ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                                                            : "bg-demi-primary/10 text-demi-primary hover:bg-demi-primary hover:text-white"
                                                    }`}
                                                >
                                                    {assigning === s.id ? (
                                                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                                    ) : (
                                                        <UserPlus className="w-3.5 h-3.5" />
                                                    )}
                                                    تسكين
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </>
                    )}
                </div>

                {/* Footer */}
                <div className="px-8 py-5 border-t border-demi-border/30 bg-demi-bg/30 shrink-0">
                    <button
                        onClick={onClose}
                        className="w-full px-6 py-3 rounded-2xl text-sm font-black text-demi-text-muted bg-white border border-demi-border/50 hover:bg-gray-50 transition-colors"
                    >
                        إغلاق
                    </button>
                </div>
            </div>
        </div>
    );
}
