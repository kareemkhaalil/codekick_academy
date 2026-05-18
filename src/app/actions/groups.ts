"use server";

import { createClient as createServiceClient } from "@supabase/supabase-js";
import { revalidatePath } from "next/cache";
import type {
    Group,
    GroupSchedule,
    CreateGroupInput,
    CreateScheduleInput,
    UpdateGroupInput,
} from "@/types/database";

// ── Service-role client (bypasses RLS) ──────────────────────────
function getAdminClient() {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!serviceKey) {
        throw new Error("SUPABASE_SERVICE_ROLE_KEY is not set.");
    }
    return createServiceClient(url, serviceKey, {
        auth: { autoRefreshToken: false, persistSession: false },
    });
}

// ── Day-of-week labels (Arabic) ─────────────────────────────────
const DAY_NAMES_AR: Record<number, string> = {
    0: "الأحد",
    1: "الإثنين",
    2: "الثلاثاء",
    3: "الأربعاء",
    4: "الخميس",
    5: "الجمعة",
    6: "السبت",
};

// ─────────────────────────────────────────────────────────────────
// CRUD: Groups
// ─────────────────────────────────────────────────────────────────

/** Fetch all groups with instructor, course, package, level, schedules, and student count */
export async function getGroups(): Promise<{ data?: Group[]; error?: string }> {
    try {
        const db = getAdminClient();
        const { data, error } = await db
            .from("groups")
            .select(`
                *,
                instructor:profiles!groups_instructor_id_fkey(id, full_name, avatar_url, email),
                course:courses(id, title, thumbnail_url),
                package:packages(id, title),
                level:package_levels(id, title),
                schedules:group_schedules(*),
                students:group_students(group_id, student_id, joined_at, student:profiles(id, full_name, email, avatar_url))
            `)
            .order("created_at", { ascending: false });

        if (error) return { error: error.message };

        // Compute student_count for each group
        const groups = (data || []).map((g: any) => ({
            ...g,
            student_count: g.students?.length || 0,
        }));

        return { data: groups };
    } catch (e: unknown) {
        return { error: e instanceof Error ? e.message : "خطأ غير متوقع" };
    }
}

/** Fetch a single group by ID with full details */
export async function getGroupById(id: string): Promise<{ data?: Group; error?: string }> {
    try {
        const db = getAdminClient();
        const { data, error } = await db
            .from("groups")
            .select(`
                *,
                instructor:profiles!groups_instructor_id_fkey(id, full_name, avatar_url, email),
                course:courses(id, title, thumbnail_url),
                package:packages(id, title),
                level:package_levels(id, title),
                schedules:group_schedules(*),
                students:group_students(group_id, student_id, joined_at, student:profiles(id, full_name, email, avatar_url, phone))
            `)
            .eq("id", id)
            .single();

        if (error) return { error: error.message };
        return {
            data: { ...data, student_count: data.students?.length || 0 } as Group,
        };
    } catch (e: unknown) {
        return { error: e instanceof Error ? e.message : "خطأ غير متوقع" };
    }
}

/** Create a new group with schedules. Checks instructor conflicts first. */
export async function createGroup(
    input: CreateGroupInput
): Promise<{ data?: Group; error?: string }> {
    try {
        const db = getAdminClient();

        // ── 1. Check instructor conflict ──
        if (input.schedules && input.schedules.length > 0) {
            const conflict = await checkInstructorConflict(
                input.instructor_id,
                input.schedules,
                null
            );
            if (conflict) return { error: conflict };
        }

        // ── 2. Insert group ──
        const { data: group, error: groupErr } = await db
            .from("groups")
            .insert({
                name: input.name,
                course_id: input.course_id || null,
                package_id: input.package_id || null,
                level_id: input.level_id || null,
                instructor_id: input.instructor_id,
                max_capacity: input.max_capacity,
                status: input.status || "pending",
            })
            .select()
            .single();

        if (groupErr) return { error: groupErr.message };

        // ── 3. Insert schedules ──
        if (input.schedules && input.schedules.length > 0) {
            const scheduleRows = input.schedules.map((s) => ({
                group_id: group.id,
                day_of_week: s.day_of_week,
                start_time: s.start_time,
                end_time: s.end_time,
                start_date: s.start_date,
                end_date: s.end_date || null,
            }));

            const { error: schedErr } = await db
                .from("group_schedules")
                .insert(scheduleRows);

            if (schedErr) return { error: schedErr.message };
        }

        revalidatePath("/admin/groups");
        return { data: group as Group };
    } catch (e: unknown) {
        return { error: e instanceof Error ? e.message : "خطأ غير متوقع" };
    }
}

