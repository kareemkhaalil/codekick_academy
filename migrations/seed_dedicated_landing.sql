-- Seeding the Dedicated Landing Page with code.html design match
DO $$
DECLARE
    v_blocks JSONB;
BEGIN
    v_blocks := '[
      {
        "id": "hero_main",
        "type": "hero",
        "data": {
            "badge": "مسارات احترافية لتعليم الأطفال",
            "title": "تبدأ من هنا رحلة طفلك نحو التعلم",
            "subtitle": "منصة CodeKick Academy تجمع بين البرمجة، اللغة الإنجليزية، الرياضة، والتدريب النفسي في رحلة تعليمية فريدة.",
            "ctaText": "اكتشف مساراتنا",
            "ctaLink": "/courses",
            "secondaryCtaText": "فيديو توضيحي",
            "secondaryCtaLink": "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
            "statsText": "انضم لأكثر من 5000 طالب سعيد",
            "heroImage": "https://images.unsplash.com/photo-1543269865-cbf427effbad?q=80&w=1000",
            "floatingBadge": {
                "topText": "إكمال المستوى",
                "bottomText": "البرمجة للمبتدئين"
            }
        }
      },
      {
        "id": "cat_marquee",
        "type": "marquee",
        "data": {
            "items": ["مهارات التواصل", "البرمجة والابتكار", "الرياضيات الممتعة", "تطوير الذات للأطفال", "اللغة الإنجليزية"]
        }
      },
      {
        "id": "why_us",
        "type": "hybrid_info",
        "data": {
            "badge": "ليه تختار CodeKick؟",
            "title": "نحن نبني جيلاً من المبدعين والمبتكرين",
            "description": "نوفر بيئة تعليمية متكاملة تجمع بين العلم والمتعة، حيث يتعلم طفلك البرمجة والمهارات الحياتية بأحدث الوسائل العالمية.",
            "image1": "https://images.unsplash.com/photo-1587620962725-abab7fe55159?q=80&w=1000",
            "stats": [
                { "value": "+5000", "label": "طالب تخرج بنجاح", "description": "بناء مستقبل واعد لكل طفل" },
                { "value": "+25", "label": "برنامج تعليمي مكثف", "description": "مناهج عالمية متطورة" }
            ],
            "ctaText": "ابدأ الآن مجاناً",
            "ctaLink": "/signup"
        }
      },
      {
        "id": "courses_section",
        "type": "courses",
        "data": {
            "title": "أبرز مساراتنا التعليمية",
            "subtitle": "اختر المسار الأنسب لشغف طفلك وابدأ معه الرحلة",
            "courseIds": []
        }
      },
      {
        "id": "success_stats",
        "type": "stats",
        "data": {
            "badge": "إنجازاتنا بالأرقام",
            "title": "نتائج نفتخر بها وثقة نعتز بها",
            "items": [
                { "value": "+5,000", "label": "طالب مسجل في الأكاديمية" },
                { "value": "+120", "label": "مشروع تم إنجازه" },
                { "value": "+50", "label": "مدرب معتمد ومحترف" },
                { "value": "100%", "label": "نسبة رضاء أولياء الأمور" }
            ]
        }
      },
      {
        "id": "faq_section",
        "type": "faq",
        "data": {
            "badge": "لديك استفسار؟",
            "title": "إجابات لأهم أسئلة أولياء الأمور",
            "subtitle": "جمعنا لك أهم التساؤلات لنسهل عليك اتخاذ القرار الأنسب لمستقبل طفلك",
            "items": [
                { "question": "هل المناهج مناسبة للأطفال من سن 5 سنوات؟", "answer": "نعم، لدينا مسارات مخصصة تبدأ من عمر 5 سنوات تعتمد على التعلم باللعب وبناء المنطق البرمجي بدون أي تعقيد." },
                { "question": "كيف يتم متابعة مستوى طفلي؟", "answer": "نوفر لوحة تحكم كاملة لولي الأمر تمكنه من متابعة الحضور والغياب والدرجات والاطلاع على المشاريع التي قام الطفل بتنفيذها." },
                { "question": "هل يوجد دروس مباشرة أم مسجلة؟", "answer": "نحن نجمع بين الاثنين، دروس تفاعلية مباشرة مع المدرب بالإضافة إلى مرجعية كاملة مسجلة لمراجعتها في أي وقت." }
            ]
        }
      },
      {
        "id": "final_cta",
        "type": "cta",
        "data": {
            "title": "جاهز تكتشف عبقرية طفلك؟",
            "subtitle": "انضم الآن لمجتمعنا التعليمي المتميز وامنح طفلك المهارة التي تستحق",
            "ctaText": "اشترك الآن",
            "ctaLink": "/signup",
            "bgColor": "#16a34a",
            "textColor": "#ffffff"
        }
      }
    ]'::jsonb;

    -- Update the page with slug 'landing'
    UPDATE pages SET 
        title = 'الصفحة الرئيسية (كودكيك)',
        template = 'landing_page',
        settings = jsonb_build_object('blocks', v_blocks)
    WHERE slug = 'landing';

    -- If no such page exists, insert it
    IF NOT FOUND THEN
        INSERT INTO pages (title, slug, content, template, is_published, settings)
        VALUES (
            'الصفحة الرئيسية (كودكيك)', 
            'landing', 
            'محتوى الصفحة الرئيسية المتكاملة', 
            'landing_page', 
            true, 
            jsonb_build_object('blocks', v_blocks)
        );
    END IF;
END $$;
