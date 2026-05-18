"use client";

import { motion } from "framer-motion";
import { useTheme } from "@/components/ThemeProvider";

// ── Floating SVG Shapes ────────────────────────────────────────────────────────
// Each shape: type, size, position, animation params

type ShapeType = "infinity" | "circle" | "triangle" | "square" | "cross" | "graduation" | "star" | "hexagon" | "wave";

interface ShapeConfig {
    type: ShapeType;
    x: number;    // % from left
    y: number;    // % from top
    size: number; // px
    rotate: number;
    duration: number;
    delay: number;
    floatY: number;
    color: string;
    opacity: number;
}

const SHAPES: ShapeConfig[] = [
    { type: "infinity", x: 5, y: 10, size: 80, rotate: 0, duration: 20, delay: 0, floatY: 30, color: "primary", opacity: 0.12 },
    { type: "graduation", x: 88, y: 5, size: 60, rotate: 15, duration: 18, delay: 1, floatY: 25, color: "secondary", opacity: 0.1 },
    { type: "circle", x: 15, y: 55, size: 50, rotate: 0, duration: 14, delay: 2, floatY: 20, color: "primary", opacity: 0.08 },
    { type: "triangle", x: 80, y: 60, size: 55, rotate: 30, duration: 22, delay: 0.5, floatY: 35, color: "secondary", opacity: 0.1 },
    { type: "star", x: 45, y: 8, size: 40, rotate: 0, duration: 16, delay: 3, floatY: 15, color: "primary", opacity: 0.09 },
    { type: "hexagon", x: 92, y: 35, size: 65, rotate: 20, duration: 25, delay: 1.5, floatY: 28, color: "secondary", opacity: 0.08 },
    { type: "cross", x: 30, y: 80, size: 45, rotate: 45, duration: 19, delay: 2.5, floatY: 22, color: "primary", opacity: 0.07 },
    { type: "square", x: 70, y: 80, size: 50, rotate: 15, duration: 17, delay: 0.8, floatY: 18, color: "secondary", opacity: 0.08 },
    { type: "wave", x: 55, y: 70, size: 70, rotate: 0, duration: 21, delay: 1.2, floatY: 25, color: "primary", opacity: 0.07 },
    { type: "infinity", x: 60, y: 20, size: 50, rotate: 30, duration: 23, delay: 3.5, floatY: 20, color: "secondary", opacity: 0.09 },
    { type: "circle", x: 3, y: 80, size: 35, rotate: 0, duration: 13, delay: 4, floatY: 15, color: "primary", opacity: 0.06 },
    { type: "graduation", x: 40, y: 45, size: 45, rotate: -10, duration: 20, delay: 2, floatY: 20, color: "secondary", opacity: 0.07 },
];

function InfinityShape({ size, color }: { size: number; color: string }) {
    return (
        <svg width={size} height={size * 0.5} viewBox="0 0 100 50" fill="none">
            <path
                d="M50 25C50 25 58 10 68 10C78 10 88 18 88 25C88 32 78 40 68 40C58 40 50 25 50 25ZM50 25C50 25 42 10 32 10C22 10 12 18 12 25C12 32 22 40 32 40C42 40 50 25 50 25Z"
                stroke={color} strokeWidth="4" fill="none"
            />
        </svg>
    );
}

function GraduationShape({ size, color }: { size: number; color: string }) {
    return (
        <svg width={size} height={size} viewBox="0 0 100 100" fill="none">
            <polygon points="50,10 90,35 50,60 10,35" fill={color} opacity="0.5" />
            <rect x="40" y="58" width="20" height="25" rx="4" fill={color} opacity="0.4" />
            <line x1="50" y1="35" x2="50" y2="55" stroke={color} strokeWidth="3" />
            <circle cx="80" cy="38" r="4" fill={color} />
            <line x1="80" y1="38" x2="80" y2="55" stroke={color} strokeWidth="2.5" />
            <path d="M72 55 Q80 65 88 55" fill={color} opacity="0.5" />
        </svg>
    );
}

function StarShape({ size, color }: { size: number; color: string }) {
    return (
        <svg width={size} height={size} viewBox="0 0 100 100" fill="none">
            <polygon
                points="50,5 61,35 95,35 68,57 79,91 50,70 21,91 32,57 5,35 39,35"
                fill={color} opacity="0.6"
            />
        </svg>
    );
}

function HexagonShape({ size, color }: { size: number; color: string }) {
    return (
        <svg width={size} height={size} viewBox="0 0 100 100" fill="none">
            <polygon points="50,5 90,27 90,73 50,95 10,73 10,27" stroke={color} strokeWidth="4" fill="none" />
            <polygon points="50,20 75,35 75,65 50,80 25,65 25,35" stroke={color} strokeWidth="2" fill="none" opacity="0.5" />
        </svg>
    );
}

