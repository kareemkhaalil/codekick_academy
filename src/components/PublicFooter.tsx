"use client";

import Link from "next/link";
import { useState } from "react";
import { useTheme } from "@/components/ThemeProvider";
import { getMediaUrl } from "@/lib/utils";
import { Phone, Mail, Smartphone, MapPin, Facebook, Instagram, Youtube, Send, ChevronLeft } from "lucide-react";

export default function PublicFooter() {
    const theme = useTheme();
    const [email, setEmail] = useState("");
    const [subscribed, setSubscribed] = useState(false);

    const footerLinks = theme.footerLinks.filter(l => l.visible);
    const contact = theme.footerContact;

    const handleSubscribe = (e: React.FormEvent) => {
        e.preventDefault();
        if (email) { setSubscribed(true); setEmail(""); }
    };

    return (
        <footer className="relative bg-[#121f3e] pt-20 pb-10 mt-32 overflow-hidden" dir="rtl">
            {/* ─── NEWSLETTER (theme-footer-1__newsletter) ─── */}
            <div className="absolute top-0 left-0 right-0 -translate-y-1/2 z-20">
                <div className="max-w-7xl mx-auto px-4 xl:px-8">
                    <div className="bg-white rounded-[32px] shadow-2xl p-8 md:p-12 relative overflow-hidden">
                        {/* Mask */}
                        <div className="absolute top-0 opacity-10 right-0 w-48 h-full bg-primary -skew-x-[20deg] translate-x-24" />

                        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
                            <div className="space-y-4">
                                <div className="flex items-center gap-3">
                                    <h3 className="text-3xl font-black text-[#121f3e] leading-tight font-tajawal">اشترك في نشرتنا البريدية</h3>
                                    <span className="text-3xl">😊</span>
                                </div>
                                <p className="text-gray-500 leading-relaxed font-medium">احصل على رؤى الخبراء، تحديثات الكورسات، ومصادر تعليمية مباشرة في بريدك الإلكتروني.</p>
                            </div>
                            <div>
                                {subscribed ? (
                                    <div className="text-primary font-black text-xl bg-primary/5 p-8 rounded-2xl text-center border-2 border-primary/20 animate-in zoom-in-95 font-tajawal">شكراً لاهتمامك! تم الاشتراك بنجاح ✨</div>
                                ) : (
                                    <form onSubmit={handleSubscribe} className="flex p-2 bg-gray-50 rounded-2xl border-2 border-gray-100 focus-within:border-primary/30 transition-all">
                                        <div className="flex items-center gap-4 flex-1 px-4">
                                            <Mail className="w-6 h-6 text-gray-400" />
                                            <input
                                                type="email"
                                                placeholder="أدخل بريدك الإلكتروني هنا"
                                                className="flex-1 bg-transparent py-4 outline-none text-[#121f3e] font-bold placeholder:text-gray-400 font-tajawal"
                                                value={email}
                                                onChange={e => setEmail(e.target.value)}
                                                required
                                            />
                                        </div>
                                        <button className="bg-primary hover:bg-[#006f34] text-white px-10 py-4 rounded-xl font-black transition-all shadow-lg shadow-primary/20 font-tajawal">
                                            <span>انضم الآن</span>
                                        </button>
                                    </form>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* ─── CTA SECTION (Ready to start?) ─── */}
            <div className="max-w-7xl mx-auto px-4 xl:px-8 pt-32 pb-20">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
                    <div className="space-y-8">
                        <div className="inline-flex items-center gap-3 bg-white/10 border-2 border-white/20 rounded-full px-6 py-3 text-white">
                            <span className="text-xl">💪</span>
                            <span className="font-black font-tajawal">جاهز لتبدأ؟</span>
                        </div>
                        <h3 className="text-5xl md:text-6xl font-black text-white leading-[1.15] font-tajawal">
                            خذ الخطوة الأولى نحو مستقبل أفضل لطفلك
                        </h3>
                        <Link href="/courses" className="btn-flip-effect flex items-center justify-center md:inline-flex gap-3 bg-primary text-white font-black px-12 py-5 rounded-2xl text-lg shadow-2xl shadow-primary/20 transition-all hover:scale-105" data-text="تصفح جميع الكورسات">
                            <span className="font-tajawal">تصفح جميع الكورسات</span>
                            <ChevronLeft className="w-6 h-6" />
                        </Link>
                    </div>

                    <div className="hidden lg:flex justify-end opacity-20">
                        <div className="text-[12rem] font-black text-white select-none leading-none">Code<br />Kick</div>
                    </div>
                </div>

                <hr className="border-white/5 my-20" />

                {/* ─── LINKS GRID ─── */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-16">
                    {/* Brand */}
                    <div className="space-y-8">
                        <Link href="/" className="text-4xl font-black text-white">Code<span className="text-primary">Kick</span></Link>
                        <p className="text-white/40 font-medium leading-relaxed">أفضل منصة تعليمية للأطفال لتعلم البرمجة والمهارات الحياتية بطرق ممتعة وتفاعلية، تحت إشراف متخصصين.</p>
                        <div className="flex gap-4">
                            {[Facebook, Instagram, Youtube].map((Icon, idx) => (
                                <a key={idx} href="#" className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center text-white/40 hover:text-primary hover:bg-white/10 transition-all border border-white/5">
                                    <Icon className="w-6 h-6" />
                                </a>
                            ))}
                        </div>
                    </div>

                    {/* Quick Links */}
                    <div className="space-y-8">
                        <h4 className="text-white text-lg font-black tracking-wide font-tajawal">روابط هامة</h4>
                        <ul className="space-y-4">
                            {footerLinks.map(link => (
                                <li key={link.id}>
                                    <Link href={link.href} className="group flex items-center gap-3 text-white/40 hover:text-white transition-all">
                                        <div className="w-1.5 h-1.5 rounded-full bg-primary scale-0 group-hover:scale-100 transition-transform" />
                                        <span className="font-bold font-tajawal">{link.label}</span>
                                    </Link>
                                </li>
                            ))}
                            <li>
                                <Link href="/docs" className="group flex items-center gap-3 text-white/40 hover:text-white transition-all">
                                    <div className="w-1.5 h-1.5 rounded-full bg-primary scale-0 group-hover:scale-100 transition-transform" />
                                    <span className="font-bold font-tajawal">مركز المساعدة والوثائق</span>
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Services/Categories */}
                    <div className="space-y-8">
                        <h4 className="text-white text-lg font-black tracking-wide font-tajawal">باقاتنا</h4>
                        <ul className="space-y-4">
                            {["التطوير والبرمجة", "المهارات الحياتية", "الصحة والرياضة"].map(cat => (
                                <li key={cat}>
                                    <Link href="/courses" className="group flex items-center gap-3 text-white/40 hover:text-white transition-all">
                                        <div className="w-1.5 h-1.5 rounded-full bg-primary scale-0 group-hover:scale-100 transition-transform" />
                                        <span className="font-bold font-tajawal">{cat}</span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Contact */}
                    <div className="space-y-8">
                        <h4 className="text-white text-lg font-black tracking-wide font-tajawal">تواصل معنا</h4>
                        <ul className="space-y-6">
                            {contact?.phone1 && (
                                <li className="flex items-center gap-4 text-white/40 font-bold">
                                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                                        <Phone className="w-5 h-5" />
                                    </div>
                                    <span className="font-tajawal tracking-wider">{contact.phone1}</span>
                                </li>
                            )}
                            {contact?.email && (
                                <li className="flex items-center gap-4 text-white/40 font-bold">
                                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                                        <Mail className="w-5 h-5" />
                                    </div>
                                    <span className="truncate">{contact.email}</span>
                                </li>
                            )}
                            <li className="flex items-center gap-4 text-white/40 font-bold">
                                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                                    <MapPin className="w-5 h-5" />
                                </div>
                                <span className="font-tajawal">مصر، Cairo</span>
                            </li>
                        </ul>
                    </div>
                </div>

                <div className="mt-32 pt-10 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6">
                    <p className="text-white/20 text-sm font-bold tracking-wide">© 2026 CodeKick Academy. جميع الحقوق محفوظة.</p>
                    <div className="flex gap-10">
                        <Link href="/privacy" className="text-white/20 hover:text-white/40 text-sm font-bold transition-colors font-tajawal">سياسة الخصوصية</Link>
                        <Link href="/terms" className="text-white/20 hover:text-white/40 text-sm font-bold transition-colors font-tajawal">الشروط والأحكام</Link>
                    </div>
                </div>
            </div>
        </footer >
    );
}
