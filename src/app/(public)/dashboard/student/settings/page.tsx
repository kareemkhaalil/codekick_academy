"use client";

import { useState, useEffect } from "react";
import StudentLayout from "@/components/dashboard/StudentLayout";
import { 
    User, 
    Mail, 
    Shield, 
    Smartphone, 
    Camera,
    Save,
    Loader2,
    Lock
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { getProfile, upsertProfile } from "@/lib/api";
import { getMediaUrl } from "@/lib/utils";
import { toast } from "react-hot-toast";
import { motion } from "framer-motion";

export default function SettingsPage() {
    const [profile, setProfile] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    
    // Form State
    const [fullName, setFullName] = useState("");
    const [phone, setPhone] = useState("");
    
    const supabase = createClient();

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
            const prof = await getProfile(user.id);
            setProfile(prof);
            setFullName(prof?.full_name || "");
            setPhone(prof?.phone || "");
        }
        setLoading(false);
    };

    const handleSave = async () => {
        if (!profile?.id) return;
        setSaving(true);
        try {
            await upsertProfile({
                id: profile.id,
                full_name: fullName,
                phone: phone
            });
            toast.success("تم تحديث البيانات بنجاح");
        } catch (err) {
            toast.error("فشل تحديث البيانات");
        } finally {
            setSaving(false);
        }
    };

    if (loading) return (
        <div className="flex h-screen items-center justify-center bg-demi-bg">
            <Loader2 className="w-10 h-10 animate-spin text-demi-primary" />
        </div>
    );

    return (
        <StudentLayout>
            <div className="max-w-4xl mx-auto space-y-10">
                {/* ── Header ── */}
                <div>
                    <h1 className="text-3xl font-black text-demi-secondary tracking-tight">إعدادات الحساب</h1>
                    <p className="text-demi-text-muted font-bold mt-1 text-sm">تحكم في بياناتك الشخصية وإعدادات الخصوصية.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                    
                    {/* ── Left side: Profile Card ── */}
                    <div className="space-y-6">
                        <div className="bg-white rounded-[40px] p-8 border border-demi-border/50 shadow-sm text-center relative overflow-hidden">
                            <div className="absolute top-0 left-0 w-full h-24 bg-demi-primary-soft -z-0" />
                            <div className="relative z-10">
                                <div className="w-32 h-32 rounded-[40px] bg-white border-8 border-white shadow-xl mx-auto mb-6 overflow-hidden relative group">
                                    {profile?.avatar_url ? (
                                        <img src={getMediaUrl(profile.avatar_url)} alt="" className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="w-full h-full bg-demi-primary flex items-center justify-center text-white text-4xl font-black">
                                            {fullName.charAt(0) || "؟"}
                                        </div>
                                    )}
                                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer">
                                        <Camera className="w-6 h-6 text-white" />
                                    </div>
                                </div>
                                <h3 className="text-xl font-black text-demi-secondary">{fullName}</h3>
                                <p className="text-xs font-bold text-demi-text-muted mt-1 underline">طـالب في كود كيـك</p>
                            </div>
                            
                            <div className="mt-8 pt-6 border-t border-demi-border/50 grid grid-cols-2 gap-4">
                                <div>
                                    <p className="text-[10px] text-demi-text-muted font-black uppercase mb-1">الرتبة</p>
                                    <p className="text-xs font-black text-demi-primary">محترف 💎</p>
                                </div>
                                <div>
                                    <p className="text-[10px] text-demi-text-muted font-black uppercase mb-1">النقاط</p>
                                    <p className="text-xs font-black text-demi-primary">1,250 ⚡</p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-demi-secondary rounded-[32px] p-8 text-white relative overflow-hidden group">
                           <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-white/5 rounded-full scale-0 group-hover:scale-100 transition-transform duration-500" />
                           <Shield className="w-10 h-10 mb-4 opacity-20" />
                           <h4 className="font-black text-lg mb-2">أمان الحساب</h4>
                           <p className="text-white/60 text-xs font-bold mb-6">احرص دائماً على تغيير كلمة المرور بشكل دوري لضمان حماية كورسـاتك.</p>
                           <button className="w-full py-3 bg-white/10 hover:bg-white/20 transition-all rounded-xl text-xs font-black flex items-center justify-center gap-2">
                               <Lock className="w-4 h-4" />
                               تغيير كلمة المرور
                           </button>
                        </div>
                    </div>

                    {/* ── Right side: Settings Form ── */}
                    <div className="md:col-span-2 space-y-6">
                        <div className="bg-white rounded-[40px] p-10 border border-demi-border/50 shadow-sm space-y-10">
                            
                            {/* Personal Info Section */}
                            <section className="space-y-6">
                                <div className="flex items-center gap-3 mb-2">
                                    <div className="w-10 h-10 rounded-xl bg-demi-bg flex items-center justify-center text-demi-secondary">
                                        <User className="w-5 h-5" />
                                    </div>
                                    <h2 className="text-xl font-black text-demi-secondary">البيانات الشخصية</h2>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-[10px] text-demi-text-muted font-black uppercase tracking-widest px-1">الاسـم بالكـامل</label>
                                        <div className="relative group">
                                            <User className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-demi-text-muted group-focus-within:text-demi-primary transition-colors" />
                                            <input 
                                                type="text" 
                                                value={fullName}
                                                onChange={(e) => setFullName(e.target.value)}
                                                className="w-full bg-demi-bg border-none rounded-2xl pr-11 pl-4 py-4 text-sm font-bold focus:ring-2 focus:ring-demi-primary/20 outline-none transition-all"
                                                placeholder="أدخل اسمك الكامل..."
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-[10px] text-demi-text-muted font-black uppercase tracking-widest px-1">رقم الهـاتف</label>
                                        <div className="relative group">
                                            <Smartphone className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-demi-text-muted group-focus-within:text-demi-primary transition-colors" />
                                            <input 
                                                type="tel" 
                                                value={phone}
                                                onChange={(e) => setPhone(e.target.value)}
                                                className="w-full bg-demi-bg border-none rounded-2xl pr-11 pl-4 py-4 text-sm font-bold focus:ring-2 focus:ring-demi-primary/20 outline-none transition-all"
                                                placeholder="رقم الهاتف للتواصل..."
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-2 opacity-60">
                                    <label className="text-[10px] text-demi-text-muted font-black uppercase tracking-widest px-1">البريد الإلكتروني (غير قابل للتعديل)</label>
                                    <div className="relative">
                                        <Mail className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-demi-text-muted" />
                                        <input 
                                            type="email" 
                                            readOnly
                                            value={profile?.email || ""}
                                            className="w-full bg-demi-bg/50 border-none rounded-2xl pr-11 pl-4 py-4 text-sm font-bold cursor-not-allowed"
                                        />
                                    </div>
                                </div>
                            </section>

                            {/* Verification Badge (Decorative for now) */}
                            <div className="bg-green-50 rounded-3xl p-6 flex items-center justify-between border border-green-100">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-2xl bg-green-100 text-green-600 flex items-center justify-center">
                                        <Shield className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <h4 className="font-black text-green-900 text-sm">حسـاب موثـق ✅</h4>
                                        <p className="text-[10px] text-green-700 font-bold">هذا الحساب محمي بـ CodeKick Security</p>
                                    </div>
                                </div>
                                <span className="text-[10px] font-black text-green-600 uppercase">نـشط</span>
                            </div>

                            {/* Action Buttons */}
                            <div className="pt-6 flex justify-end">
                                <button 
                                    onClick={handleSave}
                                    disabled={saving}
                                    className="bg-demi-primary text-white px-10 py-4 rounded-[24px] font-black shadow-xl shadow-demi-primary/20 hover:scale-[1.02] flex items-center gap-3 transition-all disabled:opacity-50"
                                >
                                    {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                                    حفظ التغييرات
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </StudentLayout>
    );
}
