"use client"

import { createContext, useContext, useEffect, useState } from "react"
import { getPlatformSettings, type NavLink, type FooterLink, type FooterContact, type HomeSection, type ContactPageSettings } from "@/lib/api"

type ThemeContextType = {
    primaryColor: string;
    secondaryColor: string;
    logoUrl: string | null;
    siteName: string;
    headerBgColor: string;
    headerTextColor: string;
    footerBgColor: string;
    footerTextColor: string;
    footerDescription: string;
    copyrightText: string;
    navLinks: NavLink[];
    footerLinks: FooterLink[];
    footerContact: FooterContact;
    homeSections: HomeSection[];
    contactPage: ContactPageSettings;
    baseFontSize: string;
    headingFontSize: string;
    // Branding
    showSiteNameWithLogo: boolean;
    siteNamePosition: 'right' | 'left';
    logoHeight: string;
    logoBgColor: string;
    siteNameFontSize: string;
    showWhatsAppButton: boolean;
    whatsAppNumber: string;
    searchCategories: string[];
    // Tape Settings
    tapeEnabled: boolean;
    tapePrimaryColor: string;
    tapeSecondaryColor: string;
    tapeSpeed: number;
    tapeItems: string[];
    // Module Toggles
    moduleCoursesEnabled: boolean;
    modulePackagesEnabled: boolean;
    moduleLevelsEnabled: boolean;
    // Live Provider
    liveProvider: 'zoom' | 'livekit';
};

const defaultNav: NavLink[] = [
    { id: "1", label: "الدورات", href: "/courses", visible: true, order: 1, children: [] },
    { id: "8", label: "الباقات", href: "/packages", visible: true, order: 2, children: [] },
    { id: "9", label: "برامجنا", href: "/programs", visible: true, order: 3, children: [] },
    { id: "10", label: "فروعنا", href: "/branches", visible: true, order: 4, children: [] },
    {
        id: "6", label: "عن الأكاديمية", href: "#", visible: true, order: 5, children: [
            { id: "6-1", label: "من نحن", href: "/aboutus", visible: true },
            { id: "6-2", label: "اعتماداتنا", href: "/Accreditation", visible: true },
            { id: "6-3", label: "أخبارنا", href: "/news", visible: true },
            { id: "6-4", label: "اتصل بنا", href: "/contactus", visible: true },
        ]
    },
];

const defaultFooterLinks: FooterLink[] = [
    { id: "1", label: "الرئيسية", href: "/", visible: true, order: 1 },
    { id: "2", label: "من نحن", href: "/aboutus", visible: true, order: 2 },
    { id: "3", label: "الأسئلة الشائعة", href: "/faq", visible: true, order: 3 },
    { id: "4", label: "سياسة الخصوصية", href: "/privacy", visible: true, order: 4 },
    { id: "5", label: "الشروط والأحكام", href: "/terms", visible: true, order: 5 },
    { id: "6", label: "اتصل بنا", href: "/contactus", visible: true, order: 6 },
];

const defaultContact: FooterContact = {
    phone1: "+20 100 000 0000",
    phone2: "+20 111 111 1111",
    email: "",
    facebook: "",
    instagram: "",
    linkedin: "",
    twitter: "",
    youtube: "",
    playStoreLink: "#",
    appStoreLink: "#",
};

