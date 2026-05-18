/* eslint-disable @typescript-eslint/no-explicit-any */
export type Json =
    | string
    | number
    | boolean
    | null
    | { [key: string]: Json | undefined }
    | Json[]

export interface Database {
    public: {
        Tables: {
            [key: string]: any
        }
        Views: {
            [key: string]: any
        }
        Functions: {
            [key: string]: any
        }
        Enums: {
            [key: string]: any
        }
        CompositeTypes: {
            [key: string]: any
        }
    }
}

// ─── Profile ────────────────────────────────────────────────────
export interface Profile {
    id: string;
    email?: string;
    full_name?: string;
    avatar_url?: string;
    role: 'student' | 'instructor' | 'admin';
    phone?: string;
    bio?: string;
    show_in_banner?: boolean;
    display_order?: number;
    created_at?: string;
    points?: number;
    current_streak?: number;
    rank_title?: string;
}

// ─── Group System (التسكين) ─────────────────────────────────────
export type GroupStatus = 'pending' | 'active' | 'completed';

export interface Group {
    id: string;
    name: string;
    course_id: string | null;
    package_id: string | null;
    level_id: string | null;
    instructor_id: string;
    max_capacity: number;
    status: GroupStatus;
    zoom_meeting_id: string | null;
    zoom_join_url: string | null;
    created_at: string;
    // ── Joined relations (populated via select queries) ──
    instructor?: Profile;
    course?: { id: string; title: string; thumbnail_url?: string };
    package?: { id: string; title: string };
    level?: { id: string; title: string };
    schedules?: GroupSchedule[];
    students?: GroupStudent[];
    student_count?: number;
}

export interface GroupSchedule {
    id: string;
    group_id: string;
    day_of_week: number; // 0=Sunday … 6=Saturday
    start_time: string;  // HH:MM:SS
    end_time: string;    // HH:MM:SS
    start_date: string;  // YYYY-MM-DD
    end_date: string | null;
    created_at: string;
}

export interface GroupStudent {
    group_id: string;
    student_id: string;
    joined_at: string;
    // ── Joined relation ──
    student?: Profile;
}

// ─── Input types for create/update operations ───────────────────
export interface CreateGroupInput {
    name: string;
    course_id?: string | null;
    package_id?: string | null;
    level_id?: string | null;
    instructor_id: string;
    max_capacity: number;
    status?: GroupStatus;
    schedules?: CreateScheduleInput[];
}

export interface CreateScheduleInput {
    day_of_week: number;
    start_time: string;
    end_time: string;
    start_date: string;
    end_date?: string | null;
}

export interface UpdateGroupInput {
    name?: string;
    course_id?: string | null;
    package_id?: string | null;
    level_id?: string | null;
    instructor_id?: string;
    max_capacity?: number;
    status?: GroupStatus;
    zoom_meeting_id?: string | null;
    zoom_join_url?: string | null;
}
