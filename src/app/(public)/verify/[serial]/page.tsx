import { getCertificateBySerial } from "@/lib/certificates_api";
import { getPlatformSettings } from "@/lib/api";
import { getEmbedUrl, getMediaUrl } from "@/lib/utils";
import { XCircle, Award, ShieldCheck, ExternalLink, Download } from "lucide-react";
import Link from "next/link";
import PrintCertificateButton from "@/components/PrintCertificateButton";

export const dynamic = 'force-dynamic';

export default async function VerifyCertificatePage({ params }: { params: Promise<{ serial: string }> }) {
    const { serial } = await params;
    const [certificate, settings] = await Promise.all([
        getCertificateBySerial(serial),
        getPlatformSettings()
    ]);

    if (!certificate) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-[#f8fbff]" dir="rtl">
                <div className="bg-white p-8 rounded-3xl shadow-xl border border-red-100 text-center max-w-md w-full">
                    <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6">
                        <XCircle className="w-12 h-12 text-red-500" />
                    </div>
                    <h1 className="text-2xl font-black text-gray-900 mb-2">شهادة غير صالحة</h1>
                    <p className="text-gray-500 mb-8">عذراً، لم نتمكن من العثور على شهادة بهذا الرقم التسلسلي. يرجى التأكد من صحة الرابط.</p>
                    <Link href="/" className="inline-block bg-[#194685] text-white px-8 py-3 rounded-xl font-bold hover:shadow-lg transition-all">
                        العودة للرئيسية
                    </Link>
                </div>
            </div>
        );
    }

    const textColor = settings?.certificate_text_color || "#194685";
    const globalTemplateUrl = settings?.certificate_template_url || null;
    const logoUrl = settings?.certificate_logo_url || null;
    const watermarkUrl = settings?.certificate_watermark_url || null;
    const config = settings?.certificate_config;

    // Determine the background: local override or global template
    let templateBgUrl = globalTemplateUrl;
    let isStandalone = false;

    if (certificate.custom_url) {
        const url = certificate.custom_url.toLowerCase();
        const isImage = url.match(/\.(jpeg|jpg|gif|png|webp|bmp)$/) ||
            (url.includes('drive.google.com') && !url.includes('/file/d/')); // thumbnails are drive.google.com/thumbnail

        // If it's a Drive link specifically, we can usually thumbnail it
        if (url.includes('drive.google.com')) {
            templateBgUrl = certificate.custom_url; // getMediaUrl will handle thumbnailing
        } else if (isImage) {
            templateBgUrl = certificate.custom_url;
        } else {
            isStandalone = true;
        }
    }

    // If there is a manual custom URL uploaded that is NOT an image (e.g. PDF)
    if (isStandalone && certificate.custom_url) {
        const embedUrl = getEmbedUrl(certificate.custom_url);
        return (
            <div className="min-h-screen bg-[#f0f4f8] py-12 px-4 flex flex-col items-center" dir="rtl">
                <div className="mb-8 flex items-center gap-3 bg-white px-6 py-3 rounded-full shadow-md border border-green-100 animate-bounce">
                    <ShieldCheck className="w-6 h-6 text-green-500" />
                    <span className="font-bold text-green-600">شهادة معتمدة وموثقة</span>
                </div>

                <div className="w-full max-w-5xl bg-white rounded-2xl shadow-xl overflow-hidden flex flex-col items-center">
                    <iframe
                        src={embedUrl}
                        className="w-full aspect-[1.414/1] border-none"
                        allow="autoplay"
                    ></iframe>
                    <div className="p-6 bg-gray-50 w-full border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className="text-right">
                            <h2 className="font-bold text-gray-900">{certificate.user?.full_name}</h2>
                            <p className="text-sm text-gray-500">{certificate.course?.title}</p>
                            <p className="text-xs text-gray-400 mt-1">السريال: <span className="font-mono text-blue-600">{certificate.serial_number}</span></p>
                        </div>
                        <Link
                            href={certificate.custom_url}
                            target="_blank"
                            className="flex items-center gap-2 bg-blue-600 text-white px-6 py-2.5 rounded-xl font-bold hover:bg-blue-700 transition"
                        >
                            <Download className="w-4 h-4" />
                            فتح / تحميل الشهادة
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    // Default System Generated Template
    return (
        <div className="min-h-screen bg-[#f0f4f8] py-12 px-4 flex flex-col items-center" dir="rtl">
            {/* Verification Badge */}
            <div className="mb-8 flex items-center gap-3 bg-white px-6 py-3 rounded-full shadow-md border border-green-100 animate-bounce no-print">
                <ShieldCheck className="w-6 h-6 text-green-500" />
                <span className="font-bold text-green-600">شهادة معتمدة وموثقة</span>
            </div>

            {/* Certificate Container (Scalable for Print) */}
            <div id="certificate-content"
                className={`relative bg-white w-full max-w-[1000px] aspect-[1.414/1] shadow-2xl rounded-sm overflow-hidden text-center ${!templateBgUrl ? 'border-[15px] border-double border-[#194685]' : ''}`}
            >
                {templateBgUrl && (
                    <img
                        src={getMediaUrl(templateBgUrl)}
                        alt="Template Background"
                        className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none"
                    />
                )}
                {!templateBgUrl && (
                    <>
                        <div className="absolute top-0 left-0 w-32 h-32 border-t-[10px] border-l-[10px] border-gold-400 opacity-20" />
                        <div className="absolute bottom-0 right-0 w-32 h-32 border-b-[10px] border-r-[10px] border-gold-400 opacity-20" />
                        <div className="absolute inset-0 opacity-[0.03] pointer-events-none select-none flex items-center justify-center">
                            <Award className="w-[80%] h-[80%]" />
                        </div>
                    </>
                )}

                {/* Content Overlay */}
                <div className="absolute inset-0 z-10 w-full h-full pointer-events-none select-none overflow-hidden">

                    {/* Watermark */}
                    {config?.watermark?.visible !== false && watermarkUrl && (
                        <img
                            src={getMediaUrl(watermarkUrl)}
                            alt="Watermark"
                            className="absolute pointer-events-none"
                            style={{
                                top: config?.watermark?.top || "50%",
                                left: config?.watermark?.left || "50%",
                                width: config?.watermark?.width || "400px",
                                opacity: config?.watermark?.opacity || "0.1",
                                transform: 'translate(-50%, -50%)',
                                zIndex: 5
                            }}
                        />
                    )}

                    {/* Student Name */}
                    {config?.name?.visible !== false && (
                        <h1
                            className="absolute font-black font-serif"
                            style={{
                                top: config?.name?.top || "45%",
                                left: config?.name?.left || "50%",
                                fontSize: config?.name?.fontSize || "56px",
                                color: config?.name?.color || textColor,
                                transform: "translate(-50%, -50%)",
                                textAlign: config?.name?.textAlign || "center",
                                width: "80%",
                                fontWeight: config?.name?.fontWeight || "900",
                                zIndex: 10
                            }}
                        >
                            {certificate.user?.full_name}
                        </h1>
                    )}

                    {/* Course Title */}
                    {config?.course?.visible !== false && (
                        <div
                            className="absolute font-bold"
                            style={{
                                top: config?.course?.top || "62%",
                                left: config?.course?.left || "50%",
                                fontSize: config?.course?.fontSize || "28px",
                                color: config?.course?.color || textColor,
                                transform: "translate(-50%, -50%)",
                                textAlign: config?.course?.textAlign || "center",
                                width: "80%",
                                fontWeight: config?.course?.fontWeight || "700",
                                zIndex: 10
                            }}
                        >
                            {certificate.course?.title}
                        </div>
                    )}

                    {/* Serial Number */}
                    {config?.serial?.visible !== false && (
                        <div
                            className="absolute font-mono"
                            style={{
                                top: config?.serial?.top || "85%",
                                left: config?.serial?.left || "20%",
                                fontSize: config?.serial?.fontSize || "14px",
                                color: config?.serial?.color || textColor,
                                transform: "translate(-50%, -50%)",
                                fontWeight: config?.serial?.fontWeight || "700",
                                zIndex: 10
                            }}
                        >
                            {certificate.serial_number}
                        </div>
                    )}

                    {/* Issue Date */}
                    {config?.date?.visible !== false && (
                        <div
                            className="absolute font-bold"
                            style={{
                                top: config?.date?.top || "85%",
                                left: config?.date?.left || "80%",
                                fontSize: config?.date?.fontSize || "14px",
                                color: config?.date?.color || textColor,
                                transform: "translate(-50%, -50%)",
                                fontWeight: config?.date?.fontWeight || "700",
                                zIndex: 10
                            }}
                        >
                            {new Date(certificate.issued_at).toLocaleDateString("ar-EG")}
                        </div>
                    )}

                    {/* Logo */}
                    {config?.logo?.visible !== false && logoUrl && (
                        <img
                            src={getMediaUrl(logoUrl)}
                            alt="Logo"
                            className="absolute"
                            style={{
                                top: config?.logo?.top || "15%",
                                left: config?.logo?.left || "50%",
                                width: config?.logo?.width || "120px",
                                opacity: config?.logo?.opacity || "1",
                                transform: 'translate(-50%, -50%)',
                                zIndex: 11
                            }}
                        />
                    )}

                    {/* Default Decorations (only if no template) */}
                    {!templateBgUrl && (
                        <div className="absolute top-20 left-1/2 -translate-x-1/2 flex flex-col items-center">
                            <Award className="w-20 h-20 text-[#194685] mb-4" />
                            <h2 className="text-3xl font-serif text-[#194685] tracking-[10px] uppercase">Certificate</h2>
                            <div className="w-48 h-1 bg-gold-400 mt-2" style={{ backgroundColor: '#D4AF37' }} />
                        </div>
                    )}
                </div>
            </div>

            {/* Actions Bar */}
            <div className="mt-12 flex flex-wrap justify-center gap-4 no-print">
                <PrintCertificateButton />
                <div className="text-center">
                    <p className="text-sm text-gray-500 mb-2 mt-4">يمكنك التحقق من صحة هذه الشهادة دائماً عبر مسح الـ QR أو زيارة رابط التحقق.</p>
                </div>
            </div>

            <style dangerouslySetInnerHTML={{
                __html: `
                @media print {
                    @page {
                        size: A4 landscape;
                        margin: 0;
                    }
                    html, body {
                        height: 100%;
                        margin: 0 !important;
                        padding: 0 !important;
                        overflow: hidden;
                    }
                    body {
                        visibility: hidden;
                        -webkit-print-color-adjust: exact !important;
                        print-color-adjust: exact !important;
                    }
                    #certificate-content {
                        visibility: visible;
                        position: absolute;
                        top: 0;
                        left: 0;
                        width: 297mm;
                        height: 210mm;
                        max-width: none !important;
                        margin: 0 !important;
                        padding: 0 !important;
                        box-shadow: none !important;
                        border: none !important;
                        z-index: 9999;
                        border-radius: 0 !important;
                    }
                    #certificate-content * {
                        visibility: visible;
                    }
                    .no-print { display: none !important; }
                }
            `}} />
        </div>
    );
}
