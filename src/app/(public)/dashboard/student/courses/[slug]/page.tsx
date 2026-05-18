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
    Download,
    BookOpen,
    Layout
} from "lucide-react";
import VideoPlayer from "@/components/video/VideoPlayer";
import Link from "next/link";
import { useTheme } from "@/components/ThemeProvider";
import { getEvaluations, Evaluation, submitEvaluation } from "@/lib/evaluations_api";
import { toast } from "react-hot-toast";
import { motion, AnimatePresence } from "framer-motion";
import StudentLayout from "@/components/dashboard/StudentLayout";

export default function StudentLearningPage({ params }: { params: Promise<{ slug: string }> }) {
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

    useEffect(() => {
        loadRoom();
    }, [slug]);

    const loadRoom = async () => {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
            router.push(`/login?redirect=/dashboard/student/courses/${slug}`);
            return;
        }
        setUser(user);

        const cData = await getCourseBySlug(slug);
        if (!cData) {
            router.push("/dashboard/student/courses");
            return;
        }

        const enrollments = await getUserEnrollments(user.id);
        const myEnrollment = enrollments.find(e => e.course_id === cData.id);

        if (!myEnrollment) {
            // If registered but not enrolled, take back or handle accordingly
            router.push("/dashboard/student/courses");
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

        // Logic for next lecture
        if (course?.modules[activeModuleIndex].lectures[activeLectureIndex + 1]) {
            setActiveLectureIndex(activeLectureIndex + 1);
        } else if (course?.modules[activeModuleIndex + 1]) {
            setActiveModuleIndex(activeModuleIndex + 1);
            setActiveLectureIndex(0);
        }
    };

    if (loading) {
        return (
            <StudentLayout>
                <div className="flex flex-col items-center justify-center h-[70vh]">
                    <div className="w-20 h-20 bg-demi-primary-soft rounded-[40px] flex items-center justify-center animate-bounce mb-6">
                        <BookOpen className="w-10 h-10 text-demi-primary" />
                    </div>
                    <p className="font-black text-demi-secondary">جاري تجهيز بيئة التعلم...</p>
                </div>
            </StudentLayout>
        );
    }

    return (
        <StudentLayout>
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                {/* Main Learning Content Area */}
                <div className="lg:col-span-3 space-y-6">
                    {/* Header Info */}
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <h1 className="text-2xl font-black text-demi-secondary tracking-tight capitalize">{activeLecture?.title || "اختيار درس"}</h1>
                            <p className="text-demi-text-muted font-bold text-xs mt-1">كورس: {course?.title}</p>
                        </div>
                        <div className="flex items-center gap-3">
                            <span className="text-[10px] font-black bg-demi-primary-soft text-demi-primary px-3 py-1.5 rounded-xl uppercase tracking-widest">
                                {enrollment?.progress}% مكتمل
                            </span>
                        </div>
                    </div>

                    {/* Video Player Card */}
                    <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white rounded-[40px] overflow-hidden shadow-2xl shadow-demi-primary/5 border border-white/50 aspect-video relative group"
                    >
                        {activeLecture && activeLecture.video_url ? (
                            <VideoPlayer 
                                url={activeLecture.video_url} 
                                onEnded={handleLectureEnded}
                            />
                        ) : (
                            <div className="w-full h-full bg-demi-bg flex flex-col items-center justify-center text-center p-10">
                                <Lock className="w-20 h-20 text-demi-border mb-6" />
                                <h3 className="text-2xl font-black text-demi-secondary mb-2">هذا المحتوى مغلق</h3>
                                <p className="text-demi-text-muted font-bold max-w-sm">يرجى اختيار درس من القائمة الجانبية أو إنهاء الدروس السابقة للوصول.</p>
                            </div>
                        )}
                    </motion.div>

                    {/* Tabs / Info Sections */}
                    <div className="bg-white rounded-[40px] p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white/50">
                        <div className="flex items-center gap-8 border-b border-demi-bg pb-6 mb-6">
                            <button className="text-demi-primary font-black text-sm relative">
                                نظرة عامة
                                <span className="absolute -bottom-6 right-0 left-0 h-1 bg-demi-primary rounded-full" />
                            </button>
                            <button className="text-demi-text-muted font-bold text-sm hover:text-demi-secondary transition-colors">المصادر</button>
                            <button className="text-demi-text-muted font-bold text-sm hover:text-demi-secondary transition-colors">الأسئلة الشائعة</button>
                        </div>

                        <div className="prose prose-sm max-w-none text-demi-secondary font-medium leading-relaxed">
                            <h4 className="font-black text-lg mb-4 capitalize">{activeLecture?.title}</h4>
                            <p>{activeLecture?.description || "لا يوجد وصف لهذا الدرس حالياً. استمتع بمشاهدة الفيديو ومتابعة التطبيق العملي."}</p>
                            
                            {activeLecture?.resources && activeLecture.resources.length > 0 && (
                                <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {activeLecture.resources.map((res: any, idx: number) => (
                                        <a 
                                            key={idx} 
                                            href={res.url} 
                                            target="_blank" 
                                            rel="noopener noreferrer"
                                            className="flex items-center gap-4 p-4 rounded-[24px] bg-demi-bg border border-demi-border/30 hover:bg-demi-primary-soft hover:border-demi-primary transition-all group"
                                        >
                                            <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-demi-primary shadow-sm group-hover:scale-110 transition-transform">
                                                <Download className="w-5 h-5" />
                                            </div>
                                            <div className="flex-1">
                                                <p className="text-[10px] text-demi-text-muted font-black uppercase tracking-wider">ملف مرفق</p>
                                                <p className="text-xs font-black text-demi-secondary line-clamp-1">{res.title || "تحميل المرفق"}</p>
                                            </div>
                                        </a>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Lessons Sidebar */}
                <div className="lg:col-span-1 space-y-6">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-black text-demi-secondary">محتوى الكورس 📚</h2>
                        <span className="text-[10px] font-bold text-demi-text-muted">{course?.modules?.reduce((acc, m) => acc + (m.lectures?.length || 0), 0)} درس</span>
                    </div>

                    <div className="space-y-4">
                        {course?.modules?.map((module, mIdx) => (
                            <div key={module.id} className="space-y-3">
                                <div className="bg-demi-bg/50 px-4 py-3 rounded-2xl flex items-center justify-between">
                                    <h3 className="font-black text-demi-secondary text-xs">{module.title}</h3>
                                    <ChevronRight className="w-3 h-3 text-demi-text-muted" />
                                </div>
                                <div className="space-y-3 pr-2 border-r-2 border-demi-bg/80 mr-2">
                                    {module.lectures?.map((lecture, lIdx) => {
                                        const isActive = mIdx === activeModuleIndex && lIdx === activeLectureIndex;
                                        const isCompleted = completedSet.has(`${mIdx}-${lIdx}`);
                                        
                                        return (
                                            <button 
                                                key={lecture.id}
                                                onClick={() => {
                                                    setActiveModuleIndex(mIdx);
                                                    setActiveLectureIndex(lIdx);
                                                }}
                                                className={`
                                                    w-full text-right p-4 rounded-3xl transition-all border flex items-start gap-4 group
                                                    ${isActive 
                                                        ? "bg-white border-demi-primary shadow-xl shadow-demi-primary/10" 
                                                        : "bg-white border-white hover:border-demi-border hover:bg-demi-bg/30"}
                                                `}
                                            >
                                                <div className={`
                                                    w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 transition-all
                                                    ${isActive ? "bg-demi-primary text-white" : "bg-demi-bg text-demi-text-muted group-hover:bg-demi-primary-soft group-hover:text-demi-primary"}
                                                `}>
                                                    {isCompleted ? <CheckCircle2 className="w-4 h-4" /> : <Play className={`w-4 h-4 ${isActive ? 'fill-current' : ''}`} />}
                                                </div>
                                                <div className="flex-1">
                                                    <p className={`text-xs font-black transition-colors ${isActive ? "text-demi-primary" : "text-demi-secondary"}`}>{lecture.title}</p>
                                                    <div className="flex items-center gap-2 mt-1">
                                                        <Clock className="w-3 h-3 text-demi-text-muted" />
                                                        <span className="text-[9px] font-bold text-demi-text-muted">15:00 دقيقة</span>
                                                    </div>
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Support Card */}
                    <div className="bg-gradient-to-br from-demi-secondary to-blue-900 rounded-[32px] p-6 text-white relative overflow-hidden group">
                        <div className="absolute -left-4 -bottom-4 w-24 h-24 bg-white/10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700" />
                        <h4 className="font-black text-sm mb-2">هل تحتاج لمساعدة؟ 🤝</h4>
                        <p className="text-[10px] text-white/70 font-bold mb-4">مدربينا هنا للإجابة على جميع استفساراتك حول هذا الدرس.</p>
                        <Link href="/dashboard/student/messages" className="inline-flex items-center gap-2 text-xs font-black bg-white/20 backdrop-blur-md px-4 py-2 rounded-xl hover:bg-white/30 transition-all">
                            تواصل مع المدرب
                        </Link>
                    </div>
                </div>
            </div>
        </StudentLayout>
    );
}

function Clock(props: any) {
    return (
        <svg
            {...props}
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <circle cx="12" cy="12" r="10" />
            <polyline points="12 6 12 12 16 14" />
        </svg>
    )
}
