-- Seeding the Dynamic Landing Page with High-Quality Dummy Data
-- We assume the page slug is 'home' or there is a root page. If the page doesn't exist, this will insert it.
-- We use a sleek Arabic copy inspired by modern ed-tech. 

DO $$
DECLARE
    v_page_id TEXT;
    v_blocks JSONB;
BEGIN
    v_blocks := '[
      {
        "id": "hero_1",
        "type": "hero",
        "title": "ابنِ مستقبل طفلك خطوة بخطوة مع CodeKick Academy",
        "subtitle": "المنصة الأولى عربياً لتعليم الأطفال البرمجة، اللغة الإنجليزية والمهارات الحياتية بأساليب تفاعلية مبتكرة.",
        "ctaText": "ابدأ الرحلة الآن",
        "ctaLink": "/register",
        "bgColor": "#f5f8f9",
        "textColor": "#121f3e"
      },
      {
        "id": "features_1",
        "type": "features",
        "title": "ليش CodeKick Academy؟",
        "subtitle": "نوفر بيئة تعليمية متكاملة تنمي مهارات الطفل من كافة النواحي.",
        "features": [
          {
            "icon": "البرمجة والتكنولوجيا",
            "title": "عقل مبرمج",
            "description": "نعلمهم كتابة الكود وبناء الألعاب والتطبيقات."
          },
          {
            "icon": "اللغة الإنجليزية",
            "title": "لغة وثقة",
            "description": "تطوير مهارات التحدث بطلاقة وثقة بالنفس."
          },
          {
            "icon": "المهارات الحياتية",
            "title": "شخصية قيادية",
            "description": "نعزز فيهم التفكير النقدي وحل المشكلات."
          },
          {
            "icon": "صحة وتغذية",
            "title": "عقل سليم",
            "description": "توجيهات صحية لبناء جسم سليم يدعم التعلم."
          }
        ]
      },
      {
        "id": "text_image_1",
        "type": "text-image",
        "title": "تعلم تفاعلي لا يُمَل",
        "description": "نستخدم أحدث التقنيات وأفضل الأساليب التربوية لجعل رحلة التعلم ممتعة. <br/><br/> فريقنا من الخبراء يرافق طفلك في كل خطوة لضمان استيعابه وتفوقه في بيئة آمنة ومراقبة 100%.",
        "buttonText": "اعرف المزيد عنا",
        "buttonLink": "/aboutus",
        "imageUrl": "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?q=80&w=2022&auto=format&fit=crop",
        "isRight": false
      },
      {
        "id": "courses_1",
        "type": "courses",
        "title": "أبرز كورساتنا",
        "subtitle": "مجموعة مختارة من أقوى الدورات التي ستغير مسار طفلك.",
        "courseIds": []
      },
      {
        "id": "packages_1",
        "type": "packages",
        "title": "اختر الباقة المناسبة",
        "subtitle": "باقاتنا مصممة لتلبية احتياجات الطفل في مختلف مراحله العمرية بأسعار منافسة.",
        "packageIds": []
      },
      {
        "id": "cta_1",
        "type": "cta",
        "title": "جاهز تكتشف عبقرية طفلك؟",
        "subtitle": "انضم إلى أكثر من 5000 أسرة تثق بنا في بناء مستقبل أبنائهم.",
        "ctaText": "احجز مقعدك الآن",
        "ctaLink": "/register",
        "bgColor": "#194685",
        "textColor": "#ffffff"
      }
    ]'::jsonb;

    -- Look for the page that usually serves as home (slug='home' or template='landing_page')
    -- If it exists, update it. If not, create one.
    SELECT slug INTO v_page_id FROM pages WHERE template = 'landing_page' OR slug = 'home' LIMIT 1;
    
    IF v_page_id IS NOT NULL THEN
        UPDATE pages SET 
            template = 'landing_page',
            settings = jsonb_set(
                COALESCE(settings, '{}'::jsonb),
                '{blocks}',
                v_blocks
            ) WHERE slug = v_page_id;
    ELSE
        -- Insert a dummy page just in case
        INSERT INTO pages (
            title, slug, content, template, is_published, settings
        ) VALUES (
            'الصفحة الرئيسية', 'home', 'محتوى الصفحة الرئيسية', 'landing_page', true, 
            jsonb_build_object('blocks', v_blocks)
        );
    END IF;
END $$;
