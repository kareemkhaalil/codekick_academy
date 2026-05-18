import { ThemeProvider } from "@/components/ThemeProvider";
import type { Metadata } from "next";
import { Tajawal, Cairo } from "next/font/google";
import { Toaster } from "react-hot-toast";
import "./globals.css";

const tajawal = Tajawal({
  subsets: ["arabic", "latin"],
  weight: ["200", "300", "400", "500", "700", "800", "900"],
  variable: "--font-tajawal",
});

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["200", "300", "400", "500", "600", "700", "800", "900"],
  variable: "--font-cairo",
});

import { getPlatformSettings } from "@/lib/api";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getPlatformSettings();
  const siteName = settings?.site_name || "LMS Platform";
  const desc = settings?.footer_description || "منصة تعليمية رائدة";

  return {
    title: `${siteName} | منصة تعليمية`,
    description: desc,
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <body className={`${tajawal.variable} ${cairo.variable} font-tajawal`} style={{ fontFamily: 'var(--font-tajawal), sans-serif' }}>
        <ThemeProvider>
          {children}
          <Toaster position="top-center" />
        </ThemeProvider>
      </body>
    </html>
  );
}
