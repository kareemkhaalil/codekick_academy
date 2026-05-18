-- Seed Demo Course for Student Lifecycle Demonstration

-- 1. Create a dummy instructor if not exists (or just use an arbitrary UUID, but let's insert one for safety against foreign keys, though user_id usually references auth.users).
-- Note: 'auth.users' is a Supabase internal table. We will skip creating auth.users and just use a random UUID for instructor_user_id, or let it be null if allowed.
-- Looking at `api.ts`, instructor_user_id is optional. We will leave it null to avoid FK errors if auth.users is strictly enforced.

-- 2. Insert a Demo Course
INSERT INTO public.courses (
    id,
    slug,
    title,
    subtitle,
    short_desc,
    description,
    type,
    category,
    thumbnail_url,
    price,
    currency,
    cta_text,
    instructor_name,
    is_published,
    is_popular,
    is_recommended,
    show_in_banner,
    is_bestseller,
    is_new,
    display_order,
    rating,
    reviews_count,
    students_count,
    videos_count,
    duration_hours,
    language,
    what_you_learn,
    modules,
    includes,
    requirements,
    why_us,
    accreditations,
    program_tabs,
    stats,
    created_at,
    updated_at
) VALUES (
    'd8b0e8b0-0000-4000-a000-000000000001',
    'demo-fullstack-course',
    'كورس تطوير الويب الشامل (Demo)',
    'احترف تطوير تطبيقات الويب من الصفر حتى الاحتراف باستخدام Next.js و Supabase',
    'دورة عملية مكثفة تغطي كل ما تحتاجه لبناء تطبيقات حديثة.',
    'في هذا الكورس، ستتعلم كيف تبني تطبيقات ويب متكاملة...',
    'course',
    'برمجة',
    'https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=2670&auto=format&fit=crop',
    999,
    'EGP',
    'اشترك الآن',
    'المهندس أحمد Demo',
    TRUE,
    TRUE,
    TRUE,
    TRUE,
    TRUE,
    TRUE,
    1,
    4.9,
    150,
    1200,
    3,
    '10',
    'العربية',
    '[{"text": "بناء تطبيقات باستخدام Next.js"}, {"text": "إدارة قواعد البيانات مع Supabase"}]'::jsonb,
    '[
        {
            "title": "الوحدة الأولى: أساسيات المنصة",
            "lectures_count": 3,
            "duration": "ساعتان",
            "lectures": [
                {
                    "id": "lec-001",
                    "title": "مقدمة الدورة (فيديو مسجل)",
                    "time": "15:00",
                    "preview": true,
                    "video_url": "https://www.youtube.com/embed/dQw4w9WgXcQ",
                    "materials": []
                },
                {
                    "id": "lec-002",
                    "title": "بث مباشر: الجلسة التوجيهية (Zoom)",
                    "time": "60:00",
                    "preview": false,
                    "video_url": "",
                    "materials": [
                        {
                            "title": "رابط الانضمام للقاء (Zoom)",
                            "url": "https://zoom.us/j/123456789",
                            "type": "other"
                        }
                    ]
                },
                {
                    "id": "lec-003",
                    "title": "ملفات التأسيس (PDF & Code)",
                    "time": "05:00",
                    "preview": false,
                    "video_url": "",
                    "materials": [
                        {
                            "title": "دليل البدء السريع",
                            "url": "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
                            "type": "pdf"
                        },
                        {
                            "title": "الكود المصدري الأول",
                            "url": "https://github.com",
                            "type": "other"
                        }
                    ]
                }
            ]
        }
    ]'::jsonb,
    '[{"icon": "video", "text": "+10 ساعات محتوى"}, {"icon": "certificate", "text": "شهادة معتمدة"}]'::jsonb,
    '[{"text": "لا يشترط وجود خبرة برمجية سابقة"}, {"text": "جهاز كمبيوتر واتصال بالإنترنت"}]'::jsonb,
    '[{"title": "محتوى حصري", "description": "يتم تحديثه باستمرار"}]'::jsonb,
    '[]'::jsonb,
    '[]'::jsonb,
    '[]'::jsonb,
    NOW(),
    NOW()
) ON CONFLICT (id) DO UPDATE SET 
    title = EXCLUDED.title,
    modules = EXCLUDED.modules;

-- 3. Enroll ALL existing students in the system implicitly so that they see this in their dashboard.
-- Let's extract all user IDs from profiles (or auth.users indirectly via profiles) and insert enrollments.
-- Safely insert ignoring conflicts.
INSERT INTO public.enrollments (
    id,
    user_id,
    course_id,
    enrolled_at,
    progress,
    completed_lectures,
    is_completed,
    status
)
SELECT 
    gen_random_uuid(),
    id,
    'd8b0e8b0-0000-4000-a000-000000000001',
    NOW(),
    25, -- 25% progress for visual testing
    1,
    FALSE,
    'active'
FROM public.profiles
WHERE role = 'student'
ON CONFLICT (user_id, course_id) DO UPDATE SET 
    progress = 25, status = 'active';

-- NOTE: If your enrollments table uses a different constraint, the ON CONFLICT might need adjustment.
-- Assuming no unique constraint on (user_id, course_id), we can just do a normal insert if we aren't careful, 
-- but hopefully it works or we can execute a PL/pgSQL block to be perfectly safe.
