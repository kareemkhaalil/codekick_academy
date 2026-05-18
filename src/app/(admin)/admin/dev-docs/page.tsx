"use client";

import React, { useState } from "react";
import {
    Book, Code2, Database, Layout, Smartphone,
    Search, PlayCircle, Mail, MessageSquare,
    ChevronRight, Copy, Check, Terminal, ExternalLink
} from "lucide-react";
import Link from "next/link";

// ─────────────────────────────────────────────────────────────────────────────
// Components
// ─────────────────────────────────────────────────────────────────────────────

function Section({ id, title, children }: { id: string, title: string, children: React.ReactNode }) {
    return (
        <section id={id} className="py-12 border-b border-gray-100 last:border-0 scroll-mt-20">
            <h2 className="text-3xl font-black text-gray-900 mb-6 flex items-center gap-3">
                <span className="w-8 h-8 rounded-lg bg-blue-50 text-[#194685] flex items-center justify-center text-base">#</span>
                {title}
            </h2>
            <div className="text-gray-600 leading-relaxed space-y-4">
                {children}
            </div>
        </section>
    );
}

function CodeBlock({ code, language = "json" }: { code: string, language?: string }) {
    const [copied, setCopied] = useState(false);

    const handleCopy = () => {
        navigator.clipboard.writeText(code);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="relative group my-6">
            <div className="absolute top-4 right-4 z-10">
                <button
                    onClick={handleCopy}
                    className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white/50 hover:text-white transition-all backdrop-blur-sm"
                    title="Copy Code"
                >
                    {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                </button>
            </div>
            <div className="bg-[#0f172a] rounded-2xl p-6 overflow-x-auto border border-white/5 shadow-2xl">
                <div className="flex items-center gap-2 mb-4 opacity-30 select-none">
                    <div className="w-3 h-3 rounded-full bg-red-500" />
                    <div className="w-3 h-3 rounded-full bg-yellow-500" />
                    <div className="w-3 h-3 rounded-full bg-green-500" />
                    <span className="ml-2 text-xs font-mono text-white uppercase tracking-widest">{language}</span>
                </div>
                <pre className="font-mono text-sm text-blue-100/90 leading-relaxed">
                    {code}
                </pre>
            </div>
        </div>
    );
}

function FeatureCard({ icon: Icon, title, description, badge }: { icon: any, title: string, description: string, badge?: string }) {
    return (
        <div className="p-6 rounded-2xl bg-white border border-gray-100 shadow-sm hover:shadow-md transition-shadow group">
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-[#194685] flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Icon className="w-6 h-6" />
            </div>
            {badge && <span className="text-[10px] font-black uppercase tracking-widest text-blue-500 mb-2 block">{badge}</span>}
            <h3 className="font-bold text-gray-900 mb-2">{title}</h3>
            <p className="text-sm text-gray-500 leading-relaxed">{description}</p>
        </div>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// Page Content
// ─────────────────────────────────────────────────────────────────────────────

export default function DocsPage() {
    const [activeSection, setActiveSection] = useState("get-started");

    const navItems = [
        { id: "get-started", label: "البداية والتقنيات", icon: Book },
        { id: "architecture", label: "هيكلية النظام", icon: Layout },
        { id: "core-utils", label: "أدوات برمجية هامة", icon: Code2 },
        { id: "features", label: "المميزات الجديدة", icon: Terminal },
        { id: "database", label: "قاعدة البيانات SQL", icon: Database },
    ];

    const sqlConsolidated = `-- Master Schema Sync for Platform Settings
ALTER TABLE public.platform_settings 
ADD COLUMN IF NOT EXISTS search_categories JSONB DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS contact_page_settings JSONB DEFAULT '{}'::jsonb,
ADD COLUMN IF NOT EXISTS show_whatsapp_button BOOLEAN DEFAULT TRUE,
ADD COLUMN IF NOT EXISTS whatsapp_number TEXT DEFAULT '',
ADD COLUMN IF NOT EXISTS base_font_size TEXT DEFAULT '16px',
ADD COLUMN IF NOT EXISTS heading_font_size TEXT DEFAULT '2.25rem',
ADD COLUMN IF NOT EXISTS show_site_name_with_logo BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS site_name_position TEXT DEFAULT 'right',
ADD COLUMN IF NOT EXISTS logo_height TEXT DEFAULT '48px',
ADD COLUMN IF NOT EXISTS logo_bg_color TEXT DEFAULT 'transparent',
ADD COLUMN IF NOT EXISTS site_name_font_size TEXT DEFAULT '1.5rem';

-- Update cache
NOTIFY pgrst, 'reload schema';`;

    const mediaUtilsCode = `/** 
 * Handle Google Drive and regular images 
 */
export function getMediaUrl(url: string): string {
  if (url.includes('drive.google.com')) {
    const id = url.match(/\\/file\\/d\\/([a-zA-Z0-9_-]+)/)?.[1];
    return \`https://drive.google.com/thumbnail?id=\${id}&sz=w1000\`;
  }
  return url;
}

/** 
 * Convert YouTube/Drive links to Embed format 
 */
export function getEmbedUrl(url: string): string {
  if (url.includes("youtube.com")) {
    const id = url.match(/[?&]v=([^&#]+)/)?.[1];
    return \`https://www.youtube.com/embed/\${id}\`;
  }
  if (url.includes("drive.google.com")) {
    const id = url.match(/\\/file\\/d\\/([a-zA-Z0-9_-]+)/)?.[1];
    return \`https://drive.google.com/file/d/\${id}/preview\`;
  }
  return url;
}`;

    return (
        <div className="min-h-screen bg-[#f8fbff]" dir="rtl">
            {/* Header */}
            <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
                <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-[#194685] flex items-center justify-center text-white">
                            <Book className="w-6 h-6" />
                        </div>
                        <div>
                            <h1 className="font-black text-gray-900 tracking-tight">Technical Documentation</h1>
                            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">LMS Platform v2.0</p>
                        </div>
                    </div>
                    <Link
                        href="/admin/settings"
                        className="text-sm font-bold text-[#194685] hover:bg-blue-50 px-4 py-2 rounded-lg transition-colors border border-blue-100"
                    >
                        لوحة التحكم
                    </Link>
                </div>
            </header>

            <div className="max-w-7xl mx-auto px-4 py-10 flex flex-col lg:flex-row gap-10">
                {/* Sidebar */}
                <aside className="w-full lg:w-64 shrink-0">
                    <nav className="sticky top-28 space-y-1">
                        {navItems.map((item) => (
                            <a
                                key={item.id}
                                href={`#${item.id}`}
                                onClick={() => setActiveSection(item.id)}
                                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${activeSection === item.id
                                    ? "bg-[#194685] text-white shadow-lg shadow-blue-900/20"
                                    : "text-gray-500 hover:bg-white hover:text-gray-900"
                                    }`}
                            >
                                <item.icon className="w-5 h-5" />
                                {item.label}
                            </a>
                        ))}
                    </nav>
                </aside>

                {/* Content */}
                <main className="flex-1 bg-white rounded-3xl border border-gray-100 shadow-sm p-8 lg:p-12 mb-20">

                    <Section id="get-started" title="البداية والتقنيات المستخدمة">
                        <p>
                            هذا التوثيق تم إعداده للمطورين لمساعدتهم في فهم التعديلات والتحسينات البرمجية التي تمت على المنصة لضمان الاستمرارية وسهولة الصيانة. تم بناء النظام باستخدام أحدث التقنيات لضمان السرعة والأمان.
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-8">
                            <div className="p-4 rounded-xl border border-gray-100 bg-[#f8fbff]">
                                <h4 className="font-bold text-[#194685] mb-1">Frontend Stack</h4>
                                <p className="text-xs text-gray-500">Next.js 15, React 19, Tailwind CSS v4</p>
                            </div>
                            <div className="p-4 rounded-xl border border-gray-100 bg-[#f8fbff]">
                                <h4 className="font-bold text-[#194685] mb-1">Backend & Auth</h4>
                                <p className="text-xs text-gray-500">Supabase (PostgreSQL), NextAuth / Supabase Auth</p>
                            </div>
                        </div>
                    </Section>

                    <Section id="architecture" title="هيكلية النظام (Architecture)">
                        <p>
                            يعتمد النظام على **Component-Based Architecture** في React، مع استخدام **Context API** (ThemeProvider) لإدارة الثيم والإعلانات والبيانات العامة في جميع أنحاء التطبيق.
                        </p>
                        <div className="space-y-6 mt-6">
                            <div className="flex gap-4">
                                <div className="w-1 h-auto bg-green-500 rounded-full" />
                                <div>
                                    <h4 className="font-bold text-gray-900">App Router (v15)</h4>
                                    <p className="text-sm">نستخدم نظام المجلدات لتقسيم الصفحات العامة ونظام الإدارة (Admin Groups) لزيادة التنظيم والأمان.</p>
                                </div>
                            </div>
                            <div className="flex gap-4">
                                <div className="w-1 h-auto bg-blue-500 rounded-full" />
                                <div>
                                    <h4 className="font-bold text-gray-900">Dynamic UI Sync</h4>
                                    <p className="text-sm">يتم جلب الإعدادات من جدول <code className="bg-gray-100 px-1 rounded text-red-500">platform_settings</code> وتمريرها عبر الـ <code className="text-blue-600">ThemeProvider</code> لضمان تحديث الألوان واللوجو والأدوات فوراً.</p>
                                </div>
                            </div>
                        </div>
                    </Section>

                    <Section id="core-utils" title="أدوات برمجية هامة (Developer Utilities)">
                        <p>
                            قمنا بتطوير بعض الأدوات لتجاوز قيود عرض الوسائط وتوفير دعم كامل لروابط **Google Drive** و **YouTube** دون الحاجة لتحويلات يدوية معقدة.
                        </p>
                        <CodeBlock code={mediaUtilsCode} language="typescript" />
                        <div className="bg-blue-50 p-6 rounded-2xl border border-blue-100">
                            <p className="text-sm font-bold text-[#194685] mb-2 flex items-center gap-2">
                                <PlayCircle className="w-5 h-5" /> ملاحظة تقنية
                            </p>
                            <p className="text-xs text-blue-700 leading-relaxed">
                                أداة <code className="font-bold">getMediaUrl</code> تقوم تلقائياً بتحويل روابط المعاينة في جوجل درايف إلى روابط تحميل مباشرة مصغرة لضمان عملها داخل تاقات الصور، مما يوفر استضافة مجانية وسريعة للصور.
                            </p>
                        </div>
                    </Section>

                    <Section id="features" title="المميزات الجديدة (Core Features)">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-6">
                            <FeatureCard
                                icon={MessageSquare}
                                title="Floating WhatsApp"
                                description="زر عائم يظهر في كل الصفحات، يتم التحكم برقمه وظهوره من لوحة التحكم."
                                badge="Settings Integration"
                            />
                            <FeatureCard
                                icon={Search}
                                title="Smart Search Categories"
                                description="إمكانية تحديد قائمة يدوية للبحث في الهيرو، أو الاعتماد على التدوير التلقائي."
                                badge="Frontend Logic"
                            />
                            <FeatureCard
                                icon={PlayCircle}
                                title="Lecture Video Links"
                                description="دعم كامل لروابط المحاضرات من أي مصدر خارجي مباشرة داخل محرر الكورسات."
                                badge="Admin Editor"
                            />
                            <FeatureCard
                                icon={Mail}
                                title="Custom Contact Page"
                                description="صفحة اتصل بنا قابلة للتخصيص بالكامل عبر لوحة الإدارة (أرقام، إيميلات، خرائط)."
                                badge="Dynamic CMS"
                            />
                        </div>
                    </Section>

                    <Section id="database" title="قاعدة البيانات ومزامنة الملفات (Database & SQL)">
                        <p>
                            هذا الكود يجمع كل التغييرات الأخيرة في قاعدة البيانات. قم بتشغيله في الـ Console الخاص بـ Supabase لمزامنة بيئة التطوير مع بيئة الإنتاج.
                        </p>
                        <CodeBlock code={sqlConsolidated} language="sql" />
                        <div className="bg-red-50 p-6 rounded-2xl border border-red-100 flex gap-4">
                            <Database className="w-10 h-10 text-red-500 shrink-0" />
                            <div>
                                <h4 className="font-black text-red-900 text-sm mb-1 uppercase tracking-wider">Migration Warning</h4>
                                <p className="text-xs text-red-700 leading-relaxed font-bold">
                                    تأكد دائماً من وجود صف واحد فقط في جدول <code className="bg-white/50 px-1 rounded">platform_settings</code>. العمود <code className="bg-white/50 px-1 rounded">id</code> يجب أن يكون ثابت لضمان عمل عمليات التحديث (Update).
                                </p>
                            </div>
                        </div>
                    </Section>

                    <div className="mt-20 p-10 bg-gradient-to-br from-[#194685] to-blue-900 rounded-[3rem] text-white text-center relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
                        <h2 className="text-3xl font-black mb-4 relative z-10">جاهز للتطوير المستقبلي</h2>
                        <p className="text-blue-100 max-w-xl mx-auto mb-8 relative z-10 opacity-80">
                            تم بناء هذه المميزات لتكون سهلة التوسع. يمكنك إضافة حقول جديدة في لوحة التحكم ببضع خطوات بسيطة عبر تعديل الـ API والـ Type Definitions.
                        </p>
                        <div className="flex justify-center gap-4 relative z-10">
                            <Link href="/" className="px-8 py-3 bg-white text-[#194685] font-black rounded-xl hover:scale-105 transition-transform">
                                العودة للمنصة
                            </Link>
                        </div>
                    </div>

                </main>
            </div>

            {/* Footer */}
            <footer className="bg-white border-t border-gray-100 py-10">
                <div className="max-w-7xl mx-auto px-4 text-center">
                    <p className="text-sm text-gray-400 font-bold uppercase tracking-widest">
                        Developer Hub • Created by Antigravity AI
                    </p>
                </div>
            </footer>
        </div>
    );
}
