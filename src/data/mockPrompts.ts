import { PromptItem } from '../types';

export const MOCK_PROMPTS: Omit<PromptItem, 'id' | 'created_at' | 'updated_at'>[] = [
  {
    title: 'سایبرپانک نئونی در توکیو بارانی',
    persianText: 'یک دختر جوان سایبرپانک با ژاکت نئونی در حال قدم زدن در خیابان بارانی توکیو، بازتاب نورهای رنگی در چاله‌های آب، نورپردازی سینمایی، کیفیت 8k، رندر Unreal Engine 5',
    englishText: 'A young cyberpunk girl wearing a glowing neon jacket walking down a rainy Tokyo street at night, neon light reflections in puddles, cinematic lighting, hyper-detailed, 8k resolution, Unreal Engine 5 render --ar 16:9 --v 6.0',
    category: 'cyberpunk',
    style: 'سایبرپانک',
    mood: 'مهیج و آینده‌نگرانه',
    likes: 342,
    imageUrl: '/__l5e/assets-v1/d020c4ee-6d67-45a9-9b78-5888ba632b03/prototype-gaming.jpg'
  },
  {
    title: 'شاهزاده انیمه در جنگل جادویی ارغوانی',
    persianText: 'پرتره فانتزی یک قهرمان انیمه‌ای با موهای نقره‌ای در جنگل جادویی با گیاهان درخشان و پروانه‌های نورانی، استایل انیمه ژاپنی سینمایی، جزئیات خیره‌کننده',
    englishText: 'A stunning anime hero portrait with silver hair in a magical glowing purple enchanted forest, bioluminescent plants, glowing butterflies, Makoto Shinkai style, cinematic lighting, masterpiece --ar 9:16 --v 6.0',
    category: 'anime',
    style: 'انیمه ژاپنی',
    mood: 'رویایی و جادویی',
    likes: 512,
    imageUrl: '/__l5e/assets-v1/459d47c5-f16d-4fab-a010-5ab0d6e5f8eb/prototype-education.jpg'
  },
  {
    title: 'کافه مدرن مینی‌مال با قهوه لاته آرْت',
    persianText: 'تصویر استودیویی و حرفه‌ای از فنجان قهوه اسپشیالتی با لاته آرت قو روی میز چوبی روشن در کافه مینیمال و مدرن، نور طبیعی صبحگاهی، پرتره غذایی',
    englishText: 'Commercial photography of a specialty coffee cup with swan latte art on a light oak wooden table in a minimalist modern cafe, soft morning natural sunlight, shallow depth of field, food styling --ar 4:5 --v 6.0',
    category: 'minimal',
    style: 'عکاسی تبلیغاتی',
    mood: 'آرام و دلنشین',
    likes: 189,
    imageUrl: '/__l5e/assets-v1/93cf6726-b964-434f-a810-bb0755c351f9/prototype-coffee.jpg'
  },
  {
    title: 'پرتره استودیو نئون وشن پاپ آرت',
    persianText: 'پرتره مد و استایل از یک مدل جوان با عینک آفتابی فوتوریستیک و آرایش نئونی در پس‌زمینه انتزاعی صورتی و بنفش، عکاسی مد مجله‌ای',
    englishText: 'High fashion portrait of a cool young model wearing futuristic sunglasses and neon makeup against a vibrant pink and purple abstract studio background, editorial magazine photography, studio lighting --ar 3:4 --v 6.0',
    category: 'portrait',
    style: 'عکاسی مد',
    mood: 'شیک و مدرن',
    likes: 278,
    imageUrl: '/__l5e/assets-v1/223c68d9-64db-4c3c-a572-34b853d2ec54/prototype-commerce.jpg'
  },
  {
    title: 'گیمینگ ست‌آپ فوق کهکشانی',
    persianText: 'اتاق گیمینگ فوق‌العاده تاریک با نورپردازی RGB بنفش و فیروزه‌ای، ستاپ سه مانیتور خمیده با والپیپر کهکشانی، کیبورد مکانیکال نورانی، صندلی گیمینگ حرفه‌ای',
    englishText: 'Ultimate futuristic gaming setup in a dark room with vibrant purple and cyan RGB ambient lighting, triple curved monitors displaying deep space nebula, glowing mechanical keyboard, professional esports chair, 8k --ar 16:9 --v 6.0',
    category: 'neon',
    style: 'سه بعدی رندر',
    mood: 'انرژیک و پرهیجان',
    likes: 423,
    imageUrl: '/__l5e/assets-v1/d020c4ee-6d67-45a9-9b78-5888ba632b03/prototype-gaming.jpg'
  },
  {
    title: 'اژدهای کریستالی در غروب افسانه‌ای',
    persianText: 'اژدهای باشکوه ساخته شده از کریستال‌های شفاف و درخشان روی صخره‌ای بلند مشرف به دره مه‌آلود هنگام غروب خورشید با آسمان نارنجی و بنفش، هنر فانتزی حماسی',
    englishText: 'Magnificent dragon made entirely of translucent glowing crystals perched on a high cliff overlooking a mystical misty valley at sunset, vibrant orange and purple sky, epic fantasy concept art, masterwork --ar 16:9 --v 6.0',
    category: 'fantasy',
    style: 'فانتزی حماسی',
    mood: 'حماسی و اسطوره‌ای',
    likes: 389,
    imageUrl: '/__l5e/assets-v1/68ceadfc-b580-4f18-8679-0088dddd218c/prototype-travel.jpg'
  }
];
