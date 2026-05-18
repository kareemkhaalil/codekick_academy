"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { Plus, Trash2, Hash, Users, X, Loader2, UserPlus } from "lucide-react";
import toast from "react-hot-toast";
import { adminGetInstructors } from "@/app/actions/admin-users";
import { Profile } from "@/lib/api";

export default function AdminCommunityPage() {
    const supabase = createClient();
    const [channels, setChannels] = useState<any[]>([]);
    const [instructors, setInstructors] = useState<Profile[]>([]);
    const [loading, setLoading] = useState(true);

    const [isCreating, setIsCreating] = useState(false);
    const [newChannel, setNewChannel] = useState({ name: "", description: "", is_public: true });
    
    // Modal for managing members
    const [selectedChannel, setSelectedChannel] = useState<any | null>(null);

    useEffect(() => {
        fetchChannels();
        adminGetInstructors().then(({ data }) => setInstructors(data || []));
    }, []);

    const fetchChannels = async () => {
        setLoading(true);
        // We will fetch channels and their members count
        const { data, error } = await supabase.from('chat_channels').select('*, channel_members(count)');
        if (data) setChannels(data);
        setLoading(false);
    };

    const handleCreateChannel = async () => {
        if (!newChannel.name) return toast.error("اسم القناة مطلوب");
        
        const { data, error } = await supabase.from('chat_channels').insert([newChannel]).select().single();
        
        if (error) {
            toast.error("حدث خطأ أثناء الإنشاء");
            console.error(error);
        } else {
            toast.success("تم إنشاء القناة بنجاح");
            setChannels([...channels, { ...data, channel_members: [{ count: 0 }] }]);
            setIsCreating(false);
            setNewChannel({ name: "", description: "", is_public: true });
        }
    };

    const handleDeleteChannel = async (id: string) => {
        if (!confirm("هل أنت متأكد من حذف هذه القناة بجميع رسائلها؟")) return;
        
        const { error } = await supabase.from('chat_channels').delete().eq('id', id);
        if (!error) {
            toast.success("تم الحذف");
            setChannels(channels.filter(c => c.id !== id));
        }
    };

    // --- Assign Instructor Modal Logic ---
    const [channelMembers, setChannelMembers] = useState<any[]>([]);
    const [loadingMembers, setLoadingMembers] = useState(false);

    const openManageModal = async (channel: any) => {
        setSelectedChannel(channel);
        setLoadingMembers(true);
        const { data } = await supabase.from('channel_members')
            .select('*, profiles(full_name, avatar_url)')
            .eq('channel_id', channel.id);
        
        setChannelMembers(data || []);
        setLoadingMembers(false);
    };

    const handleAssignInstructor = async (instructorId: string) => {
        if (!selectedChannel) return;
        const exists = channelMembers.find(m => m.user_id === instructorId);
        if (exists) return toast.error("أضيف مسبقاً");

        const { data, error } = await supabase.from('channel_members').insert({
            channel_id: selectedChannel.id,
            user_id: instructorId,
            role: 'instructor'
        }).select('*, profiles(full_name, avatar_url)').single();

        if (!error && data) {
            toast.success("تمت الإضافة");
            setChannelMembers([...channelMembers, data]);
        }
    };

    const handleRemoveMember = async (userId: string) => {
        if (!selectedChannel) return;
        const { error } = await supabase.from('channel_members')
            .delete()
            .match({ channel_id: selectedChannel.id, user_id: userId });
        
        if (!error) {
            setChannelMembers(channelMembers.filter(m => m.user_id !== userId));
            toast.success("تمت الإزالة");
        }
    };

    return (
        <div className="space-y-6 pb-10" dir="rtl">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-black text-demi-secondary">إدارة القنوات والمجتمع</h1>
                    <p className="text-sm font-bold text-demi-text-muted mt-1">تحكم في قنوات المحادثة وعيّن المعلمين للإشراف عليها</p>
                </div>
                <button 
                    onClick={() => setIsCreating(true)}
                    className="flex items-center gap-2 bg-demi-primary text-white px-5 py-2.5 rounded-xl text-sm font-bold shadow-lg shadow-demi-primary/30 hover:scale-[1.02] transition-transform"
                >
                    <Plus className="w-5 h-5" /> بناء قناة جديدة
                </button>
            </div>

            {/* Create Channel Inline Form */}
            {isCreating && (
                <div className="bg-white p-6 rounded-[32px] border border-demi-border/40 shadow-sm flex flex-col md:flex-row items-end gap-4">
                    <div className="flex-1 w-full space-y-1">
                        <label className="text-xs font-black text-demi-text-muted">اسم القناة</label>
                        <input 
                            type="text" 
                            placeholder="مثال: قناة تطوير الويب" 
                            className="w-full bg-demi-bg border-none rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-demi-primary/30 font-bold text-demi-secondary"
                            value={newChannel.name}
                            onChange={(e) => setNewChannel({ ...newChannel, name: e.target.value })}
                        />
                    </div>
                    <div className="flex-1 w-full space-y-1">
                        <label className="text-xs font-black text-demi-text-muted">الوصف (اختياري)</label>
                        <input 
                            type="text" 
                            placeholder="نقاشات حول التكويد الجاد..." 
                            className="w-full bg-demi-bg border-none rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-demi-primary/30 font-bold text-demi-secondary"
                            value={newChannel.description}
                            onChange={(e) => setNewChannel({ ...newChannel, description: e.target.value })}
                        />
                    </div>
                    <div className="pb-3 flex items-center gap-2 shrink-0">
                        <input 
                            type="checkbox" 
                            id="is_public" 
                            checked={newChannel.is_public}
                            onChange={(e) => setNewChannel({ ...newChannel, is_public: e.target.checked })}
                            className="rounded border-demi-border text-demi-primary focus:ring-demi-primary"
                        />
                        <label htmlFor="is_public" className="text-sm font-bold text-demi-secondary">قناة عامة للجميع</label>
                    </div>
                    <div className="flex gap-2 shrink-0">
                        <button onClick={() => setIsCreating(false)} className="px-4 py-3 text-sm font-bold text-demi-text-muted hover:bg-demi-bg rounded-xl transition-colors">إلغاء</button>
                        <button onClick={handleCreateChannel} className="px-6 py-3 bg-demi-secondary text-white text-sm font-bold rounded-xl shadow-lg hover:shadow-xl transition-all">حفظ وإنشاء</button>
                    </div>
                </div>
            )}

            {/* Channels List */}
            {loading ? (
                <div className="flex items-center justify-center py-20 text-demi-text-muted">
                    <Loader2 className="w-8 h-8 animate-spin" />
                </div>
            ) : channels.length === 0 ? (
                <div className="bg-white border border-demi-border/40 rounded-[32px] p-20 text-center flex flex-col items-center">
                    <Hash className="w-16 h-16 text-demi-border mb-4" />
                    <h3 className="text-xl font-black text-demi-secondary mb-2">لا توجد قنوات حالياً</h3>
                    <p className="text-sm font-bold text-demi-text-muted">ابدأ بإنشاء قناة جديدة ليتفاعل بها الطلاب والمعلمون.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {channels.map(channel => (
                        <div key={channel.id} className="bg-white rounded-[32px] border border-demi-border/40 p-6 flex flex-col">
                            <div className="flex items-start justify-between mb-4">
                                <div className="w-12 h-12 bg-demi-bg rounded-[20px] flex items-center justify-center text-demi-primary border border-demi-border/50">
                                    <Hash className="w-6 h-6" />
                                </div>
                                {channel.is_public ? (
                                    <span className="text-[10px] bg-green-100 text-green-700 font-black px-2 py-1 rounded-full uppercase tracking-wider">عامة</span>
                                ) : (
                                    <span className="text-[10px] bg-amber-100 text-amber-700 font-black px-2 py-1 rounded-full uppercase tracking-wider">خاصة / مقيدة</span>
                                )}
                            </div>
                            
                            <h3 className="font-black text-demi-secondary mb-1 text-lg">{channel.name}</h3>
                            <p className="text-xs font-bold text-demi-text-muted flex-1 leading-relaxed">
                                {channel.description || "لا يوجد وصف لهذه القناة."}
                            </p>
                            
                            <div className="mt-6 pt-4 border-t border-demi-border/50 flex items-center py-1">
                                <div className="flex items-center gap-1.5 text-demi-primary text-xs font-black">
                                    <Users className="w-4 h-4" />
                                    <span>{channel.channel_members[0]?.count || 0} أعضاء</span>
                                </div>
                            </div>
                            
                            <div className="mt-4 flex items-center gap-2">
                                <button 
                                    onClick={() => openManageModal(channel)}
                                    className="flex-1 bg-demi-bg hover:bg-demi-primary-soft hover:text-demi-primary text-demi-secondary font-black text-xs py-3 rounded-xl transition-colors"
                                >
                                    إدارة المعلمين / الأعضاء
                                </button>
                                <button
                                    onClick={() => handleDeleteChannel(channel.id)}
                                    className="w-10 h-10 flex shrink-0 items-center justify-center text-danger bg-danger/5 hover:bg-danger/10 rounded-xl transition-colors"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Modal for assign instructors */}
            {selectedChannel && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-demi-secondary/40 backdrop-blur-sm">
                    <div className="bg-white rounded-[40px] w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden border border-demi-border/50">
                        <div className="p-6 border-b border-demi-border/50 flex items-center justify-between bg-demi-bg/30">
                            <div>
                                <h3 className="font-black text-demi-secondary text-xl">المعلمين في: {selectedChannel.name}</h3>
                                <p className="text-xs font-bold text-demi-text-muted mt-1">تحديد من يمكنه الإشراف والرد كمدرب</p>
                            </div>
                            <button onClick={() => setSelectedChannel(null)} className="w-10 h-10 rounded-2xl bg-white flex items-center justify-center shadow-sm text-demi-text-muted hover:text-danger hover:bg-danger/5 transition-colors">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        
                        <div className="p-6 bg-white border-b border-demi-border/50">
                            <label className="text-xs font-black text-demi-text-muted block mb-2">إضافة معلم إلى القناة:</label>
                            <div className="flex gap-2">
                                <select 
                                    className="flex-1 bg-demi-bg border-none rounded-xl px-4 py-3 text-sm font-bold text-demi-secondary focus:ring-2 focus:ring-demi-primary/30"
                                    id="instructor-select"
                                >
                                    <option value="">-- اختر معلماً من القائمة --</option>
                                    {instructors.map(inst => (
                                        <option key={inst.id} value={inst.id}>{inst.full_name}</option>
                                    ))}
                                </select>
                                <button 
                                    onClick={() => {
                                        const val = (document.getElementById('instructor-select') as HTMLSelectElement).value;
                                        if (val) handleAssignInstructor(val);
                                    }}
                                    className="px-6 bg-demi-primary hover:bg-opacity-90 text-white rounded-xl shadow-md font-black text-sm flex items-center gap-2 transition-all"
                                >
                                    <UserPlus className="w-4 h-4" /> إضافة
                                </button>
                            </div>
                        </div>

                        <div className="flex-1 overflow-y-auto p-6 space-y-3 bg-demi-bg/10">
                            <h4 className="text-[10px] font-black text-demi-text-muted uppercase tracking-widest mb-2">الأعضاء والمشرفين المعينين</h4>
                            {loadingMembers ? (
                                <Loader2 className="w-6 h-6 animate-spin mx-auto my-10 text-demi-primary" />
                            ) : channelMembers.length === 0 ? (
                                <p className="text-center text-xs font-bold text-demi-text-muted py-6">لم يتم تعيين أي معلم لهذه القناة حتى الآن.</p>
                            ) : (
                                channelMembers.map(member => (
                                    <div key={member.user_id} className="flex items-center justify-between p-3 bg-white border border-demi-border/50 rounded-2xl shadow-sm">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-xl bg-demi-bg overflow-hidden border border-demi-border/50 flex shrink-0 items-center justify-center text-demi-primary font-bold">
                                                {member.profiles?.avatar_url ? (
                                                    <img src={member.profiles.avatar_url} alt="" className="w-full h-full object-cover" />
                                                ) : (
                                                    member.profiles?.full_name?.charAt(0) || "U"
                                                )}
                                            </div>
                                            <div>
                                                <h4 className="font-black text-sm text-demi-secondary">{member.profiles?.full_name}</h4>
                                                <p className="text-[10px] font-bold text-demi-primary uppercase tracking-widest bg-demi-primary-soft inline-block px-2 py-0.5 mt-0.5 rounded-md">
                                                    {member.role === 'instructor' ? 'معلم / مشرف' : member.role}
                                                </p>
                                            </div>
                                        </div>
                                        <button 
                                            onClick={() => handleRemoveMember(member.user_id)}
                                            className="w-8 h-8 rounded-lg flex items-center justify-center text-danger hover:bg-danger/10 transition-colors"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
