import { AccessToken } from "livekit-server-sdk";
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(req: NextRequest) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { sessionId } = await req.json();

    if (!sessionId) {
        return NextResponse.json({ error: "Missing sessionId" }, { status: 400 });
    }

    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(sessionId);
    let session: any = null;

    // 1. Try to find in timetable
    const { data: timetableSes } = await (isUuid
        ? supabase.from("timetable").select("*").or(`id.eq.${sessionId},livekit_room.eq.${sessionId}`)
        : supabase.from("timetable").select("*").eq("livekit_room", sessionId)
    ).maybeSingle();

    if (timetableSes) {
        session = {
            ...timetableSes,
            channel_name: timetableSes.livekit_room || timetableSes.id,
        };
    } else if (isUuid) {
        // 2. Try to find in legacy live_sessions by id (UUID)
        const { data: legacySes } = await supabase
            .from("live_sessions")
            .select("*")
            .eq("id", sessionId)
            .maybeSingle();
        session = legacySes;
    }

    if (!session) {
        return NextResponse.json({ error: "Session not found" }, { status: 404 });
    }

    if (session.status === "ended" || session.status === "completed" || session.status === "cancelled") {
        return NextResponse.json({ error: "Session is not active" }, { status: 400 });
    }

    // Get user profile
    const { data: profile } = await supabase
        .from("profiles")
        .select("full_name, role")
        .eq("id", user.id)
        .single();

    const isInstructor = profile?.role === "instructor" || profile?.role === "admin" ||
        session.instructor_id === user.id;

    const apiKey = process.env.LIVEKIT_API_KEY;
    const apiSecret = process.env.LIVEKIT_API_SECRET;

    if (!apiKey || !apiSecret) {
        return NextResponse.json({ error: "LiveKit not configured" }, { status: 500 });
    }

    const at = new AccessToken(apiKey, apiSecret, {
        identity: user.id,
        name: profile?.full_name || user.email || "مستخدم",
        ttl: "4h",
    });

    at.addGrant({
        room: session.channel_name,
        roomJoin: true,
        canPublish: isInstructor,           // المحاضر فقط يبثّ
        canSubscribe: true,                  // الكل يشوف
        canPublishData: true,               // تفاعل بالبيانات
        roomAdmin: isInstructor,            // المحاضر أدمن
    });

    // Record attendance
    if (!isInstructor) {
        await supabase.from("live_attendance").upsert({
            session_id: sessionId,
            user_id: user.id,
            joined_at: new Date().toISOString(),
        }, { onConflict: "session_id,user_id" });
    }

    return NextResponse.json({
        token: await at.toJwt(),
        wsUrl: process.env.NEXT_PUBLIC_LIVEKIT_URL,
        isInstructor,
        session,
        userEmail: user.email,
        userName: profile?.full_name,
    });
}
