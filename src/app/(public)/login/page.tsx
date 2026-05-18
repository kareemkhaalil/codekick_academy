"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { login } from "@/app/actions/auth";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Mail, Lock, AlertCircle } from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";
import { getMediaUrl } from "@/lib/utils";

function RedirectField() {
    const searchParams = useSearchParams();
    const redirectUrl = searchParams.get("redirect");
    return redirectUrl ? <input type="hidden" name="redirect" value={redirectUrl} /> : null;
}

function MessageDisplay() {
    const searchParams = useSearchParams();
    const message = searchParams.get("message");
    if (!message) return null;

    return (
        <div className="bg-green-50 border-r-4 border-green-500 p-4 rounded mb-6 flex items-start gap-3 text-green-700">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <p className="text-sm font-semibold">{message}</p>
        </div>
    );
}

function SubmitButton() {
    const { pending } = useFormStatus();

    return (
        <button
            type="submit"
            disabled={pending}
            className="w-full text-white py-3.5 rounded font-bold text-lg hover:opacity-90 transition-opacity shadow-md disabled:opacity-50 mt-4"
            style={{ backgroundColor: "var(--primary, #028040)" }}
        >
            {pending ? "جاري تسجيل الدخول..." : "تسجيل الدخول"}
        </button>
    );
}

export default function LoginPage() {
    const [state, formAction] = useActionState(login, null);
    const { logoUrl, siteName } = useTheme();

    return (
        <div className="min-h-screen bg-[#f8fbff] flex flex-col justify-center py-12 sm:px-6 lg:px-8" dir="rtl">
            <div className="sm:mx-auto sm:w-full sm:max-w-md">
                <Link href="/" className="flex justify-center mb-6">
                    {logoUrl ? (
                        <img src={getMediaUrl(logoUrl)} alt="Logo" className="h-16 object-contain" />
                    ) : (
                        <div className="text-4xl font-black text-[#194685]">
                            {siteName}
                        </div>
                    )}
                </Link>
                <h2 className="mt-2 text-center text-3xl font-extrabold text-[#194685]">
                    تسجيل الدخول لحسابك
                </h2>
                <p className="mt-2 text-center text-sm text-gray-600 font-semibold">
                    أو{" "}
                    <Link href="/signup" className="font-bold text-[var(--primary)] hover:underline">
                        إنشاء حساب جديد
                    </Link>
                </p>
            </div>

            <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4">
                <div className="bg-white py-10 px-6 sm:px-10 shadow-lg border border-gray-100 rounded-xl">
                    <form action={formAction} className="space-y-6">

                        {state?.error && (
                            <div className="bg-red-50 border-r-4 border-red-500 p-4 rounded mb-6 flex items-start gap-3 text-red-700">
                                <AlertCircle className="w-5 h-5 shrink-0" />
                                <p className="text-sm font-semibold">{state.error}</p>
                            </div>
                        )}

                        <Suspense fallback={null}>
                            <RedirectField />
                            <MessageDisplay />
                        </Suspense>

                        <div>
                            <label htmlFor="email" className="block text-sm font-bold text-gray-700 mb-2">
                                البريد الإلكتروني
                            </label>
                            <div className="relative rounded-md shadow-sm">
                                <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                                    <Mail className="h-5 w-5 text-gray-400" aria-hidden="true" />
                                </div>
                                <input
                                    id="email"
                                    name="email"
                                    type="email"
                                    autoComplete="email"
                                    required
                                    className="w-full pl-3 pr-10 py-3 border border-gray-300 rounded focus:ring-1 focus:ring-[var(--primary)] focus:border-[var(--primary)] text-sm font-semibold text-gray-900 placeholder-gray-400"
                                    placeholder="name@example.com"
                                    dir="ltr"
                                />
                            </div>
                        </div>

                        <div>
                            <div className="flex items-center justify-between mb-2">
                                <label htmlFor="password" className="block text-sm font-bold text-gray-700">
                                    كلمة المرور
                                </label>
                                <Link href="/forgot-password" className="text-sm font-bold text-[var(--primary)] hover:underline">
                                    نسيت كلمة المرور؟
                                </Link>
                            </div>
                            <div className="relative rounded-md shadow-sm">
                                <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                                    <Lock className="h-5 w-5 text-gray-400" aria-hidden="true" />
                                </div>
                                <input
                                    id="password"
                                    name="password"
                                    type="password"
                                    autoComplete="current-password"
                                    required
                                    className="w-full pl-3 pr-10 py-3 border border-gray-300 rounded focus:ring-1 focus:ring-[var(--primary)] focus:border-[var(--primary)] text-sm font-semibold text-gray-900 placeholder-gray-400"
                                    placeholder="••••••••"
                                    dir="ltr"
                                />
                            </div>
                        </div>

                        <div className="flex items-center">
                            <input
                                id="remember-me"
                                name="remember-me"
                                type="checkbox"
                                className="h-4 w-4 text-[var(--primary)] focus:ring-[var(--primary)] border-gray-300 rounded cursor-pointer"
                            />
                            <label htmlFor="remember-me" className="mr-2 block text-sm font-semibold text-gray-900 cursor-pointer">
                                تذكرني
                            </label>
                        </div>

                        <div>
                            <SubmitButton />
                        </div>

                    </form>

                    <div className="mt-8 pt-6 border-t border-gray-100 flex items-center justify-center gap-2">
                        <span className="text-gray-500 font-semibold text-sm">ليس لديك حساب؟</span>
                        <button className="w-full max-w-[150px] border-2 border-[#194685] text-[#194685] font-bold py-2 rounded text-sm hover:bg-gray-50 transition-colors">
                            سجل الآن
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