const defaultHomeSections: HomeSection[] = [
    {
        id: "hero", visible: true, order: 1, title: "أكثر من 1000 دورة تدريبية متنوعة باللغة العربية", buttonText: "بحث", items: [
            { id: "dba", label: "الدكتوراه المهنية", href: "/DBA", icon: "GraduationCap", visible: true },
            { id: "mba", label: "الماجستير المهني", href: "/NEW-MBA", icon: "BookOpen", visible: true },
            { id: "diplomas", label: "الدبلومات", href: "/diplomas", icon: "BookText", visible: true },
            { id: "intl", label: "الشهادات الدولية", href: "/internationaldiplomas", icon: "Award", visible: true },
            { id: "courses", label: "الدورات التدريبية", href: "/courses", icon: "BookOpen", visible: true },
        ]
    },
    { id: "popular_courses", visible: true, order: 2, title: "الدورات الأكثر شيوعاً", buttonText: "اكتشف جميع الدورات", buttonLink: "/courses" },
    { id: "partners", visible: true, order: 3, title: "شركاء النجاح" },
    { id: "instructors", visible: true, order: 4, title: "تعرف على المحاضرين", buttonText: "تعرف على جميع المحاضرين", buttonLink: "/instructors" },
    { id: "categories", visible: true, order: 5, title: "تصفح جميع المجالات", description: "نقدم لك مجموعة شاملة من الدورات المتنوعة، التي تمكنك من اكتساب المهارة والخبرة المطلوبة في سوق العمل.", buttonText: "اكتشف جميع المجالات التدريبية", buttonLink: "/categories" },
    {
        id: "cta", visible: true, order: 6, title: "تعلم... تميز... إنجح!", description: "استمتع بمجموعة متنوعة من الخدمات التي تتيح لك تعزيز مهاراتك وتحقيق أهدافك المهنية بكفاءة.", buttonText: "تصفح جميع الدورات", buttonLink: "/courses", items: [
            { id: "meetings", label: "لقاءات و ندوات", icon: "Users", visible: true },
            { id: "summaries", label: "ملخصات كتب", icon: "BookHeart", visible: true },
            { id: "mini", label: "ملخصات مصغرة", icon: "Files", visible: true },
            { id: "templates", label: "نماذج عملية", icon: "Presentation", visible: true },
            { id: "success", label: "قصص نجاح", icon: "Award", visible: true },
            { id: "articles", label: "مقالات", icon: "BookOpen", visible: true },
        ]
    },
];

const defaultContactPage: ContactPageSettings = {
    title: "اتصل بنا",
    subtitle: "نحن هنا لمساعدتك والإجابة على استفساراتك. لا تتردد في التواصل معنا.",
    phones: ["+20 123 456 7890", "+20 987 654 3210"],
    emails: ["info@domain.com", "support@domain.com"],
    address: "المقر الرئيسي: 123 شارع التسعين، التجمع الخامس\nالقاهرة، جمهورية مصر العربية",
    workingHours: "الأحد - الخميس: 9:00 صباحاً - 5:00 مساءً\nالجمعة والسبت: مغلق",
    mapIframe: "",
};

const defaultTheme: ThemeContextType = {
    primaryColor: "#028040",
    secondaryColor: "#194685",
    logoUrl: null,
    siteName: "",
    headerBgColor: "#ffffff",
    headerTextColor: "#194685",
    footerBgColor: "#ffffff",
    footerTextColor: "#194685",
    footerDescription: "",
    copyrightText: "",
    navLinks: defaultNav,
    footerLinks: defaultFooterLinks,
    footerContact: defaultContact,
    homeSections: defaultHomeSections,
    contactPage: defaultContactPage,
    baseFontSize: "16px",
    headingFontSize: "2.25rem",
    showSiteNameWithLogo: false,
    siteNamePosition: 'right',
    logoHeight: "48px",
    logoBgColor: "transparent",
    siteNameFontSize: "1.5rem",
    showWhatsAppButton: true,
    whatsAppNumber: "201234567890",
    searchCategories: [],
    tapeEnabled: true,
    tapePrimaryColor: "#00833e",
    tapeSecondaryColor: "#121f3e",
    tapeSpeed: 30,
    tapeItems: ["تعليم البرمجة للأطفال", "مهارات التفكير", "اللغة الإنجليزية", "الذكاء الاصطناعي للأطفال", "التفكير الإبداعي", "تطوير الذات للأطفال", "مهارات اللغة", "الرياضيات الممتعة", "مهارات التواصل", "الاستكشاف الرقمي"],
    moduleCoursesEnabled: true,
    modulePackagesEnabled: true,
    moduleLevelsEnabled: true,
    liveProvider: 'zoom',
};

const ThemeContext = createContext<ThemeContextType>(defaultTheme);

