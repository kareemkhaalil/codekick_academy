"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { 
    getCourseBySlug, 
    getUserEnrollments, 
    updateProgress, 
    Course, 
    Enrollment
} from "@/lib/api";
import { getMediaUrl } from "@/lib/utils";
import { 
    Loader2, 
    PlayCircle, 
    Lock, 
    Menu, 
    ChevronLeft, 
    CheckCircle2, 
    FileText, 
    ChevronRight, 
    Award,
    Play,
    Info,
    Download
} from "lucide-react";
import VideoPlayer from "@/components/video/VideoPlayer";
import Link from "next/link";
import { useTheme } from "@/components/ThemeProvider";
import { getEvaluations, Evaluation, submitEvaluation } from "@/lib/evaluations_api";
import { toast } from "react-hot-toast";
import { motion, AnimatePresence } from "framer-motion";

export default function LearningRoomPage({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = use(params);
    const router = useRouter();
    const theme = useTheme();

    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState<any>(null);
    const [course, setCourse] = useState<Course | null>(null);
    const [enrollment, setEnrollment] = useState<Enrollment | null>(null);

    // State for Active Lecture
    const [activeModuleIndex, setActiveModuleIndex] = useState(0);
    const [activeLectureIndex, setActiveLectureIndex] = useState(0);
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [evaluations, setEvaluations] = useState<Evaluation[]>([]);
    const [triggeredQuiz, setTriggeredQuiz] = useState<Evaluation | null>(null);
    const [submittingQuiz, setSubmittingQuiz] = useState(false);
    const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({});
    const [completedSet, setCompletedSet] = useState<Set<string>>(new Set());

    // Security Measures: Block right-click, F12, etc.
    useEffect(() => {
        const handleContextMenu = (e: MouseEvent) => e.preventDefault();
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'F12' || (e.ctrlKey && e.shiftKey && ['I', 'J'].includes(e.key.toUpperCase())) || (e.ctrlKey && e.key.toUpperCase() === 'U')) {
                e.preventDefault();
            }
        };
        document.addEventListener('contextmenu', handleContextMenu);
        document.addEventListener('keydown', handleKeyDown);
        return () => {
            document.removeEventListener('contextmenu', handleContextMenu);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, []);

    useEffect(() => {
        if (theme.moduleCoursesEnabled === false) {
            router.push("/");
            return;
        }
        loadRoom();
    }, [slug, theme.moduleCoursesEnabled]);

    const loadRoom = async () => {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
            router.push(`/login?redirect=/learn/${slug}`);
            return;
        }
        setUser(user);

        const cData = await getCourseBySlug(slug);
        if (!cData) {
            router.push("/courses");
            return;
        }

        const enrollments = await getUserEnrollments(user.id);
        const myEnrollment = enrollments.find(e => e.course_id === cData.id);

        if (!myEnrollment) {
            router.push(`/checkout/${cData.id}`);
            return;
        }

        setCourse(cData);
        setEnrollment(myEnrollment);

        try {
            const evals = await getEvaluations(true);
            const lessonIds = cData.modules?.flatMap(m => m.lectures?.map(l => l.id) || []) || [];
            const courseEvals = evals.filter(ev =>
                ev.target_lecture_id && lessonIds.includes(ev.target_lecture_id)
            );
            setEvaluations(courseEvals);
        } catch (err) {
            console.error("Failed to fetch evaluations:", err);
        }

        if (cData.modules && cData.modules.length > 0) {
            setActiveModuleIndex(0);
            setActiveLectureIndex(0);
        }

        setLoading(false);
    };

    const activeModule = course?.modules?.[activeModuleIndex];
    const activeLecture = activeModule?.lectures?.[activeLectureIndex];

    // Check for "Before" quiz when switching lectures
    useEffect(() => {
        if (!course || !activeLecture) return;

        const beforeQuiz = evaluations.find(ev =>
            ev.target_lecture_id === activeLecture.id &&
            ev.trigger_type === 'before'
        );

        if (beforeQuiz) {
            setTriggeredQuiz(beforeQuiz);
            setQuizAnswers({});
        } else {
            setTriggeredQuiz(null);
        }
    }, [activeModuleIndex, activeLectureIndex, evaluations]);

    const handleQuizSubmit = async () => {
        if (!triggeredQuiz || !user) return;
        const questions = triggeredQuiz.levels.flatMap(l => l.questions);
        const missing = questions.filter(q => q.is_required && !quizAnswers[q.id]);
        if (missing.length > 0) return toast.error("يرجى الإجابة على جميع الأسئلة المطلوبة");

        setSubmittingQuiz(true);
        try {
            let score = 0, total = 0;
            questions.forEach(q => {
                if (q.type === 'choice' && !q.is_data_collection) {
                    total++;
                    if (quizAnswers[q.id] === q.correct_answer) score++;
                }
            });

            await submitEvaluation({
                evaluation_id: triggeredQuiz.id,
                student_name: user?.user_metadata?.full_name || "Student",
                student_phone: quizAnswers['phone'] || "",
                student_age: parseInt(quizAnswers['age']) || 0,
                answers: quizAnswers,
                score,
                total_questions: total
            });

            toast.success("تم إرسال إجاباتك بنجاح");
            setTriggeredQuiz(null);
            setQuizAnswers({});
        } catch (err) {
            toast.error("فشل إرسال الإجابات");
        } finally {
            setSubmittingQuiz(false);
        }
    };

    const handleLectureEnded = async () => {
        const currentKey = `${activeModuleIndex}-${activeLectureIndex}`;
        if (!completedSet.has(currentKey)) {
            const newSet = new Set(completedSet);
            newSet.add(currentKey);
            setCompletedSet(newSet);

            if (course && enrollment && user) {
                const totalLectures = course.modules.reduce((acc, m) => acc + (m.lectures?.length || 0), 0);
                const newCompletedCount = Math.max(enrollment.completed_lectures, newSet.size);
                const progressPercentage = Math.round((newCompletedCount / (totalLectures || 1)) * 100);

                await updateProgress(user.id, course.id, progressPercentage, newCompletedCount);
                setEnrollment({ ...enrollment, progress: progressPercentage, completed_lectures: newCompletedCount });
            }
        }

        if (course?.modules[activeModuleIndex].lectures[activeLectureIndex + 1]) {
            setActiveLectureIndex(activeLectureIndex + 1);
        } else if (course?.modules[activeModuleIndex + 1]) {
            setActiveModuleIndex(activeModuleIndex + 1);
            setActiveLectureIndex(0);
        }
    };

    if (loading) return (
        <div className="flex h-screen w-full items-center justify-center bg-demi-bg">
            <Loader2 className="w-10 h-10 animate-spin text-demi-primary" />
        </div>
    );

    if (!course) return null;

    return (
        <div className="flex h-screen bg-demi-bg overflow-hidden select-none" dir="rtl">
            
            {/* ── Main Viewport ── */}
            <div className="flex-1 flex flex-col min-w-0 h-full relative z-10">
                
                {/* ── Redesigned Player Header ── */}
                <header className="h-20 bg-white border-b border-demi-border/50 flex items-center justify-between px-8 shrink-0 relative z-20">
                    <div className="flex items-center gap-6">
                        <Link href="/dashboard/student/courses" className="w-10 h-10 rounded-xl bg-demi-bg flex items-center justify-center text-demi-secondary hover:bg-demi-primary hover:text-white transition-all shadow-sm">
                            <ChevronRight className="w-5 h-5" />
                        </Link>
                        <div>
                            <h1 className="font-black text-demi-secondary text-lg leading-tight truncate max-w-xl">
                                {course.title}
                            </h1>
                            <div className="flex items-center gap-2 mt-0.5">
                                <span className="text-[10px] text-demi-text-muted font-bold capitalize">{activeModule?.title}</span>
                                <span className="text-demi-border">•</span>
                                <span className="text-[10px] text-demi-primary font-black">{activeLecture?.title}</span>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-8">
                        {/* Overall Progress Container */}
                        <div className="hidden md:flex flex-col items-end gap-1">
                            <div className="flex items-center gap-2">
                                <span className="text-[10px] text-demi-text-muted font-black uppercase tracking-wider">التقدم الإجمالي</span>
                                <span className="text-xs font-black text-demi-primary">{enrollment?.progress || 0}%</span>
                            </div>
                            <div className="w-40 h-1.5 bg-demi-bg rounded-full overflow-hidden">
                                <motion.div 
                                    initial={{ width: 0 }}
                                    animate={{ width: `${enrollment?.progress || 0}%` }}
                                    className="h-full bg-demi-primary rounded-full shadow-[0_0_10px_rgba(25,70,133,0.3)]"
                                />
                            </div>
                        </div>

                        <button 
                            onClick={() => setSidebarOpen(!sidebarOpen)}
                            className="p-3 bg-demi-primary-soft text-demi-primary rounded-xl hover:bg-demi-primary hover:text-white transition-all"
                        >
                            <Menu className="w-5 h-5" />
                        </button>
                    </div>
                </header>

                {/* ── Video / Content Area ── */}
                <main className="flex-1 overflow-y-auto p-8 scrollbar-hide">
                    <div className="max-w-6xl mx-auto space-y-8">
                        
                        {/* Video Frame */}
                        <div className="bg-white rounded-[40px] overflow-hidden shadow-2xl border border-demi-border/50 relative group">
                            <AnimatePresence mode="wait">
                                {triggeredQuiz ? (
                                    <motion.div 
                                        initial={{ opacity: 0, scale: 0.95 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0, scale: 1.05 }}
                                        className="aspect-video bg-demi-secondary flex items-center justify-center p-8 text-white relative z-50 overflow-y-auto"
                                    >
                                        <div className="max-w-xl w-full text-right">
                                            <div className="w-16 h-16 bg-demi-primary rounded-3xl flex items-center justify-center mb-6 shadow-xl shadow-demi-primary/20">
                                                <Award className="w-8 h-8" />
                                            </div>
                                            <h2 className="text-3xl font-black mb-2">{triggeredQuiz.title}</h2>
                                            <p className="text-white/60 font-bold mb-8 text-sm">{triggeredQuiz.description || 'يجب الإجابة للمتابعة'}</p>
                                            
                                            <div className="space-y-10 mb-10 overflow-visible">
                                                {triggeredQuiz.levels?.map((level, lIdx) => (
                                                    <div key={level.id} className="space-y-6">
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-xs font-black">{lIdx + 1}</div>
                                                            <h4 className="font-black text-xl">{level.name}</h4>
                                                        </div>
                                                        <div className="space-y-6 mr-11">
                                                            {level.questions.map(q => (
                                                                <div key={q.id} className="space-y-3">
                                                                    <p className="font-bold text-sm text-white/90">{q.question} {q.is_required && <span className="text-demi-primary">*</span>}</p>
                                                                    {q.type === 'choice' ? (
                                                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                                            {q.options?.map(opt => (
                                                                                <button
                                                                                    key={opt}
                                                                                    onClick={() => setQuizAnswers(p => ({ ...p, [q.id]: opt }))}
                                                                                    className={`text-right px-6 py-4 rounded-2xl border text-sm transition-all font-bold ${quizAnswers[q.id] === opt ? 'bg-white text-demi-secondary border-white shadow-xl translate-y-[-2px]' : 'bg-white/5 border-white/10 text-white/70 hover:bg-white/10'}`}
                                                                                >
                                                                                    {opt}
                                                                                </button>
                                                                            ))}
                                                                        </div>
                                                                    ) : (
                                                                        <input
                                                                            type={q.type === 'number' ? 'number' : 'text'}
                                                                            value={quizAnswers[q.id] || ""}
                                                                            onChange={e => setQuizAnswers(p => ({ ...p, [q.id]: e.target.value }))}
                                                                            className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-sm focus:bg-white focus:text-demi-secondary outline-none transition-all font-bold"
                                                                            placeholder="اكتب إجابتك هنا..."
                                                                        />
                                                                    )}
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>

                                            <button 
                                                disabled={submittingQuiz}
                                                onClick={handleQuizSubmit}
                                                className="w-full bg-demi-primary text-white py-5 rounded-3xl font-black hover:scale-[1.02] active:scale-[0.98] transition-all shadow-2xl shadow-demi-primary/40 disabled:opacity-50 flex items-center justify-center gap-3"
                                            >
                                                {submittingQuiz ? <Loader2 className="w-5 h-5 animate-spin" /> : "إرسال الإجابات والمتابعة"}
                                                {!submittingQuiz && <ChevronLeft className="w-5 h-5" />}
                                            </button>
                                        </div>
                                    </motion.div>
                                ) : activeLecture?.video_url ? (
                                    <motion.div 
                                        key="video"
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        className="aspect-video bg-black relative"
                                    >
                                        <div className="absolute inset-0 pointer-events-none z-50 opacity-[0.03] select-none text-[8px] font-black p-4 flex flex-wrap gap-10 overflow-hidden leading-none">
                                            {Array(100).fill(user?.email || 'CodeKick Protected').map((e, i) => <span key={i}>{e}</span>)}
                                        </div>
                                        <VideoPlayer
                                            url={activeLecture.video_url}
                                            title={activeLecture.title}
                                            onEnded={handleLectureEnded}
                                            autoPlay={true}
                                            lessonId={activeLecture.id}
                                            evaluations={evaluations.filter(ev => ev.target_lecture_id === activeLecture.id)}
                                        />
                                    </motion.div>
                                ) : (
                                    <div className="aspect-video bg-gradient-to-br from-demi-secondary to-blue-900 flex flex-col items-center justify-center p-8 text-center text-white">
                                        {activeLecture?.materials?.some(m => m.url.includes('zoom.us') || m.url.includes('meet.google')) ? (
                                            <>
                                                <div className="w-24 h-24 bg-blue-500/20 rounded-full flex items-center justify-center mb-6 animate-pulse border border-blue-400/50">
                                                    <PlayCircle className="w-12 h-12 text-blue-400" />
                                                </div>
                                                <h3 className="text-3xl font-black text-white mb-2">جلسة بث مباشر 🎙️</h3>
                                                <p className="text-sm font-bold text-white/70 max-w-md mx-auto leading-relaxed mb-8">
                                                    هذا الدرس هو عبارة عن جلسة مباشرة. يمكنك الانضمام من خلال رابط البث في قسم المرفقات بالأسفل.
                                                </p>
                                                <button onClick={handleLectureEnded} className="px-8 py-3 bg-white/10 hover:bg-white/20 rounded-2xl text-sm font-black border border-white/20 transition-all flex items-center gap-2">
                                                    إكمال الدرس <CheckCircle2 className="w-4 h-4 text-green-400" />
                                                </button>
                                            </>
                                        ) : (
                                            <>
                                                <FileText className="w-20 h-20 mb-6 opacity-20" />
                                                <h3 className="text-2xl font-black text-white">{activeLecture?.title || 'جاري التحميل...'}</h3>
                                                <p className="text-sm font-bold mt-3 max-w-sm mx-auto text-white/60">
                                                    هذا الدرس عبارة عن مرجع أو ملف. يرجى مراجعة المرفقات بالأسفل.
                                                </p>
                                                <button onClick={handleLectureEnded} className="mt-8 px-6 py-2.5 bg-demi-primary text-white rounded-xl text-xs font-black shadow-lg shadow-demi-primary/30 transition-transform hover:scale-105">
                                                    وضع علامة كمكتمل
                                                </button>
                                            </>
                                        )}
                                    </div>
                                )}
                            </AnimatePresence>
                        </div>

                        {/* Lesson Info / Materials Card */}
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                            <div className="lg:col-span-2 space-y-6">
                                <div className="bg-white rounded-[32px] p-8 border border-demi-border/50 shadow-sm relative overflow-hidden">
                                    <div className="absolute top-0 left-0 w-1.5 h-full bg-demi-primary" />
                                    <h2 className="text-2xl font-black text-demi-secondary mb-2">{activeLecture?.title}</h2>
                                    <p className="text-demi-text-muted font-bold text-sm leading-relaxed">أهلاً بك في هذا الدرس! استمتع برحلة التعلم ولا تنسى مراجعة المصادر المرفقة بالأسفل لتعميق فهمك.</p>
                                </div>

                                {/* Materials */}
                                <div className="space-y-4">
                                    <h3 className="text-lg font-black text-demi-secondary flex items-center gap-2">
                                        المُرفقات التعليمية
                                        <span className="text-[10px] bg-demi-primary-soft text-demi-primary px-2 py-0.5 rounded-lg">{activeLecture?.materials?.length || 0}</span>
                                    </h3>
                                    {activeLecture?.materials && activeLecture.materials.length > 0 ? (
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                            {activeLecture.materials.map((mat, i) => (
                                                <a key={i} href={mat.url} target="_blank" className="bg-white border border-demi-border/50 p-5 rounded-[24px] flex items-center justify-between group hover:border-demi-primary hover:shadow-xl hover:shadow-demi-primary/5 transition-all">
                                                    <div className="flex items-center gap-4">
                                                        <div className="w-12 h-12 rounded-2xl bg-demi-bg text-demi-secondary flex items-center justify-center group-hover:bg-demi-primary group-hover:text-white transition-colors">
                                                            {mat.type === 'pdf' ? <FileText className="w-6 h-6" /> : <Download className="w-6 h-6" />}
                                                        </div>
                                                        <div>
                                                            <h4 className="font-black text-demi-secondary text-sm group-hover:text-demi-primary transition-colors">{mat.title}</h4>
                                                            <p className="text-[10px] text-demi-text-muted font-bold uppercase">{mat.type}</p>
                                                        </div>
                                                    </div>
                                                    <ChevronLeft className="w-4 h-4 text-demi-border group-hover:text-demi-primary opacity-0 group-hover:opacity-100 transition-all" />
                                                </a>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="bg-demi-bg/30 border border-dashed border-demi-border rounded-[32px] p-12 text-center">
                                            <Info className="w-10 h-10 text-demi-border mx-auto mb-4" />
                                            <p className="text-demi-text-muted text-sm font-bold">لا توجد ملفات مرفقة لهذا الدرس.</p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Sidebar-like info on the side */}
                            <div className="space-y-6">
                                <div className="bg-gradient-to-br from-demi-primary to-blue-600 rounded-[32px] p-8 text-white shadow-xl shadow-demi-primary/20">
                                    <h3 className="font-black text-lg mb-2">الدعم الفني 🆘</h3>
                                    <p className="text-white/70 text-xs font-bold leading-relaxed mb-6">هل تواجه مشكلة في تشغيل الفيديو أو لديك سؤال في الدرس؟</p>
                                    <Link href="/dashboard/student/messages" className="block w-full text-center py-3 bg-white text-demi-primary rounded-xl font-black text-xs hover:scale-[1.02] transition-transform">تواصل معنا</Link>
                                </div>
                            </div>
                        </div>
                    </div>
                </main>
            </div>

            {/* ── Curriculum Sidebar Redesigned ── */}
            <motion.aside 
                initial={false}
                animate={{ width: sidebarOpen ? 400 : 0, opacity: sidebarOpen ? 1 : 0 }}
                className="bg-white border-r border-demi-border/50 h-full flex flex-col relative z-30 shadow-2xl shadow-black/5 overflow-hidden shrink-0"
            >
                <div className="p-8 border-b border-demi-border/50 flex items-center justify-between shrink-0">
                    <div>
                        <h3 className="font-black text-demi-secondary text-xl">منهج الكورس</h3>
                        <p className="text-[10px] text-demi-text-muted font-black uppercase tracking-widest mt-1">القائمة الكاملة للدروس</p>
                    </div>
                    <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-demi-text-muted"><ChevronRight /></button>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-hide">
                    {course.modules?.map((module, mIdx) => (
                        <div key={mIdx} className="space-y-2">
                            <div className="flex items-center justify-between px-4 py-2">
                                <h4 className="text-[10px] font-black text-demi-text-muted uppercase tracking-widest">الوحدة {mIdx + 1}: {module.title}</h4>
                                <span className="text-[10px] font-bold text-demi-primary bg-demi-primary-soft px-2 py-0.5 rounded-md">{module.lectures?.length || 0} درس</span>
                            </div>
                            <div className="space-y-1">
                                {module.lectures?.map((lecture, lIdx) => {
                                    const isActive = mIdx === activeModuleIndex && lIdx === activeLectureIndex;
                                    const isCompleted = completedSet.has(`${mIdx}-${lIdx}`);
                                    return (
                                        <button 
                                            key={lIdx}
                                            onClick={() => {
                                                setActiveModuleIndex(mIdx);
                                                setActiveLectureIndex(lIdx);
                                                if (window.innerWidth < 1024) setSidebarOpen(false);
                                            }}
                                            className={`w-full group text-right p-4 rounded-2xl flex items-center gap-4 transition-all ${isActive ? 'bg-demi-primary text-white shadow-xl shadow-demi-primary/20 translate-x-[-4px]' : 'hover:bg-demi-bg text-demi-secondary'}`}
                                        >
                                            <div className="shrink-0">
                                                {isCompleted ? (
                                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${isActive ? 'bg-white/20' : 'bg-green-100 text-green-500'}`}>
                                                        <CheckCircle2 className="w-4 h-4" />
                                                    </div>
                                                ) : isActive ? (
                                                    <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                                                        <Play className="w-4 h-4 fill-white" />
                                                    </div>
                                                ) : (
                                                    <div className="w-8 h-8 rounded-full bg-demi-bg flex items-center justify-center text-demi-border">
                                                        <Lock className="w-3.5 h-3.5" />
                                                    </div>
                                                )}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className={`text-sm font-black truncate ${isActive ? 'text-white' : 'text-demi-secondary'}`}>{lecture.title}</p>
                                                <p className={`text-[10px] mt-0.5 font-bold ${isActive ? 'text-white/60' : 'text-demi-text-muted'}`}>{lecture.time || 'مدة غير محددة'}</p>
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                </div>
            </motion.aside>

            {/* Mobile Sidebar Overlay */}
            {sidebarOpen && (
                <div onClick={() => setSidebarOpen(false)} className="fixed inset-0 bg-demi-secondary/40 backdrop-blur-sm z-20 lg:hidden" />
            )}
        </div>
    );
}
