"use client";

import { useEffect, useState, useCallback } from "react";
import { getStudentReports, StudentReport } from "@/lib/packages_api";
import {
    ClipboardCheck, Search, Filter, Star, User, 
    Calendar, Box, ChevronRight, Loader2, RefreshCw, 
    MessageSquare, Quote, ArrowLeft, ArrowRight
} from "lucide-react";
import Link from "next/link";

export default function AdminReportsPage() {
    const [reports, setReports] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [filterType, setFilterType] = useState<string>("all");
    const [selectedReport, setSelectedReport] = useState<any | null>(null);

    const loadReports = useCallback(async () => {
        setLoading(true);
        const data = await getStudentReports();
        setReports(data);
        setLoading(false);
    }, []);

    useEffect(() => {
        loadReports();
    }, [loadReports]);

    const filteredReports = reports.filter(rep => {
        const matchesSearch = 
            rep.student?.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            rep.instructor?.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            rep.content?.toLowerCase().includes(searchTerm.toLowerCase());
            
        const matchesType = filterType === "all" || rep.report_type === filterType;
        
        return matchesSearch && matchesType;
    });

    const getReportTypeLabel = (type: string) => {
        switch (type) {
            case 'monthly': return 'تقرير شهري';
            case 'evaluation': return 'تقييم مستوى';
            case 'final': return 'تقرير نهائي';
            default: return type;
        }
    };

    const getReportTypeColor = (type: string) => {
        switch (type) {
            case 'monthly': return 'bg-blue-100 text-blue-700';
            case 'evaluation': return 'bg-orange-100 text-orange-700';
            case 'final': return 'bg-purple-100 text-purple-700';
            default: return 'bg-gray-100 text-gray-700';
        }
    };

    return (
        <div className="space-y-6 pb-10" dir="rtl">
            {/* Breadcrumbs */}
            <div className="flex items-center gap-2 text-sm text-demi-text-muted font-bold">
                <Link href="/admin" className="hover:text-demi-primary transition-colors">لوحة التحكم</Link>
                <ChevronRight className="w-4 h-4" />
                <span className="text-demi-secondary">تقارير أداء الطلاب</span>
            </div>

            {/* Header */}
            <div className="flex items-center justify-between flex-wrap gap-4">
                <div>
                    <h1 className="text-2xl font-black text-demi-secondary flex items-center gap-3">
                        <ClipboardCheck className="w-8 h-8 text-red-500" />
                        سجلات تقارير أداء الطلاب
                    </h1>
                    <p className="text-demi-text-muted font-bold mt-1">متابعة كافة التقييمات والتقارير الشهرية المرسلة من المحاضرين</p>
                </div>
                <button 
                    onClick={loadReports}
                    className="p-3 rounded-2xl bg-white border border-demi-border/30 text-demi-text-muted hover:text-demi-primary hover:border-demi-primary transition-all shadow-sm"
                >
                    <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
                </button>
            </div>

            {/* Filters */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="md:col-span-2 relative">
                    <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-demi-text-muted" />
                    <input 
                        type="text"
                        placeholder="ابحث باسم الطالب، المعلم أو محتوى التقرير..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full bg-white border border-demi-border/40 rounded-[24px] pr-12 pl-6 py-4 font-bold text-demi-secondary focus:outline-none focus:border-demi-primary shadow-sm"
                    />
                </div>
                <div>
                    <select 
                        value={filterType}
                        onChange={(e) => setFilterType(e.target.value)}
                        className="w-full bg-white border border-demi-border/40 rounded-[24px] px-6 py-4 font-bold text-demi-secondary focus:outline-none focus:border-demi-primary shadow-sm appearance-none"
                    >
                        <option value="all">جميع أنواع التقارير</option>
                        <option value="monthly">تقارير شهرية</option>
                        <option value="evaluation">تقييمات مستوى</option>
                        <option value="final">تقارير نهائية</option>
                    </select>
                </div>
                <div className="bg-red-50 border border-red-100 rounded-[24px] p-4 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-red-500 flex items-center justify-center text-white">
                        <ClipboardCheck className="w-6 h-6" />
                    </div>
                    <div>
                        <div className="text-2xl font-black text-red-600">{reports.length}</div>
                        <div className="text-[10px] font-black text-red-500/70 uppercase">إجمالي التقارير</div>
                    </div>
                </div>
            </div>

            {/* Reports List */}
            <div className="grid grid-cols-1 gap-4">
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-20 bg-white rounded-[32px] border border-demi-border/20">
                        <Loader2 className="w-10 h-10 animate-spin text-demi-primary mb-4" />
                        <p className="text-demi-text-muted font-bold">جاري تحميل التقارير...</p>
                    </div>
                ) : filteredReports.length === 0 ? (
                    <div className="py-20 text-center bg-white rounded-[32px] border border-demi-border/20">
                        <ClipboardCheck className="w-16 h-16 text-demi-border mx-auto mb-4 opacity-20" />
                        <p className="text-demi-text-muted font-black text-lg">لا توجد تقارير حالياً</p>
                    </div>
                ) : (
                    filteredReports.map(rep => (
                        <div 
                            key={rep.id}
                            className="bg-white border border-demi-border/30 rounded-[32px] p-6 hover:shadow-xl hover:border-demi-primary/20 transition-all group cursor-pointer"
                            onClick={() => setSelectedReport(rep)}
                        >
                            <div className="flex flex-wrap items-start justify-between gap-4">
                                <div className="flex items-start gap-4">
                                    <div className="w-12 h-12 rounded-2xl bg-demi-bg flex items-center justify-center shrink-0 border border-demi-border/10">
                                        {rep.student?.avatar_url ? (
                                            <img src={rep.student.avatar_url} alt="" className="w-full h-full object-cover rounded-2xl" />
                                        ) : (
                                            <User className="w-6 h-6 text-demi-primary" />
                                        )}
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-black text-demi-secondary group-hover:text-demi-primary transition-colors">{rep.student?.full_name || "طالب غير معروف"}</h3>
                                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1">
                                            <div className="flex items-center gap-1.5 text-xs font-bold text-demi-text-muted">
                                                <User className="w-3.5 h-3.5" />
                                                المحاضر: <span className="text-demi-secondary">{rep.instructor?.full_name || "مجهول"}</span>
                                            </div>
                                            <div className="flex items-center gap-1.5 text-xs font-bold text-demi-text-muted">
                                                <Box className="w-3.5 h-3.5" />
                                                الباقة: <span className="text-demi-secondary">{rep.package?.title || "كل الباقات"}</span>
                                            </div>
                                            <div className="flex items-center gap-1.5 text-xs font-bold text-demi-text-muted">
                                                <Calendar className="w-3.5 h-3.5" />
                                                التاريخ: <span className="text-demi-secondary">{new Date(rep.created_at).toLocaleDateString("ar-EG")}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex flex-col items-end gap-2 text-left">
                                    <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${getReportTypeColor(rep.report_type)}`}>
                                        {getReportTypeLabel(rep.report_type)}
                                    </span>
                                    {rep.rating && (
                                        <div className="flex items-center gap-1">
                                            {[...Array(5)].map((_, i) => (
                                                <Star key={i} className={`w-4 h-4 ${i < rep.rating ? 'fill-yellow-400 text-yellow-400' : 'text-demi-border fill-demi-bg'}`} />
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                            <div className="mt-4 p-4 bg-demi-bg/40 rounded-2xl text-demi-secondary text-sm font-bold line-clamp-2 relative">
                                <Quote className="w-8 h-8 text-demi-primary/10 absolute -top-1 -right-1" />
                                {rep.content}
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Detail Modal */}
            {selectedReport && (
                <div className="fixed inset-0 bg-demi-secondary/40 backdrop-blur-md z-[100] flex items-center justify-center p-4">
                    <div className="bg-white rounded-[40px] w-full max-w-2xl shadow-2xl p-8 relative animate-in zoom-in-95 duration-300 max-h-[90vh] overflow-y-auto">
                        <button 
                            onClick={() => setSelectedReport(null)}
                            className="absolute left-6 top-6 p-2 hover:bg-demi-bg rounded-full transition-colors"
                        >
                            <ArrowLeft className="w-6 h-6 text-demi-text-muted" />
                        </button>

                        <div className="mb-6">
                            <span className={`inline-block px-4 py-1.5 rounded-full text-xs font-black mb-4 ${getReportTypeColor(selectedReport.report_type)}`}>
                                {getReportTypeLabel(selectedReport.report_type)}
                            </span>
                            <h2 className="text-2xl font-black text-demi-secondary">تفاصيل تقرير الطالب</h2>
                            <p className="text-demi-text-muted font-bold mt-1">مراجعة التقييم الكامل المقدم من المحاضر</p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                            <div className="p-5 bg-demi-bg/30 rounded-3xl border border-demi-border/10">
                                <div className="text-[10px] font-black text-demi-text-muted uppercase mb-3 space-x-1">الطالب المستفيد</div>
                                <div className="flex items-center gap-3">
                                    <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center border border-demi-border/10 overflow-hidden">
                                        {selectedReport.student?.avatar_url ? (
                                            <img src={selectedReport.student.avatar_url} alt="" className="w-full h-full object-cover" />
                                        ) : (
                                            <User className="w-6 h-6 text-demi-primary" />
                                        )}
                                    </div>
                                    <div className="font-black text-demi-secondary">{selectedReport.student?.full_name}</div>
                                </div>
                            </div>
                            <div className="p-5 bg-demi-bg/30 rounded-3xl border border-demi-border/10">
                                <div className="text-[10px] font-black text-demi-text-muted uppercase mb-3 space-x-1">المحاضر المقيم</div>
                                <div className="flex items-center gap-3">
                                    <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center border border-demi-border/10 overflow-hidden">
                                        {selectedReport.instructor?.avatar_url ? (
                                            <img src={selectedReport.instructor.avatar_url} alt="" className="w-full h-full object-cover" />
                                        ) : (
                                            <User className="w-6 h-6 text-demi-primary" />
                                        )}
                                    </div>
                                    <div className="font-black text-demi-secondary">{selectedReport.instructor?.full_name}</div>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-6">
                            <div className="flex items-center justify-between p-4 bg-white border border-demi-border/20 rounded-2xl shadow-sm">
                                <div className="text-sm font-black text-demi-secondary flex items-center gap-2">
                                    <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                                    التقييم العام:
                                </div>
                                <div className="flex items-center gap-1.5">
                                    {[...Array(5)].map((_, i) => (
                                        <Star key={i} className={`w-5 h-5 ${i < (selectedReport.rating || 0) ? 'fill-yellow-400 text-yellow-400' : 'text-demi-border fill-demi-bg'}`} />
                                    ))}
                                    <span className="mr-2 text-lg font-black text-demi-secondary">{selectedReport.rating} / 5</span>
                                </div>
                            </div>

                            <div>
                                <h4 className="text-sm font-black text-demi-secondary mb-3 flex items-center gap-2 pr-2">
                                    <MessageSquare className="w-4 h-4 text-demi-primary" />
                                    محتوى التقييم:
                                </h4>
                                <div className="p-6 bg-demi-bg/50 rounded-[32px] border border-demi-border/10 text-demi-secondary font-bold leading-relaxed whitespace-pre-wrap relative overflow-hidden">
                                    <Quote className="w-16 h-16 text-demi-primary/5 absolute -top-2 -right-2 rotate-12" />
                                    {selectedReport.content}
                                </div>
                            </div>

                            <button 
                                onClick={() => setSelectedReport(null)}
                                className="w-full bg-demi-secondary text-white py-4 rounded-2xl font-black text-lg hover:opacity-90 transition-all mt-4"
                            >
                                إغلاق المعاينة
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