/** Update group metadata */
export async function updateGroup(
    id: string,
    updates: UpdateGroupInput
): Promise<{ error?: string }> {
    try {
        const db = getAdminClient();

        // If instructor changed, check for conflicts with existing schedules
        if (updates.instructor_id) {
            const { data: existingSchedules } = await db
                .from("group_schedules")
                .select("*")
                .eq("group_id", id);

            if (existingSchedules && existingSchedules.length > 0) {
                const conflict = await checkInstructorConflict(
                    updates.instructor_id,
                    existingSchedules as CreateScheduleInput[],
                    id
                );
                if (conflict) return { error: conflict };
            }
        }

        const { error } = await db.from("groups").update(updates).eq("id", id);

        if (error) return { error: error.message };

        revalidatePath("/admin/groups");
        return {};
    } catch (e: unknown) {
        return { error: e instanceof Error ? e.message : "خطأ غير متوقع" };
    }
}

/** Delete a group (cascades to schedules + student assignments) */
export async function deleteGroup(id: string): Promise<{ error?: string }> {
    try {
        const db = getAdminClient();
        const { error } = await db.from("groups").delete().eq("id", id);
        if (error) return { error: error.message };

        revalidatePath("/admin/groups");
        return {};
    } catch (e: unknown) {
        return { error: e instanceof Error ? e.message : "خطأ غير متوقع" };
    }
}

// ─────────────────────────────────────────────────────────────────
// CRUD: Schedules
// ─────────────────────────────────────────────────────────────────

/** Add a schedule rule to a group */
export async function addScheduleToGroup(
    groupId: string,
    schedule: CreateScheduleInput
): Promise<{ error?: string }> {
    try {
        const db = getAdminClient();

        // Check instructor conflict for the new schedule
        const { data: group } = await db
            .from("groups")
            .select("instructor_id")
            .eq("id", groupId)
            .single();

        if (group) {
            const conflict = await checkInstructorConflict(
                group.instructor_id,
                [schedule],
                groupId
            );
            if (conflict) return { error: conflict };
        }

        // Check all students in this group for conflicts
        const { data: students } = await db
            .from("group_students")
            .select("student_id")
            .eq("group_id", groupId);

        if (students) {
            for (const s of students) {
                const conflict = await checkStudentConflict(
                    s.student_id,
                    [schedule],
                    groupId
                );
                if (conflict) return { error: conflict };
            }
        }

        const { error } = await db.from("group_schedules").insert({
            group_id: groupId,
            day_of_week: schedule.day_of_week,
            start_time: schedule.start_time,
            end_time: schedule.end_time,
            start_date: schedule.start_date,
            end_date: schedule.end_date || null,
        });

        if (error) return { error: error.message };

        revalidatePath("/admin/groups");
        return {};
    } catch (e: unknown) {
        return { error: e instanceof Error ? e.message : "خطأ غير متوقع" };
    }
}

/** Remove a schedule rule */
export async function removeSchedule(
    scheduleId: string
): Promise<{ error?: string }> {
    try {
        const db = getAdminClient();
        const { error } = await db
            .from("group_schedules")
            .delete()
            .eq("id", scheduleId);

        if (error) return { error: error.message };

        revalidatePath("/admin/groups");
        return {};
    } catch (e: unknown) {
        return { error: e instanceof Error ? e.message : "خطأ غير متوقع" };
    }
}

// ─────────────────────────────────────────────────────────────────
// Student Assignment + Conflict Detection
// ─────────────────────────────────────────────────────────────────

/**
 * Assign a student to a group.
 * Before inserting, checks:
 *   1. Group capacity
 *   2. Schedule conflicts with student's existing groups
 */
