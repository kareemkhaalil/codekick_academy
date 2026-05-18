"use client";

import { useState, useEffect } from "react";
import StudentLayout from "@/components/dashboard/StudentLayout";
import { 
    Bell, 
    CheckCircle2, 
    Trash2, 
    Calendar,
    MessageSquare,
    Trophy,
    Info,
    Check
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { createClient } from "@/lib/supabase/client";
import { Loader2 } from "lucide-react";

interface Notification {
    id: string;
    title: string;
    content: string;
    type: 'info' | 'success' | 'warning' | 'achievement';
    is_read: boolean;
    created_at: string;
}

export default function NotificationsPage() {
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [loading, setLoading] = useState(true);
    const supabase = createClient();

    useEffect(() => {
        fetchNotifications();
    }, []);

    const fetchNotifications = async () => {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
            const { data } = await supabase
                .from('notifications')
                .select('*')
                .eq('user_id', user.id)
                .order('created_at', { ascending: false });
            setNotifications(data || []);
        }
        setLoading(false);
    };

    const markAsRead = async (id: string) => {
        await supabase
            .from('notifications')
            .update({ is_read: true })
            .eq('id', id);
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
    };

    const markAllRead = async () => {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
            await supabase
                .from('notifications')
                .update({ is_read: true })
                .eq('user_id', user.id);
            setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
        }
    };

    const deleteNotification = async (id: string) => {
        await supabase
            .from('notifications')
            .delete()
            .eq('id', id);
        setNotifications(prev => prev.filter(n => n.id !== id));
    };

    const getIcon = (type: string) => {
        switch (type) {
            case 'achievement': return <Trophy className="w-5 h-5 text-orange-500" />;
            case 'success': return <CheckCircle2 className="w-5 h-5 text-green-500" />;
            case 'info': return <Info className="w-5 h-5 text-blue-500" />;
            default: return <Bell className="w-5 h-5 text-demi-text-muted" />;
        }
    };

    const container = {
        hidden: { opacity: 0 },
        show: { opacity: 1, transition: { staggerChildren: 0.05 } }
    };

    const item = {
        hidden: { x: 20, opacity: 0 },
        show: { x: 0, opacity: 1 }
    };

    return (
        <StudentLayout>
            <div className="max-w-4xl mx-auto space-y-8">
                {/* ── Header ── */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-black text-demi-secondary tracking-tight">التنبيهات</h1>
                        <p className="text-demi-text-muted font-bold mt-1 text-sm">ابقَ على اطلاع بكل ما هو جديد في CodeKick.</p>
                    </div>

                    <div className="flex items-center gap-3">
                        <button 
                            onClick={markAllRead}
                            className="text-xs font-black text-demi-primary px-5 py-2.5 bg-demi-primary-soft rounded-xl hover:bg-demi-primary hover:text-white transition-all flex items-center gap-2"
                        >
                            <Check className="w-4 h-4" />
                            تحديد الكل كمقروء
                        </button>
                    </div>
                </div>

                {/* ── Notifications List ── */}
                {loading ? (
                    <div className="space-y-4">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="h-24 bg-white rounded-3xl animate-pulse border border-demi-border/50" />
                        ))}
                    </div>
                ) : notifications.length > 0 ? (
                    <motion.div 
                        variants={container}
                        initial="hidden"
                        animate="show"
                        className="space-y-4"
                    >
                        <AnimatePresence mode="popLayout">
                            {notifications.map((n) => (
                                <motion.div 
                                    key={n.id}
                                    variants={item}
                                    layout
                                    exit={{ opacity: 0, x: -20 }}
                                    className={`group bg-white rounded-[32px] p-6 border transition-all flex items-start gap-6 relative overflow-hidden ${n.is_read ? 'border-demi-border/30 opacity-70' : 'border-demi-primary/20 shadow-lg shadow-demi-primary/5'}`}
                                >
                                    {!n.is_read && <div className="absolute top-0 right-0 w-1.5 h-full bg-demi-primary" />}
                                    
                                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 ${n.is_read ? 'bg-demi-bg' : 'bg-demi-primary-soft'}`}>
                                        {getIcon(n.type)}
                                    </div>

                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center justify-between gap-4 mb-1">
                                            <h3 className={`font-black text-lg ${n.is_read ? 'text-demi-text-muted' : 'text-demi-secondary'}`}>
                                                {n.title}
                                            </h3>
                                            <span className="text-[10px] font-bold text-demi-text-muted flex items-center gap-1 shrink-0">
                                                <Calendar className="w-3 h-3" />
                                                {new Date(n.created_at).toLocaleDateString('ar-EG', { day: 'numeric', month: 'short' })}
                                            </span>
                                        </div>
                                        <p className="text-sm text-demi-text-muted font-bold leading-relaxed">{n.content}</p>
                                    </div>

                                    <div className="flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                                        {!n.is_read && (
                                            <button 
                                                onClick={() => markAsRead(n.id)}
                                                className="p-2 bg-demi-primary-soft text-demi-primary rounded-lg hover:bg-demi-primary hover:text-white transition-all"
                                                title="تمت القراءة"
                                            >
                                                <Check className="w-4 h-4" />
                                            </button>
                                        )}
                                        <button 
                                            onClick={() => deleteNotification(n.id)}
                                            className="p-2 bg-red-50 text-red-500 rounded-lg hover:bg-red-500 hover:text-white transition-all"
                                            title="حذف"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </motion.div>
                ) : (
                    <div className="bg-white rounded-[40px] p-24 border border-dashed border-demi-border text-center shadow-sm">
                        <div className="w-24 h-24 bg-demi-bg rounded-full flex items-center justify-center mx-auto mb-8">
                            <Bell className="text-demi-border w-10 h-10" />
                        </div>
                        <h3 className="font-black text-demi-secondary text-2xl mb-2">لا توجد تنبيهات!</h3>
                        <p className="text-demi-text-muted text-sm font-bold opacity-60">كل شيء هادئ هنا حالياً. سنخبرك عندما يحدث شيء جديد.</p>
                    </div>
                )}
            </div>
        </StudentLayout>
    );
}
