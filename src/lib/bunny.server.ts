export async function createBunnyVideo(title: string) {
    const libraryId = process.env.BUNNY_STREAM_LIBRARY_ID;
    const apiKey = process.env.BUNNY_API_KEY;

    if (!libraryId || !apiKey) {
        throw new Error("Bunny API keys not configured");
    }

    const response = await fetch(
        `https://video.bunnycdn.com/library/${libraryId}/videos`,
        {
            method: "POST",
            headers: {
                AccessKey: apiKey,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ title }),
        }
    );

    if (!response.ok) {
        throw new Error(`Failed to create Bunny Video: ${response.statusText}`);
    }

    return response.json(); // Returns { guid: "..." }
}
