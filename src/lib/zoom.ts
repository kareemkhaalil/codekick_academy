/**
 * Zoom Server-to-Server OAuth Utility
 *
 * Uses Zoom's Server-to-Server OAuth flow to create and manage meetings.
 * Requires ZOOM_ACCOUNT_ID, ZOOM_CLIENT_ID, ZOOM_CLIENT_SECRET in .env.local
 *
 * Docs: https://developers.zoom.us/docs/internal-apps/s2s-oauth/
 */

interface ZoomTokenResponse {
    access_token: string;
    token_type: string;
    expires_in: number;
}

export interface ZoomMeeting {
    id: number;
    join_url: string;
    start_url: string;
    topic: string;
    type: number;
    password: string;
}

// ── In-memory token cache ─────────────────────────────────────
let cachedToken: string | null = null;
let tokenExpiry: number = 0;

/**
 * Get a Zoom access token using Server-to-Server OAuth.
 * Caches the token in memory until it expires.
 */
export async function getZoomAccessToken(): Promise<string> {
    const accountId = process.env.ZOOM_ACCOUNT_ID;
    const clientId = process.env.ZOOM_CLIENT_ID;
    const clientSecret = process.env.ZOOM_CLIENT_SECRET;

    if (!accountId || !clientId || !clientSecret) {
        throw new Error(
            "Zoom credentials missing. Set ZOOM_ACCOUNT_ID, ZOOM_CLIENT_ID, and ZOOM_CLIENT_SECRET in .env.local"
        );
    }

    // Return cached token if still valid (with 60s buffer)
    if (cachedToken && Date.now() < tokenExpiry - 60_000) {
        return cachedToken;
    }

    const credentials = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");

    const res = await fetch(
        `https://zoom.us/oauth/token?grant_type=account_credentials&account_id=${accountId}`,
        {
            method: "POST",
            headers: {
                Authorization: `Basic ${credentials}`,
                "Content-Type": "application/x-www-form-urlencoded",
            },
        }
    );

    if (!res.ok) {
        const body = await res.text();
        throw new Error(`Zoom OAuth failed (${res.status}): ${body}`);
    }

    const data: ZoomTokenResponse = await res.json();
    cachedToken = data.access_token;
    tokenExpiry = Date.now() + data.expires_in * 1000;

    return data.access_token;
}

/**
 * Create a Zoom Recurring Meeting with No Fixed Time.
 * This generates a single persistent join_url that can be reused.
 *
 * @param topic - Meeting topic (e.g., group name)
 * @param duration - Default duration in minutes
 * @returns ZoomMeeting with join_url and meeting ID
 */
export async function createRecurringZoomMeeting(
    topic: string,
    duration: number = 120
): Promise<ZoomMeeting> {
    const token = await getZoomAccessToken();

    const res = await fetch("https://api.zoom.us/v2/users/me/meetings", {
        method: "POST",
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            topic,
            type: 3, // Recurring meeting with no fixed time
            duration,
            timezone: "Africa/Cairo",
            settings: {
                join_before_host: true,
                waiting_room: false,
                approval_type: 0, // Automatically approve
                audio: "voip",
                auto_recording: "none",
                mute_upon_entry: true,
            },
        }),
    });

    if (!res.ok) {
        const body = await res.text();
        throw new Error(`Zoom API error (${res.status}): ${body}`);
    }

    const meeting: ZoomMeeting = await res.json();
    return meeting;
}

/**
 * Delete a Zoom meeting by ID.
 */
export async function deleteZoomMeeting(meetingId: string | number): Promise<void> {
    const token = await getZoomAccessToken();

    const res = await fetch(`https://api.zoom.us/v2/meetings/${meetingId}`, {
        method: "DELETE",
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

    // 204 = success, 404 = already deleted (both are fine)
    if (!res.ok && res.status !== 404) {
        const body = await res.text();
        throw new Error(`Zoom delete failed (${res.status}): ${body}`);
    }
}
