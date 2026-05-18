"use server";

import { createClient as createServiceClient } from "@supabase/supabase-js";
import { createRecurringZoomMeeting, deleteZoomMeeting } from "@/lib/zoom";
import { revalidatePath } from "next/cache";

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

/**
 * Generate a persistent Zoom meeting for a group.
 * Creates a recurring meeting with no fixed time and saves the
 * join_url + meeting_id to the groups table.
 *
 * @param groupId - The group to generate a Zoom link for
 * @returns The join URL and meeting ID
 */
export async function generateZoomMeeting(
    groupId: string
): Promise<{ join_url?: string; meeting_id?: string; error?: string }> {
    try {
        const db = getAdminClient();

        // 1. Fetch group
        const { data: group, error: fetchErr } = await db
            .from("groups")
            .select("id, name, zoom_meeting_id")
            .eq("id", groupId)
            .single();

        if (fetchErr || !group) {
            return { error: "المجموعة غير موجودة" };
        }

        // 2. If there's an existing meeting, delete it first
        if (group.zoom_meeting_id) {
            try {
                await deleteZoomMeeting(group.zoom_meeting_id);
            } catch {
                // Ignore deletion errors (meeting may already be deleted)
            }
        }

        // 3. Create new recurring meeting
        const meeting = await createRecurringZoomMeeting(
            `كود كيك - ${group.name}`,
            120
        );

        // 4. Save to database
        const { error: updateErr } = await db
            .from("groups")
            .update({
                zoom_meeting_id: String(meeting.id),
                zoom_join_url: meeting.join_url,
            })
            .eq("id", groupId);

        if (updateErr) {
            return { error: `فشل حفظ رابط Zoom: ${updateErr.message}` };
        }

        revalidatePath("/admin/groups");

        return {
            join_url: meeting.join_url,
            meeting_id: String(meeting.id),
        };
    } catch (e: unknown) {
        return {
            error: e instanceof Error
                ? `خطأ Zoom: ${e.message}`
                : "خطأ غير متوقع في إنشاء الاجتماع",
        };
    }
}
