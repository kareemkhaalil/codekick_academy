"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Hash, Send, Users, ArrowUpRight, Search, Loader2 } from "lucide-react";

export default function InstructorMessagesPage() {
    const supabase = createClient();
    const [channels, setChannels] = useState<any[]>([]);
    const [activeChannel, setActiveChannel] = useState<any | null>(null);
    const [messages, setMessages] = useState<any[]>([]);
    const [inputMsg, setInputMsg] = useState("");
    const [loading, setLoading] = useState(true);
    const [userId, setUserId] = useState<string | null>(null);

    useEffect(() => {
        supabase.auth.getUser().then(({ data }) => {
            if (data.user) {
                setUserId(data.user.id);
                fetchChannels();
            }
        });
    }, []);

    useEffect(() => {
        if (!activeChannel) return;
        const sub = supabase.channel(`channel-${activeChannel.id}`)
            .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'chat_messages', filter: `channel_id=eq.${activeChannel.id}` }, payload => {
                fetchMessages(activeChannel.id);
            })
            .subscribe();
        return () => { supabase.removeChannel(sub); };
    }, [activeChannel]);

    const fetchChannels = async () => {
        setLoading(true);
        // Instructors see channels they are members of
        const { data, error } = await supabase.from('chat_channels')
            .select('*, channel_members!inner(user_id, role)')
            .eq('channel_members.user_id', (await supabase.auth.getUser()).data.user?.id);
        
        // Also fetch public channels? The user wanted explicit admin assignment, so we rely on inner join
        if (data) {
            setChannels(data);
            if (data.length > 0) openChannel(data[0]);
        }
        setLoading(false);
    };

    const openChannel = async (channel: any) => {
        setActiveChannel(channel);
        fetchMessages(channel.id);
    };

    const fetchMessages = async (channelId: string) => {
        const { data } = await supabase.from('chat_messages')
            .select('*, profiles(full_name, avatar_url, role)')
            .eq('channel_id', channelId)
            .order('created_at', { ascending: true });
        if (data) setMessages(data);
    };

    const sendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!inputMsg.trim() || !activeChannel || !userId) return;

        const val = inputMsg;
        setInputMsg("");

        await supabase.from('chat_messages').insert([{
            channel_id: activeChannel.id,
            sender_id: userId,
            content: val
        }]);
    };

    if (loading) {
        return (
            <div className="flex h-[80vh] items-center justify-center text-demi-text-muted">
                <Loader2 className="w-8 h-8 animate-spin text-demi-primary" />
            </div>
        );
    }

    if (channels.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center h-[80vh] bg-white rounded-[40px] border border-demi-border/40 shadow-sm mt-8">
                <Hash className="w-16 h-16 text-demi-border mb-4" />
                <h2 className="text-2xl font-black text-demi-secondary mb-2">لا توجد قنوات متاحة</h2>
                <p className="text-demi-text-muted font-bold text-center max-w-md">لم يقم السوبر أدمن بإضافتك لأي قناة مجتمع بعد. يرجى التواصل مع الإدارة للإشراف على مجموعات الطلاب.</p>
            </div>
        );
    }

    return (
        <div className="pt-8 pb-10" dir="rtl">
            <h1 className="text-2xl font-black text-demi-secondary mb-1">مجتمعات الطلاب</h1>
            <p className="text-sm font-bold text-demi-text-muted mb-6">شارك، أجب عن استفسارات، وتواصل مع طلابك</p>

            <div className="bg-white rounded-[40px] border border-demi-border/40 shadow-sm flex h-[75vh] overflow-hidden">
                {/* Sidebar */}
                <div className="w-80 border-l border-demi-border/40 bg-demi-bg/30 flex flex-col shrink-0">
                    <div className="p-5 border-b border-demi-border/40 bg-white">
                        <div className="relative">
                            <Search className="absolute right-3 top-3 w-4 h-4 text-demi-text-muted/60" />
                            <input 
                                type="text" 
                                placeholder="بحث عن قناة..." 
                                className="w-full bg-demi-bg border-none rounded-xl py-2.5 pr-9 pl-4 text-sm font-bold focus:ring-0 text-demi-secondary"
                            />
                        </div>
                    </div>
                    <div className="flex-1 overflow-y-auto p-4 space-y-2">
                        {channels.map(ch => (
                            <button
                                key={ch.id}
                                onClick={() => openChannel(ch)}
                                className={`w-full text-right p-4 rounded-[20px] transition-all flex items-center justify-between group ${activeChannel?.id === ch.id ? 'bg-demi-primary text-white shadow-lg shadow-demi-primary/20' : 'hover:bg-white text-demi-secondary'}`}
                            >
                                <div className="flex items-center gap-3">
                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${activeChannel?.id === ch.id ? 'bg-white/20' : 'bg-demi-bg text-demi-primary group-hover:bg-demi-primary-soft'}`}>
                                        <Hash className="w-5 h-5" />
                                    </div>
                                    <div className="overflow-hidden">
                                        <h3 className="font-black text-sm truncate">{ch.name}</h3>
                                        <p className={`text-[10px] font-bold mt-1 truncate ${activeChannel?.id === ch.id ? 'text-white/70' : 'text-demi-text-muted'}`}>
                                            {ch.description || "نقاش عام"}
                                        </p>
                                    </div>
                                </div>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Chat Area */}
                {activeChannel ? (
                    <div className="flex-1 flex flex-col bg-[#F9F9F9]">
                        {/* Header */}
                        <div className="h-20 bg-white border-b border-demi-border/40 px-6 flex items-center justify-between shrink-0">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-demi-primary-soft rounded-2xl flex items-center justify-center text-demi-primary">
                                    <Hash className="w-6 h-6" />
                                </div>
                                <div>
                                    <h2 className="font-black text-lg text-demi-secondary">{activeChannel.name}</h2>
                                    <p className="text-xs font-bold text-demi-text-muted flex items-center gap-1">
                                        <Users className="w-3.5 h-3.5" /> 
                                        أنت تشرف على هذه القناة
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Messages */}
                        <div className="flex-1 overflow-y-auto p-6 space-y-6 flex flex-col">
                            {messages.map((msg, i) => {
                                const isMe = msg.sender_id === userId;
                                const isInstructor = msg.profiles?.role === 'admin' || msg.profiles?.role === 'instructor';
                                return (
                                    <div key={msg.id} className={`flex max-w-[85%] ${isMe ? 'self-end flex-row-reverse' : 'self-start'} gap-3`}>
                                        <div className={`w-10 h-10 rounded-2xl overflow-hidden shrink-0 flex items-center justify-center font-black ${isInstructor ? 'bg-gradient-to-tr from-demi-primary to-blue-400 text-white' : 'bg-gray-200 text-gray-500'}`}>
                                            {msg.profiles?.avatar_url ? (
                                                <img src={msg.profiles.avatar_url} alt="" className="w-full h-full object-cover" />
                                            ) : (
                                                msg.profiles?.full_name?.charAt(0) || "U"
                                            )}
                                        </div>
                                        <div className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                                            <div className="flex items-center gap-2 mb-1 px-1">
                                                <span className="text-xs font-black text-demi-text-muted">{msg.profiles?.full_name}</span>
                                                {isInstructor && (
                                                    <span className="text-[9px] bg-demi-primary text-white px-2 py-0.5 rounded-full font-black tracking-widest uppercase">مدرب</span>
                                                )}
                                                <span className="text-[10px] text-demi-text-muted/50 font-bold">{new Date(msg.created_at).toLocaleTimeString('ar', { hour: '2-digit', minute: '2-digit' })}</span>
                                            </div>
                                            <div className={`px-5 py-3 rounded-[24px] text-sm leading-relaxed ${isMe ? 'bg-demi-primary text-white rounded-tr-sm shadow-md shadow-demi-primary/20' : 'bg-white text-demi-secondary border border-demi-border/40 rounded-tl-sm shadow-sm'}`}>
                                                {msg.content}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Input */}
                        <div className="p-4 bg-white border-t border-demi-border/40 shrink-0">
                            <form onSubmit={sendMessage} className="flex gap-2">
                                <input
                                    type="text"
                                    value={inputMsg}
                                    onChange={(e) => setInputMsg(e.target.value)}
                                    placeholder="اكتب رسالتك للإرسال..."
                                    className="flex-1 bg-demi-bg border-none rounded-2xl px-6 py-4 text-sm font-bold focus:ring-2 focus:ring-demi-primary/30 text-demi-secondary"
                                />
                                <button
                                    type="submit"
                                    disabled={!inputMsg.trim()}
                                    className="w-14 h-14 bg-demi-primary text-white rounded-2xl flex items-center justify-center hover:bg-opacity-90 transition-transform hover:scale-[1.02] disabled:opacity-50 shadow-lg shadow-demi-primary/30"
                                >
                                    <Send className="w-5 h-5 rtl:-scale-x-100" />
                                </button>
                            </form>
                        </div>
                    </div>
                ) : null}
            </div>
        </div>
    );
}
