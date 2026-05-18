"use client";

import { useState, useRef, useEffect } from "react";
import { Play, Pause, Volume2, VolumeX, Maximize, Settings, X, FileText, ArrowUpLeft } from "lucide-react";
import { getEmbedUrl } from "@/lib/utils";
import { getResources, Resource } from "@/lib/hierarchy_api";
import { Evaluation, submitEvaluation } from "@/lib/evaluations_api";
import { toast } from "react-hot-toast";

type VideoPlayerProps = {
    url: string;
    title: string;
    onEnded?: () => void;
    autoPlay?: boolean;
    lessonId?: string;
    evaluations?: Evaluation[];
};

export default function VideoPlayer({ url, title, onEnded, autoPlay = false, lessonId, evaluations = [] }: VideoPlayerProps) {
    const videoRef = useRef<HTMLVideoElement>(null);
    const [isPlaying, setIsPlaying] = useState(autoPlay);
    const [progress, setProgress] = useState(0);
    const [currentTime, setCurrentTime] = useState("0:00");
    const [duration, setDuration] = useState("0:00");
    const [isMuted, setIsMuted] = useState(false);
    const [showControls, setShowControls] = useState(true);
    const [resources, setResources] = useState<Resource[]>([]);
    const [activeTab, setActiveTab] = useState<'video' | 'resources'>('video');
    const [triggeredQuiz, setTriggeredQuiz] = useState<Evaluation | null>(null);
    const [watchedSeconds, setWatchedSeconds] = useState<number>(0);
    const [answers, setAnswers] = useState<Record<string, string>>({});
    const [currentLevelId, setCurrentLevelId] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);

    // Use unified embed URL
    const embedUrl = getEmbedUrl(url);
    const isEmbed = embedUrl.includes("youtube.com") || embedUrl.includes("drive.google.com");

    useEffect(() => {
        if (autoPlay && videoRef.current) {
            videoRef.current.play().catch(e => console.log("Auto-play blocked", e));
        }
        if (lessonId) {
            getResources(lessonId, 'lesson').then(setResources);
        }
    }, [url, autoPlay, lessonId]);

    const formatTime = (time: number) => {
        const minutes = Math.floor(time / 60);
        const seconds = Math.floor(time % 60);
        return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
    };

    const handleTimeUpdate = () => {
        if (videoRef.current) {
            const current = videoRef.current.currentTime;
            const dur = videoRef.current.duration;
            const currentSeconds = Math.floor(current);
            setProgress((current / dur) * 100);
            setCurrentTime(formatTime(current));
            setWatchedSeconds(currentSeconds);

            // Check for triggers (Evaluations scheduled during lecture)
            const trigger = evaluations.find(ev => ev.trigger_type === 'during' && ev.trigger_time === currentSeconds);
            if (trigger && !triggeredQuiz) {
                videoRef.current.pause();
                setIsPlaying(false);
                setTriggeredQuiz(trigger);
                setCurrentLevelId(trigger.levels?.[0]?.id || null);
            }
        }
    };

    const handleLoadedMetadata = () => {
        if (videoRef.current) {
            setDuration(formatTime(videoRef.current.duration));
        }
    };

    const togglePlay = () => {
        if (videoRef.current) {
            if (isPlaying) {
                videoRef.current.pause();
            } else {
                videoRef.current.play();
            }
            setIsPlaying(!isPlaying);
        }
    };

    const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
        if (videoRef.current) {
            const progressBar = e.currentTarget;
            const clickPosition = e.clientX - progressBar.getBoundingClientRect().left;
            const percentage = clickPosition / progressBar.offsetWidth;
            videoRef.current.currentTime = percentage * videoRef.current.duration;
        }
    };

    const toggleMute = () => {
        if (videoRef.current) {
            videoRef.current.muted = !isMuted;
            setIsMuted(!isMuted);
        }
    };

    const handleFullscreen = () => {
        if (videoRef.current) {
            if (document.fullscreenElement) {
                document.exitFullscreen();
            } else {
                videoRef.current.parentElement?.requestFullscreen();
            }
        }
    };

    const handleMouseMove = () => {
        setShowControls(true);
        if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
        controlsTimeoutRef.current = setTimeout(() => {
            if (isPlaying) setShowControls(false);
        }, 3000);
    };

    const handleQuizNext = () => {
        if (!triggeredQuiz || !currentLevelId) return;

        const currentLevel = triggeredQuiz.levels.find(l => l.id === currentLevelId);
        if (!currentLevel) return;

        // Validation for current level
        const missing = currentLevel.questions.filter(q => q.is_required && !answers[q.id]);
        if (missing.length > 0) {
            return toast.error("يرجى الإجابة على جميع الأسئلة المطلوبة");
        }

        // Check for jumps
        let nextLevelId = null;
        for (const q of currentLevel.questions) {
            const answer = answers[q.id];
            if (q.jump_to_level_id?.[answer]) {
                nextLevelId = q.jump_to_level_id[answer];
                break;
            }
        }

        if (nextLevelId) {
            setCurrentLevelId(nextLevelId);
        } else {
            // Default: next in array
            const currentIndex = triggeredQuiz.levels.findIndex(l => l.id === currentLevelId);
            if (currentIndex < triggeredQuiz.levels.length - 1) {
                setCurrentLevelId(triggeredQuiz.levels[currentIndex + 1].id);
            } else {
                // Last level, submit
                handleQuizSubmit();
            }
        }
    };

    const handleQuizSubmit = async () => {
        if (!triggeredQuiz) return;

        setSubmitting(true);
        try {
            const allQuestions = triggeredQuiz.levels.flatMap(l => l.questions);
            let score = 0;
            let total = 0;
            allQuestions.forEach(q => {
                if (q.type === 'choice' && !q.is_data_collection && answers[q.id]) {
                    total++;
                    if (answers[q.id] === q.correct_answer) score++;
                }
            });

            await submitEvaluation({
                evaluation_id: triggeredQuiz.id,
                student_name: answers['name'] || "Student",
                student_phone: answers['phone'] || "",
                student_age: parseInt(answers['age']) || 0,
                answers: answers,
                score: score,
                total_questions: total
            });

            toast.success("تم إرسال إجاباتك بنجاح");
            setTriggeredQuiz(null);
            setCurrentLevelId(null);
            setAnswers({});
            if (videoRef.current) videoRef.current.play();
            setIsPlaying(true);
        } catch (err) {
            toast.error("فشل إرسال الإجابات");
        } finally {
            setSubmitting(false);
        }
    };

    if (isEmbed) {
        return (
            <div className="relative w-full aspect-video bg-black rounded-xl overflow-hidden shadow-lg border border-gray-800 select-none" onContextMenu={(e) => e.preventDefault()}>
                <div
                    className="absolute inset-0 z-10 pointer-events-none"
                    onContextMenu={(e) => e.preventDefault()}
                    title="Protected Content"
                >
                    <div className="absolute top-0 left-0 right-0 h-20 bg-transparent cursor-default pointer-events-auto" onContextMenu={(e) => e.preventDefault()} />
                </div>
                <iframe
                    src={embedUrl}
                    title={title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    sandbox="allow-scripts allow-same-origin allow-presentation"
                    className="w-full h-full border-0 relative z-0"
                ></iframe>
                <div className="absolute inset-0 z-20 pointer-events-none overflow-hidden flex items-center justify-center opacity-[0.03]">
                    <div className="transform -rotate-45 text-white text-4xl font-bold tracking-widest whitespace-nowrap select-none"
                        style={{ textShadow: '2px 2px 4px rgba(0,0,0,0.5)' }}>
                        {title || "LMS Platform"}
                        <br />
                        Do Not Copy
                    </div>
                    <div className="absolute top-1/4 left-1/4 text-white text-sm font-bold opacity-30 select-none animate-[ping_10s_ease-in-out_infinite]">LMS</div>
                    <div className="absolute bottom-1/4 right-1/4 text-white text-sm font-bold opacity-30 select-none animate-[ping_12s_ease-in-out_infinite_reverse]">Protected</div>
                </div>
            </div>
        );
    }

    return (
        <div
            className="relative w-full aspect-video bg-gray-900 rounded-xl overflow-hidden shadow-lg group select-none"
            onMouseMove={handleMouseMove}
            onMouseLeave={() => isPlaying && setShowControls(false)}
            onContextMenu={(e) => e.preventDefault()}
        >
            {/* Tab Switcher */}
            <div className="absolute top-4 left-4 z-30 flex gap-1 p-1 bg-black/40 backdrop-blur-md rounded-xl border border-white/10 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                    onClick={() => setActiveTab('video')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${activeTab === 'video' ? 'bg-primary text-white' : 'text-white/60 hover:text-white'}`}
                >
                    الفيديو
                </button>
                <button
                    onClick={() => setActiveTab('resources')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${activeTab === 'resources' ? 'bg-primary text-white' : 'text-white/60 hover:text-white'}`}
                >
                    المصادر ({resources.length})
                </button>
            </div>

            {/* Custom Right-Click Prevention for Security */}
            <div className="absolute inset-0 z-0" onContextMenu={(e) => e.preventDefault()}></div>

            <video
                ref={videoRef}
                src={url}
                className="w-full h-full object-contain relative z-10"
                onTimeUpdate={handleTimeUpdate}
                onLoadedMetadata={handleLoadedMetadata}
                onEnded={() => {
                    setIsPlaying(false);
                    setShowControls(true);

                    // Check for "after" trigger
                    const afterTrigger = evaluations.find(ev => ev.trigger_type === 'after');
                    if (afterTrigger) {
                        setTriggeredQuiz(afterTrigger);
                        setCurrentLevelId(afterTrigger.levels?.[0]?.id || null);
                    } else if (onEnded) {
                        onEnded();
                    }
                }}
                onClick={togglePlay}
                controlsList="nodownload" // Basic prevent download
            />

            {/* Custom Controls Overlay */}
            <div
                className={`absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4 flex flex-col gap-2 transition-opacity duration-300 z-20 ${showControls ? 'opacity-100' : 'opacity-0'}`}
                dir="ltr"
            >
                {/* Progress Bar */}
                <div
                    className="w-full h-1.5 bg-gray-600/50 rounded-full cursor-pointer hover:h-2 transition-all relative overflow-hidden"
                    onClick={handleProgressClick}
                >
                    <div
                        className="h-full bg-blue-500 rounded-full transition-all duration-100"
                        style={{ width: `${progress}%` }}
                    />
                </div>

                {/* Sub Controls */}
                <div className="flex items-center justify-between text-white mt-1">
                    <div className="flex items-center gap-4">
                        <button onClick={togglePlay} className="hover:text-blue-400 transition-colors">
                            {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                        </button>
                        <button onClick={toggleMute} className="hover:text-blue-400 transition-colors">
                            {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                        </button>
                        <div className="text-xs font-medium font-mono opacity-80">
                            {currentTime} / {duration}
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <h4 className="text-sm font-bold opacity-80 hidden md:block" dir="rtl">{title}</h4>
                        <button className="hover:text-blue-400 transition-colors">
                            <Settings className="w-5 h-5" />
                        </button>
                        <button onClick={handleFullscreen} className="hover:text-blue-400 transition-colors">
                            <Maximize className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            </div>

            {/* Quiz Overlay */}
            {triggeredQuiz && (
                <div className="absolute inset-0 z-40 bg-black/80 backdrop-blur-sm flex items-center justify-center p-6 animate-in fade-in zoom-in duration-300">
                    <div className="bg-white rounded-3xl p-8 max-w-lg w-full shadow-2xl overflow-hidden relative max-h-[90%] flex flex-col" dir="rtl">
                        <div className="absolute top-0 right-0 w-full h-2 bg-primary" />
                        <div className="mb-6">
                            <h3 className="text-2xl font-black text-[#121f3e] mb-1">{triggeredQuiz.title}</h3>
                            <p className="text-gray-500 text-sm">{triggeredQuiz.description || "أجب على الأسئلة التالية للمتابعة"}</p>
                        </div>

                        <div className="flex-1 overflow-y-auto px-1 space-y-6 pb-4 cursor-default" onContextMenu={e => e.preventDefault()}>
                            {triggeredQuiz.levels?.filter(l => l.id === currentLevelId).map((level) => (
                                <div key={level.id} className="space-y-4">
                                    <div className="flex items-center gap-2">
                                        <div className="w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold">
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
                                                                    setAnswers(prev => ({ ...prev, [q.id]: opt }));
                                                                }}
                                                                className={`w-full text-right px-4 py-2.5 rounded-xl border text-sm transition-all ${answers[q.id] === opt ? 'bg-primary/10 border-primary text-primary font-bold' : 'bg-gray-50 border-gray-100 text-gray-600 hover:border-gray-200'}`}
                                                            >
                                                                {opt}
                                                            </button>
                                                        ))}
                                                    </div>
                                                ) : q.type === 'number' ? (
                                                    <input
                                                        type="number"
                                                        value={answers[q.id] || ""}
                                                        onChange={e => setAnswers(prev => ({ ...prev, [q.id]: e.target.value }))}
                                                        className="w-full px-4 py-2 rounded-xl border border-gray-100 bg-gray-50 text-sm focus:border-primary outline-none"
                                                    />
                                                ) : (
                                                    <textarea
                                                        value={answers[q.id] || ""}
                                                        onChange={e => setAnswers(prev => ({ ...prev, [q.id]: e.target.value }))}
                                                        className="w-full px-4 py-2 rounded-xl border border-gray-100 bg-gray-50 text-sm focus:border-primary outline-none h-20"
                                                    />
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="mt-6 flex gap-3 pt-4 border-t border-gray-100">
                            <button
                                disabled={submitting}
                                onClick={handleQuizNext}
                                className="flex-1 bg-primary text-white font-bold py-4 rounded-2xl hover:opacity-90 transition-all shadow-lg shadow-primary/20 disabled:opacity-50 flex items-center justify-center gap-2"
                            >
                                {submitting ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : (
                                    triggeredQuiz.levels.findIndex(l => l.id === currentLevelId) === triggeredQuiz.levels.length - 1 ? "إرسال الإجابات" : "التالي"
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Resources Overlay */}
            {activeTab === 'resources' && (
                <div className="absolute inset-0 z-30 bg-[#121f3e]/95 backdrop-blur-md p-8 animate-in slide-in-from-left duration-300" dir="rtl">
                    <div className="h-full flex flex-col">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-white font-black text-xl">مصادر هذه المحاضرة</h3>
                            <button onClick={() => setActiveTab('video')} className="text-white/40 hover:text-white transition-colors">
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto space-y-3">
                            {resources.length === 0 ? (
                                <div className="h-full flex flex-col items-center justify-center text-white/20 gap-3">
                                    <FileText className="w-12 h-12" />
                                    <p className="font-bold">لا توجد ملفات مرفقة</p>
                                </div>
                            ) : (
                                resources.map(res => (
                                    <a
                                        key={res.id}
                                        href={res.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center gap-4 bg-white/5 border border-white/10 p-4 rounded-2xl hover:bg-white/10 transition-all group"
                                    >
                                        <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center border border-primary/30 group-hover:bg-primary transition-colors">
                                            <FileText className="w-5 h-5 text-primary group-hover:text-white" />
                                        </div>
                                        <div className="flex-1">
                                            <p className="text-white font-bold text-sm">{res.title}</p>
                                            <p className="text-white/40 text-xs uppercase tracking-wider mt-0.5">{res.type}</p>
                                        </div>
                                        <ArrowUpLeft className="w-4 h-4 text-white/20 group-hover:text-white" />
                                    </a>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Big Play Button Overlay (when paused) */}
            {!isPlaying && !loadingState && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10 bg-black/20">
                    <div className="w-16 h-16 bg-[#194685]/90 rounded-full flex items-center justify-center text-white shadow-xl shadow-blue-900/50 backdrop-blur-sm">
                        <Play className="w-8 h-8 ml-1" />
                    </div>
                </div>
            )}
        </div>
    );
}

// Just a dummy variable to suppress immediate errors in this minimal implementation
const loadingState = false;