export async function assignStudentToGroup(
    studentId: string,
    groupId: string
): Promise<{ error?: string }> {
    try {
        const db = getAdminClient();

        // ── 1. Check capacity ──
        const { data: group } = await db
            .from("groups")
            .select("id, name, max_capacity")
            .eq("id", groupId)
            .single();

        if (!group) return { error: "المجموعة غير موجودة" };

        const { count } = await db
            .from("group_students")
            .select("*", { count: "exact", head: true })
            .eq("group_id", groupId);

        if (count !== null && count >= group.max_capacity) {
            return { error: "المجموعة ممتلئة. الحد الأقصى: " + group.max_capacity + " طالب" };
        }

        // ── 2. Check if already assigned ──
        const { data: existing } = await db
            .from("group_students")
            .select("group_id")
            .eq("group_id", groupId)
            .eq("student_id", studentId)
            .maybeSingle();

        if (existing) return { error: "الطالب مسجل بالفعل في هذه المجموعة" };

        // ── 3. Get target group's schedules ──
        const { data: targetSchedules } = await db
            .from("group_schedules")
            .select("*")
            .eq("group_id", groupId);

        if (targetSchedules && targetSchedules.length > 0) {
            const conflict = await checkStudentConflict(
                studentId,
                targetSchedules,
                null
            );
            if (conflict) return { error: conflict };
        }

        // ── 4. Insert assignment ──
        const { error } = await db.from("group_students").insert({
            group_id: groupId,
            student_id: studentId,
        });

        if (error) return { error: error.message };

        revalidatePath("/admin/groups");
        return {};
    } catch (e: unknown) {
        return { error: e instanceof Error ? e.message : "خطأ غير متوقع" };
    }
}

/** Remove a student from a group */
export async function removeStudentFromGroup(
    studentId: string,
    groupId: string
): Promise<{ error?: string }> {
    try {
        const db = getAdminClient();
        const { error } = await db
            .from("group_students")
            .delete()
            .eq("group_id", groupId)
            .eq("student_id", studentId);

        if (error) return { error: error.message };

        revalidatePath("/admin/groups");
        return {};
    } catch (e: unknown) {
        return { error: e instanceof Error ? e.message : "خطأ غير متوقع" };
    }
}

// ─────────────────────────────────────────────────────────────────
// Helpers: Data fetching
// ─────────────────────────────────────────────────────────────────

/** Get all students for the assignment dropdown */
export async function getStudentsForAssignment(): Promise<{
    data?: { id: string; full_name: string; email: string; avatar_url: string | null }[];
    error?: string;
}> {
    try {
        const db = getAdminClient();
        const { data, error } = await db
            .from("profiles")
            .select("id, full_name, email, avatar_url")
            .eq("role", "student")
            .order("full_name", { ascending: true });

        return { data: data || [], error: error?.message };
    } catch (e: unknown) {
        return { error: e instanceof Error ? e.message : "خطأ غير متوقع" };
    }
}

/** Get all instructors */
export async function getInstructorsForGroups(): Promise<{
    data?: { id: string; full_name: string; email: string; avatar_url: string | null }[];
    error?: string;
}> {
    try {
        const db = getAdminClient();
        const { data, error } = await db
            .from("profiles")
            .select("id, full_name, email, avatar_url")
            .eq("role", "instructor")
            .order("full_name", { ascending: true });

        return { data: data || [], error: error?.message };
    } catch (e: unknown) {
        return { error: e instanceof Error ? e.message : "خطأ غير متوقع" };
    }
}

/** Get all courses for the dropdown */
export async function getCoursesForGroups(): Promise<{
    data?: { id: string; title: string }[];
    error?: string;
}> {
    try {
        const db = getAdminClient();
        const { data, error } = await db
            .from("courses")
            .select("id, title")
            .order("title", { ascending: true });

        return { data: data || [], error: error?.message };
    } catch (e: unknown) {
        return { error: e instanceof Error ? e.message : "خطأ غير متوقع" };
    }
}

/** Get all packages for the dropdown */
export async function getPackagesForGroups(): Promise<{
    data?: { id: string; title: string }[];
    error?: string;
}> {
    try {
        const db = getAdminClient();
        const { data, error } = await db
            .from("packages")
            .select("id, title")
            .eq("is_active", true)
            .order("title", { ascending: true });

        return { data: data || [], error: error?.message };
    } catch (e: unknown) {
        return { error: e instanceof Error ? e.message : "خطأ غير متوقع" };
    }
}

