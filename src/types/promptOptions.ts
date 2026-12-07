export interface PromptOption {
  id: string;
  labelFa: string;
  labelEn: string;
  icon?: string;
}

export const SUBJECT_OPTIONS: PromptOption[] = [
  { id: 'cyberpunk_portrait', labelFa: 'پرتره سایبرپانک نئونی', labelEn: 'cyberpunk portrait with neon glowing accents, highly detailed face, futuristic clothing' },
  { id: 'lofi_chill', labelFa: 'اتاق دنج لوفای و بارانی', labelEn: 'cozy lo-fi aesthetic bedroom at night, rain on window, warm ambient desk lighting, anime style' },
  { id: 'fantasy_dragon', labelFa: 'اژدهای مینیاتوری کریستالی', labelEn: 'magical crystal dragon resting on glowing mushrooms, fantasy concept art' },
  { id: 'synthwave_car', labelFa: 'خودروی اسپرت سنث‌ویو دهه ۸۰', labelEn: 'retro synthwave sports car driving on neon grid highway at sunset, palm trees, 1980s aesthetic' },
  { id: 'anime_mech', labelFa: 'خلبان انیمه با روبات غول‌پیکر', labelEn: 'young anime mech pilot standing next to giant futuristic robot, hangar background, dramatic angle' },
  { id: 'cosmic_astronaut', labelFa: 'فضانورد در کهکشان کهکشانی', labelEn: 'astronaut floating in vibrant nebula space, glowing stardust, cinematic composition' },
  { id: 'streetwear_character', labelFa: 'کاراکتر استریت‌ویر و آرتیستیک', labelEn: 'stylish youth in trendy streetwear and sneakers, graffiti wall background, urban vibe' },
  { id: 'mystic_fox', labelFa: 'روباه جادویی ۹ دم ژاپنی', labelEn: 'mystical nine-tailed spiritual fox with glowing cherry blossoms, ukiyo-e modern fusion' }
];

export const MOOD_OPTIONS: PromptOption[] = [
  { id: 'neon_cyber', labelFa: 'سایبرپانک و نئونی', labelEn: 'cyberpunk neon glow, electric cyan and magenta lighting' },
  { id: 'dreamy_pastel', labelFa: 'پاستلی و رویایی', labelEn: 'dreamy soft pastel colors, ethereal atmosphere, gentle lighting' },
  { id: 'dark_moody', labelFa: 'تاریک و سینمایی', labelEn: 'dark moody atmosphere, dramatic shadows, cinematic contrast' },
  { id: 'vibrant_pop', labelFa: 'پاپ رنگارنگ و پرانرژی', labelEn: 'vibrant pop art colors, high energy, bold saturation' },
  { id: 'zen_cozy', labelFa: 'آرامش‌بخش و گرم', labelEn: 'warm cozy ambiance, peaceful serenity, soft golden hour' },
  { id: 'glitch_vapor', labelFa: 'گلیچ و ویپوروِیو', labelEn: 'glitch art aesthetic, vaporwave nostalgic colors, VHS filter effect' }
];

export const STYLE_OPTIONS: PromptOption[] = [
  { id: 'midjourney_v6', labelFa: 'میدجرنی v6 (فوق‌العاده واقعی)', labelEn: 'photorealistic, 8k resolution, Unreal Engine 5 render, cinematic lighting --v 6.0' },
  { id: 'anime_manga', labelFa: 'انیمه و مانگای ژاپنی', labelEn: 'masterpiece anime style, Makoto Shinkai and Studio Ghibli aesthetic, vibrant line art' },
  { id: '3d_pixar', labelFa: 'انیمیشن سه‌بعدی فانتزی (پیکسار)', labelEn: '3D Pixar and Disney animation style, cute volumetric lighting, subsurface scattering' },
  { id: 'concept_art', labelFa: 'کانسپت‌آرت دیجیتال', labelEn: 'digital concept art, trending on ArtStation, highly detailed brushwork' },
  { id: 'vaporwave', labelFa: 'ویپوروِیو رترو', labelEn: 'retro 80s vaporwave art, nostalgic grain, neon grid' },
  { id: 'oil_painting', labelFa: 'نقاشی رنگ روغن مدرن', labelEn: 'modern oil painting with thick textured brushstrokes, expressive gallery art' }
];

export const LIGHTING_OPTIONS: PromptOption[] = [
  { id: 'neon_glow', labelFa: 'نور نئونی خیره‌کننده', labelEn: 'glowing neon rim light, vibrant color reflections' },
  { id: 'golden_hour', labelFa: 'ساعت طلایی غروب', labelEn: 'golden hour sunset lighting, long dramatic shadows, warm sunbeams' },
  { id: 'studio_cinematic', labelFa: 'نورپردازی استودیویی سینمایی', labelEn: 'cinematic volumetric lighting, dramatic highlights and shadows' },
  { id: 'bioluminescent', labelFa: 'نور زیست‌تاب (بیولومینسنت)', labelEn: 'magical bioluminescent glow, glowing flora and particles' },
  { id: 'cyber_fog', labelFa: 'مه غلیظ با نورهای رنگی', labelEn: 'atmospheric cyberpunk fog with colorful laser light rays' }
];

export const RATIO_OPTIONS: PromptOption[] = [
  { id: '16_9', labelFa: 'افقی ۱۶:۹ (دسکتاپ/یوتیوب)', labelEn: '--ar 16:9' },
  { id: '9_16', labelFa: 'عمودی ۹:۱۶ (استوری/ریلز)', labelEn: '--ar 9:16' },
  { id: '1_1', labelFa: 'مربعی ۱:۱ (اینستاگرام)', labelEn: '--ar 1:1' },
  { id: '4_3', labelFa: 'استاندارد ۴:۳', labelEn: '--ar 4:3' }
];
