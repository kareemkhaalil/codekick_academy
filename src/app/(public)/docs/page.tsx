"use client";

import { useState } from "react";
import {
    Users, Shield, CreditCard, Layers, Layout, Video,
    BookOpen, Award, CheckCircle, ChevronLeft, HelpCircle,
    Mail, MessageSquare, Hand, Star, Send, Monitor, MousePointer
} from "lucide-react";
import Link from "next/link";

type DocSection = {
    id: string;
    title: string;
    icon: any;
    content: React.ReactNode;
};

export default function DocsPage() {
    const [activeSection, setActiveSection] = useState("admin");

    const sections: DocSection[] = [
        {
            id: "admin",
            title: "دليل المسؤول (Admin)",
            icon: Shield,
            content: (
                <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <section>
                        <h3 className="text-2xl font-black text-[#121f3e] mb-4 flex items-center gap-2">
                            <Users className="text-primary" /> إدارة المستخدمين
                        </h3>
                        <p className="text-gray-600 leading-relaxed">
                            يمكن للمسؤول التحكم الكامل في حسابات المنصة. من خلال لوحة التحكم، يمكنك إضافة مستخدمين جدد، تغيير أدوارهم (طالب، محاضر، مسؤول)، أو تجميد الحسابات مؤقتاً.
                        </p>
                    </section>

                    <section>
                        <h3 className="text-2xl font-black text-[#121f3e] mb-4 flex items-center gap-2">
                            <CreditCard className="text-primary" /> إدارة المدفوعات والاشتراكات
                        </h3>
                        <p className="text-gray-600 leading-relaxed mb-4">
                            نظام المدفوعات يدعم التأكيد اليدوي والآلي:
                        </p>
                        <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <li className="bg-gray-50 p-4 rounded-2xl border border-gray-100 italic">
                                <strong>تأكيد الدفع:</strong> مراجعة طلبات التحويل البنكي أو المحافظ الإلكترونية والموافقة عليها لتفعيل الكورسات للطلاب.
                            </li>
                            <li className="bg-gray-50 p-4 rounded-2xl border border-gray-100 italic">
                                <strong>طرق الدفع:</strong> تعديل بيانات الاستلام (رقم المحفظة، حساب البنك) من إعدادات المنصة.
                            </li>
                        </ul>
                    </section>

                    <section>
                        <h3 className="text-2xl font-black text-[#121f3e] mb-4 flex items-center gap-2">
                            <Layers className="text-primary" /> المرونة الهيكلية (المناهج)
                        </h3>
                        <p className="text-gray-600 leading-relaxed mb-4">
                            المنصة تعتمد نظام "Polymorphic Hierarchy" الفريد:
                        </p>
                        <div className="bg-[#121f3e] text-white p-6 rounded-[2rem] space-y-3">
                            <div className="flex items-center gap-3 text-primary font-bold">
                                المستويات (Levels) → الباقات (Packages) → الكورسات (Courses) → المحاضرات (Lessons)
                            </div>
                            <p className="text-sm opacity-80">
                                يمكنك ربط أي "محاضرة" مباشرة بـ "مستوى" أو "باقة" دون الحاجة لمرورها بكورس، مما يوفر مرونة قصوى في تنظيم المحتوى التعليمي.
                            </p>
                        </div>
                    </section>

                    <section>
                        <h3 className="text-2xl font-black text-[#121f3e] mb-4 flex items-center gap-2">
                            <Layout className="text-primary" /> التحكم في الصفحات (Page Builder)
                        </h3>
                        <p className="text-gray-600 leading-relaxed">
                            استخدم "Landing Page Builder" لتعديل واجهة الموقع. يمكنك إضافة "Blocks" جديدة مثل (الآراء، الأسئلة الشائعة، فيديو تعريفي) وتغيير الألوان والنصوص والروابط بشكل لحظي.
                        </p>
                    </section>
                </div>
            )
        },
        {
            id: "instructor",
            title: "دليل المحاضر (Instructor)",
            icon: Video,
            content: (
                <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <section>
                        <h3 className="text-2xl font-black text-[#121f3e] mb-4 flex items-center gap-2">
                            <Monitor className="text-primary" /> إدارة البث المباشر
                        </h3>
                        <p className="text-gray-600 leading-relaxed">
                            عند بدء بث مباشر، تظهر لك لوحة تحكم متكاملة تحتوي على (الكاميرا، المايكروفون، ومشاركة الشاشة). تأكد من الضغط على "تسجيل البث" إذا كنت ترغب في توفيره للطلاب لاحقاً.
                        </p>
                    </section>

                    <section>
                        <h3 className="text-2xl font-black text-[#121f3e] mb-4 flex items-center gap-2">
                            <Hand className="text-primary" /> التحكم في القاعة الافتراضية
                        </h3>
                        <p className="text-gray-600 leading-relaxed">
                            يمكنك إدارة الطلاب أثناء البث من خلال:
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4">
                            <div className="border border-dashed border-primary/30 p-4 rounded-2xl text-center">
                                <span className="block font-black text-primary">الموافقة على التحدث</span>
                                <span className="text-xs text-gray-400">عند رفع الطالب ليده</span>
                            </div>
                            <div className="border border-dashed border-primary/30 p-4 rounded-2xl text-center">
                                <span className="block font-black text-primary">إغلاق الشات العام</span>
                                <span className="text-xs text-gray-400">للتركيز على الشرح</span>
                            </div>
                            <div className="border border-dashed border-primary/30 p-4 rounded-2xl text-center">
                                <span className="block font-black text-primary">الرسائل الخاصة</span>
                                <span className="text-xs text-gray-400">للتحدث مع طالب معين</span>
                            </div>
                        </div>
                    </section>

                    <section>
                        <h3 className="text-2xl font-black text-[#121f3e] mb-4 flex items-center gap-2">
                            <Send className="text-primary" /> الامتحانات والتقييم اللحظي
                        </h3>
                        <p className="text-gray-600 leading-relaxed">
                            يمكنك "دفع" (Push) أي امتحان تم إنشاؤه مسبقاً ليظهر فوراً على شاشات جميع الطلاب أثناء البث. كما يمكنك منح "نقاط تميز" للطلاب المتفاعلين لتظهر في لوحة شرف المنصة.
                        </p>
                    </section>
                </div>
            )
        },
        {
            id: "student",
            title: "دليل الطالب (Student)",
            icon: BookOpen,
            content: (
                <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <section>
                        <h3 className="text-2xl font-black text-[#121f3e] mb-4 flex items-center gap-2">
                            <MousePointer className="text-primary" /> الرحلة التعليمية
                        </h3>
                        <p className="text-gray-600 leading-relaxed">
                            بمجرد الاشتراك، ستجد محتواك التعليمي في "لوحة التحكم". يمكنك متابعة الدروس المسجلة، تحميل المرفقات (PDFs)، وحل الواجبات المرتبطة بكل درس.
                        </p>
                    </section>

                    <section>
                        <h3 className="text-2xl font-black text-[#121f3e] mb-4 flex items-center gap-2">
                            <Star className="text-primary" /> التفاعل والنقاط
                        </h3>
                        <p className="text-gray-600 leading-relaxed">
                            تحصيلك للدرجات وحضورك للبث المباشر يمنحك "نقاط تميز". هذه النقاط ترفع ترتيبك في المنصة وتؤهلك للحصول على شهادات إتمام الدورات بشكل آلي.
                        </p>
                    </section>

                    <section>
                        <h3 className="text-2xl font-black text-[#121f3e] mb-4 flex items-center gap-2">
                            <HelpCircle className="text-primary" /> الدعم الفني والمتطلبات
                        </h3>
                        <p className="text-gray-600 leading-relaxed">
                            تأكد دائماً من استخدام متصفح حديث (Chrome أو Safari) لضمان أفضل تجربة في البث المباشر. في حال واجهت مشكلة في الدخول، يمكنك التواصل مع الدعم الفني عبر أيقونة الواتساب المتاحة في القائمة الرئيسية.
                        </p>
                    </section>
                </div>
            )
        }
    ];

    const activeDoc = sections.find(s => s.id === activeSection);

    return (
        <div className="min-h-screen bg-gray-50 pt-32 pb-20 px-4" dir="rtl">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="text-center mb-16">
                    <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full font-bold text-sm mb-4">
                        <HelpCircle className="w-4 h-4" />
                        مركز المساعدة والوثائق
                    </div>
                    <h1 className="text-4xl md:text-5xl font-black text-[#121f3e] mb-6">كيف تستخدم <span className="text-primary">CodeKick؟</span></h1>
                    <p className="text-gray-500 max-w-2xl mx-auto">دليل شامل لجميع مستخدمي المنصة للتعرف على الخصائص المتقدمة وطريقة التعامل مع النظام.</p>
                </div>

                <div className="flex flex-col lg:flex-row gap-8">
                    {/* Sidebar Nav */}
                    <aside className="lg:w-1/4">
                        <div className="bg-white rounded-[2.5rem] p-4 shadow-xl shadow-gray-200/50 sticky top-32 space-y-2 border border-gray-100">
                            {sections.map((s) => (
                                <button
                                    key={s.id}
                                    onClick={() => setActiveSection(s.id)}
                                    className={`w-full flex items-center gap-4 px-6 py-4 rounded-3xl font-bold transition-all ${activeSection === s.id
                                            ? "bg-primary text-white shadow-lg shadow-primary/20 scale-105"
                                            : "text-gray-500 hover:bg-gray-50"
                                        }`}
                                >
                                    <s.icon className={`w-5 h-5 ${activeSection === s.id ? "text-white" : "text-gray-400"}`} />
                                    <span>{s.title}</span>
                                    {activeSection === s.id && <ChevronLeft className="w-4 h-4 mr-auto animate-pulse" />}
                                </button>
                            ))}
                        </div>
                    </aside>

                    {/* Content Area */}
                    <main className="lg:w-3/4">
                        <div className="bg-white rounded-[3rem] p-8 md:p-12 shadow-2xl shadow-gray-200/40 border border-gray-100 min-h-[600px] relative overflow-hidden">
                            {/* Decoration Block */}
                            <div className="absolute top-0 left-0 w-32 h-32 bg-primary/5 rounded-br-[100px] -translate-x-10 -translate-y-10" />

                            {activeDoc?.content}
                        </div>

                        {/* Footer Help */}
                        <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-6 bg-[#121f3e] text-white p-8 rounded-[2.5rem] overflow-hidden relative group">
                            <div className="absolute top-0 right-0 w-32 h-full bg-primary/10 -skew-x-[20deg] translate-x-16" />
                            <div className="relative z-10">
                                <h4 className="text-xl font-black mb-1">هل لا تزال لديك استفسارات؟</h4>
                                <p className="text-gray-400 text-sm">فريق الدعم الفني متواجد لمساعدتك في أي وقت.</p>
                            </div>
                            <div className="relative z-10 flex gap-4">
                                <button className="bg-white/10 hover:bg-white/20 px-6 py-3 rounded-2xl font-bold transition-all flex items-center gap-2">
                                    <Mail className="w-5 h-5" /> مراسلتنا
                                </button>
                                <button className="bg-primary hover:scale-105 px-6 py-3 rounded-2xl font-bold transition-all shadow-xl shadow-primary/20">
                                    تحدث معنا الآن
                                </button>
                            </div>
                        </div>
                    </main>
                </div>
            </div>
        </div>
    );
}
