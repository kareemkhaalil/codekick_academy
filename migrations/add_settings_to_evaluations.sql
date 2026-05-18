-- Add settings column for design and content customization
ALTER TABLE public.evaluations 
ADD COLUMN IF NOT EXISTS settings JSONB DEFAULT '{
    "welcome_title": "أهلاً بك بطلنا الصغير!",
    "welcome_description": "قبل أن نبدأ رحلة التقييم الممتعة، نحتاج لبعض المعلومات البسيطة عنك.",
    "welcome_emoji": "👋",
    "primary_color": "#00833e",
    "button_text": "هيا لنبدأ!",
    "result_title": "ألف مبروك يا بطل! 🥇",
    "result_description": "لقد أتممت الاختبار بنجاح، أنت رائع حقاً!"
}'::jsonb;
