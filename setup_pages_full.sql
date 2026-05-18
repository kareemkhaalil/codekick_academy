-- 1. Create the dynamic pages table first
CREATE TABLE IF NOT EXISTS public.pages (
  slug TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  meta_description TEXT,
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  "template" TEXT DEFAULT 'default',
  "settings" JSONB DEFAULT '{}'::jsonb,
  "course_ids" JSONB DEFAULT '[]'::jsonb,
  "is_published" BOOLEAN DEFAULT true
);

-- 2. Insert default rows if they don't exist
INSERT INTO public.pages (slug, title, content, meta_description, template, is_published)
VALUES 
('about', 'من نحن', '<div class="space-y-4"><p>من نحن...</p></div>', 'معلومات تفصيلية عن مسيرتنا ورؤيتنا لمستقبل التعليم الإداري.', 'default', true),
('faq', 'الأسئلة الشائعة', '<div class="space-y-4"><p>الأسئلة المتكررة حول برامجنا وكيفية الاشتراك.</p></div>', 'إجابات على أهم الأسئلة التي يطرحها المستخدمون.', 'default', true),
('privacy', 'سياسة الخصوصية', '<div class="space-y-4"><p>نلتزم بحماية خصوصية بياناتك...</p></div>', 'تفاصيل حول كيفية جمع واستخدام بيانات المستخدمين.', 'default', true),
('terms', 'الشروط والأحكام', '<div class="space-y-4"><p>شروط وأحكام استخدام المنصة...</p></div>', 'القواعد والشروط المنظمة لاستخدام منصة التعليم الإلكتروني.', 'default', true)
ON CONFLICT (slug) DO NOTHING;

-- 3. In case the table already existed but didn't have the new columns, add them safely
ALTER TABLE public.pages
ADD COLUMN IF NOT EXISTS "template" TEXT DEFAULT 'default',
ADD COLUMN IF NOT EXISTS "settings" JSONB DEFAULT '{}'::jsonb,
ADD COLUMN IF NOT EXISTS "course_ids" JSONB DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS "is_published" BOOLEAN DEFAULT true;
