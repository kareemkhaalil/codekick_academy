"use client";

import { useEffect, useState, use, useRef } from "react";
import {
    LiveKitRoom, VideoConference, RoomAudioRenderer,
    useLocalParticipant,
} from "@livekit/components-react";
import "@livekit/components-styles";
import { createClient } from "@/lib/supabase/client";
import { Users, Hand, Star, Award, PhoneOff, Monitor, MonitorOff, Circle, Square, Send, MessageSquare, Shield, ShieldOff, Mic, MicOff, Video, VideoOff, Lock, Unlock, Search, User } from "lucide-react";
import { getEvaluations, Evaluation } from "@/lib/evaluations_api";
import { toast } from "react-hot-toast";

type RaisedHand = { id: string; user_id: string; content: string; created_at: string };

export default function InstructorLivePage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const [token, setToken] = useState<string | null>(null);
    const [wsUrl, setWsUrl] = useState("");
    const [session, setSession] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [raisedHands, setRaisedHands] = useState<RaisedHand[]>([]);
    const [attendeeCount, setAttendeeCount] = useState(0);
    const [selectedStudent, setSelectedStudent] = useState("");
    const [givePoints, setGivePoints] = useState(10);
    const [giveReason, setGiveReason] = useState("");
    const [givingPoints, setGivingPoints] = useState(false);
    const [evaluations, setEvaluations] = useState<Evaluation[]>([]);
    const [activeTab, setActiveTab] = useState<'chat' | 'participants' | 'quizzes' | 'points'>('participants');
    const [participants, setParticipants] = useState<any[]>([]);
    const [recordingStatus, setRecordingStatus] = useState<'inactive' | 'active' | 'paused'>('inactive');
    const [roomSettings, setRoomSettings] = useState({
        chat_enabled: true,
        mic_enabled: true,
        cam_enabled: true
    });
    const [messages, setMessages] = useState<any[]>([]);
    const [newMsg, setNewMsg] = useState("");
    const [chatScope, setChatScope] = useState<'group' | 'private'>('group');
    const [privateRecipient, setPrivateRecipient] = useState<any>(null);
    const supabase = createClient();

    useEffect(() => {
        async function init() {
            const res = await fetch("/api/livekit/token", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ sessionId: id }),
            });
            if (!res.ok) { const err = await res.json(); setError(err.error); setLoading(false); return; }
            const data = await res.json();
            if (!data.isInstructor) { setError("ليس لديك صلاحية البث"); setLoading(false); return; }
            setToken(data.token);
            setWsUrl(data.wsUrl);
            setSession(data.session);

            // Fetch evaluations for this session
            const evs = await getEvaluations(true);
            setEvaluations(evs.filter(e => e.target_lecture_id === id));

            // Update session status to live
            if (data.session.status !== "live") {
                const table = data.session.hasOwnProperty('is_recurring') ? 'timetable' : 'live_sessions';
                await supabase.from(table).update({ status: "live", started_at: new Date().toISOString() }).eq("id", id);
            }
            setLoading(false);
        }
        init();
    }, [id]);

    // Subscribe to raised hands
    useEffect(() => {
        const channel = supabase.channel(`instructor_${id}`)
            .on("postgres_changes", {
                event: "INSERT", schema: "public",
                table: "live_interactions",
                filter: `session_id=eq.${id}`,
            }, (payload) => {
                if (payload.new.type === "raise_hand") {
                    setRaisedHands(h => [...h, payload.new as RaisedHand]);
                    setTimeout(() => setRaisedHands(h => h.filter(x => x.id !== payload.new.id)), 30000);
                }
            }).subscribe();

        // Get chat messages
        const chatChannel = supabase.channel(`live_chat_${id}`)
            .on("postgres_changes", {
                event: "INSERT", schema: "public",
                table: "live_interactions",
                filter: `session_id=eq.${id}`,
            }, (payload) => {
                if (payload.new.type === "chat" || payload.new.type === "private_chat") {
                    setMessages(m => [...m, payload.new]);
                }
            }).subscribe();

        // Get participants (attendance)
        const fetchParticipants = async () => {
            const { data } = await supabase.from("live_attendance")
                .select("*, profile:profiles(*)")
                .eq("session_id", id);
            setParticipants(data || []);
            setAttendeeCount(data?.length || 0);
        };
        fetchParticipants();

        const attendanceChannel = supabase.channel(`attendance_${id}`)
            .on("postgres_changes", {
                event: "*", schema: "public",
                table: "live_attendance",
                filter: `session_id=eq.${id}`,
            }, () => fetchParticipants()).subscribe();

        return () => {
            supabase.removeChannel(channel);
            supabase.removeChannel(attendanceChannel);
            supabase.removeChannel(chatChannel);
        };
    }, [id]);

    const sendBroadcastMessage = async () => {
        if (!newMsg.trim()) return;
        const { data: { user } } = await supabase.auth.getUser();
        await supabase.from("live_interactions").insert({
            session_id: id,
            user_id: user?.id,
            type: chatScope === 'group' ? "chat" : "private_chat",
            content: newMsg,
            recipient_id: chatScope === 'private' ? privateRecipient?.user_id : null
        });
        setNewMsg("");
    };

    const sendRoomData = async (payload: any) => {
        if (!localParticipant) return;
        try {
            const encoder = new TextEncoder();
            await localParticipant.publishData(encoder.encode(JSON.stringify(payload)), { reliable: true });
        } catch (err) {
            console.error("Failed to broadcast data:", err);
        }
    };

    const toggleRoomPermission = async (field: string, value: boolean) => {
        setRoomSettings(prev => ({ ...prev, [field]: value }));

        // Broadcast via LiveKit Data Channel for instant response
        await sendRoomData({
            type: "room_settings",
            settings: { ...roomSettings, [field]: value }
        });

        // Persist to Supabase
        await supabase.from("live_room_settings").upsert({
            session_id: id,
            [field]: value,
            updated_at: new Date().toISOString()
        });

        toast.success(value ? "تم تفعيل الخاصية للكل" : "تم تعطيل الخاصية للكل");
    };

    const toggleStudentPermission = async (studentId: string, field: string, value: boolean) => {
        // Find existing perms or default
        const p = participants.find(x => x.user_id === studentId);
        const newPerms = { user_id: studentId, [field]: value };

        await sendRoomData({
            type: "individual_permission",
            permission: newPerms
        });

        await supabase.from("live_participant_permissions").upsert({
            session_id: id,
            user_id: studentId,
            [field]: value
        });

        toast.success("تم تحديث صلاحيات الطالب");
    };

    const handleGivePoints = async () => {
        if (!selectedStudent || givePoints <= 0) return;
        setGivingPoints(true);
        await supabase.from("live_grades").upsert({
            session_id: id,
            student_id: selectedStudent,
            points: givePoints,
            reason: giveReason,
        }, { onConflict: "session_id,student_id" });
        setGivingPoints(false);
        setSelectedStudent("");
        setGiveReason("");
    };

    const endSession = async () => {
        if (!confirm("إنهاء البث المباشر؟")) return;
        await supabase.from("live_sessions").update({ status: "ended", ended_at: new Date().toISOString() }).eq("id", id);
        window.location.href = "/instructor/live";
    };

    if (loading) return <div className="min-h-screen bg-[#121f3e] flex items-center justify-center"><div className="text-white text-xl animate-pulse">🔴 جاري بدء البث...</div></div>;
    if (error) return <div className="min-h-screen bg-[#121f3e] flex items-center justify-center"><p className="text-white">{error}</p></div>;

    return (
        <div className="min-h-screen bg-[#0a0a0a]" dir="rtl">
            {/* Header */}
            <div className="bg-[#121f3e] border-b border-white/10 px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse" />
                    <span className="text-white font-black text-lg">{session?.title}</span>
                    <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded">LIVE</span>
                    {recordingStatus === 'active' && (
                        <div className="flex items-center gap-2 bg-red-600/20 border border-red-600/30 px-3 py-1 rounded-full animate-pulse">
                            <Circle className="w-3 h-3 fill-red-500 text-red-500" />
                            <span className="text-red-500 text-[10px] font-black">RECORDING</span>
                        </div>
                    )}
                </div>
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1 text-gray-400 text-sm">
                        <Users className="w-4 h-4" />
                        <span>{attendeeCount} مشاهد</span>
                    </div>
                    <button onClick={endSession}
                        className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-xl font-bold text-sm transition-colors">
                        <PhoneOff className="w-4 h-4" />
                        إنهاء البث
                    </button>
                </div>
            </div>

            <div className="flex h-[calc(100vh-57px)]">
                {/* Video */}
                <div className="flex-1 relative">
                    {token && wsUrl && (
                        <LiveKitRoom token={token} serverUrl={wsUrl} className="h-full" style={{ background: "#0a0a0a" }}>
                            <VideoConference />
                            <RoomAudioRenderer />
                            <ScreenShareButton />
                            <RecordingButton sessionTitle={session?.title || "live"} setRecordingStatus={setRecordingStatus} />
                        </LiveKitRoom>
                    )}
                </div>

                {/* Instructor Controls Panel */}
                <div className="w-96 bg-[#121f3e] border-r border-white/10 flex flex-col gap-0 overflow-hidden">
                    {/* Tabs */}
                    <div className="flex bg-[#0a0a0a]/50 p-1 border-b border-white/10">
                        {[
                            { id: 'participants', icon: Users, label: 'الطلاب' },
                            { id: 'chat', icon: MessageSquare, label: 'الشات' },
                            { id: 'quizzes', icon: Send, label: 'الامتحانات' },
                            { id: 'points', icon: Star, label: 'النقاط' }
                        ].map(t => (
                            <button
                                key={t.id}
                                onClick={() => setActiveTab(t.id as any)}
                                className={`flex-1 flex flex-col items-center py-2 gap-1 rounded-lg transition-all ${activeTab === t.id ? 'bg-[#00833e] text-white shadow-lg' : 'text-gray-500 hover:text-gray-300'}`}
                            >
                                <t.icon className="w-4 h-4" />
                                <span className="text-[10px] font-bold">{t.label}</span>
                            </button>
                        ))}
                    </div>

                    <div className="flex-1 overflow-y-auto custom-scrollbar">
                        {activeTab === 'participants' && (
                            <div className="p-4 space-y-4">
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="text-white font-bold flex items-center gap-2">
                                        <Shield className="w-4 h-4 text-[#00833e]" />
                                        إدارة الطلاب ({participants.length})
                                    </h3>
                                    <div className="flex gap-2">
                                        <button onClick={() => toggleRoomPermission('chat_enabled', !roomSettings.chat_enabled)}
                                            className={`p-1.5 rounded-lg border transition-all ${roomSettings.chat_enabled ? 'bg-green-500/10 border-green-500/20 text-green-400' : 'bg-red-500/10 border-red-500/20 text-red-400'}`} title="تعطيل الشات للكل">
                                            {roomSettings.chat_enabled ? <MessageSquare className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                                        </button>
                                        <button onClick={() => toggleRoomPermission('mic_enabled', !roomSettings.mic_enabled)}
                                            className={`p-1.5 rounded-lg border transition-all ${roomSettings.mic_enabled ? 'bg-green-500/10 border-green-500/20 text-green-400' : 'bg-red-500/10 border-red-500/20 text-red-400'}`} title="تعطيل المايك للكل">
                                            {roomSettings.mic_enabled ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
                                        </button>
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    {participants.map(p => (
                                        <div key={p.id} className="bg-white/5 border border-white/5 rounded-2xl p-3 hover:bg-white/10 transition-all group">
                                            <div className="flex items-center justify-between mb-2">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-8 h-8 rounded-full bg-[#00833e]/20 text-[#00833e] flex items-center justify-center font-bold text-xs">
                                                        {p.profile?.full_name?.charAt(0) || "S"}
                                                    </div>
                                                    <div>
                                                        <p className="text-white text-xs font-bold">{p.profile?.full_name || "طالب"}</p>
                                                        <p className="text-[10px] text-gray-500">ID: {p.user_id.slice(0, 8)}</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <button onClick={() => { setActiveTab('chat'); setChatScope('private'); setPrivateRecipient(p); }}
                                                        className="p-1.5 hover:text-[#00833e] text-gray-400" title="شات فردي">
                                                        <MessageSquare className="w-4 h-4" />
                                                    </button>
                                                    <button onClick={() => setSelectedStudent(p.user_id)}
                                                        className="p-1.5 hover:text-yellow-400 text-gray-400" title="منح نقاط">
                                                        <Star className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-1 pt-2 border-t border-white/5">
                                                <button onClick={() => toggleStudentPermission(p.user_id, 'can_mic', !p.can_mic)}
                                                    className={`flex-1 flex items-center justify-center gap-1 py-1 rounded-md text-[10px] transition-all ${p.can_mic !== false ? 'bg-white/5 text-gray-400' : 'bg-red-500/20 text-red-500'}`}>
                                                    {p.can_mic !== false ? <Mic className="w-3 h-3" /> : <MicOff className="w-3 h-3" />}
                                                    {p.can_mic !== false ? 'متاح' : 'مكتوم'}
                                                </button>
                                                <button onClick={() => toggleStudentPermission(p.user_id, 'can_cam', !p.can_cam)}
                                                    className={`flex-1 flex items-center justify-center gap-1 py-1 rounded-md text-[10px] transition-all ${p.can_cam !== false ? 'bg-white/5 text-gray-400' : 'bg-red-500/20 text-red-500'}`}>
                                                    {p.can_cam !== false ? <Video className="w-3 h-3" /> : <VideoOff className="w-3 h-3" />}
                                                    {p.can_cam !== false ? 'متاح' : 'مغلق'}
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {activeTab === 'chat' && (
                            <div className="flex flex-col h-full">
                                <div className="p-3 bg-[#0a0a0a]/30 border-b border-white/10 flex items-center justify-between">
                                    <div className="flex gap-2">
                                        <button onClick={() => setChatScope('group')} className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${chatScope === 'group' ? 'bg-[#00833e] text-white' : 'text-gray-500'}`}>العام</button>
                                        <button onClick={() => setChatScope('private')} className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${chatScope === 'private' ? 'bg-orange-500 text-white' : 'text-gray-500'}`}>فردي</button>
                                    </div>
                                    {chatScope === 'private' && (
                                        <div className="text-[10px] text-orange-400 font-bold overflow-hidden truncate max-w-[100px]">
                                            إلى: {privateRecipient?.profile?.full_name || "اختر طالب"}
                                        </div>
                                    )}
                                </div>
                                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                                    {messages.filter(m => chatScope === 'group' ? (m.type === 'chat') : (m.type === 'private_chat')).map((m, i) => (
                                        <div key={i} className={`flex flex-col ${m.user_id === session?.instructor_id ? 'items-start' : 'items-end'}`}>
                                            <div className={`max-w-[80%] rounded-2xl px-3 py-2 text-xs shadow-sm ${m.user_id === session?.instructor_id ? 'bg-[#00833e] text-white rounded-tr-none' : 'bg-white/10 text-gray-300 rounded-tl-none'}`}>
                                                <p>{m.content}</p>
                                            </div>
                                            <span className="text-[10px] text-gray-600 mt-1">{new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                        </div>
                                    ))}
                                </div>
                                <div className="p-4 border-t border-white/10">
                                    <div className="flex gap-2">
                                        <input
                                            value={newMsg}
                                            onChange={e => setNewMsg(e.target.value)}
                                            onKeyDown={e => e.key === "Enter" && sendBroadcastMessage()}
                                            className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#00833e]"
                                            placeholder={chatScope === 'group' ? "رسالة للكل..." : `رسالة لـ ${privateRecipient?.profile?.full_name || "الطالب"}...`}
                                        />
                                        <button onClick={sendBroadcastMessage} className="bg-[#00833e] p-3 rounded-xl text-white hover:opacity-90 transition-all">
                                            <Send className="w-5 h-5" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === 'quizzes' && (
                            <div className="p-4 space-y-4">
                                <h3 className="text-white font-bold flex items-center gap-2">
                                    <Shield className="w-4 h-4 text-blue-400" />
                                    الاختبارات المتاحة ({evaluations.length})
                                </h3>
                                {evaluations.length === 0 ? (
                                    <p className="text-gray-500 text-sm">لا يوجد اختبارات مرتبطة بهذا البث</p>
                                ) : (
                                    <div className="space-y-3">
                                        {evaluations.map(ev => (
                                            <div key={ev.id} className="bg-white/5 border border-white/5 rounded-2xl p-4 hover:bg-white/10 transition-all">
                                                <div className="flex items-start justify-between mb-3">
                                                    <div>
                                                        <h4 className="text-white text-sm font-black mb-1">{ev.title}</h4>
                                                        <p className="text-[10px] text-gray-500 line-clamp-1">{ev.description}</p>
                                                    </div>
                                                    <span className="bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded-md text-[10px] font-bold">EXAM</span>
                                                </div>
                                                {token && wsUrl && (
                                                    <LiveKitRoom token={token} serverUrl={wsUrl}>
                                                        <QuizPushButton evaluation={ev} />
                                                    </LiveKitRoom>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}

                        {activeTab === 'points' && (
                            <div className="p-4">
                                <h3 className="text-white font-bold mb-6 flex items-center gap-2">
                                    <Star className="w-4 h-4 text-yellow-400" />
                                    منح نقاط للطلاب
                                </h3>
                                <div className="space-y-6">
                                    <div className="space-y-2">
                                        <label className="text-xs text-gray-400">الطالب</label>
                                        <div className="relative">
                                            <input value={selectedStudent} onChange={e => setSelectedStudent(e.target.value)}
                                                className="w-full bg-white/5 text-white border border-white/10 rounded-xl px-10 py-3 text-sm focus:outline-none focus:border-yellow-400"
                                                placeholder="User ID الطالب" />
                                            <User className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-xs text-gray-400">عدد النقاط</label>
                                        <div className="grid grid-cols-4 gap-2">
                                            {[10, 20, 50, 100].map(p => (
                                                <button key={p} onClick={() => setGivePoints(p)}
                                                    className={`py-3 rounded-xl text-xs font-black transition-all ${givePoints === p ? "bg-yellow-500 text-black shadow-lg shadow-yellow-500/20" : "bg-white/5 text-gray-400 hover:bg-white/10"}`}>
                                                    {p}★
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-xs text-gray-400">السبب</label>
                                        <input value={giveReason} onChange={e => setGiveReason(e.target.value)}
                                            className="w-full bg-white/5 text-white border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-yellow-400"
                                            placeholder="أداء ممتاز، مشاركة..." />
                                    </div>

                                    <button onClick={handleGivePoints} disabled={givingPoints || !selectedStudent}
                                        className="w-full bg-yellow-500 hover:bg-yellow-600 disabled:opacity-50 text-black font-black py-4 rounded-2xl text-sm transition-all shadow-xl shadow-yellow-500/20 flex items-center justify-center gap-2">
                                        {givingPoints ? <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" /> : <Award className="w-5 h-5" />}
                                        {givingPoints ? "جاري المنح..." : "تأكيد منح النقاط"}
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

function QuizPushButton({ evaluation }: { evaluation: Evaluation }) {
    const { localParticipant } = useLocalParticipant();
    const [pushing, setPushing] = useState(false);

    const handlePush = async () => {
        setPushing(true);
        try {
            const data = JSON.stringify({
                type: "push_quiz",
                evaluation: evaluation
            });
            const encoder = new TextEncoder();
            await localParticipant.publishData(encoder.encode(data), { reliable: true });
            toast.success(`تم إرسال اختبار ${evaluation.title} لجميع الطلاب`);
        } catch (err) {
            console.error(err);
            toast.error("فشل إرسال الاختبار");
        } finally {
            setPushing(false);
        }
    };

    return (
        <button
            onClick={handlePush}
            disabled={pushing}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold py-2 rounded-lg text-xs transition-colors flex items-center justify-center gap-2"
        >
            <Send className="w-3 h-3" />
            {pushing ? "جاري الإرسال..." : "إرسال الاختبار للطلاب"}
        </button>
    );
}

// Screen Share Component (must be inside LiveKitRoom)
function ScreenShareButton() {
    const { localParticipant } = useLocalParticipant();
    const [sharing, setSharing] = useState(false);

    const toggleScreenShare = async () => {
        try {
            await localParticipant.setScreenShareEnabled(!sharing);
            setSharing(!sharing);
        } catch (e) {
            console.error("Screen share error:", e);
        }
    };

    return (
        <div className="absolute bottom-16 left-4 z-30">
            <button onClick={toggleScreenShare}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-sm transition-all shadow-lg ${sharing
                    ? "bg-blue-600 text-white hover:bg-blue-700"
                    : "bg-white/10 text-white hover:bg-white/20 backdrop-blur-sm"
                    }`}>
                {sharing ? <MonitorOff className="w-4 h-4" /> : <Monitor className="w-4 h-4" />}
                {sharing ? "إيقاف مشاركة الشاشة" : "مشاركة الشاشة"}
            </button>
        </div>
    );
}

// ─── Recording Button ──────────────────────────────────────────
function RecordingButton({ sessionTitle, setRecordingStatus }: { sessionTitle: string, setRecordingStatus: (s: any) => void }) {
    const [recording, setRecording] = useState(false);
    const [seconds, setSeconds] = useState(0);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const chunksRef = useRef<Blob[]>([]);
    const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

    const startRecording = async () => {
        try {
            // Capture the current tab (audio + video)
            const stream = await (navigator.mediaDevices as any).getDisplayMedia({
                video: { displaySurface: "browser" },
                audio: true,
                preferCurrentTab: true,
            });

            const recorder = new MediaRecorder(stream, {
                mimeType: MediaRecorder.isTypeSupported("video/webm;codecs=vp9,opus")
                    ? "video/webm;codecs=vp9,opus"
                    : "video/webm",
            });

            chunksRef.current = [];
            recorder.ondataavailable = (e) => {
                if (e.data.size > 0) chunksRef.current.push(e.data);
            };

            recorder.onstop = () => {
                const blob = new Blob(chunksRef.current, { type: "video/webm" });
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                const dt = new Date().toISOString().slice(0, 16).replace("T", "_").replace(":", "-");
                a.href = url;
                a.download = `${sessionTitle}_${dt}.webm`;
                a.click();
                URL.revokeObjectURL(url);
                setRecording(false);
                setRecordingStatus('inactive');
                setSeconds(0);
                if (timerRef.current) clearInterval(timerRef.current);
            };

            // Stop recording if user stops screen share from browser UI
            stream.getVideoTracks()[0].onended = () => recorder.stop();

            recorder.start(1000); // collect 1s chunks
            mediaRecorderRef.current = recorder;
            setRecording(true);
            setRecordingStatus('active');
            setSeconds(0);
            timerRef.current = setInterval(() => setSeconds(s => s + 1), 1000);
        } catch (e) {
            console.error("Recording error:", e);
            alert("تعذّر بدء التسجيل. تأكد من السماح بالوصول.");
        }
    };

    const stopRecording = () => {
        mediaRecorderRef.current?.stop();
        mediaRecorderRef.current?.stream.getTracks().forEach(t => t.stop());
        setRecordingStatus('inactive');
    };

    const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

    return (
        <div className="absolute bottom-4 left-4 z-30">
            {!recording ? (
                <button onClick={startRecording}
                    className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-xl font-bold text-sm transition-all shadow-lg">
                    <Circle className="w-4 h-4 fill-white" />
                    تسجيل البث
                </button>
            ) : (
                <button onClick={stopRecording}
                    className="flex items-center gap-2 bg-red-900 hover:bg-red-800 text-white px-4 py-2 rounded-xl font-bold text-sm transition-all shadow-lg animate-pulse">
                    <Square className="w-4 h-4 fill-white" />
                    إيقاف التسجيل • {fmt(seconds)}
                </button>
            )}
        </div>
    );
}