function WaveShape({ size, color }: { size: number; color: string }) {
    return (
        <svg width={size} height={size * 0.5} viewBox="0 0 120 40" fill="none">
            <path d="M0 20 Q15 5 30 20 Q45 35 60 20 Q75 5 90 20 Q105 35 120 20" stroke={color} strokeWidth="4" fill="none" />
            <path d="M0 30 Q15 15 30 30 Q45 45 60 30 Q75 15 90 30 Q105 45 120 30" stroke={color} strokeWidth="2" fill="none" opacity="0.5" />
        </svg>
    );
}

function CrossShape({ size, color }: { size: number; color: string }) {
    return (
        <svg width={size} height={size} viewBox="0 0 100 100" fill="none">
            <line x1="50" y1="10" x2="50" y2="90" stroke={color} strokeWidth="8" strokeLinecap="round" />
            <line x1="10" y1="50" x2="90" y2="50" stroke={color} strokeWidth="8" strokeLinecap="round" />
        </svg>
    );
}

function renderShape(type: ShapeType, size: number, color: string) {
    switch (type) {
        case "infinity": return <InfinityShape size={size} color={color} />;
        case "graduation": return <GraduationShape size={size} color={color} />;
        case "star": return <StarShape size={size} color={color} />;
        case "hexagon": return <HexagonShape size={size} color={color} />;
        case "wave": return <WaveShape size={size} color={color} />;
        case "cross": return <CrossShape size={size} color={color} />;
        case "circle":
            return <svg width={size} height={size} viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" fill="none" stroke={color} strokeWidth="6" /><circle cx="50" cy="50" r="25" fill="none" stroke={color} strokeWidth="3" opacity="0.5" /></svg>;
        case "triangle":
            return <svg width={size} height={size} viewBox="0 0 100 100"><polygon points="50,10 95,90 5,90" fill="none" stroke={color} strokeWidth="6" /></svg>;
        case "square":
            return <svg width={size} height={size} viewBox="0 0 100 100"><rect x="15" y="15" width="70" height="70" rx="8" fill="none" stroke={color} strokeWidth="6" /><rect x="30" y="30" width="40" height="40" rx="4" fill="none" stroke={color} strokeWidth="3" opacity="0.5" /></svg>;
    }
}

interface Props {
    speed?: number;       // multiplier: 0.5 = slow, 2 = fast, default 1
    opacity?: number;     // global opacity multiplier: 0–1, default 1
    color?: string;       // override primary color hex
    count?: number;       // how many shapes to show, default all
    enabled?: boolean;
}

export default function AnimatedBackground({
    speed = 1,
    opacity = 1,
    color,
    count,
    enabled = true,
}: Props) {
    const { primaryColor, secondaryColor } = useTheme();

    if (!enabled) return null;

    const primaryHex = color || primaryColor || "#194685";
    const secondaryHex = secondaryColor || "#028040";

    const shapes = count ? SHAPES.slice(0, count) : SHAPES;

    return (
        <div className="absolute inset-0 overflow-hidden pointer-events-none z-0" aria-hidden>
            {/* Gradient base */}
            <div className="absolute inset-0 bg-gradient-to-br from-white via-gray-50/70 to-transparent z-0" />

            {/* Large ambient blobs */}
            <motion.div
                animate={{ scale: [1, 1.15, 1], rotate: [0, 5, 0] }}
                transition={{ duration: 20 / speed, repeat: Infinity, ease: "easeInOut" }}
                className="absolute -top-32 -right-32 w-[500px] h-[500px] rounded-full blur-3xl"
                style={{ background: `${primaryHex}0f`, opacity }}
            />
            <motion.div
                animate={{ scale: [1, 1.1, 1], rotate: [0, -8, 0] }}
                transition={{ duration: 25 / speed, repeat: Infinity, ease: "easeInOut", delay: 3 }}
                className="absolute -bottom-32 -left-32 w-[450px] h-[450px] rounded-full blur-3xl"
                style={{ background: `${secondaryHex}0f`, opacity }}
            />

            {/* Floating SVG shapes */}
            {shapes.map((s, i) => {
                const shapeColor = s.color === "primary" ? primaryHex : secondaryHex;
                const shapeEl = renderShape(s.type, s.size, shapeColor);
                return (
                    <motion.div
                        key={i}
                        className="absolute"
                        style={{
                            left: `${s.x}%`,
                            top: `${s.y}%`,
                            opacity: s.opacity * opacity,
                        }}
                        animate={{
                            y: [0, -s.floatY, 0, s.floatY * 0.5, 0],
                            rotate: [s.rotate, s.rotate + 30, s.rotate - 20, s.rotate],
                            scale: [1, 1.05, 0.97, 1],
                        }}
                        transition={{
                            duration: s.duration / speed,
                            repeat: Infinity,
                            ease: "easeInOut",
                            delay: s.delay,
                        }}
                    >
                        {shapeEl}
                    </motion.div>
                );
            })}
        </div>
    );
}
