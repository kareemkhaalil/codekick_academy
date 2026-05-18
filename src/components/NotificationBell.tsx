'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { getNotifications, markNotificationRead, markAllNotificationsRead, Notification } from '@/lib/packages_api';
import { Bell, Check, CheckCheck, Clock, Calendar, Package, Info } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import Link from 'next/link';

const TYPE_ICONS: Record<string, React.ReactNode> = {
    session_reminder: <Clock className="w-4 h-4 text-blue-500" />,
    enrollment: <Package className="w-4 h-4 text-green-500" />,
    payment: <Calendar className="w-4 h-4 text-amber-500" />,
    general: <Info className="w-4 h-4 text-gray-400" />,
};

function timeAgo(dateStr: string): string {
    const diff = Date.now() - new Date(dateStr).getTime();
    const m = Math.floor(diff / 60000);
    if (m < 1) return 'الآن';
    if (m < 60) return `منذ ${m} دقيقة`;
    const h = Math.floor(m / 60);
    if (h < 24) return `منذ ${h} ساعة`;
    const d = Math.floor(h / 24);
    return `منذ ${d} يوم`;
}

export default function NotificationBell({ userId }: { userId: string }) {
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [open, setOpen] = useState(false);
    const [marking, setMarking] = useState(false);
    const ref = useRef<HTMLDivElement>(null);

    const load = useCallback(async () => {
        const data = await getNotifications(userId, 15);
        setNotifications(data);
    }, [userId]);

    useEffect(() => {
        load();

        // Supabase realtime subscription for new notifications
        const supabase = createClient();
        const channel = supabase
            .channel(`notifications:${userId}`)
            .on('postgres_changes', {
                event: 'INSERT',
                schema: 'public',
                table: 'notifications',
                filter: `user_id=eq.${userId}`,
            }, () => { load(); })
            .subscribe();

        // Poll every 60 seconds as fallback
        const interval = setInterval(load, 60000);

        return () => {
            supabase.removeChannel(channel);
            clearInterval(interval);
        };
    }, [userId, load]);

    // Close on outside click
    useEffect(() => {
        function handler(e: MouseEvent) {
            if (ref.current && !ref.current.contains(e.target as Node)) {
                setOpen(false);
            }
        }
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    const unread = notifications.filter(n => !n.is_read).length;

    const handleMarkRead = async (n: Notification) => {
        if (n.is_read) return;
        await markNotificationRead(n.id);
        setNotifications(prev => prev.map(x => x.id === n.id ? { ...x, is_read: true } : x));
    };

    const handleMarkAll = async () => {
        setMarking(true);
        await markAllNotificationsRead(userId);
        setNotifications(prev => prev.map(x => ({ ...x, is_read: true })));
        setMarking(false);
    };

    return (
        <div className="relative" ref={ref}>
            <button
                onClick={() => setOpen(!open)}
                className="relative w-10 h-10 rounded-xl border border-gray-200 flex items-center justify-center hover:border-[#00833e] hover:text-[#00833e] transition-colors"
                aria-label="التنبيهات"
            >
                <Bell className="w-5 h-5" />
                {unread > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-[10px] font-black rounded-full flex items-center justify-center">
                        {unread > 9 ? '9+' : unread}
                    </span>
                )}
            </button>

            {open && (
                <div className="absolute left-0 top-12 w-80 bg-white rounded-2xl shadow-2xl border border-gray-100 z-50 overflow-hidden" dir="rtl">
                    {/* Header */}
                    <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
                        <div className="flex items-center gap-2">
                            <Bell className="w-4 h-4 text-[#00833e]" />
                            <span className="font-black text-[#121f3e] text-sm">التنبيهات</span>
                            {unread > 0 && <span className="text-xs bg-red-50 text-red-600 font-bold px-2 py-0.5 rounded-full">{unread} جديد</span>}
                        </div>
                        {unread > 0 && (
                            <button
                                onClick={handleMarkAll}
                                disabled={marking}
                                className="flex items-center gap-1 text-xs text-gray-400 hover:text-[#00833e] transition-colors"
                            >
                                <CheckCheck className="w-3.5 h-3.5" />
                                {marking ? '...' : 'تحديد الكل كمقروء'}
                            </button>
                        )}
                    </div>

                    {/* List */}
                    <div className="max-h-[360px] overflow-y-auto">
                        {notifications.length === 0 ? (
                            <div className="py-10 text-center">
                                <Bell className="w-8 h-8 text-gray-200 mx-auto mb-2" />
                                <p className="text-gray-400 text-sm">لا توجد تنبيهات</p>
                            </div>
                        ) : (
                            notifications.map(n => (
                                <div
                                    key={n.id}
                                    onClick={() => handleMarkRead(n)}
                                    className={`flex gap-3 p-4 border-b border-gray-50 cursor-pointer hover:bg-gray-50 transition-colors ${!n.is_read ? 'bg-blue-50/30' : ''}`}
                                >
                                    <div className="shrink-0 w-8 h-8 rounded-lg bg-white border border-gray-100 flex items-center justify-center mt-0.5">
                                        {TYPE_ICONS[n.type] || TYPE_ICONS.general}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-start justify-between gap-2">
                                            <p className={`text-sm leading-snug ${!n.is_read ? 'font-black text-[#121f3e]' : 'font-bold text-gray-600'}`}>{n.title}</p>
                                            {!n.is_read && <div className="w-2 h-2 rounded-full bg-blue-500 shrink-0 mt-1.5" />}
                                        </div>
                                        {n.body && <p className="text-xs text-gray-400 mt-0.5 line-clamp-2">{n.body}</p>}
                                        <p className="text-[10px] text-gray-300 mt-1">{timeAgo(n.created_at)}</p>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>

                    {/* Footer */}
                    {notifications.length > 0 && (
                        <div className="px-4 py-3 border-t border-gray-100 text-center">
                            <button onClick={() => setOpen(false)} className="text-xs text-gray-400 hover:text-[#00833e] transition-colors">إغلاق</button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
