"use client";

import { useState, useEffect } from "react";
import { X, Plus, Trash2, CalendarDays, Loader2, AlertCircle } from "lucide-react";
import { createGroup, updateGroup, getLevelsForPackage } from "@/app/actions/groups";
import type { Group, GroupStatus, CreateScheduleInput } from "@/types/database";

const DAY_OPTIONS = [
    { value: 0, label: "الأحد" },
    { value: 1, label: "الإثنين" },
    { value: 2, label: "الثلاثاء" },
    { value: 3, label: "الأربعاء" },
    { value: 4, label: "الخميس" },
    { value: 5, label: "الجمعة" },
    { value: 6, label: "السبت" },
];

interface Props {
    group: Group | null;
    instructors: { id: string; full_name: string; email: string }[];
    courses: { id: string; title: string }[];
    packages: { id: string; title: string }[];
    onClose: () => void;
}

export default function GroupFormModal({
    group,
    instructors,
    courses,
    packages,
    onClose,
}: Props) {
    const isEdit = !!group;

    // Form state
    const [name, setName] = useState(group?.name || "");
    const [instructorId, setInstructorId] = useState(group?.instructor_id || "");
    const [courseId, setCourseId] = useState(group?.course_id || "");
    const [packageId, setPackageId] = useState(group?.package_id || "");
    const [levelId, setLevelId] = useState(group?.level_id || "");
    const [maxCapacity, setMaxCapacity] = useState(group?.max_capacity || 20);
    const [status, setStatus] = useState(group?.status || "pending");

    // Schedule state
    const [schedules, setSchedules] = useState<CreateScheduleInput[]>(
        group?.schedules?.map((s) => ({
            day_of_week: s.day_of_week,
            start_time: s.start_time.slice(0, 5),
            end_time: s.end_time.slice(0, 5),
            start_date: s.start_date,
            end_date: s.end_date || null,
        })) || []
    );

    // Levels
    const [levels, setLevels] = useState<{ id: string; title: string }[]>([]);

    // UI
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Fetch levels when package changes
    useEffect(() => {
        if (packageId) {
            getLevelsForPackage(packageId).then((res) => {
                setLevels(res.data || []);
                if (res.data && !res.data.find((l) => l.id === levelId)) {
                    setLevelId("");
                }
            });
        } else {
            setLevels([]);
            setLevelId("");
        }
    }, [packageId]);

    const addSchedule = () => {
        setSchedules((prev) => [
            ...prev,
            {
                day_of_week: 6, // Saturday default
                start_time: "17:00",
                end_time: "19:00",
                start_date: new Date().toISOString().split("T")[0],
                end_date: null,
            },
        ]);
    };

    const updateSchedule = (
        index: number,
        field: keyof CreateScheduleInput,
        value: any
    ) => {
        setSchedules((prev) =>
            prev.map((s, i) => (i === index ? { ...s, [field]: value } : s))
        );
    };

    const removeSchedule = (index: number) => {
        setSchedules((prev) => prev.filter((_, i) => i !== index));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        if (!name.trim()) return setError("اسم المجموعة مطلوب");
        if (!instructorId) return setError("يجب اختيار المعلم");

        setSaving(true);

        if (isEdit) {
            const res = await updateGroup(group.id, {
                name: name.trim(),
                instructor_id: instructorId,
                course_id: courseId || null,
                package_id: packageId || null,
                level_id: levelId || null,
                max_capacity: maxCapacity,
                status: status as any,
            });
            if (res.error) {
                setError(res.error);
                setSaving(false);
                return;
            }
        } else {
            const res = await createGroup({
                name: name.trim(),
                instructor_id: instructorId,
                course_id: courseId || null,
                package_id: packageId || null,
                level_id: levelId || null,
                max_capacity: maxCapacity,
                status: status as any,
                schedules,
            });
            if (res.error) {
                setError(res.error);
                setSaving(false);
                return;
            }
        }

        setSaving(false);
        onClose();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                onClick={onClose}
            />

            {/* Modal */}
            <div className="relative bg-white rounded-[32px] w-full max-w-2xl max-h-[90vh] overflow-hidden shadow-2xl flex flex-col" dir="rtl">
                {/* Header */}
                <div className="flex items-center justify-between px-8 py-6 border-b border-demi-border/30 shrink-0">
                    <h2 className="text-xl font-black text-demi-secondary">
                        {isEdit ? "تعديل المجموعة" : "إنشاء مجموعة جديدة"}
                    </h2>
                    <button
                        onClick={onClose}
                        className="w-10 h-10 rounded-xl bg-demi-bg flex items-center justify-center text-demi-text-muted hover:bg-red-50 hover:text-red-500 transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Body */}
                <form
                    onSubmit={handleSubmit}
                    className="flex-1 overflow-y-auto px-8 py-6 space-y-6"
                >
                    {/* Error */}
                    {error && (
                        <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-center gap-3 text-red-700">
                            <AlertCircle className="w-5 h-5 shrink-0" />
                            <p className="text-sm font-bold">{error}</p>
                        </div>
                    )}

                    {/* Group Name */}
                    <div>
                        <label className="block text-xs font-black text-demi-secondary mb-2">
                            اسم المجموعة *
                        </label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="مثال: مجموعة Scratch المبتدئين - السبت والثلاثاء"
                            className="w-full px-5 py-3.5 rounded-2xl border border-demi-border/50 bg-demi-bg/50 text-sm font-bold text-demi-secondary outline-none focus:border-demi-primary focus:ring-2 focus:ring-demi-primary/10 transition-all"
                        />
                    </div>

                    {/* Instructor */}
                    <div>
                        <label className="block text-xs font-black text-demi-secondary mb-2">
                            المعلم *
                        </label>
                        <select
                            value={instructorId}
                            onChange={(e) => setInstructorId(e.target.value)}
                            className="w-full px-5 py-3.5 rounded-2xl border border-demi-border/50 bg-demi-bg/50 text-sm font-bold text-demi-secondary outline-none focus:border-demi-primary transition-all"
                        >
                            <option value="">اختر المعلم...</option>
                            {instructors.map((i) => (
                                <option key={i.id} value={i.id}>
                                    {i.full_name} ({i.email})
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Course + Package in a grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-black text-demi-secondary mb-2">
                                الكورس (اختياري)
                            </label>
                            <select
                                value={courseId}
                                onChange={(e) => setCourseId(e.target.value)}
                                className="w-full px-5 py-3.5 rounded-2xl border border-demi-border/50 bg-demi-bg/50 text-sm font-bold text-demi-secondary outline-none focus:border-demi-primary transition-all"
                            >
                                <option value="">بدون كورس</option>
                                {courses.map((c) => (
                                    <option key={c.id} value={c.id}>
                                        {c.title}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-black text-demi-secondary mb-2">
                                الباقة (اختياري)
                            </label>
                            <select
                                value={packageId}
                                onChange={(e) => setPackageId(e.target.value)}
                                className="w-full px-5 py-3.5 rounded-2xl border border-demi-border/50 bg-demi-bg/50 text-sm font-bold text-demi-secondary outline-none focus:border-demi-primary transition-all"
                            >
                                <option value="">بدون باقة</option>
                                {packages.map((p) => (
                                    <option key={p.id} value={p.id}>
                                        {p.title}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Level (shown only when package selected) */}
                    {packageId && levels.length > 0 && (
                        <div>
                            <label className="block text-xs font-black text-demi-secondary mb-2">
                                المستوى
                            </label>
                            <select
                                value={levelId}
                                onChange={(e) => setLevelId(e.target.value)}
                                className="w-full px-5 py-3.5 rounded-2xl border border-demi-border/50 bg-demi-bg/50 text-sm font-bold text-demi-secondary outline-none focus:border-demi-primary transition-all"
                            >
                                <option value="">كل المستويات</option>
                                {levels.map((l) => (
                                    <option key={l.id} value={l.id}>
                                        {l.title}
                                    </option>
                                ))}
                            </select>
                        </div>
                    )}

                    {/* Max Capacity + Status */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-black text-demi-secondary mb-2">
                                الحد الأقصى للطلاب
                            </label>
                            <input
                                type="number"
                                min={1}
                                max={100}
                                value={maxCapacity}
                                onChange={(e) =>
                                    setMaxCapacity(parseInt(e.target.value) || 20)
                                }
                                className="w-full px-5 py-3.5 rounded-2xl border border-demi-border/50 bg-demi-bg/50 text-sm font-bold text-demi-secondary outline-none focus:border-demi-primary transition-all"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-black text-demi-secondary mb-2">
                                الحالة
                            </label>
                            <select
                                value={status}
                                onChange={(e) => setStatus(e.target.value as GroupStatus)}
                                className="w-full px-5 py-3.5 rounded-2xl border border-demi-border/50 bg-demi-bg/50 text-sm font-bold text-demi-secondary outline-none focus:border-demi-primary transition-all"
                            >
                                <option value="pending">قيد الإعداد</option>
                                <option value="active">نشطة</option>
                                <option value="completed">مكتملة</option>
                            </select>
                        </div>
                    </div>

                    {/* ── Schedule Builder ── */}
                    {!isEdit && (
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <h3 className="text-sm font-black text-demi-secondary flex items-center gap-2">
                                    <CalendarDays className="w-4 h-4 text-demi-primary" />
                                    المواعيد المتكررة
                                </h3>
                                <button
                                    type="button"
                                    onClick={addSchedule}
                                    className="flex items-center gap-1.5 text-xs font-black text-demi-primary bg-demi-primary/10 px-4 py-2 rounded-xl hover:bg-demi-primary/20 transition-colors"
                                >
                                    <Plus className="w-3.5 h-3.5" />
                                    إضافة موعد
                                </button>
                            </div>

                            {schedules.length === 0 && (
                                <p className="text-xs text-demi-text-muted font-bold py-4 text-center bg-demi-bg/50 rounded-2xl">
                                    لم تتم إضافة مواعيد بعد. اضغط "إضافة موعد" لتحديد أيام وأوقات المجموعة.
                                </p>
                            )}

                            {schedules.map((sch, idx) => (
                                <div
                                    key={idx}
                                    className="bg-demi-bg/50 rounded-2xl p-4 border border-demi-border/30 space-y-3"
                                >
                                    <div className="flex items-center justify-between">
                                        <span className="text-[10px] font-black text-demi-text-muted uppercase tracking-wider">
                                            موعد #{idx + 1}
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => removeSchedule(idx)}
                                            className="p-1.5 rounded-lg bg-red-50 text-red-500 hover:bg-red-100 transition-colors"
                                        >
                                            <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                    </div>

                                    <div className="grid grid-cols-3 gap-3">
                                        {/* Day */}
                                        <div>
                                            <label className="block text-[10px] font-black text-demi-text-muted mb-1">
                                                اليوم
                                            </label>
                                            <select
                                                value={sch.day_of_week}
                                                onChange={(e) =>
                                                    updateSchedule(
                                                        idx,
                                                        "day_of_week",
                                                        parseInt(e.target.value)
                                                    )
                                                }
                                                className="w-full px-3 py-2.5 rounded-xl border border-demi-border/50 bg-white text-xs font-bold text-demi-secondary outline-none focus:border-demi-primary transition-all"
                                            >
                                                {DAY_OPTIONS.map((d) => (
                                                    <option key={d.value} value={d.value}>
                                                        {d.label}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        {/* Start Time */}
                                        <div>
                                            <label className="block text-[10px] font-black text-demi-text-muted mb-1">
                                                من
                                            </label>
                                            <input
                                                type="time"
                                                value={sch.start_time}
                                                onChange={(e) =>
                                                    updateSchedule(
                                                        idx,
                                                        "start_time",
                                                        e.target.value
                                                    )
                                                }
                                                className="w-full px-3 py-2.5 rounded-xl border border-demi-border/50 bg-white text-xs font-bold text-demi-secondary outline-none focus:border-demi-primary transition-all"
                                            />
                                        </div>

                                        {/* End Time */}
                                        <div>
                                            <label className="block text-[10px] font-black text-demi-text-muted mb-1">
                                                إلى
                                            </label>
                                            <input
                                                type="time"
                                                value={sch.end_time}
                                                onChange={(e) =>
                                                    updateSchedule(
                                                        idx,
                                                        "end_time",
                                                        e.target.value
                                                    )
                                                }
                                                className="w-full px-3 py-2.5 rounded-xl border border-demi-border/50 bg-white text-xs font-bold text-demi-secondary outline-none focus:border-demi-primary transition-all"
                                            />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-3">
                                        {/* Start Date */}
                                        <div>
                                            <label className="block text-[10px] font-black text-demi-text-muted mb-1">
                                                تاريخ البداية
                                            </label>
                                            <input
                                                type="date"
                                                value={sch.start_date}
                                                onChange={(e) =>
                                                    updateSchedule(
                                                        idx,
                                                        "start_date",
                                                        e.target.value
                                                    )
                                                }
                                                className="w-full px-3 py-2.5 rounded-xl border border-demi-border/50 bg-white text-xs font-bold text-demi-secondary outline-none focus:border-demi-primary transition-all"
                                            />
                                        </div>

                                        {/* End Date */}
                                        <div>
                                            <label className="block text-[10px] font-black text-demi-text-muted mb-1">
                                                تاريخ النهاية (اختياري)
                                            </label>
                                            <input
                                                type="date"
                                                value={sch.end_date || ""}
                                                onChange={(e) =>
                                                    updateSchedule(
                                                        idx,
                                                        "end_date",
                                                        e.target.value || null
                                                    )
                                                }
                                                className="w-full px-3 py-2.5 rounded-xl border border-demi-border/50 bg-white text-xs font-bold text-demi-secondary outline-none focus:border-demi-primary transition-all"
                                            />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </form>

                {/* Footer */}
                <div className="flex items-center justify-end gap-3 px-8 py-5 border-t border-demi-border/30 bg-demi-bg/30 shrink-0">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-6 py-3 rounded-2xl text-sm font-black text-demi-text-muted bg-white border border-demi-border/50 hover:bg-gray-50 transition-colors"
                    >
                        إلغاء
                    </button>
                    <button
                        onClick={handleSubmit}
                        disabled={saving}
                        className="flex items-center gap-2 px-8 py-3 rounded-2xl text-sm font-black bg-demi-primary text-white shadow-lg shadow-demi-primary/20 hover:scale-105 transition-transform disabled:opacity-50 disabled:hover:scale-100"
                    >
                        {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                        {isEdit ? "حفظ التعديلات" : "إنشاء المجموعة"}
                    </button>
                </div>
            </div>
        </div>
    );
}