/** Get levels for a package */
export async function getLevelsForPackage(
    packageId: string
): Promise<{ data?: { id: string; title: string }[]; error?: string }> {
    try {
        const db = getAdminClient();
        const { data, error } = await db
            .from("package_levels")
            .select("id, title")
            .eq("package_id", packageId)
            .order("sort_order", { ascending: true });

        return { data: data || [], error: error?.message };
    } catch (e: unknown) {
        return { error: e instanceof Error ? e.message : "خطأ غير متوقع" };
    }
}

/** Fetch groups a student belongs to (for student dashboard) */
export async function getStudentGroups(studentId: string): Promise<{
    data?: Group[];
    error?: string;
}> {
    try {
        const db = getAdminClient();

        // 1. Get group IDs the student is in
        const { data: assignments, error: aErr } = await db
            .from("group_students")
            .select("group_id")
            .eq("student_id", studentId);

        if (aErr) return { error: aErr.message };
        if (!assignments || assignments.length === 0) return { data: [] };

        const groupIds = assignments.map((a: any) => a.group_id);

        // 2. Fetch full group details
        const { data, error } = await db
            .from("groups")
            .select(`
                *,
                instructor:profiles!groups_instructor_id_fkey(id, full_name, avatar_url),
                course:courses(id, title, thumbnail_url),
                package:packages(id, title),
                level:package_levels(id, title),
                schedules:group_schedules(*)
            `)
            .in("id", groupIds)
            .eq("status", "active");

        if (error) return { error: error.message };
        return { data: (data || []) as Group[] };
    } catch (e: unknown) {
        return { error: e instanceof Error ? e.message : "خطأ غير متوقع" };
    }
}

// ─────────────────────────────────────────────────────────────────
// Conflict Detection Engine
// ─────────────────────────────────────────────────────────────────

/**
 * Convert a time string "HH:MM" or "HH:MM:SS" to minutes since midnight.
 */
function timeToMinutes(time: string): number {
    const parts = time.split(":");
    return parseInt(parts[0], 10) * 60 + parseInt(parts[1], 10);
}

/**
 * Check if two time intervals overlap.
 * Handles the edge case where a session crosses midnight
 * (e.g., 23:00–01:00).
 */
function timesOverlap(
    startA: string,
    endA: string,
    startB: string,
    endB: string
): boolean {
    const sA = timeToMinutes(startA);
    const eA = timeToMinutes(endA);
    const sB = timeToMinutes(startB);
    const eB = timeToMinutes(endB);

    // Normal case (no midnight crossing)
    if (sA < eA && sB < eB) {
        return sA < eB && eA > sB;
    }

    // Handle midnight-crossing for interval A (e.g., 23:00–01:00)
    if (sA >= eA) {
        // A wraps: treat as [sA, 1440) + [0, eA)
        // Check if B overlaps with either segment
        if (sB < eB) {
            return sB < eA || eB > sA;
        }
        // Both wrap midnight — they always overlap
        return true;
    }

    // Handle midnight-crossing for interval B
    if (sB >= eB) {
        if (sA < eA) {
            return sA < eB || eA > sB;
        }
        return true;
    }

    return false;
}

/**
 * Check if two schedules have overlapping date ranges.
 * If either schedule has no end_date, it's treated as open-ended (always active).
 */
function dateRangesOverlap(
    startA: string,
    endA: string | null,
    startB: string,
    endB: string | null
): boolean {
    // If either has no end date, they could potentially overlap
    if (!endA && !endB) return true;
    if (!endA) return startA <= endB!;
    if (!endB) return startB <= endA;
    return startA <= endB && endA >= startB;
}

/**
 * Check for schedule conflicts for a STUDENT against their existing groups.
 * @param studentId - The student to check
 * @param newSchedules - The schedules of the group being assigned to
 * @param excludeGroupId - Exclude this group from conflict check (useful when adding schedule to existing group)
 * @returns Error message string if conflict found, null otherwise
 */
