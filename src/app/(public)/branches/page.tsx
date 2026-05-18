"use client";

import { useState, useEffect } from "react";
import { MapPin, Phone, Mail, Clock, ExternalLink, Building2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Branch = {
    id: string; name: string; address: string; city: string;
    phone: string; email: string; hours: string; map_url: string;
    image_url: string; is_active: boolean;
};

const FALLBACK_BRANCHES: Branch[] = [
    {
        id: "1", name: "فرع المقطم", city: "القاهرة",
        address: "المقطم، شارع المقطم الرئيسي، بجوار مركز الخدمات",
        phone: "01558580843", email: "moqattam@codekickacademy.org",
        hours: "السبت - الخميس: 9 صباحًا - 9 مساءً", map_url: "https://maps.google.com",
        image_url: "", is_active: true
    },
    {
        id: "2", name: "فرع المعادي", city: "القاهرة",
        address: "المعادي، شارع 9، الدور الثاني",
        phone: "01558580844", email: "maadi@codekickacademy.org",
        hours: "السبت - الخميس: 10 صباحًا - 8 مساءً", map_url: "https://maps.google.com",
        image_url: "", is_active: true
    },
    {
        id: "3", name: "فرع مدينة نصر", city: "القاهرة",
        address: "مدينة نصر، شارع عباس العقاد",
        phone: "01558580845", email: "nasr@codekickacademy.org",
        hours: "الأحد - الجمعة: 9 صباحًا - 8 مساءً", map_url: "https://maps.google.com",
        image_url: "", is_active: true
    },
];

export default function BranchesPage() {
    const [branches, setBranches] = useState<Branch[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const supabase = createClient();
        supabase.from("branches").select("*").eq("is_active", true).order("sort_order")
            .then(({ data }) => {
                setBranches(data && data.length > 0 ? data : FALLBACK_BRANCHES);
                setLoading(false);
            });
    }, []);

    return (
        <div dir="rtl" className="min-h-screen bg-[#f5f8f9]">
            {/* Hero */}
            <section className="bg-[#121f3e] py-20 text-center relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-[#00833e]/15 to-transparent" />
                <div className="max-w-3xl mx-auto px-4 relative z-10 space-y-5">
                    <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 text-white px-5 py-2 rounded-full text-sm font-bold">
                        <Building2 className="w-4 h-4 text-[#ffc94d]" />
                        فروع الأكاديمية
                    </div>
                    <h1 className="text-4xl md:text-5xl font-black text-white">
                        فروع CodeKick Academy<br />
                        <span className="text-[#00833e]">في كل مكان</span>
                    </h1>
                    <p className="text-white/60 text-lg">
                        أكاديميتنا متاحة في عدة مواقع لتكون قريبًا منك وتوفر لطفلك أفضل تجربة تعليمية حضورية وأونلاين.
                    </p>
                </div>
            </section>

            {/* Branches Grid */}
            <section className="py-16 px-4">
                <div className="max-w-6xl mx-auto">
                    {loading ? (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {[1, 2, 3].map(i => (
                                <div key={i} className="bg-white rounded-2xl h-72 animate-pulse border border-gray-100" />
                            ))}
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {branches.map((branch) => (
                                <div key={branch.id} className="bg-white rounded-3xl border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden group">
                                    {/* Top Color Band */}
                                    <div className="h-2 bg-gradient-to-r from-[#00833e] to-[#121f3e]" />

                                    <div className="p-7 space-y-5">
                                        {/* Header */}
                                        <div className="flex items-start justify-between">
                                            <div>
                                                <div className="w-12 h-12 bg-[#00833e]/10 rounded-2xl flex items-center justify-center mb-3">
                                                    <Building2 className="w-6 h-6 text-[#00833e]" />
                                                </div>
                                                <h3 className="text-xl font-black text-[#121f3e]">{branch.name}</h3>
                                                <p className="text-sm text-[#00833e] font-bold mt-0.5">{branch.city}</p>
                                            </div>
                                            <a
                                                href={branch.map_url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="bg-[#00833e] text-white text-xs font-bold px-3 py-1.5 rounded-xl hover:bg-[#006f34] transition-colors flex items-center gap-1"
                                            >
                                                <MapPin className="w-3 h-3" />
                                                الخريطة
                                            </a>
                                        </div>

                                        <div className="h-px bg-gray-50" />

                                        {/* Info */}
                                        <div className="space-y-3">
                                            <div className="flex items-start gap-3">
                                                <MapPin className="w-4 h-4 text-gray-400 shrink-0 mt-0.5" />
                                                <p className="text-sm text-gray-600 leading-relaxed">{branch.address}</p>
                                            </div>
                                            {branch.phone && (
                                                <div className="flex items-center gap-3">
                                                    <Phone className="w-4 h-4 text-gray-400 shrink-0" />
                                                    <a href={`tel:${branch.phone}`} className="text-sm text-gray-600 hover:text-[#00833e] transition-colors">{branch.phone}</a>
                                                </div>
                                            )}
                                            {branch.email && (
                                                <div className="flex items-center gap-3">
                                                    <Mail className="w-4 h-4 text-gray-400 shrink-0" />
                                                    <a href={`mailto:${branch.email}`} className="text-sm text-gray-600 hover:text-[#00833e] transition-colors">{branch.email}</a>
                                                </div>
                                            )}
                                            {branch.hours && (
                                                <div className="flex items-start gap-3">
                                                    <Clock className="w-4 h-4 text-gray-400 shrink-0 mt-0.5" />
                                                    <p className="text-sm text-gray-600">{branch.hours}</p>
                                                </div>
                                            )}
                                        </div>

                                        <a
                                            href={branch.map_url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="flex items-center justify-center gap-2 w-full border-2 border-gray-100 hover:border-[#00833e] text-gray-600 hover:text-[#00833e] font-bold py-2.5 rounded-xl transition-all text-sm"
                                        >
                                            <ExternalLink className="w-4 h-4" />
                                            الاتجاهات على الخريطة
                                        </a>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </section>

            {/* CTA */}
            <section className="py-16 px-4">
                <div className="max-w-2xl mx-auto bg-[#121f3e] rounded-3xl p-10 text-center relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-[#00833e]/20 to-transparent" />
                    <div className="relative z-10 space-y-4">
                        <div className="text-4xl">📍</div>
                        <h2 className="text-2xl font-black text-white">لا يوجد فرع قريب منك؟</h2>
                        <p className="text-white/60">انضم لكلاساتنا الأونلاين! نفس الجودة، من أي مكان.</p>
                        <div className="flex flex-wrap justify-center gap-4 pt-2">
                            <a href="/courses" className="bg-[#00833e] hover:bg-[#006f34] text-white font-bold px-7 py-3 rounded-xl transition-colors">
                                كورسات أونلاين
                            </a>
                            <a href="/contactus" className="bg-white/10 hover:bg-white/20 text-white border border-white/20 font-bold px-7 py-3 rounded-xl transition-colors">
                                تواصل معنا
                            </a>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}
