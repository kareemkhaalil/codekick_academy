

import { Award, CheckCircle2, Globe, ShieldCheck } from "lucide-react";

import { getPlatformSettings } from "@/lib/api";

export default async function AccreditationPage() {
    const settings = await getPlatformSettings();
    const siteName = settings?.site_name || "LMS Platform";
    return (
        <div className="flex flex-col min-h-screen bg-[#f8fbff] font-sans" dir="rtl">
            {/* Header Banner */}
            <div className="bg-[#194685] text-white py-16 text-center relative overflow-hidden">
                <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
                <div className="relative z-10 container mx-auto px-4">
                    <h1 className="text-4xl md:text-5xl font-black mb-4">اعتماداتنا وشهاداتنا</h1>
                    <p className="text-xl text-blue-200 max-w-2xl mx-auto">
                        نفخر في {siteName} بشراكاتنا الأكاديمية واعتماداتنا من كبرى المؤسسات التعليمية الدولية.
                    </p>
                </div>
            </div>

            <div className="container mx-auto px-4 xl:px-8 max-w-7xl py-12 md:py-20 lg:py-24">

                {/* Introduction */}
                <div className="text-center max-w-3xl mx-auto mb-16">
                    <div className="inline-flex items-center justify-center w-20 h-20 bg-blue-50 text-[var(--primary)] rounded-full mb-6">
                        <ShieldCheck className="w-10 h-10" />
                    </div>
                    <h2 className="text-3xl font-black text-[#194685] mb-6">جودة تعليمية معتمدة عالمياً</h2>
                    <p className="text-xl text-gray-600 font-semibold leading-relaxed">
                        تلتزم {siteName} بتقديم أعلى معايير الجودة في التدريب والتعليم المهني. تمصميم برامجنا لتتوافق مع متطلبات سوق العمل المحلي والدولي، وهي معتمدة من نخبة من أرقى الجامعات ومعاهد التدريب في العالم.
                    </p>
                </div>

                {/* Accreditation Grid */}
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-20">

                    {/* Card 1 */}
                    <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-lg transition-shadow">
                        <div className="h-24 flex items-center mb-6">
                            <img src="https://images.unsplash.com/photo-1599305445671-ac291c95aaa9?w=300&h=100&fit=crop" alt="University Logo" className="max-h-full object-contain filter grayscale hover:grayscale-0 transition-all cursor-pointer" />
                        </div>
                        <h3 className="text-xl font-black text-[#194685] mb-3">جامعة ستانفورد للتدريب التنفيذي</h3>
                        <p className="text-gray-600 font-semibold text-sm leading-relaxed mb-4">
                            تم اعتماد دبلومات الإدارة المتقدمة وبرامج القيادة الخاصة بنا من قبل برامج التدريب التنفيذي في جامعة ستانفورد المرموقة.
                        </p>
                        <div className="flex items-center gap-2 text-[var(--primary)] font-bold text-sm mt-auto">
                            <CheckCircle2 className="w-4 h-4" /> معتمد منذ 2018
                        </div>
                    </div>

                    {/* Card 2 */}
                    <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-lg transition-shadow">
                        <div className="h-24 flex items-center mb-6">
                            <div className="text-4xl font-black text-gray-800">ISO 9001:2015</div>
                        </div>
                        <h3 className="text-xl font-black text-[#194685] mb-3">شهادة الآيزو العالمية للجودة</h3>
                        <p className="text-gray-600 font-semibold text-sm leading-relaxed mb-4">
                            الأكاديمية حاصلة على شهادة ISO 9001 في نظام إدارة الجودة للمؤسسات التعلية والتدريبية المستمرة.
                        </p>
                        <div className="flex items-center gap-2 text-[var(--primary)] font-bold text-sm mt-auto">
                            <CheckCircle2 className="w-4 h-4" /> تم التجديد 2023
                        </div>
                    </div>

                    {/* Card 3 */}
                    <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-lg transition-shadow">
                        <div className="h-24 flex items-center mb-6">
                            <img src="https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=300&h=100&fit=crop" alt="Institute Logo" className="max-h-full object-contain filter grayscale hover:grayscale-0 transition-all cursor-pointer" />
                        </div>
                        <h3 className="text-xl font-black text-[#194685] mb-3">المعهد البريطاني للإدارة (CMI)</h3>
                        <p className="text-gray-600 font-semibold text-sm leading-relaxed mb-4">
                            شهاداتنا المهنية في مجال الموارد البشرية وإدارة المشاريع معترف بها من ق&apos;بل المعهد البريطاني المعتمد للإدارة.
                        </p>
                        <div className="flex items-center gap-2 text-[var(--primary)] font-bold text-sm mt-auto">
                            <CheckCircle2 className="w-4 h-4" /> اعتماد دولي مباشر
                        </div>
                    </div>

                    {/* Card 4 */}
                    <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-lg transition-shadow">
                        <div className="h-24 flex items-center mb-6">
                            <div className="text-3xl font-black text-[#194685] flex items-center gap-2"><Globe className="w-8 h-8 text-[var(--primary)]" /> AACSB Alliance</div>
                        </div>
                        <h3 className="text-xl font-black text-[#194685] mb-3">تحالف كليات إدارة الأعمال الكبرى</h3>
                        <p className="text-gray-600 font-semibold text-sm leading-relaxed mb-4">
                            الأكاديمية عضو مشارك في تحالف AACSB العالمي لضمان جودة مناهجنا في إدارة الأعمال والماجستير المهني.
                        </p>
                        <div className="flex items-center gap-2 text-[var(--primary)] font-bold text-sm mt-auto">
                            <CheckCircle2 className="w-4 h-4" /> عضوية ذهبية
                        </div>
                    </div>
                    {/* Card 5 */}
                    <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-lg transition-shadow">
                        <div className="h-24 flex items-center mb-6">
                            <div className="w-16 h-16 bg-blue-100 text-[#194685] rounded-full flex items-center justify-center font-black text-xl">PMI</div>
                        </div>
                        <h3 className="text-xl font-black text-[#194685] mb-3">معهد إدارة المشاريع (PMI)</h3>
                        <p className="text-gray-600 font-semibold text-sm leading-relaxed mb-4">
                            دورات إدارة المشاريع لدينا تؤهل الطلاب للتقدم لاختبارات PMP الدولية ومعتمدة كوحدات تطوير مهني (PDUs).
                        </p>
                        <div className="flex items-center gap-2 text-[var(--primary)] font-bold text-sm mt-auto">
                            <CheckCircle2 className="w-4 h-4" /> شريك تدريب معتمد
                        </div>
                    </div>

                    {/* Card 6 */}
                    <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-lg transition-shadow flex flex-col items-center justify-center text-center bg-gradient-to-br from-[#194685] text-white to-[var(--primary)] border-none">
                        <Award className="w-16 h-16 mb-4 opacity-80" />
                        <h3 className="text-2xl font-black mb-3">وأكثر من 20 جهة دولية أخرى</h3>
                        <p className="text-blue-100 font-semibold text-sm leading-relaxed">
                            تواصل معنا لمعرفة الاعتمادات الخاصة بكل دبلوم أو شهادة على حدة.
                        </p>
                    </div>

                </div>
            </div>
        </div>
    );
}
