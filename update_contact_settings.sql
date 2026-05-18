-- Add contact_page_settings column to platform_settings
ALTER TABLE public.platform_settings 
ADD COLUMN IF NOT EXISTS contact_page_settings JSONB DEFAULT '{
  "title": "اتصل بنا",
  "subtitle": "نحن هنا لمساعدتك والإجابة على استفساراتك. لا تتردد في التواصل معنا.",
  "phones": ["+20 123 456 7890", "+20 987 654 3210"],
  "emails": ["info@domain.com", "support@domain.com"],
  "address": "المقر الرئيسي: 123 شارع التسعين، التجمع الخامس\\nالقاهرة، جمهورية مصر العربية",
  "workingHours": "الأحد - الخميس: 9:00 صباحاً - 5:00 مساءً\\nالجمعة والسبت: مغلق",
  "mapIframe": ""
}'::jsonb;
