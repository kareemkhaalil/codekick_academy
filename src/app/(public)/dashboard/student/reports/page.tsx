"use client";

import { useState, useEffect } from "react";
import StudentLayout from "@/components/dashboard/StudentLayout";
import { 
    ClipboardCheck, 
    Calendar,
    User,
    Star,
    ChevronDown,
    Award
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { createClient } from "@/lib/supabase/client";
import { getStudentReports } from "@/lib/packages_api";

export default function StudentReportsPage() {
    const [reports, setReports] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [expandedReport, setExpandedReport] = useState<string | null>(null);
    const supabase = createClient();

    useEffect(() => {
        const fetchReports = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                const data = await getStudentReports(user.id);
                setReports(data || []);
            }
            setLoading(false);
        };
        fetchReports();
    }, []);

    const container = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: { staggerChildren: 0.1 }
        }
    };

    const item = {
        hidden: { y: 20, opacity: 0 },
        show: { y: 0, opacity: 1 }
    };

    const getReportTypeName = (type: string) => {
        switch (type) {
            case 'monthly': return 'تقرير شهري';
            case 'evaluation': return 'تقييم كفاءة';
            case 'final': return 'تقييم نهائي';
            default: return 'تقرير أداء';
        }
    };

    return (
        <StudentLayout>
            <motion.div 
                variants={container}
                initial="hidden"
                animate="show"
                className="space-y-8"
                dir="rtl"
            >
                {/* Header */}
                <motion.div variants={item} className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-black text-demi-secondary tracking-tight">تقارير الأداء 📈</h1>
                        <p className="text-demi-text-muted font-bold mt-1 text-sm">تابع نتائج تقييمات المحاضرين وملاحظاتهم حول تقدمك.</p>
                    </div>
                </motion.div>

                {loading ? (
                    <div className="flex items-center justify-center p-20">
                        <div className="w-10 h-10 border-4 border-demi-primary border-t-transparent rounded-full animate-spin" />
                    </div>
                ) : reports.length === 0 ? (
                    <motion.div variants={item} className="bg-white rounded-[40px] p-20 border border-dashed border-demi-border text-center shadow-sm">
                        <div className="w-20 h-20 bg-demi-bg rounded-full flex items-center justify-center mx-auto mb-6">
                            <ClipboardCheck className="text-demi-border w-10 h-10" />
                        </div>
                        <h3 className="font-black text-demi-secondary text-xl mb-2">لا توجد تقارير بعد</h3>
                        <p className="text-demi-text-muted text-sm font-bold">سيقوم المحاضرون بإضافة تقارير أدائك الشهرية هنا فور صدورها.</p>
                    </motion.div>
                ) : (
                    <div className="grid gap-5">
                        {reports.map((report) => (
                            <motion.div 
                                key={report.id}
                                variants={item}
                                className="bg-white rounded-[32px] border border-demi-border/40 overflow-hidden shadow-sm hover:shadow-md transition-all"
                            >
                                <div 
                                    onClick={() => setExpandedReport(expandedReport === report.id ? null : report.id)}
                                    className="p-6 cursor-pointer flex flex-col md:flex-row items-center justify-between gap-6"
                                >
                                    <div className="flex items-center gap-5 w-full md:w-auto">
                                        <div className="w-16 h-16 rounded-2xl bg-demi-bg flex items-center justify-center shrink-0">
                                            <Award className={`w-8 h-8 ${report.rating >= 4 ? 'text-amber-500' : 'text-demi-primary'}`} />
                                        </div>
                                        <div className="text-right">
                                            <div className="flex items-center gap-2 mb-1">
                                                <span className="bg-demi-primary-soft text-demi-primary text-[10px] font-black px-2 py-0.5 rounded-lg">
                                                    {getReportTypeName(report.report_type)}
                                                </span>
                                                <h3 className="font-black text-demi-secondary text-lg">باقة: {report.package?.title}</h3>
                                            </div>
                                            <div className="flex items-center gap-4 text-xs font-bold text-demi-text-muted">
                                                <span className="flex items-center gap-1.5"><User className="w-4 h-4" /> المحاضر: {report.instructor?.full_name}</span>
                                                <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4" /> {new Date(report.created_at).toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-6 w-full md:w-auto justify-between border-t md:border-t-0 pt-4 md:pt-0">
                                        <div className="flex items-center gap-1.5">
                                            {[1, 2, 3, 4, 5].map((star) => (
                                                <Star 
                                                    key={star} 
                                                    className={`w-5 h-5 ${star <= report.rating ? 'text-amber-400 fill-amber-400' : 'text-demi-border'}`} 
                                                />
                                            ))}
                                        </div>
                                        <div className={`w-10 h-10 rounded-full bg-demi-bg flex items-center justify-center transition-transform duration-300 ${expandedReport === report.id ? 'rotate-180' : ''}`}>
                                            <ChevronDown className="w-5 h-5 text-demi-secondary" />
                                        </div>
                                    </div>
                                </div>

                                <AnimatePresence>
                                    {expandedReport === report.id && (
                                        <motion.div 
                                            initial={{ height: 0, opacity: 0 }}
                                            animate={{ height: "auto", opacity: 1 }}
                                            exit={{ height: 0, opacity: 0 }}
                                            className="overflow-hidden"
                                        >
                                            <div className="px-8 pb-8 pt-2 border-t border-demi-bg">
                                                <div className="bg-demi-bg/30 rounded-[24px] p-6 border border-demi-border/20">
                                                    <h4 className="font-black text-demi-secondary mb-3 flex items-center gap-2">
                                                        <ClipboardCheck className="w-5 h-5 text-demi-primary" />
                                                        ملاحظات المحاضر:
                                                    </h4>
                                                    <p className="text-sm font-bold text-demi-text-muted leading-loose whitespace-pre-wrap">
                                                        {report.content}
                                                    </p>
                                                </div>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </motion.div>
                        ))}
                    </div>
                )}
            </motion.div>
        </StudentLayout>
    );
}
