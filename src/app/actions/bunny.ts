"use server";

import { createClient } from "@/lib/supabase/server";
import { createBunnyVideo } from "@/lib/bunny.server";

export async function createLessonVideo(title: string) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        throw new Error("Unauthorized");
    }

    // 1. Tell Bunny Stream to expect a video upload and get an ID (GUID)
    const bunnyResponse = await createBunnyVideo(title);

    return {
        videoId: bunnyResponse.guid,
        uploadUrl: `https://video.bunnycdn.com/library/${process.env.BUNNY_STREAM_LIBRARY_ID}/videos/${bunnyResponse.guid}`,
        apiKey: process.env.BUNNY_API_KEY, // We send this to the client (Only Admin) so they can PUT the file directly
    };
}
