"use client";

import { useState } from "react";
import StudentLayout from "@/components/dashboard/StudentLayout";
import { 
    Search,
    Send,
    Hash,
    MoreVertical,
    Paperclip,
    Smile,
    Image as ImageIcon
} from "lucide-react";
import { motion } from "framer-motion";

export default function MessagesPage() {
    const [activeChannel, setActiveChannel] = useState("general");

    const channels = [
        { id: "general", name: "المجتمع العام", unread: 0 },
        { id: "announcements", name: "الإعلانات", unread: 3 },
        { id: "help", name: "مساعدة تقنية", unread: 0 },
        { id: "web-dev", name: "تطوير الويب", unread: 12 },
    ];

    const messages = [
        { id: 1, sender: "أحمد المدرس", role: "instructor", time: "10:30 ص", content: "أهلاً بالجميع، سيبدأ البث المباشر اليوم في تمام الثامنة مساءً." },
        { id: 2, sender: "سارة طارق", role: "student", time: "10:35 ص", content: "شكراً لك يا أستاذ، هل سيكون مسجلاً؟" },
        { id: 3, sender: "أحمد المدرس", role: "instructor", time: "10:37 ص", content: "نعم بالتأكيد، سيتم رفعه على المنصة بعد الانتهاء." },
    ];

    return (
        <StudentLayout>
            <div className="h-[calc(100vh-140px)] flex flex-col md:flex-row gap-6">
                
                {/* ── Sidebar (Channels) ── */}
                <div className="w-full md:w-80 bg-white rounded-[40px] flex flex-col shadow-sm border border-demi-border/40 overflow-hidden shrink-0">
                    <div className="p-6 border-b border-demi-border/40">
                        <h2 className="text-xl font-black text-demi-secondary mb-4">مجتمع كود كيك</h2>
                        <div className="relative group">
                            <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-demi-text-muted group-focus-within:text-demi-primary transition-colors" />
                            <input 
                                type="text"
                                placeholder="ابحث عن محادثة..."
                                className="w-full bg-demi-bg border-none rounded-2xl pr-11 pl-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-demi-primary/20 transition-all font-bold"
                            />
                        </div>
                    </div>
                    
                    <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-2">
                        <p className="text-[10px] text-demi-text-muted font-black uppercase px-2 mb-2">القنوات العامة</p>
                        {channels.map((ch) => (
                            <button 
                                key={ch.id}
                                onClick={() => setActiveChannel(ch.id)}
                                className={`w-full flex items-center justify-between p-3 rounded-2xl transition-all duration-300 ${
                                    activeChannel === ch.id 
                                    ? "bg-demi-primary text-white shadow-xl shadow-demi-primary/20" 
                                    : "hover:bg-demi-bg text-demi-text-muted hover:text-demi-secondary"
                                }`}
                            >
                                <div className="flex items-center gap-3">
                                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${activeChannel === ch.id ? 'bg-white/20' : 'bg-white border border-demi-border/40'}`}>
                                        <Hash className={`w-4 h-4 ${activeChannel === ch.id ? 'text-white' : 'text-demi-secondary'}`} />
                                    </div>
                                    <span className="font-bold text-sm">{ch.name}</span>
                                </div>
                                {ch.unread > 0 && (
                                    <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                                        activeChannel === ch.id ? "bg-white text-demi-primary" : "bg-danger text-white"
                                    }`}>
                                        {ch.unread}
                                    </span>
                                )}
                            </button>
                        ))}
                    </div>
                </div>

                {/* ── Main Chat Area ── */}
                <div className="flex-1 bg-white rounded-[40px] shadow-sm border border-demi-border/40 flex flex-col overflow-hidden relative">
                    {/* Chat Header */}
                    <div className="p-6 border-b border-demi-border/40 flex items-center justify-between bg-white z-10 relative">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-2xl bg-demi-bg flex items-center justify-center border border-demi-border/40">
                                <Hash className="text-demi-primary w-6 h-6" />
                            </div>
                            <div>
                                <h3 className="font-black text-demi-secondary text-lg">المجتمع العام</h3>
                                <p className="text-xs text-demi-text-muted font-bold">450 متصل الآن • مرحباً بك في مجتمع النقاش.</p>
                            </div>
                        </div>
                        <button className="w-10 h-10 rounded-2xl hover:bg-demi-bg flex items-center justify-center text-demi-text-muted transition-colors border border-demi-border/40">
                            <MoreVertical className="w-5 h-5" />
                        </button>
                    </div>

                    {/* Chat Messages */}
                    <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-6 bg-demi-bg/30">
                        {messages.map((msg, idx) => (
                            <motion.div 
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: idx * 0.1 }}
                                key={msg.id} 
                                className={`flex gap-4 max-w-3xl ${msg.sender === "سارة طارق" ? 'mr-auto flex-row-reverse' : ''}`}
                            >
                                <div className="w-10 h-10 rounded-2xl bg-demi-primary/10 flex items-center justify-center font-bold text-demi-primary shrink-0 border border-demi-border/40">
                                    {msg.sender.charAt(0)}
                                </div>
                                <div className={`flex flex-col ${msg.sender === "سارة طارق" ? 'items-end' : ''}`}>
                                    <div className={`flex items-center gap-2 mb-1 ${msg.sender === "سارة طارق" ? 'flex-row-reverse' : ''}`}>
                                        <span className="font-black text-sm text-demi-secondary">{msg.sender}</span>
                                        {msg.role === "instructor" && (
                                            <span className="text-[9px] bg-demi-primary text-white px-2 py-0.5 rounded-md font-bold uppercase">مدرب</span>
                                        )}
                                        <span className="text-[10px] text-demi-text-muted">{msg.time}</span>
                                    </div>
                                    <div className={`p-4 text-sm font-bold leading-relaxed shadow-sm ${
                                        msg.sender === "سارة طارق" 
                                        ? "bg-demi-primary text-white rounded-[24px] rounded-tl-none border-0" 
                                        : "bg-white text-demi-secondary rounded-[24px] rounded-tr-none border border-demi-border/40"
                                    }`}>
                                        {msg.content}
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>

                    {/* Rich Text Editor Input */}
                    <div className="p-6 bg-white border-t border-demi-border/40 z-10 relative">
                        <div className="flex items-end gap-3 bg-demi-bg p-2 rounded-[24px] border border-demi-border/40 shadow-inner focus-within:ring-2 focus-within:ring-demi-primary/20 focus-within:border-demi-primary transition-all">
                            <div className="flex items-center gap-1.5 pb-2 pl-2">
                                <button className="w-10 h-10 rounded-xl hover:bg-white text-demi-text-muted hover:text-demi-secondary transition-all flex items-center justify-center">
                                    <Paperclip className="w-5 h-5" />
                                </button>
                                <button className="w-10 h-10 rounded-xl hover:bg-white text-demi-text-muted hover:text-demi-secondary transition-all flex items-center justify-center">
                                    <ImageIcon className="w-5 h-5" />
                                </button>
                                <button className="w-10 h-10 rounded-xl hover:bg-white text-demi-text-muted hover:text-demi-secondary transition-all flex items-center justify-center">
                                    <Smile className="w-5 h-5" />
                                </button>
                            </div>
                            
                            <textarea 
                                className="flex-1 bg-transparent border-none focus:outline-none resize-none px-4 py-4 text-sm font-bold min-h-[60px] max-h-[120px] custom-scrollbar text-demi-secondary"
                                placeholder="اكتب رسالتك للمجتمع..."
                                rows={1}
                            />

                            <button className="w-14 h-14 rounded-[20px] bg-demi-primary hover:bg-blue-600 text-white flex items-center justify-center shadow-lg shadow-demi-primary/30 transition-transform hover:scale-105 shrink-0 transform -rotate-180">
                                <Send className="w-5 h-5 ml-1" />
                            </button>
                        </div>
                    </div>
                </div>

            </div>
        </StudentLayout>
    );
}
