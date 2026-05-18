"use client";

import { Printer } from "lucide-react";

export default function PrintCertificateButton() {
    return (
        <button
            onClick={() => window.print()}
            className="flex items-center gap-3 bg-white text-[#194685] border-2 border-[#194685] px-8 py-3 rounded-xl font-bold hover:bg-blue-50 transition-all shadow-lg"
        >
            <Printer className="w-5 h-5" />
            طباعة الشهادة
        </button>
    );
}
