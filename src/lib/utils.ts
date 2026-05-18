export function getMediaUrl(url: string | null | undefined): string {
    if (!url) return '/assets/placeholder-image.jpg'; // fallback image or empty
    try {
        let validUrlStr = url.trim();
        if (!validUrlStr.startsWith('http://') && !validUrlStr.startsWith('https://')) {
            validUrlStr = 'https://' + validUrlStr;
        }

        if (validUrlStr.includes('drive.google.com')) {
            // Matches /file/d/ID/view or id=ID
            const match = validUrlStr.match(/\/file\/d\/([a-zA-Z0-9_-]+)/) || validUrlStr.match(/[?&]id=([a-zA-Z0-9_-]+)/);
            if (match && match[1]) {
                const id = match[1];
                // Using thumbnail endpoint is more reliable for bypassing image blocks
                return `https://drive.google.com/thumbnail?id=${id}&sz=w1000`;
            }
        }
    } catch {
        // Silently handle invalid URLs and return original
    }

    return url;
}

export function getEmbedUrl(url: string | null | undefined): string {
    if (!url) return "";
    let s = url.trim();

    // Fix missing protocol
    if (!s.startsWith('http://') && !s.startsWith('https://')) {
        s = 'https://' + s;
    }

    try {
        // YouTube handling
        if (s.includes("youtube.com") || s.includes("youtu.be")) {
            const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
            const match = s.match(regExp);
            if (match && match[2].length === 11) {
                return `https://www.youtube.com/embed/${match[2]}?rel=0&modestbranding=1`;
            }
        }

        // Google Drive handling
        if (s.includes("drive.google.com")) {
            const match = s.match(/\/file\/d\/([a-zA-Z0-9_-]+)/) || s.match(/[?&]id=([a-zA-Z0-9_-]+)/);
            if (match && match[1]) {
                return `https://drive.google.com/file/d/${match[1]}/preview`;
            }
        }
    } catch {
        // fail gracefully
    }

    return s;
}

