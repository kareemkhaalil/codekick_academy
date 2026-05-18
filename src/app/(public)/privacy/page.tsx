import { getPlatformSettings, getPageBySlug } from "@/lib/api";

export default async function PrivacyPage() {
    const settings = await getPlatformSettings();
    const siteName = settings?.site_name || "LMS Platform";

    // Fetch dynamic content
    const pageData = await getPageBySlug("privacy");
    const content = pageData?.content || `
        <div class="text-center py-12">
            <h2 class="text-2xl font-bold text-gray-500">جاري إعداد محتوى الصفحة...</h2>
        </div>
    `;

    return (
        <div className="flex flex-col min-h-screen bg-[#f8fbff] font-sans" dir="rtl">
            {/* Header Banner */}
            <div className="bg-[#194685] text-white py-16 text-center relative overflow-hidden">
                <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
                <div className="relative z-10 container mx-auto px-4">
                    <h1 className="text-4xl md:text-5xl font-black mb-4">{pageData?.title || 'سياسة الخصوصية'}</h1>
                    <p className="text-xl text-blue-200 max-w-2xl mx-auto">
                        {pageData?.meta_description || `تعرف على كيفية جمعنا واحتفاظنا ببياناتك على ${siteName}.`}
                    </p>
                </div>
            </div>

            <div className="container mx-auto px-4 xl:px-8 max-w-4xl py-12 md:py-20">
                <div className="bg-white rounded-2xl shadow-sm border p-8 md:p-12">
                    <div
                        className="prose prose-lg max-w-none prose-headings:text-[#194685] prose-headings:font-black prose-p:text-gray-600 prose-p:font-semibold prose-a:text-[var(--primary)] hover:prose-a:text-green-700 prose-ul:font-semibold prose-li:text-gray-700"
                        dangerouslySetInnerHTML={{ __html: content }}
                    />
                </div>
            </div>
        </div>
    );
}
