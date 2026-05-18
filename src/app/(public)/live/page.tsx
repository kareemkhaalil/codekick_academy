"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Radio, Calendar, Users, Clock, ArrowLeft } from "lucide-react";
import Link from "next/link";
import PublicNavbar from "@/components/PublicNavbar";
import PublicFooter from "@/components/PublicFooter";

type LiveSession = {
    id: string; title: string; description?: string; status: string;
    scheduled_at?: string; max_attendees: number;
    profiles?: { full_name: string; avatar_url?: string };
};

export default function LiveListPage() {
    const [sessions, setSessions] = useState<LiveSession[]>([]);
    const [loading, setLoading] = useState(true);
    const supabase = createClient();

    useEffect(() => {
        supabase.from("live_sessions")
            .select("*, profiles!live_sessions_instructor_id_fkey(full_name, avatar_url)")
            .in("status", ["live", "scheduled"])
            .order("scheduled_at")
            .then(({ data }) => { setSessions(data || []); setLoading(false); });
    }, []);

    const liveNow = sessions.filter(s => s.status === "live");
    const upcoming = sessions.filter(s => s.status === "scheduled");

    return (
        <div dir="rtl" className="min-h-screen bg-[#f5f8f9]">
            <PublicNavbar />
            {/* Hero */}
            <section className="bg-[#121f3e] text-white py-16 px-4">
                <div className="max-w-4xl mx-auto text-center">
                    <div className="inline-flex items-center gap-2 bg-red-600/20 border border-red-500/30 rounded-full px-4 py-1.5 mb-6">
                        <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                        <span className="text-red-400 text-sm font-bold">البث المباشر</span>
                    </div>
                    <h1 className="text-4xl md:text-5xl font-black mb-4">الجلسات المباشرة 🔴</h1>
                    <p className="text-gray-400 text-lg">تابع جلسات تدريبية مباشرة مع أفضل المحاضرين</p>
                </div>
            </section>

            <div className="max-w-5xl mx-auto px-4 py-12 space-y-12">
                {/* Live Now */}
                {liveNow.length > 0 && (
                    <div>
                        <h2 className="text-xl font-black text-[#121f3e] mb-4 flex items-center gap-2">
                            <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse" />
                            يبث الآن
                        </h2>
                        <div className="grid gap-4">
                            {liveNow.map(s => (
                                <div key={s.id} className="bg-white rounded-2xl border-2 border-red-200 shadow-md overflow-hidden">
                                    <div className="h-1 bg-gradient-to-r from-red-500 to-red-600" />
                                    <div className="p-6 flex items-center justify-between gap-4 flex-wrap">
                                        <div>
                                            <div className="flex items-center gap-2 mb-1">
                                                <span className="bg-red-500 text-white text-xs font-black px-2 py-0.5 rounded">LIVE</span>
                                                <h3 className="font-black text-[#121f3e] text-lg">{s.title}</h3>
                                            </div>
                                            {s.description && <p className="text-gray-500 text-sm">{s.description}</p>}
                                            {s.profiles && <p className="text-[#00833e] text-sm font-bold mt-1">المحاضر: {s.profiles.full_name}</p>}
                                        </div>
                                        <Link href={`/live/${s.id}`}
                                            className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white font-bold px-6 py-3 rounded-xl transition-colors shrink-0">
                                            <Radio className="w-4 h-4" />
                                            انضم الآن
                                        </Link>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Upcoming */}
                {upcoming.length > 0 && (
                    <div>
                        <h2 className="text-xl font-black text-[#121f3e] mb-4">الجلسات القادمة</h2>
                        <div className="grid md:grid-cols-2 gap-4">
                            {upcoming.map(s => (
                                <div key={s.id} className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5">
                                    <h3 className="font-black text-[#121f3e] mb-1">{s.title}</h3>
                                    {s.description && <p className="text-gray-500 text-sm mb-3">{s.description}</p>}
                                    <div className="flex items-center gap-3 text-xs text-gray-400">
                                        {s.scheduled_at && (
                                            <span className="flex items-center gap-1">
                                                <Calendar className="w-3 h-3" />
                                                {new Date(s.scheduled_at).toLocaleString("ar")}
                                            </span>
                                        )}
                                        <span className="flex items-center gap-1">
                                            <Users className="w-3 h-3" />
                                            حتى {s.max_attendees}
                                        </span>
                                    </div>
                                    {s.profiles && <p className="text-[#00833e] text-xs font-bold mt-2">{s.profiles.full_name}</p>}
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {loading && (
                    <div className="grid md:grid-cols-2 gap-4">
                        {[1, 2].map(i => <div key={i} className="h-32 bg-white rounded-2xl animate-pulse border border-gray-100" />)}
                    </div>
                )}

                {!loading && sessions.length === 0 && (
                    <div className="text-center py-16">
                        <Radio className="w-16 h-16 mx-auto text-gray-200 mb-4" />
                        <h3 className="text-xl font-bold text-gray-400">لا يوجد جلسات مباشرة حالياً</h3>
                        <p className="text-gray-400 mt-2">تابعنا لمعرفة مواعيد الجلسات القادمة</p>
                    </div>
                )}
            </div>
            <PublicFooter />
        </div>
    );
}
