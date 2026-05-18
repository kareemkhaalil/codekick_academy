"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Compass, BookOpen, GraduationCap, User, LayoutDashboard } from "lucide-react";
import { Profile } from "@/lib/api";

export default function MobileBottomNav({ userProfile }: { userProfile?: Profile | null }) {
    const pathname = usePathname();

    const getProfileLink = () => {
        if (!userProfile) return "/login";
        if (userProfile.role === 'admin') return "/admin";
        if (userProfile.role === 'instructor') return "/dashboard/instructor";
        return "/dashboard";
    };

    const navItems = [
        {
            label: "الرئيسية",
            href: "/",
            icon: Home,
        },
        {
            label: "الدورات",
            href: "/courses",
            icon: BookOpen,
        },
        {
            label: "الدبلومات",
            href: "/diplomas",
            icon: GraduationCap,
        },
        {
            label: userProfile ? "حسابي" : "دخول",
            href: getProfileLink(),
            icon: userProfile ? LayoutDashboard : User,
        }
    ];

    return (
        <nav className="lg:hidden fixed bottom-0 w-full bg-white border-t border-gray-200 z-[60] pb-safe">
            <div className="flex justify-around items-center h-16">
                {navItems.map((item) => {
                    const isActive = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
                    const Icon = item.icon;

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`flex flex-col items-center justify-center w-full h-full gap-1 transition-colors ${isActive ? "text-[var(--primary,#028040)]" : "text-gray-500 hover:text-gray-900"
                                }`}
                        >
                            <Icon className={`w-6 h-6 ${isActive ? "fill-current/20" : ""}`} />
                            <span className="text-[10px] font-bold">{item.label}</span>
                        </Link>
                    );
                })}
            </div>
        </nav>
    );
}
