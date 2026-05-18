"use client";

import AnimatedBackground from "@/components/AnimatedBackground";

/**
 * Fixed background layer that sits behind all public pages.
 * Client component so it can use framer-motion and ThemeProvider.
 */
export default function GlobalBackground() {
    return (
        <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
            <AnimatedBackground speed={1} opacity={1} />
        </div>
    );
}
