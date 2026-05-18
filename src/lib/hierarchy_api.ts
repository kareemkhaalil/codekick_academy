import { createClient } from "@/lib/supabase/client";

// --- Types ---
export type HierarchyType = 'level' | 'package' | 'course' | 'lesson';

export interface HierarchyNode {
    id: string;
    type: HierarchyType;
    title: string;
    description?: string | null;
    children?: HierarchyNode[];
    sort_order?: number;
    // Data specific to types
    price?: number;
    currency?: string;
    video_url?: string;
    is_preview?: boolean;
}

export interface Level {
    id: string;
    title: string;
    description: string | null;
    is_active: boolean;
    sort_order: number;
    created_at?: string;
    updated_at?: string;
}

export interface Resource {
    id: string;
    title: string;
    url: string;
    type: 'pdf' | 'link' | 'file' | 'video';
    target_id: string;
    target_type: 'lesson' | 'course';
    sort_order: number;
}

// --- Hierarchy API ---

/**
 * Fetches the entire nested hierarchy tree.
 * Uses a single query to get all junctions and entities to prevent N+1 issues.
 */
export async function getFullHierarchy(): Promise<HierarchyNode[]> {
    const supabase = createClient();

    // 1. Fetch all junctions
    const { data: junctions } = await supabase
        .from('hierarchy_junctions')
        .select('*')
        .order('sort_order', { ascending: true });

    // 2. Fetch all possible entities
    const [levels, packages, courses, lessons] = await Promise.all([
        supabase.from('levels').select('*'),
        supabase.from('packages').select('*'),
        supabase.from('courses').select('id, title, description, price, currency'),
        supabase.from('lessons').select('*')
    ]);

    // 3. Map entities by ID for quick lookup
    const registry: Record<string, any> = {};
    levels.data?.forEach(item => registry[item.id] = { ...item, type: 'level' });
    packages.data?.forEach(item => registry[item.id] = { ...item, type: 'package' });
    courses.data?.forEach(item => registry[item.id] = { ...item, type: 'course' });
    lessons.data?.forEach(item => registry[item.id] = { ...item, type: 'lesson' });

    // 4. Build the tree
    const rootNodes: HierarchyNode[] = [];
    const childIds = new Set(junctions?.map(j => j.child_id));

    // Initialize children arrays in registry
    Object.values(registry).forEach(node => node.children = []);

    // Process junctions
    junctions?.forEach(j => {
        const parent = registry[j.parent_id];
        const child = registry[j.child_id];
        if (parent && child) {
            parent.children.push(child);
        }
    });

    // Root nodes are those that are never a child in any junction
    Object.values(registry).forEach(node => {
        if (!childIds.has(node.id)) {
            rootNodes.push(node as HierarchyNode);
        }
    });

    return rootNodes.sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
}

export async function getLevels(): Promise<Level[]> {
    const supabase = createClient();
    const { data } = await supabase.from('levels').select('*').order('sort_order', { ascending: true });
    return (data as Level[]) || [];
}

export async function upsertLevel(level: Partial<Level>) {
    const supabase = createClient();
    const { data, error } = await supabase
        .from('levels')
        .upsert({ ...level, updated_at: new Date().toISOString() })
        .select()
        .single();
    return { data: data as Level | null, error };
}

export async function deleteLevel(id: string) {
    const supabase = createClient();
    const { error } = await supabase.from('levels').delete().eq('id', id);
    return { error };
}

export async function addHierarchyJunction(parent_id: string, parent_type: string, child_id: string, child_type: string, sort_order = 0) {
    const supabase = createClient();
    const { data, error } = await supabase
        .from('hierarchy_junctions')
        .upsert({ parent_id, parent_type, child_id, child_type, sort_order }, { onConflict: 'parent_id, child_id' })
        .select()
        .single();
    return { data, error };
}

export async function deleteHierarchyJunction(parent_id: string, child_id: string) {
    const supabase = createClient();
    const { error } = await supabase
        .from('hierarchy_junctions')
        .delete()
        .eq('parent_id', parent_id)
        .eq('child_id', child_id);
    return { error };
}

// --- Resource API ---

export async function getResources(target_id: string, target_type: 'lesson' | 'course'): Promise<Resource[]> {
    const supabase = createClient();
    const { data } = await supabase
        .from('resources')
        .select('*')
        .eq('target_id', target_id)
        .eq('target_type', target_type)
        .order('sort_order', { ascending: true });
    return (data as Resource[]) || [];
}

export async function upsertResource(resource: Partial<Resource>) {
    const supabase = createClient();
    const { data, error } = await supabase
        .from('resources')
        .upsert(resource)
        .select()
        .single();
    return { data, error };
}

export async function deleteResource(id: string) {
    const supabase = createClient();
    const { error } = await supabase.from('resources').delete().eq('id', id);
    return { error };
}

// --- Manual Grading API ---

export async function updateManualGrade(enrollmentId: string, grade: number, feedback: string) {
    const supabase = createClient();
    const { error } = await supabase
        .from('enrollments')
        .update({ manual_grade: grade, manual_feedback: feedback })
        .eq('id', enrollmentId);
    return { error };
}