export const useTheme = () => useContext(ThemeContext);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
    const [mounted, setMounted] = useState(false);
    const [settings, setSettings] = useState<ThemeContextType>(defaultTheme);

    useEffect(() => {
        setMounted(true);
        const loadTheme = async () => {
            const ps = await getPlatformSettings();
            if (ps) {
                const primary = ps.primary_color || "#028040";
                const secondary = ps.secondary_color || "#194685";
                const headerBg = ps.header_bg_color || "#ffffff";
                const headerText = ps.header_text_color || "#194685";
                const footerBg = ps.footer_bg_color || "#ffffff";
                const footerText = ps.footer_text_color || "#194685";
                const baseFont = ps.base_font_size || "16px";
                const headingFont = ps.heading_font_size || "2.25rem";
                const locoH = ps.logo_height || "48px";
                const logoBg = ps.logo_bg_color || "transparent";
                const siteNameFs = ps.site_name_font_size || "1.5rem";

                document.documentElement.style.setProperty('--primary', primary);
                document.documentElement.style.setProperty('--secondary', secondary);
                document.documentElement.style.setProperty('--header-bg', headerBg);
                document.documentElement.style.setProperty('--header-text', headerText);
                document.documentElement.style.setProperty('--footer-bg', footerBg);
                document.documentElement.style.setProperty('--footer-text', footerText);
                document.documentElement.style.setProperty('--base-font-size', baseFont);
                document.documentElement.style.setProperty('--heading-font-size', headingFont);
                document.documentElement.style.setProperty('--logo-height', locoH);
                document.documentElement.style.setProperty('--logo-bg', logoBg);
                document.documentElement.style.setProperty('--site-name-fs', siteNameFs);

                setSettings({
                    primaryColor: primary,
                    secondaryColor: secondary,
                    logoUrl: ps.logo_url || null,
                    siteName: ps.site_name || "",
                    headerBgColor: headerBg,
                    headerTextColor: headerText,
                    footerBgColor: footerBg,
                    footerTextColor: footerText,
                    footerDescription: ps.footer_description || defaultTheme.footerDescription,
                    copyrightText: ps.copyright_text || defaultTheme.copyrightText,
                    navLinks: (ps.nav_links && ps.nav_links.length > 0) ? ps.nav_links : defaultNav,
                    footerLinks: (ps.footer_links && ps.footer_links.length > 0) ? ps.footer_links : defaultFooterLinks,
                    footerContact: ps.footer_contact || defaultContact,
                    homeSections: (ps.home_sections && ps.home_sections.length > 0) ? ps.home_sections : defaultHomeSections,
                    contactPage: ps.contact_page_settings || defaultContactPage,
                    baseFontSize: baseFont,
                    headingFontSize: headingFont,
                    showSiteNameWithLogo: ps.show_site_name_with_logo || false,
                    siteNamePosition: ps.site_name_position || 'right',
                    logoHeight: locoH,
                    logoBgColor: logoBg,
                    siteNameFontSize: siteNameFs,
                    showWhatsAppButton: ps.show_whatsapp_button !== undefined ? ps.show_whatsapp_button : true,
                    whatsAppNumber: ps.whatsapp_number || "201234567890",
                    searchCategories: ps.search_categories || [],
                    tapeEnabled: ps.tape_enabled !== undefined ? ps.tape_enabled : true,
                    tapePrimaryColor: ps.tape_primary_color || "#00833e",
                    tapeSecondaryColor: ps.tape_secondary_color || "#121f3e",
                    tapeSpeed: ps.tape_speed || 30,
                    tapeItems: ps.tape_items || ["تعليم البرمجة للأطفال", "مهارات التفكير", "اللغة الإنجليزية", "الذكاء الاصطناعي للأطفال", "التفكير الإبداعي", "تطوير الذات للأطفال", "مهارات اللغة", "الرياضيات الممتعة", "مهارات التواصل", "الاستكشاف الرقمي"],
                    moduleCoursesEnabled: ps.module_courses_enabled !== false,
                    modulePackagesEnabled: ps.module_packages_enabled !== false,
                    moduleLevelsEnabled: ps.module_levels_enabled !== false,
                    liveProvider: ps.live_provider || 'zoom',
                });
            }
        }
        loadTheme();
    }, []);

    if (!mounted) {
        return <div className="min-h-screen bg-gray-50">{children}</div>;
    }

    return (
        <ThemeContext.Provider value={settings}>
            <div className="min-h-screen transition-colors duration-300 antialiased bg-gray-50 text-gray-900">
                {children}
            </div>
        </ThemeContext.Provider>
    )
}
