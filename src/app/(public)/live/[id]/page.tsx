"use client";

import { useEffect, useRef, useState, use } from "react";
import {
    LiveKitRoom,
    VideoConference,
    RoomAudioRenderer,
    useParticipants,
    useTracks,
    VideoTrack,
    useRoomContext,
} from "@livekit/components-react";
import "@livekit/components-styles";
import { Track, RoomEvent } from "livekit-client";
import { createClient } from "@/lib/supabase/client";
import { useTheme } from "@/components/ThemeProvider";
import { Users, MessageSquare, Hand, Star, Send, X, Award, Clock, Loader2, MicOff } from "lucide-react";
import Link from "next/link";
import { canJoinSession, TimetableSession } from "@/lib/packages_api";
import { Evaluation, submitEvaluation } from "@/lib/evaluations_api";
import { toast } from "react-hot-toast";


type Message = { id: string; user: string; user_id?: string; content: string; type: string; recipient_id?: string; created_at: string };
type Grade = { student_id: string; points: number; reason: string };

function Countdown({ target }: { target: string }) {
    const [diff, setDiff] = useState(new Date(target).getTime() - Date.now());
    useEffect(() => {
        const t = setInterval(() => setDiff(new Date(target).getTime() - Date.now()), 1000);
        return () => clearInterval(t);
    }, [target]);
    if (diff <= 0) return <span className="text-green-400 font-bold">الوقت حان! قم بتحديث الصفحة</span>;
    const h = Math.floor(diff / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    return <span className="text-[#00833e] font-black text-4xl ltr">{h > 0 ? `${String(h).padStart(2, '0')}:` : ''}{String(m).padStart(2, '0')}:{String(s).padStart(2, '0')}</span>;
}

export default function LiveWatchPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const [token, setToken] = useState<string | null>(null);
    const [wsUrl, setWsUrl] = useState("");
    const [session, setSession] = useState<any>(null);
    const [timetableSession, setTimetableSession] = useState<TimetableSession | null>(null);
    const [timeGate, setTimeGate] = useState<boolean | null>(null); // null = checking, true = allowed, false = locked
    const [userEmail, setUserEmail] = useState("");
    const [userName, setUserName] = useState("");
    const [isInstructor, setIsInstructor] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [messages, setMessages] = useState<Message[]>([]);
    const [newMsg, setNewMsg] = useState("");
    const [handRaised, setHandRaised] = useState(false);
    const [myGrade, setMyGrade] = useState<Grade | null>(null);
    const [showChat, setShowChat] = useState(true);
    const [triggeredQuiz, setTriggeredQuiz] = useState<Evaluation | null>(null);
    const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({});
    const [currentLevelId, setCurrentLevelId] = useState<string | null>(null);
    const [submittingQuiz, setSubmittingQuiz] = useState(false);
    const [chatScope, setChatScope] = useState<'group' | 'private'>('group');
    const [roomSettings, setRoomSettings] = useState({
        chat_enabled: true,
        mic_enabled: true,
        cam_enabled: true
    });
    const [myPermissions, setMyPermissions] = useState({
        can_chat: true,
        can_mic: true,
        can_cam: true
    });
    const supabase = createClient();
    const { theme } = useTheme() as any;
    const watermarkInterval = useRef<ReturnType<typeof setInterval> | null>(null);
    const [wPos, setWPos] = useState({ top: "20%", left: "30%" });


    useEffect(() => {
        // Moving watermark — changes position every 8 seconds
        watermarkInterval.current = setInterval(() => {
            setWPos({
                top: `${10 + Math.random() * 70}%`,
                left: `${5 + Math.random() * 60}%`,
            });
        }, 8000);
        return () => { if (watermarkInterval.current) clearInterval(watermarkInterval.current); };
    }, []);

    useEffect(() => {
        // Anti right-click & keyboard shortcuts
        const preventDefault = (e: Event) => e.preventDefault();
        document.addEventListener("contextmenu", preventDefault);
        document.addEventListener("keydown", (e) => {
            if ((e.ctrlKey || e.metaKey) && (e.key === "s" || e.key === "p" || e.key === "u")) {
                e.preventDefault();
            }
            // Block PrintScreen
            if (e.key === "PrintScreen") {
                e.preventDefault();
                navigator.clipboard.writeText("").catch(() => { });
            }
        });
        return () => document.removeEventListener("contextmenu", preventDefault);
    }, []);

    // ──── TIME-GATE: Check timetable before connecting ────
    useEffect(() => {
        async function checkTimegate() {
            const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
            if (!isUuid) {
                setTimeGate(true);
                return;
            }

            // 1. Try to find a Group (Cohort System)
            const { data: group } = await supabase
                .from('groups')
                .select(`
                    id, 
                    name, 
                    instructor_id,
                    schedules:group_schedules(day_of_week, start_time, end_time)
                `)
                .eq('id', id)
                .maybeSingle();

            if (group) {
                const { data: { user } } = await supabase.auth.getUser();
                if (user) {
                    const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).maybeSingle();
                    if (profile?.role === 'instructor' || profile?.role === 'admin') {
                        setIsInstructor(true);
                        setTimeGate(true);
                        return;
                    }
                }

                const today = new Date().getDay();
                const todaySchedule = group.schedules?.find((s: any) => s.day_of_week === today);
                
                if (!todaySchedule) {
                    setTimeGate(false);
                    setTimetableSession({ title: group.name, start_time: new Date().toISOString() } as any);
                    return;
                }

                const now = new Date();
                const [h, m, s] = todaySchedule.start_time.split(':');
                const targetDate = new Date();
                targetDate.setHours(parseInt(h), parseInt(m), parseInt(s || '0'), 0);
                
                setTimetableSession({ 
                    title: group.name, 
                    start_time: targetDate.toISOString() 
                } as any);

                const diffMinutes = (targetDate.getTime() - now.getTime()) / 60000;
                if (diffMinutes <= 15 && diffMinutes > -120) {
                    setTimeGate(true);
                } else {
                    setTimeGate(false);
                }
                return;
            }

            // 2. Fallback to Legacy Timetable
            const { data: legacyData } = await supabase.from('timetable').select('*').or(`id.eq.${id},livekit_room.eq.${id}`).maybeSingle();

            if (!legacyData) {
                setTimeGate(true);
                return;
            }

            setTimetableSession(legacyData as TimetableSession);
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).maybeSingle();
                if (profile?.role === 'instructor' || profile?.role === 'admin') {
                    setIsInstructor(true);
                    setTimeGate(true);
                    return;
                }
            }
            setTimeGate(canJoinSession(legacyData as TimetableSession));
        }
        checkTimegate();
    }, [id]);

    useEffect(() => {
        if (timeGate !== true) return; // Only connect when time-gate allows
        async function init() {

            const res = await fetch("/api/livekit/token", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ sessionId: id }),
            });
            if (!res.ok) {
                const err = await res.json();
                setError(err.error || "خطأ في الاتصال");
                setLoading(false);
                return;
            }
            const data = await res.json();
            setToken(data.token);
            setWsUrl(data.wsUrl);
            setSession(data.session);
            setUserEmail(data.userEmail || "");
            setUserName(data.userName || "");
            setIsInstructor(data.isInstructor);
            setLoading(false);
        }
        init();
    }, [id, timeGate]);


    // Subscribe to chat and settings
    useEffect(() => {
        const channel = supabase
            .channel(`live_${id}`)
            .on("postgres_changes", {
                event: "INSERT",
                schema: "public",
                table: "live_interactions",
                filter: `session_id=eq.${id}`,
            }, async (payload) => {
                const { data: { user } } = await supabase.auth.getUser();
                const msg = payload.new as Message;

                if (msg.type === "chat") {
                    setMessages(m => [...m, msg]);
                } else if (msg.type === "private_chat" && (msg.recipient_id === user?.id || msg.user_id === user?.id)) {
                    setMessages(m => [...m, msg]);
                    if (msg.recipient_id === user?.id) toast.success("رسالة خاصة جديدة", { icon: '💬' });
                }
            })
            .subscribe();

        // Listen for room settings changes
        const settingsChannel = supabase.channel(`live_settings_${id}`)
            .on("postgres_changes", {
                event: "*", schema: "public",
                table: "live_room_settings",
                filter: `session_id=eq.${id}`,
            }, (payload: any) => {
                setRoomSettings(prev => ({ ...prev, ...payload.new }));
            }).subscribe();

        // Listen for individual permission changes
        const permissionChannel = supabase.channel(`live_perms_${id}`)
            .on("postgres_changes", {
                event: "*", schema: "public",
                table: "live_participant_permissions",
                filter: `session_id=eq.${id}`,
            }, async (payload: any) => {
                const { data: { user } } = await supabase.auth.getUser();
                if (payload.new.user_id === user?.id) {
                    setMyPermissions(prev => ({ ...prev, ...payload.new }));
                }
            }).subscribe();

        return () => {
            supabase.removeChannel(channel);
            supabase.removeChannel(settingsChannel);
            supabase.removeChannel(permissionChannel);
        };
    }, [id]);

    const sendMessage = async () => {
        if (!newMsg.trim() || !roomSettings.chat_enabled || !myPermissions.can_chat) return;
        const { data: { user } } = await supabase.auth.getUser();
        await supabase.from("live_interactions").insert({
            session_id: id,
            user_id: user?.id,
            type: chatScope === 'group' ? "chat" : "private_chat",
            content: newMsg,
            recipient_id: chatScope === 'private' ? session?.instructor_id : null // Student sends to instructor in private
        });
        setNewMsg("");
    };

    const raiseHand = async () => {
        if (handRaised) return;
        setHandRaised(true);
        await supabase.from("live_interactions").insert({
            session_id: id,
            type: "raise_hand",
            content: `${userName} يرفع يده`,
        });
        setTimeout(() => setHandRaised(false), 10000);
    };

    const handleQuizNext = () => {
        if (!triggeredQuiz || !currentLevelId) return;

        const currentLevel = triggeredQuiz.levels.find(l => l.id === currentLevelId);
        if (!currentLevel) return;

        const missing = currentLevel.questions.filter(q => q.is_required && !quizAnswers[q.id]);
        if (missing.length > 0) {
            return toast.error("يرجى الإجابة على جميع الأسئلة المطلوبة");
        }

        let nextLevelId = null;
        for (const q of currentLevel.questions) {
            const answer = quizAnswers[q.id];
            if (q.jump_to_level_id?.[answer]) {
                nextLevelId = q.jump_to_level_id[answer];
                break;
            }
        }

        if (nextLevelId) {
            setCurrentLevelId(nextLevelId);
        } else {
            const currentIndex = triggeredQuiz.levels.findIndex(l => l.id === currentLevelId);
            if (currentIndex < triggeredQuiz.levels.length - 1) {
                setCurrentLevelId(triggeredQuiz.levels[currentIndex + 1].id);
            } else {
                handleQuizSubmit();
            }
        }
    };

    const handleQuizSubmit = async () => {
        if (!triggeredQuiz || !userName) return;

        setSubmittingQuiz(true);
        try {
            const questions = triggeredQuiz.levels.flatMap(l => l.questions);
            let score = 0;
            let total = 0;
            questions.forEach(q => {
                if (q.type === 'choice' && !q.is_data_collection && quizAnswers[q.id]) {
                    total++;
                    if (quizAnswers[q.id] === q.correct_answer) score++;
                }
            });

            await submitEvaluation({
                evaluation_id: triggeredQuiz.id,
                student_name: userName || "Student",
                student_phone: quizAnswers['phone'] || "",
                student_age: parseInt(quizAnswers['age']) || 0,
                answers: quizAnswers,
                score: score,
                total_questions: total
            });

            toast.success("تم إرسال إجاباتك بنجاح");
            setTriggeredQuiz(null);
            setCurrentLevelId(null);
            setQuizAnswers({});
        } catch (err) {
            toast.error("فشل إرسال الإجابات");
        } finally {
            setSubmittingQuiz(false);
        }
    };

    // Time-gate lockout screen
    if (timeGate === null) return (
        <div className="min-h-screen bg-[#121f3e] flex items-center justify-center">
            <div className="text-white text-xl animate-pulse">🔍 جاري التحقق من موعد الحصة...</div>
        </div>
    );

    if (timeGate === false && timetableSession) return (
        <div className="min-h-screen bg-[#121f3e] flex flex-col items-center justify-center text-center px-6" dir="rtl">
            <div className="w-24 h-24 rounded-3xl bg-white/5 flex items-center justify-center mb-8">
                <Clock className="w-12 h-12 text-[#00833e]" />
            </div>
            <h1 className="text-3xl font-black text-white mb-2">البث لم يبدأ بعد</h1>
            <p className="text-gray-400 mb-6">{timetableSession.title}</p>
            <div className="bg-white/5 rounded-2xl px-10 py-6 mb-8">
                <p className="text-gray-400 text-sm mb-3">ينتهي الوقت المتبقي خلال</p>
                <Countdown target={timetableSession.start_time} />
                <p className="text-gray-500 text-sm mt-3">
                    يمكنك الانضمام قبل 15 دقيقة من بداية الحصة
                </p>
            </div>
            <Link href="/dashboard/student/timetable"
                className="text-[#00833e] hover:text-white font-bold transition-colors">
                ← العودة لجدولي الزمني
            </Link>
        </div>
    );

    if (loading) return <div className="min-h-screen bg-[#121f3e] flex items-center justify-center"><div className="text-white text-xl animate-pulse">🔴 جاري الاتصال بالبث...</div></div>;

    if (error) return (
        <div className="min-h-screen bg-[#121f3e] flex items-center justify-center" dir="rtl">
            <div className="text-center text-white">
                <div className="text-6xl mb-4">⚠️</div>
                <p className="text-xl font-bold mb-2">{error}</p>
                <Link href="/live" className="mt-4 inline-block bg-[#00833e] px-6 py-3 rounded-xl font-bold">العودة للبث</Link>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-[#0a0a0a] relative select-none" dir="rtl"
            onCopy={e => e.preventDefault()}
            style={{ WebkitUserSelect: "none", userSelect: "none" }}>

            {/* Dynamic Watermark */}
            <div className="fixed pointer-events-none z-50 transition-all duration-1000"
                style={{ top: wPos.top, left: wPos.left, opacity: 0.12 }}>
                <div className="text-white font-bold text-sm whitespace-nowrap rotate-[-20deg]">
                    {userEmail} | CodeKick Academy
                </div>
            </div>

            {/* Header */}
            <div className="bg-[#121f3e] border-b border-white/10 px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse" />
                    <span className="text-white font-bold">{session?.title}</span>
                    <span className="text-xs text-gray-400">بث مباشر</span>
                </div>
                <div className="flex items-center gap-3">
                    {myGrade && (
                        <div className="flex items-center gap-1 bg-yellow-500/20 px-3 py-1 rounded-full">
                            <Star className="w-4 h-4 text-yellow-400" />
                            <span className="text-yellow-400 font-bold text-sm">{myGrade.points} نقطة</span>
                        </div>
                    )}
                    <button onClick={() => setShowChat(!showChat)} className="text-gray-400 hover:text-white">
                        <MessageSquare className="w-5 h-5" />
                    </button>
                </div>
            </div>

            <div className="flex h-[calc(100vh-57px)]">
                {/* Video Area */}
                <div className="flex-1 relative">
                    {token && wsUrl && (
                        <LiveKitRoom
                            token={token}
                            serverUrl={wsUrl}
                            className="h-full"
                            style={{ background: "#0a0a0a" }}
                        >
                            <VideoConference />
                            <RoomAudioRenderer />
                            <LiveQuizReceiver
                                onQuizReceived={(ev) => setTriggeredQuiz(ev)}
                                onSetCurrentLevelId={(id) => setCurrentLevelId(id)}
                                onSettingsChange={(s) => setRoomSettings(s)}
                                onPermissionChange={(p) => setMyPermissions(p)}
                            />
                        </LiveKitRoom>
                    )}

                    {/* Quiz Overlay */}
                    {triggeredQuiz && (
                        <div className="absolute inset-0 z-[60] bg-black/80 backdrop-blur-sm flex items-center justify-center p-6 animate-in fade-in zoom-in duration-300">
                            <div className="bg-white rounded-[2rem] p-8 max-w-lg w-full shadow-2xl overflow-hidden relative max-h-[90%] flex flex-col" dir="rtl">
                                <div className="absolute top-0 right-0 w-full h-2 bg-[#00833e]" />
                                <div className="mb-6 flex items-start justify-between">
                                    <div>
                                        <h3 className="text-2xl font-black text-[#121f3e] mb-1">{triggeredQuiz.title}</h3>
                                        <p className="text-gray-500 text-sm">{triggeredQuiz.description || "أجب على الأسئلة التالية للمشاركة"}</p>
                                    </div>
                                    <button onClick={() => setTriggeredQuiz(null)} className="text-gray-400 hover:text-gray-600 transition-colors">
                                        <X className="w-6 h-6" />
                                    </button>
                                </div>

                                <div className="flex-1 overflow-y-auto px-1 space-y-6 pb-4">
                                    {triggeredQuiz.levels?.filter(l => l.id === currentLevelId).map((level) => (
                                        <div key={level.id} className="space-y-4">
                                            <div className="flex items-center gap-2">
                                                <div className="w-6 h-6 rounded-full bg-[#00833e]/10 text-[#00833e] flex items-center justify-center text-xs font-bold">
                                                    {triggeredQuiz.levels.findIndex(l => l.id === currentLevelId) + 1}
                                                </div>
                                                <h4 className="font-bold text-[#121f3e]">{level.name}</h4>
                                            </div>
                                            <div className="space-y-4 mr-8">
                                                {level.questions.map(q => (
                                                    <div key={q.id} className="space-y-2">
                                                        <p className="text-sm font-bold text-gray-700">{q.question} {q.is_required && <span className="text-red-500">*</span>}</p>

                                                        {q.type === 'choice' ? (
                                                            <div className="grid grid-cols-1 gap-2">
                                                                {q.options?.map(opt => (
                                                                    <button
                                                                        key={opt}
                                                                        onClick={() => {
                                                                            setQuizAnswers(prev => ({ ...prev, [q.id]: opt }));
                                                                        }}
                                                                        className={`w-full text-right px-4 py-2.5 rounded-xl border text-sm transition-all ${quizAnswers[q.id] === opt ? 'bg-[#00833e]/10 border-[#00833e] text-[#00833e] font-bold' : 'bg-gray-50 border-gray-100 text-gray-600 hover:border-gray-200'}`}
                                                                    >
                                                                        {opt}
                                                                    </button>
                                                                ))}
                                                            </div>
                                                        ) : (
                                                            <input
                                                                type={q.type === 'number' ? 'number' : 'text'}
                                                                value={quizAnswers[q.id] || ""}
                                                                onChange={e => setQuizAnswers(prev => ({ ...prev, [q.id]: e.target.value }))}
                                                                className="w-full px-4 py-2.5 rounded-xl border border-gray-100 bg-gray-50 text-sm focus:border-[#00833e] outline-none"
                                                                placeholder="إجابتك..."
                                                            />
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div className="mt-6 pt-4 border-t border-gray-100">
                                    <button
                                        disabled={submittingQuiz}
                                        onClick={handleQuizNext}
                                        className="w-full bg-[#00833e] text-white font-bold py-4 rounded-2xl hover:opacity-90 transition-all shadow-lg shadow-[#00833e]/20 disabled:opacity-50 flex items-center justify-center gap-2"
                                    >
                                        {submittingQuiz ? <Loader2 className="w-5 h-5 animate-spin text-white" /> : (
                                            triggeredQuiz.levels.findIndex(l => l.id === currentLevelId) === triggeredQuiz.levels.length - 1 ? "إرسال الإجابات للمحاضر" : "التالي"
                                        )}
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Bottom Controls (students only) */}
                    {!isInstructor && (
                        <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-4 z-20">
                            {(!roomSettings.mic_enabled || !myPermissions.can_mic) && (
                                <div className="bg-red-500/20 backdrop-blur-md text-red-400 px-4 py-2 rounded-full text-[10px] font-black flex items-center gap-2 border border-red-500/30">
                                    <MicOff className="w-3 h-3" /> المايك معطل من قبل المحاضر
                                </div>
                            )}
                            <button onClick={raiseHand}
                                className={`flex items-center gap-2 px-5 py-2.5 rounded-full font-bold text-sm transition-all ${handRaised ? "bg-yellow-500 text-black" : "bg-white/10 text-white hover:bg-white/20"}`}>
                                <Hand className="w-4 h-4" />
                                {handRaised ? "في انتظار المحاضر..." : "ارفع يدك"}
                            </button>
                        </div>
                    )}
                </div>

                {/* Chat Panel */}
                {showChat && (
                    <div className="w-80 bg-[#121f3e] border-r border-white/10 flex flex-col">
                        <div className="p-3 border-b border-white/10 flex items-center justify-between">
                            <div className="flex gap-2">
                                <button onClick={() => setChatScope('group')} className={`px-2 py-1 rounded text-[10px] font-bold transition-all ${chatScope === 'group' ? 'bg-[#00833e] text-white' : 'text-gray-500'}`}>العام</button>
                                <button onClick={() => setChatScope('private')} className={`px-2 py-1 rounded text-[10px] font-bold transition-all ${chatScope === 'private' ? 'bg-orange-500 text-white' : 'text-gray-500'}`}>خاص</button>
                            </div>
                            <span className="text-white font-bold text-xs">💬</span>
                        </div>
                        <div className="flex-1 overflow-y-auto p-3 space-y-3">
                            {messages.filter(m => chatScope === 'group' ? (m.type === 'chat') : (m.type === 'private_chat')).map((m, i) => {
                                const isMe = m.user_id === session?.instructor_id || m.user_id === userEmail; // Temporary fallback or refine
                                return (
                                    <div key={i} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                                        <div className={`max-w-[85%] rounded-2xl px-3 py-2 text-xs ${m.type === 'private_chat' ? 'bg-orange-500/10 text-orange-400 border border-orange-500/20' : isMe ? 'bg-[#00833e]/20 text-white border border-[#00833e]/30' : 'bg-white/5 text-gray-300'}`}>
                                            {!isMe && <p className="text-[10px] font-black mb-1 text-[#00833e] opacity-70">{m.user || "مستخدم"}</p>}
                                            <p>{m.content}</p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                        <div className="p-3 border-t border-white/10">
                            {(!roomSettings.chat_enabled || !myPermissions.can_chat) ? (
                                <div className="bg-red-500/10 text-red-400 p-2 rounded-lg text-center text-[10px] font-bold">
                                    {!roomSettings.chat_enabled ? "الشات معلق حالياً من قبل المحاضر" : "لقد تم تقييد صلاحية الشات لك"}
                                </div>
                            ) : (
                                <div className="flex gap-2">
                                    <input value={newMsg} onChange={e => setNewMsg(e.target.value)}
                                        onKeyDown={e => e.key === "Enter" && sendMessage()}
                                        className="flex-1 bg-white/5 text-white border border-white/10 rounded-lg px-3 py-2 text-sm placeholder-gray-500 focus:outline-none focus:border-[#00833e]"
                                        placeholder={chatScope === 'group' ? "رسالة للكل..." : "رسالة للمحاضر..."} />
                                    <button onClick={sendMessage} className="bg-[#00833e] text-white p-2 rounded-lg hover:bg-[#006f34] transition-colors">
                                        <Send className="w-4 h-4" />
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

function LiveQuizReceiver({ onQuizReceived, onSetCurrentLevelId, onSettingsChange, onPermissionChange }: {
    onQuizReceived: (ev: Evaluation) => void,
    onSetCurrentLevelId: (id: string | null) => void,
    onSettingsChange: (s: any) => void,
    onPermissionChange: (p: any) => void
}) {
    const room = useRoomContext();

    useEffect(() => {
        const handleData = (payload: Uint8Array, participant: any) => {
            try {
                const decoder = new TextDecoder();
                const data = JSON.parse(decoder.decode(payload));

                if (data.type === "push_quiz") {
                    onQuizReceived(data.evaluation);
                    onSetCurrentLevelId(data.evaluation.levels?.[0]?.id || null);
                    toast.success(`اختبار جديد: ${data.evaluation.title}`, { icon: '📝' });
                } else if (data.type === "room_settings") {
                    onSettingsChange(data.settings);
                    toast.success("تم تحديث إعدادات الغرفة", { icon: '⚙️' });
                } else if (data.type === "individual_permission") {
                    onPermissionChange(data.permission);
                }
            } catch (err) {
                console.error("Failed to parse live data:", err);
            }
        };

        room.on(RoomEvent.DataReceived, handleData);
        return () => { room.off(RoomEvent.DataReceived, handleData); };
    }, [room, onQuizReceived, onSettingsChange, onPermissionChange]);

    return null;
}
