"use client";

import { MapPin, Mail, Phone, Clock, Send, ChevronLeft, MessageCircle } from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";

export default function ContactUsPage() {
    const { contactPage } = useTheme();

    return (
        <div className="flex flex-col min-h-screen bg-white" dir="rtl">
            {/* ═══════════════════════════════════════════════════════
                HERO SECTION
            ═══════════════════════════════════════════════════════════ */}
            <section className="relative pt-32 pb-20 overflow-hidden bg-[#121f3e]">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-transparent to-transparent opacity-50" />
                <div className="absolute top-0 right-0 w-1/3 h-full bg-white/5 -skew-x-[15deg] translate-x-1/2" />

                <div className="max-w-7xl mx-auto px-4 xl:px-8 relative z-10 text-center space-y-8">
                    <div className="inline-flex items-center gap-3 bg-white/10 text-white rounded-full px-6 py-3 text-sm font-black border border-white/20 font-tajawal">
                        <MessageCircle className="w-4 h-4 text-accent" />
                        تواصل معنا
                    </div>
                    <h1 className="text-5xl md:text-7xl font-black text-white leading-tight font-tajawal">
                        نحن هنا <br /> <span className="text-primary italic">للسماع</span> إليك
                    </h1>
                    <p className="text-white/60 text-xl md:text-2xl font-medium max-w-3xl mx-auto leading-relaxed font-tajawal">
                        {contactPage.subtitle || "لديك سؤال أو استفسار؟ فريقنا مستعد للإجابة على كافة تساؤلاتك ومساعدتك في اختيار المسار الأنسب لطفلك."}
                    </p>
                </div>
            </section>

            <div className="max-w-7xl mx-auto px-4 xl:px-8 py-24">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-20">

                    {/* Left Side: Info Cards */}
                    <div className="lg:col-span-4 space-y-8">
                        <div className="grid grid-cols-1 gap-6">
                            {[
                                { title: "اتصل بنا", items: contactPage.phones, icon: <Phone className="w-6 h-6" />, color: "bg-blue-50 text-blue-600" },
                                { title: "البريد الإلكتروني", items: contactPage.emails, icon: <Mail className="w-6 h-6" />, color: "bg-green-50 text-green-600" },
                                { title: "الموقع", items: [contactPage.address], icon: <MapPin className="w-6 h-6" />, color: "bg-orange-50 text-orange-600" },
                                { title: "ساعات العمل", items: [contactPage.workingHours], icon: <Clock className="w-6 h-6" />, color: "bg-purple-50 text-purple-600" }
                            ].map((info, i) => (
                                <div key={i} className="bg-gray-50 p-8 rounded-[2.5rem] border border-gray-100 flex items-start gap-6 group hover:bg-white hover:shadow-2xl transition-all duration-500">
                                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 ${info.color} shadow-sm group-hover:scale-110 transition-transform`}>
                                        {info.icon}
                                    </div>
                                    <div className="space-y-2">
                                        <h3 className="text-xl font-black text-[#121f3e] font-tajawal">{info.title}</h3>
                                        {info.items.map((item, idx) => (
                                            <p key={idx} className="text-gray-500 font-bold font-tajawal text-sm leading-relaxed">{item}</p>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Right Side: Form & Map */}
                    <div className="lg:col-span-8 space-y-12">
                        {/* Form Card */}
                        <div className="bg-white p-10 md:p-16 rounded-[3rem] shadow-[0_50px_100px_-20px_rgba(0,0,0,0.08)] border border-gray-50">
                            <h2 className="text-4xl font-black text-[#121f3e] mb-10 font-tajawal">أرسل لنا رسالة</h2>
                            <form className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-4">
                                    <label className="text-sm font-black text-[#121f3e] px-2 font-tajawal">الاسم بالكامل</label>
                                    <input type="text" placeholder="أدخل اسمك هنا" className="w-full bg-gray-50 border-2 border-transparent focus:border-primary/20 focus:bg-white px-8 py-5 rounded-[1.5rem] outline-none transition-all font-bold font-tajawal text-[#121f3e]" />
                                </div>
                                <div className="space-y-4">
                                    <label className="text-sm font-black text-[#121f3e] px-2 font-tajawal">البريد الإلكتروني</label>
                                    <input type="email" placeholder="example@domain.com" className="w-full bg-gray-50 border-2 border-transparent focus:border-primary/20 focus:bg-white px-8 py-5 rounded-[1.5rem] outline-none transition-all font-bold text-left font-serif text-[#121f3e]" dir="ltr" />
                                </div>
                                <div className="md:col-span-2 space-y-4">
                                    <label className="text-sm font-black text-[#121f3e] px-2 font-tajawal">الموضوع</label>
                                    <input type="text" placeholder="ما الذي تريد مناقشته؟" className="w-full bg-gray-50 border-2 border-transparent focus:border-primary/20 focus:bg-white px-8 py-5 rounded-[1.5rem] outline-none transition-all font-bold font-tajawal text-[#121f3e]" />
                                </div>
                                <div className="md:col-span-2 space-y-4">
                                    <label className="text-sm font-black text-[#121f3e] px-2 font-tajawal">الرسالة</label>
                                    <textarea rows={6} placeholder="اكتب تفاصيل رسالتك هنا..." className="w-full bg-gray-50 border-2 border-transparent focus:border-primary/20 focus:bg-white px-8 py-5 rounded-[1.5rem] outline-none transition-all font-bold font-tajawal text-[#121f3e] resize-none" />
                                </div>
                                <div className="md:col-span-2 pt-4">
                                    <button className="w-full md:w-auto bg-primary text-white font-black px-12 py-6 rounded-[1.5rem] shadow-2xl shadow-primary/30 hover:bg-[#006f34] transition-all flex items-center justify-center gap-4 font-tajawal text-xl">
                                        <span>إرسال الرسالة</span>
                                        <Send className="w-6 h-6" />
                                    </button>
                                </div>
                            </form>
                        </div>

                        {/* Map Case */}
                        <div className="relative rounded-[3rem] overflow-hidden border-8 border-gray-50 shadow-2xl aspect-video bg-gray-100 group">
                            {contactPage.mapIframe ? (
                                <div className="w-full h-full grayscale hover:grayscale-0 transition-all duration-700" dangerouslySetInnerHTML={{ __html: contactPage.mapIframe.replace(/width="\d+"/, 'width="100%"').replace(/height="\d+"/, 'height="100%"') }}>
                                </div>
                            ) : (
                                <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-400 space-y-4">
                                    <MapPin className="w-20 h-20 text-primary opacity-20" />
                                    <p className="font-black text-2xl font-tajawal">خريطة الموقع غير متوفرة</p>
                                </div>
                            )}
                            {/* Overlay Badge */}
                            <div className="absolute bottom-10 right-10 bg-[#121f3e] text-white p-8 rounded-[2rem] shadow-2xl border border-white/10 hidden md:block">
                                <div className="flex items-center gap-6">
                                    <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center">
                                        <MapPin className="w-8 h-8" />
                                    </div>
                                    <div>
                                        <p className="font-black text-xl font-tajawal">مقرنا الرئيسي</p>
                                        <p className="text-white/40 font-bold font-tajawal text-sm mt-1">نسعد دائماً بزيارتكم</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}
