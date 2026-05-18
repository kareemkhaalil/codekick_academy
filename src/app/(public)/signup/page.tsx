"use client";

import { useState, useActionState } from "react";
import { useFormStatus } from "react-dom";
import { signup } from "@/app/actions/auth";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Mail, Lock, User as UserIcon, AlertCircle } from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";
import { getMediaUrl } from "@/lib/utils";

function RedirectField() {
    const searchParams = useSearchParams();
    const redirectUrl = searchParams.get("redirect");
    return redirectUrl ? <input type="hidden" name="redirect" value={redirectUrl} /> : null;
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
            {pending ? "جاري إنشاء الحساب..." : "إنشاء حساب"}
        </button>
    );
}

export default function SignupPage() {
    const [state, formAction] = useActionState(signup, null);
    const { logoUrl, siteName } = useTheme();
    const [role, setRole] = useState<"student" | "instructor">("student");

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
                    إنشاء حساب جديد
                </h2>
                <p className="mt-2 text-center text-sm text-gray-600 font-semibold">
                    لديك حساب بالفعل؟{" "}
                    <Link href="/login" className="font-bold text-[var(--primary)] hover:underline">
                        تسجيل الدخول
                    </Link>
                </p>
            </div>

            <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4">
                <div className="bg-white py-10 px-6 sm:px-10 shadow-lg border border-gray-100 rounded-xl">
                    <form action={formAction} className="space-y-6">

                        {/* Role Selector Tabs */}
                        <div className="flex bg-gray-100 p-1 rounded-lg mb-6">
                            <button
                                type="button"
                                onClick={() => setRole("student")}
                                className={`flex-1 py-2 text-sm font-bold rounded-md transition-all ${role === "student" ? "bg-white shadow text-[#194685]" : "text-gray-500 hover:text-gray-700"}`}
                            >
                                طالب
                            </button>
                            <button
                                type="button"
                                onClick={() => setRole("instructor")}
                                className={`flex-1 py-2 text-sm font-bold rounded-md transition-all ${role === "instructor" ? "bg-white shadow text-[#194685]" : "text-gray-500 hover:text-gray-700"}`}
                            >
                                محاضر
                            </button>
                        </div>
                        <input type="hidden" name="role" value={role} />

                        {state?.error && (
                            <div className="bg-red-50 border-r-4 border-red-500 p-4 rounded mb-6 flex items-start gap-3 text-red-700">
                                <AlertCircle className="w-5 h-5 shrink-0" />
                                <p className="text-sm font-semibold">{state.error}</p>
                            </div>
                        )}

                        <Suspense fallback={null}>
                            <RedirectField />
                        </Suspense>

                        <div>
                            <label htmlFor="name" className="block text-sm font-bold text-gray-700 mb-2">
                                الاسم بالكامل
                            </label>
                            <div className="relative rounded-md shadow-sm">
                                <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                                    <UserIcon className="h-5 w-5 text-gray-400" aria-hidden="true" />
                                </div>
                                <input
                                    id="name"
                                    name="name"
                                    type="text"
                                    required
                                    className="w-full pl-3 pr-10 py-3 border border-gray-300 rounded focus:ring-1 focus:ring-[var(--primary)] focus:border-[var(--primary)] text-sm font-semibold text-gray-900 placeholder-gray-400"
                                    placeholder="محمد أحمد..."
                                />
                            </div>
                        </div>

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
                            <label htmlFor="password" className="block text-sm font-bold text-gray-700 mb-2">
                                كلمة المرور
                            </label>
                            <div className="relative rounded-md shadow-sm">
                                <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                                    <Lock className="h-5 w-5 text-gray-400" aria-hidden="true" />
                                </div>
                                <input
                                    id="password"
                                    name="password"
                                    type="password"
                                    autoComplete="new-password"
                                    required
                                    className="w-full pl-3 pr-10 py-3 border border-gray-300 rounded focus:ring-1 focus:ring-[var(--primary)] focus:border-[var(--primary)] text-sm font-semibold text-gray-900 placeholder-gray-400"
                                    placeholder="••••••••"
                                    dir="ltr"
                                />
                            </div>
                        </div>

                        <div>
                            <SubmitButton />
                        </div>

                    </form>
                </div>
            </div>
        </div>
    );
}
