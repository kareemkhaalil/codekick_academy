"use client";

import { useState, useEffect } from "react";
import { 
    Bell, 
    Search, 
    ChevronDown, 
    Moon, 
    Sun,
    BellDot
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { createClient } from "@/lib/supabase/client";

export default function StudentHeader({ profile }: { profile: any }) {
    const [scrolled, setScrolled] = useState(false);
    const [notifications, setNotifications] = useState<any[]>([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [showNotifications, setShowNotifications] = useState(false);
    const supabase = createClient();

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 10);
        window.addEventListener("scroll", handleScroll);
        
        // Fetch notifications
        const fetchNotifications = async () => {
            const { data } = await supabase
                .from("notifications")
                .select("*")
                .order("created_at", { ascending: false })
                .limit(5);
            
            if (data) {
                setNotifications(data);
                setUnreadCount(data.filter(n => !n.is_read).length);
            }
        };

        fetchNotifications();
        
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    return (
        <header className={`
            sticky top-0 z-40 transition-all duration-300 px-8 py-4
            ${scrolled ? "bg-white/80 backdrop-blur-md border-b border-demi-border/50 shadow-sm" : "bg-transparent"}
        `} dir="rtl">
            <div className="flex items-center justify-between gap-4">
                {/* Search Bar - Matching Demi style */}
                <div className="flex-1 max-w-md hidden md:block">
                    <div className="relative group">
                        <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-demi-text-muted group-focus-within:text-demi-primary transition-colors" />
                        <input 
                            type="text" 
                            placeholder="ابحث عن دروس، كورسات، أو مهام..."
                            className="w-full bg-demi-bg border border-demi-border/50 rounded-2xl py-3 pr-11 pl-4 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-demi-primary/20 focus:border-demi-primary transition-all"
                        />
                    </div>
                </div>

                {/* Left Actions */}
                <div className="flex items-center gap-3">
                    {/* Theme Toggle placeholder */}
                    <button className="w-11 h-11 flex items-center justify-center rounded-2xl bg-white border border-demi-border/50 text-demi-text-muted hover:text-demi-primary hover:bg-demi-primary-soft transition-all shadow-sm">
                        <Sun className="w-5 h-5" />
                    </button>

                    {/* Notification Bell */}
                    <div className="relative">
                        <button 
                            onClick={() => setShowNotifications(!showNotifications)}
                            className="w-11 h-11 flex items-center justify-center rounded-2xl bg-white border border-demi-border/50 text-demi-text-muted hover:text-demi-primary hover:bg-demi-primary-soft transition-all shadow-sm relative overflow-hidden"
                        >
                            {unreadCount > 0 ? (
                                <BellDot className="w-5 h-5 text-demi-primary animate-pulse" />
                            ) : (
                                <Bell className="w-5 h-5" />
                            )}
                            {unreadCount > 0 && (
                                <span className="absolute top-2 right-2 w-2 h-2 bg-danger rounded-full" />
                            )}
                        </button>

                        <AnimatePresence>
                            {showNotifications && (
                                <motion.div 
                                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                    className="absolute left-0 mt-3 w-80 bg-white rounded-3xl shadow-2xl border border-demi-border/50 p-6 overflow-hidden z-50"
                                >
                                    <div className="flex items-center justify-between mb-4">
                                        <h4 className="font-black text-demi-secondary">الإشعارات</h4>
                                        <span className="text-[10px] bg-demi-primary-soft text-demi-primary px-2 py-1 rounded-full font-bold">
                                            {unreadCount} جديد
                                        </span>
                                    </div>

                                    <div className="space-y-4">
                                        {notifications.length > 0 ? notifications.map(notif => (
                                            <div key={notif.id} className="flex gap-3 group cursor-pointer">
                                                <div className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${notif.is_read ? 'bg-gray-200' : 'bg-demi-primary'}`} />
                                                <div>
                                                    <p className="text-xs font-black text-demi-secondary group-hover:text-demi-primary transition-colors">{notif.title}</p>
                                                    <p className="text-[10px] text-demi-text-muted mt-1 leading-relaxed line-clamp-2">{notif.message}</p>
                                                </div>
                                            </div>
                                        )) : (
                                            <p className="text-xs text-secondary-text-muted text-center py-4">لا توجد إشعارات حالياً</p>
                                        )}
                                    </div>

                                    <button className="w-full mt-6 py-3 bg-demi-bg text-demi-primary text-xs font-black rounded-xl hover:bg-demi-primary-soft transition-all">
                                        عرض كل التنبيهات
                                    </button>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    {/* Language Toggle Placeholder */}
                    <div className="hidden sm:flex items-center gap-2 bg-white border border-demi-border/50 rounded-2xl px-4 py-2 opacity-75 hover:opacity-100 transition-all cursor-pointer shadow-sm">
                        <span className="text-xs font-black text-demi-secondary">EN</span>
                        <div className="w-px h-3 bg-demi-border" />
                        <span className="text-xs font-black text-demi-primary">العربية</span>
                    </div>

                    {/* Mobile Menu Icon (Handled by Layout overlay if needed) */}
                </div>
            </div>
        </header>
    );
}
