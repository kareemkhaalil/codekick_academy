const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Load environment variables manually since this is a plain Node script
const envPath = path.resolve(__dirname, '..', '.env.local');
const envContent = fs.readFileSync(envPath, 'utf8');

let supabaseUrl = '';
let supabaseKey = '';

envContent.split('\n').forEach(line => {
    if (line.startsWith('NEXT_PUBLIC_SUPABASE_URL=')) {
        supabaseUrl = line.split('=')[1].trim().replace(/['"]/g, '');
    }
    if (line.startsWith('NEXT_PUBLIC_SUPABASE_ANON_KEY=')) {
        supabaseKey = line.split('=')[1].trim().replace(/['"]/g, '');
    }
});

const supabase = createClient(supabaseUrl, supabaseKey);

const TEMPLATE_BLOCKS = [
    {
        id: "hero-1",
        type: "hero",
        data: {
            title: "ارتقِ بمستقبلك المهني مع CodeKick",
            subtitle: "منصة تعليمية متكاملة توفر لك أفضل الكورسات لتعلم البرمجة، التصميم، وإدارة الأعمال بأحدث التقنيات.",
            ctaText: "ابدأ رحلتك الآن",
            ctaLink: "/courses",
            bgColor: "#f8fbff",
            textColor: "#121f3e"
        }
    },
    {
        id: "features-1",
        type: "features",
        data: {
            title: "لماذا تختار منصتنا؟",
            subtitle: "نقدم لك تجربة تعليمية لا مثيل لها تركز على التطبيق العملي",
            items: [
                { title: "محتوى حصري ومحدث", description: "كورساتنا يتم تحديثها باستمرار لتواكب أحدث المتطلبات في سوق العمل." },
                { title: "تطبيق عملي 100%", description: "لن تدرس نظرياً فقط، بل ستقوم ببناء مشاريع حقيقية تضيفها لسيرتك الذاتية." },
                { title: "شهادات معتمدة", description: "احصل على شهادات إتمام فور إنهائك للكورسات لتعزيز ملفك المهني." }
            ]
        }
    },
    {
        id: "text-img-1",
        type: "text_image",
        data: {
            title: "تعلم في أي وقت ومن أي مكان",
            description: "منصتنا مصممة لتعمل بسلاسة على الهاتف، التابلت، والكمبيوتر، لتتمكن من استكمال دروسك ومتابعة تقدمك أينما كنت دون أي عقبات. انضم لآلاف الطلاب الذين بدأوا بالفعل في تشكيل مستقبلهم.",
            imageUrl: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?ixlib=rb-4.0.3&auto=format&fit=crop&w=1740&q=80",
            imageAlign: "left"
        }
    },
    {
        id: "courses-1",
        type: "courses",
        data: {
            title: "استكشف دوراتنا المميزة",
            subtitle: "اختر الكورس الذي يناسب شغفك وابدأ التعلم فوراً",
            courseIds: [] // Will fetch published courses and insert
        }
    },
    {
        id: "cta-1",
        type: "cta",
        data: {
            title: "هل أنت مستعد لتغيير مسارك المهني؟",
            subtitle: "خطوة واحدة تفصلك عن تحقيق أهدافك. انضم الآن وابدأ التعلم مجاناً في أول مسار.",
            ctaText: "إنشاء حساب مجاني",
            ctaLink: "/signup",
            bgColor: "#00833e",
            textColor: "#ffffff"
        }
    }
];

async function seed() {
    console.log("Fetching courses...");
    const { data: courses } = await supabase.from('courses').select('id').eq('is_published', true).limit(4);

    if (courses && courses.length > 0) {
        TEMPLATE_BLOCKS[3].data.courseIds = courses.map(c => c.id);
    }

    const payload = {
        slug: 'pro-landing',
        title: 'قالب تفاعلي احترافي',
        content: '',
        template: 'landing_page',
        settings: { blocks: TEMPLATE_BLOCKS },
        is_published: true,
        updated_at: new Date().toISOString()
    };

    console.log("Upserting landing page template...");

    // Check if exists
    const { data: exists } = await supabase.from('pages').select('slug').eq('slug', 'pro-landing').maybeSingle();

    let res;
    if (exists) {
        res = await supabase.from('pages').update(payload).eq('slug', 'pro-landing');
    } else {
        res = await supabase.from('pages').insert(payload);
    }

    if (res.error) {
        console.error("Error creating landing page:", res.error);
    } else {
        console.log("Landing page created successfully! URL: /p/pro-landing");
    }
}

seed();