async function checkStudentConflict(
    studentId: string,
    newSchedules: GroupSchedule[] | CreateScheduleInput[],
    excludeGroupId: string | null
): Promise<string | null> {
    const db = getAdminClient();

    // Get all groups the student is already in
    const { data: assignments } = await db
        .from("group_students")
        .select("group_id")
        .eq("student_id", studentId);

    if (!assignments || assignments.length === 0) return null;

    let groupIds = assignments.map((a: any) => a.group_id);
    if (excludeGroupId) {
        groupIds = groupIds.filter((id: string) => id !== excludeGroupId);
    }

    if (groupIds.length === 0) return null;

    // Get all schedules for those groups + group names
    const { data: existingSchedules } = await db
        .from("group_schedules")
        .select("*, group:groups(name)")
        .in("group_id", groupIds);

    if (!existingSchedules || existingSchedules.length === 0) return null;

    // Compare each new schedule against each existing schedule
    for (const newSch of newSchedules) {
        for (const existSch of existingSchedules) {
            if (newSch.day_of_week !== existSch.day_of_week) continue;

            // Check date range overlap
            const newStart = (newSch as any).start_date || new Date().toISOString().split("T")[0];
            const newEnd = (newSch as any).end_date || null;
            if (
                !dateRangesOverlap(newStart, newEnd, existSch.start_date, existSch.end_date)
            ) {
                continue;
            }

            // Check time overlap
            if (
                timesOverlap(
                    newSch.start_time,
                    newSch.end_time,
                    existSch.start_time,
                    existSch.end_time
                )
            ) {
                const dayName = DAY_NAMES_AR[existSch.day_of_week] || existSch.day_of_week;
                const groupName = existSch.group?.name || "مجموعة أخرى";
                return `يوجد تعارض في الجدول: يوم ${dayName} من ${existSch.start_time.slice(0, 5)} إلى ${existSch.end_time.slice(0, 5)} مع مجموعة "${groupName}"`;
            }
        }
    }

    return null;
}

/**
 * Check for schedule conflicts for an INSTRUCTOR against their other groups.
 * @param instructorId - The instructor to check
 * @param newSchedules - The proposed schedules
 * @param excludeGroupId - Exclude this group (for updates)
 * @returns Error message string if conflict found, null otherwise
 */
async function checkInstructorConflict(
    instructorId: string,
    newSchedules: GroupSchedule[] | CreateScheduleInput[],
    excludeGroupId: string | null
): Promise<string | null> {
    const db = getAdminClient();

    // Get all groups this instructor teaches
    let query = db
        .from("groups")
        .select("id, name")
        .eq("instructor_id", instructorId);

    if (excludeGroupId) {
        query = query.neq("id", excludeGroupId);
    }

    const { data: instructorGroups } = await query;

    if (!instructorGroups || instructorGroups.length === 0) return null;

    const groupIds = instructorGroups.map((g: any) => g.id);

    // Get all schedules for those groups
    const { data: existingSchedules } = await db
        .from("group_schedules")
        .select("*, group:groups(name)")
        .in("group_id", groupIds);

    if (!existingSchedules || existingSchedules.length === 0) return null;

    // Compare
    for (const newSch of newSchedules) {
        for (const existSch of existingSchedules) {
            if (newSch.day_of_week !== existSch.day_of_week) continue;

            const newStart = (newSch as any).start_date || new Date().toISOString().split("T")[0];
            const newEnd = (newSch as any).end_date || null;
            if (
                !dateRangesOverlap(newStart, newEnd, existSch.start_date, existSch.end_date)
            ) {
                continue;
            }

            if (
                timesOverlap(
                    newSch.start_time,
                    newSch.end_time,
                    existSch.start_time,
                    existSch.end_time
                )
            ) {
                const dayName = DAY_NAMES_AR[existSch.day_of_week] || existSch.day_of_week;
                const groupName = existSch.group?.name || "مجموعة أخرى";
                return `تعارض جدول المعلم: يوم ${dayName} من ${existSch.start_time.slice(0, 5)} إلى ${existSch.end_time.slice(0, 5)} مع مجموعة "${groupName}"`;
            }
        }
    }

    return null;
}
