-- Create the dynamic pages table
CREATE TABLE IF NOT EXISTS public.pages (
  slug TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  meta_description TEXT,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insert default rows if they don't exist
INSERT INTO public.pages (slug, title, content, meta_description)
VALUES 
('about', 'من نحن', '<div class="space-y-4"><p>من نحن...</p></div>', 'معلومات تفصيلية عن مسيرتنا ورؤيتنا لمستقبل التعليم الإداري.'),
('faq', 'الأسئلة الشائعة', '<div class="space-y-4"><p>الأسئلة المتكررة حول برامجنا وكيفية الاشتراك.</p></div>', 'إجابات على أهم الأسئلة التي يطرحها المستخدمون.'),
('privacy', 'سياسة الخصوصية', '<div class="space-y-4"><p>نلتزم بحماية خصوصية بياناتك...</p></div>', 'تفاصيل حول كيفية جمع واستخدام بيانات المستخدمين.'),
('terms', 'الشروط والأحكام', '<div class="space-y-4"><p>شروط وأحكام استخدام المنصة...</p></div>', 'القواعد والشروط المنظمة لاستخدام منصة التعليم الإلكتروني.')
ON CONFLICT (slug) DO NOTHING;
