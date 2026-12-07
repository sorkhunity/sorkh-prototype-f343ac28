import OrganizationServices from "./components/OrganizationServices";
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  Sparkles, 
  Copy, 
  Heart, 
  Bookmark, 
  Compass, 
  Crown, 
  Zap, 
  Layers, 
  Sun, 
  Maximize2, 
  Check, 
  Flame, 
  RefreshCw, 
  Search, 
  Sliders, 
  Share2, 
  Terminal, 
  SlidersHorizontal, 
  ChevronRight, 
  ExternalLink,
  ShieldCheck,
  Star,
  Users,
   Wand2,
  X,
  Menu,
  MessageSquare
} from 'lucide-react';
import { MOCK_PROMPTS } from './data/mockPrompts';
import { 
  SUBJECT_OPTIONS, 
  MOOD_OPTIONS, 
  STYLE_OPTIONS, 
  LIGHTING_OPTIONS, 
  RATIO_OPTIONS,
  PromptOption 
} from './types/promptOptions';
import { PromptItem, FavoriteItem, ActiveTab, GeneratedPrompt } from './types';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('generator');
  const [selectedSubject, setSelectedSubject] = useState<PromptOption>(SUBJECT_OPTIONS[0]);
  const [selectedMood, setSelectedMood] = useState<PromptOption>(MOOD_OPTIONS[0]);
  const [selectedStyle, setSelectedStyle] = useState<PromptOption>(STYLE_OPTIONS[0]);
  const [selectedLighting, setSelectedLighting] = useState<PromptOption>(LIGHTING_OPTIONS[0]);
  const [selectedRatio, setSelectedRatio] = useState<PromptOption>(RATIO_OPTIONS[0]);
  const [selectedEngine, setSelectedEngine] = useState<'midjourney' | 'dalle3' | 'stableDiffusion'>('midjourney');
  
  const [customKeyword, setCustomKeyword] = useState<string>('');
  const [aiModifier, setAiModifier] = useState<string>('ماورایی، جزئیات خیره‌کننده، نئون بنفش و فیروزه‌ای');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [isAiRewriting, setIsAiRewriting] = useState<boolean>(false);
  
  // Current live prompt state
  const [currentPrompt, setCurrentPrompt] = useState<GeneratedPrompt>({
    id: 'gen-1',
    title: 'پرتره نئونی آینده‌نگرانه سایبرپانک',
    persianText: 'پرتره نئونی سایبرپانک با ژاکت درخشان، خیابان بارانی توکیو، بازتاب نورهای رنگی در چاله‌های آب، نورپردازی سینمایی، کیفیت 8k، رندر Unreal Engine 5',
    englishText: 'cyberpunk portrait with neon glowing accents, highly detailed face, futuristic clothing, cyberpunk neon glow, electric cyan and magenta lighting, photorealistic, 8k resolution, Unreal Engine 5 render, glowing neon rim light, vibrant color reflections --ar 16:9 --v 6.0',
    category: 'cyberpunk',
    style: 'میدجرنی v6',
    mood: 'سایبرپانک و نئونی',
    aspectRatio: '--ar 16:9',
    lighting: 'نور نئونی خیره‌کننده',
    engine: 'midjourney',
    likes: 128
  });

  // Community & Favorites state
  const [communityPrompts, setCommunityPrompts] = useState<PromptItem[]>([]);
  const [favorites, setFavorites] = useState<FavoriteItem[]>([]);
  const [isFavoritesOpen, setIsFavoritesOpen] = useState<boolean>(false);
  const [communitySearch, setCommunitySearch] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  // Initialize DB and state
  useEffect(() => {
    // Load favorites from local storage if available
    try {
      const savedFavs = localStorage.getItem('ai_prompt_favorites');
      if (savedFavs) {
        setFavorites(JSON.parse(savedFavs));
      }
    } catch (err) {
      console.error(err);
    }

    // Seed or fetch mock prompts into DB / state
    const loadCommunity = async () => {
      try {
        const rows = await db.list('prompts', { order: { field: 'created_at', dir: 'desc' } });
        if (rows && rows.length > 0) {
          setCommunityPrompts(rows as PromptItem[]);
        } else {
          // seed initial
          for (const p of MOCK_PROMPTS) {
            await db.insert('prompts', {
              ...p,
              created_at: new Date().toISOString()
            });
          }
          const fresh = await db.list('prompts');
          setCommunityPrompts(fresh as PromptItem[]);
        }
      } catch (err) {
        // Fallback to MOCK_PROMPTS if DB error
        setCommunityPrompts(MOCK_PROMPTS.map((m, idx) => ({ ...m, id: `mock-${idx}` })));
      }
    };
    loadCommunity();

    // Subscribe to changes
    let unsub: (() => void) | undefined;
    try {
      unsub = db.subscribe('prompts', () => {
        db.list('prompts').then(res => {
          if (res) setCommunityPrompts(res as PromptItem[]);
        }).catch(() => {});
      });
    } catch (e) {}

    return () => {
      if (unsub) unsub();
    };
  }, []);

  // Save favorites to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('ai_prompt_favorites', JSON.stringify(favorites));
    } catch (err) {}
  }, [favorites]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  // Generate prompt when selections change or generate button clicked
  const handleBuildPrompt = (overrideSubject?: PromptOption, overrideMood?: PromptOption, overrideStyle?: PromptOption) => {
    setIsGenerating(true);
    setTimeout(() => {
      const subj = overrideSubject || selectedSubject;
      const md = overrideMood || selectedMood;
      const sty = overrideStyle || selectedStyle;
      const lgt = selectedLighting;
      const rat = selectedRatio;

      let engineSuffix = '--v 6.0';
      if (selectedEngine === 'dalle3') engineSuffix = '--dalle3 HD quality';
      if (selectedEngine === 'stableDiffusion') engineSuffix = '--steps 30, cfg 7.5, sdxl';

      const customExtra = customKeyword.trim() ? `, ${customKeyword}` : '';
      const modifierExtra = aiModifier.trim() ? `, ${aiModifier}` : '';

      const combinedEn = `${subj.labelEn}, ${md.labelEn}, ${sty.labelEn}, ${lgt.labelEn}${customExtra}${modifierExtra} ${rat.labelEn} ${engineSuffix}`;
      
      const combinedFa = `${subj.labelFa}، با حال و هوای ${md.labelFa}، استایل ${sty.labelFa}، نورپردازی ${lgt.labelFa}${customKeyword ? `، با جزئیات ${customKeyword}` : ''} (${selectedEngine === 'midjourney' ? 'میدجرنی v6' : selectedEngine === 'dalle3' ? 'دالی ۳' : 'استیبل دیفوزیون'})`;

      const newGen: GeneratedPrompt = {
        id: `gen-${Date.now()}`,
        title: `${subj.labelFa} (${md.labelFa})`,
        persianText: combinedFa,
        englishText: combinedEn,
        category: 'cyberpunk',
        style: sty.labelFa,
        mood: md.labelFa,
        aspectRatio: rat.labelEn,
        lighting: lgt.labelFa,
        engine: selectedEngine,
        likes: Math.floor(Math.random() * 50) + 10
      };

      setCurrentPrompt(newGen);
      setIsGenerating(false);
      showToast('پرامپت جادویی با موفقیت ساخته شد! ⚡');
    }, 280);
  };

  // AI Prompt Refine with built-in AI
  const handleAiRefine = async () => {
    setIsAiRewriting(true);
    try {
      const promptText = `Rewrite and enhance this AI image prompt to be extremely vivid, cinematic, and professional for Midjourney v6. Keep it in English prompt format with commas and descriptive tags. Original: ${currentPrompt.englishText}`;
      const res = await ai.generate(promptText);
      if (res && res.trim()) {
        const backtick = "`";
const cleaned = res.replace(new RegExp(backtick + backtick + backtick + "[a-z]*\\n?", "g"), "").replace(new RegExp(backtick + backtick + backtick, "g"), "").trim();
        setCurrentPrompt(prev => ({
          ...prev,
          englishText: `${cleaned} ${prev.aspectRatio} --v 6.0`
        }));
        showToast('پرامپت با هوش مصنوعی هوشمندتر و جزئی‌تر شد! ✨');
      }
    } catch (err) {
      showToast('خطا در ارتباط با هوش مصنوعی. لطفاً دوباره تلاش کنید.');
    } finally {
      setIsAiRewriting(false);
    }
  };

  const copyToClipboard = (text: string, label: string = 'متن') => {
    navigator.clipboard.writeText(text);
    showToast(`${label} با موفقیت کپی شد! 📋`);
  };

  const toggleFavorite = (item: { id: string; title: string; englishText: string; persianText: string; category?: string }) => {
    const exists = favorites.some(f => f.promptId === item.id || f.id === item.id);
    if (exists) {
      setFavorites(favorites.filter(f => f.promptId !== item.id && f.id !== item.id));
      showToast('از لیست علاقه‌مندی‌ها حذف شد');
    } else {
      const newFav: FavoriteItem = {
        id: `fav-${Date.now()}`,
        promptId: item.id,
        title: item.title,
        englishText: item.englishText,
        persianText: item.persianText,
        category: item.category || 'art',
        created_at: new Date().toISOString()
      };
      setFavorites([newFav, ...favorites]);
      showToast('به علاقه‌مندی‌های شما اضافه شد! ❤️');
    }
  };

  const publishToCommunity = async () => {
    try {
      const newPromptRecord = {
        title: currentPrompt.title,
        persianText: currentPrompt.persianText,
        englishText: currentPrompt.englishText,
        category: currentPrompt.category,
        style: currentPrompt.style,
        mood: currentPrompt.mood,
        likes: 1,
        imageUrl: MOCK_PROMPTS[Math.floor(Math.random() * MOCK_PROMPTS.length)].imageUrl
      };
      await db.insert('prompts', newPromptRecord);
      const fresh = await db.list('prompts');
      if (fresh) setCommunityPrompts(fresh as PromptItem[]);
      showToast('پرامپت شما با موفقیت در گالری جامعه منتشر شد! 🚀');
      setActiveTab('community');
    } catch (err) {
      showToast('خطا در انتشار پرامپت در جامعه');
    }
  };

  const handleLikePrompt = async (id: string, currentLikes: number) => {
    try {
      await db.update('prompts', id, { likes: currentLikes + 1 });
      setCommunityPrompts(prev => prev.map(p => p.id === id ? { ...p, likes: p.likes + 1 } : p));
      showToast('لایک شما ثبت شد! 💖');
    } catch (err) {
      // Optimistic fallback
      setCommunityPrompts(prev => prev.map(p => p.id === id ? { ...p, likes: p.likes + 1 } : p));
      showToast('لایک شما ثبت شد! 💖');
    }
  };

  const filteredCommunity = useMemo(() => {
    return communityPrompts.filter(item => {
      const matchesSearch = communitySearch.trim() === '' || 
        item.title.toLowerCase().includes(communitySearch.toLowerCase()) || 
        item.persianText.toLowerCase().includes(communitySearch.toLowerCase()) ||
        item.englishText.toLowerCase().includes(communitySearch.toLowerCase());
      
      const matchesCategory = categoryFilter === 'all' || item.category === categoryFilter;
      return matchesSearch && matchesCategory;
    });
  }, [communityPrompts, communitySearch, categoryFilter]);

  return (
    <div dir="rtl" className="min-h-dvh bg-[#0B0F19] text-slate-100 font-sans selection:bg-cyan-500 selection:text-black antialiased relative overflow-x-hidden">
      
      {/* Background Neon Glow Orbs */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-cyan-600/15 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-1/3 left-10 w-[450px] h-[450px] bg-fuchsia-600/15 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-20 right-10 w-[400px] h-[400px] bg-indigo-600/15 rounded-full blur-[130px] pointer-events-none" />

      {/* Toast Notification */}
      {toastMessage && (
        <div aria-live="polite" className="fixed top-5 left-1/2 -translate-x-1/2 z-50 bg-slate-900/95 border border-cyan-500/50 text-cyan-300 px-5 py-3 rounded-2xl shadow-2xl shadow-cyan-500/20 backdrop-blur-md flex items-center gap-3 animate-in fade-in slide-in-from-top-4 duration-300">
          <Sparkles className="w-5 h-5 text-cyan-400 animate-pulse" />
          <span className="text-sm font-medium">{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <header className="sticky top-0 z-40 bg-[#0B0F19]/80 backdrop-blur-xl border-b border-slate-800/80 px-4 lg:px-8 py-3.5 transition-all">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          
          {/* Logo & Brand */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-cyan-500 via-indigo-600 to-fuchsia-500 p-0.5 shadow-lg shadow-cyan-500/30 flex items-center justify-center">
              <div className="w-full h-full bg-[#0B0F19] rounded-[14px] flex items-center justify-center">
                <Wand2 className="w-5 h-5 text-cyan-400 animate-pulse" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-black text-lg tracking-tight bg-gradient-to-l from-cyan-400 via-indigo-300 to-fuchsia-400 bg-clip-text text-transparent">
                  نئون‌پرامپت
                </span>
                <span className="text-[10px] bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 px-2 py-0.5 rounded-full font-bold">
                  نسخه جوانان ۱۵-۳۰
                </span>
              </div>
              <p className="text-xs text-slate-400 hidden sm:block">کارخانه ساخت پرامپت هوش مصنوعی تصویری</p>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1 bg-slate-900/80 border border-slate-800/80 p-1.5 rounded-2xl shadow-inner">
            <button
              onClick={() => setActiveTab('generator')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                activeTab === 'generator'
                  ? 'bg-gradient-to-r from-cyan-500 to-indigo-600 text-white shadow-lg shadow-cyan-500/25 font-bold'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <Wand2 className="w-4 h-4" />
              <span>جادوگر ساخت</span>
            </button>
            <button
              onClick={() => setActiveTab('community')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                activeTab === 'community'
                  ? 'bg-gradient-to-r from-cyan-500 to-indigo-600 text-white shadow-lg shadow-cyan-500/25 font-bold'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <Compass className="w-4 h-4" />
              <span>گالری جامعه</span>
            </button>
            <button
              onClick={() => setActiveTab('pricing')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                activeTab === 'pricing'
                  ? 'bg-gradient-to-r from-cyan-500 to-indigo-600 text-white shadow-lg shadow-cyan-500/25 font-bold'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <Crown className="w-4 h-4 text-amber-400" />
              <span>اشتراک پرو</span>
            </button>
          </nav>

          {/* Right Action Tools */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsFavoritesOpen(true)}
              aria-label="علاقه‌مندی‌ها"
              className="relative p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-cyan-400 hover:border-cyan-500/50 transition-all flex items-center gap-2"
            >
              <Bookmark className="w-5 h-5" />
              <span className="hidden sm:inline text-xs font-bold">ذخیره‌ها</span>
              {favorites.length > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-fuchsia-500 text-white text-[11px] font-black rounded-full flex items-center justify-center shadow-md animate-bounce">
                  {favorites.length}
                </span>
              )}
            </button>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="منوی موبایل"
              className="md:hidden p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-cyan-400"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden pt-4 pb-3 border-t border-slate-800/80 mt-3 flex flex-col gap-2 animate-in slide-in-from-top-2">
            <button
              onClick={() => { setActiveTab('generator'); setMobileMenuOpen(false); }}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium ${
                activeTab === 'generator' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40' : 'text-slate-300'
              }`}
            >
              <Wand2 className="w-4 h-4 text-cyan-400" />
              <span>جادوگر ساخت پرامپت</span>
            </button>
            <button
              onClick={() => { setActiveTab('community'); setMobileMenuOpen(false); }}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium ${
                activeTab === 'community' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40' : 'text-slate-300'
              }`}
            >
              <Compass className="w-4 h-4 text-cyan-400" />
              <span>گالری جامعه (Trending)</span>
            </button>
            <button
              onClick={() => { setActiveTab('pricing'); setMobileMenuOpen(false); }}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium ${
                activeTab === 'pricing' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40' : 'text-slate-300'
              }`}
            >
              <Crown className="w-4 h-4 text-amber-400" />
              <span>اشتراک پرو و پکیج‌ها</span>
            </button>
          </div>
        )}
      <OrganizationServices business={"پلتفرم ساخت پرامپت برای ساخت تصویر با هو"} />
</header>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 lg:px-8 py-6 pb-24">
        
        {/* TAB 1: GENERATOR (Hero Prompt Builder & Live Prompt Result Card) */}
        {activeTab === 'generator' && (
          <div className="space-y-8 animate-in fade-in duration-300">
            
            {/* Hero Banner with Image & Pitch */}
            <div className="relative rounded-3xl overflow-hidden border border-slate-800/80 bg-gradient-to-br from-slate-900/90 via-slate-900/60 to-indigo-950/40 p-6 md:p-10 shadow-2xl shadow-cyan-950/20">
              <div className="absolute inset-0 bg-cover bg-center opacity-15 mix-blend-overlay pointer-events-none" style={{ backgroundImage: `url('/__l5e/assets-v1/d020c4ee-6d67-45a9-9b78-5888ba632b03/prototype-gaming.jpg')` }} />
              <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-7 space-y-4">
                  <div className="inline-flex items-center gap-2 bg-gradient-to-r from-cyan-500/25 to-fuchsia-500/25 border border-cyan-500/40 px-3 py-1 rounded-full text-cyan-300 text-xs font-bold">
                    <Sparkles className="w-3.5 h-3.5 animate-spin text-cyan-400" />
                    <span>بهترین سازنده پرامپت هوش مصنوعی برای نسل جوان</span>
                  </div>
                  <h1 className="text-3xl md:text-5xl font-black tracking-tight leading-tight text-white">
                    ایده‌هاتو به <span className="bg-gradient-to-r from-cyan-400 via-indigo-300 to-fuchsia-400 bg-clip-text text-transparent">شاهکار دیجیتال</span> تبدیل کن
                  </h1>
                  <p className="text-slate-300 text-sm md:text-base leading-relaxed">
                    با چند کلیک ساده، موضوع، حال و هوا، استایل هنری و نورپردازی دلخواهت را انتخاب کن تا پرامپت‌های استاندارد و فوق‌العاده حرفه‌ای برای <span className="text-cyan-400 font-bold">Midjourney v6</span>، <span className="text-fuchsia-400 font-bold">DALL-E 3</span> و <span className="text-indigo-400 font-bold">Stable Diffusion</span> تحویل بگیری.
                  </p>
                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <div className="flex items-center gap-2 bg-slate-800/80 border border-slate-700/60 px-3 py-1.5 rounded-xl text-xs text-slate-300 font-medium">
                      <Zap className="w-4 h-4 text-amber-400" />
                      <span>کپی ۱ کلیکی سریع</span>
                    </div>
                    <div className="flex items-center gap-2 bg-slate-800/80 border border-slate-700/60 px-3 py-1.5 rounded-xl text-xs text-slate-300 font-medium">
                      <Terminal className="w-4 h-4 text-cyan-400" />
                      <span>بهینه‌سازی خودکار انگلیسی</span>
                    </div>
                    <div className="flex items-center gap-2 bg-slate-800/80 border border-slate-700/60 px-3 py-1.5 rounded-xl text-xs text-slate-300 font-medium">
                      <Heart className="w-4 h-4 text-rose-400" />
                      <span>ذخیره در علاقه‌مندی‌ها</span>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-5">
                  <div className="relative rounded-2xl overflow-hidden border border-cyan-500/30 shadow-2xl shadow-cyan-500/20 group">
                    <img 
                      src="/__l5e/assets-v1/d020c4ee-6d67-45a9-9b78-5888ba632b03/prototype-gaming.jpg" 
                      alt="Cyberpunk Gaming Preview" 
                      className="w-full h-56 md:h-64 object-cover object-center group-hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent flex flex-col justify-end p-4">
                      <span className="text-xs text-cyan-400 font-bold">نمونه خروجی میدجرنی v6</span>
                      <p className="text-sm font-bold text-white">سایبرپانک نئونی در توکیو بارانی</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Generator Wizard Section */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* Controls Column */}
              <div className="lg:col-span-7 space-y-6 bg-slate-900/60 backdrop-blur-md border border-slate-800 p-6 md:p-8 rounded-3xl shadow-xl">
                
                <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                  <div className="flex items-center gap-2.5">
                    <SlidersHorizontal className="w-5 h-5 text-cyan-400" />
                    <h2 className="text-lg font-bold text-white">انتخاب پارامترهای جادویی</h2>
                  </div>
                  <button
                    onClick={() => handleBuildPrompt()}
                    disabled={isGenerating}
                    className="flex items-center gap-2 bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-lg shadow-cyan-500/25 transition-all active:scale-95 disabled:opacity-50"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isGenerating ? 'animate-spin' : ''}`} />
                    <span>ساخت و آپدیت پرامپت</span>
                  </button>
                </div>

                {/* AI Engine Selector */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                    <Terminal className="w-3.5 h-3.5 text-cyan-400" />
                    <span>موتور هوش مصنوعی مقصد</span>
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'midjourney', label: 'Midjourney v6', color: 'from-cyan-500/20 to-blue-500/20 border-cyan-500/40 text-cyan-300' },
                      { id: 'dalle3', label: 'DALL-E 3', color: 'from-fuchsia-500/20 to-pink-500/20 border-fuchsia-500/40 text-fuchsia-300' },
                      { id: 'stableDiffusion', label: 'Stable Diffusion', color: 'from-indigo-500/20 to-violet-500/20 border-indigo-500/40 text-indigo-300' },
                    ].map(eng => (
                      <button
                        key={eng.id}
                        onClick={() => setSelectedEngine(eng.id as any)}
                        className={`py-2.5 px-3 rounded-xl border text-xs font-bold transition-all text-center ${
                          selectedEngine === eng.id
                            ? `bg-gradient-to-r ${eng.color} shadow-md`
                            : 'bg-slate-800/40 border-slate-700/60 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {eng.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Subject Selector */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                    <Wand2 className="w-3.5 h-3.5 text-cyan-400" />
                    <span>۱. موضوع اصلی (Subject)</span>
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto pl-1 pr-1 custom-scrollbar">
                    {SUBJECT_OPTIONS.map(subj => (
                      <button
                        key={subj.id}
                        onClick={() => {
                          setSelectedSubject(subj);
                          handleBuildPrompt(subj, selectedMood, selectedStyle);
                        }}
                        className={`text-start px-3.5 py-2.5 rounded-xl border text-xs transition-all flex items-center justify-between ${
                          selectedSubject.id === subj.id
                            ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300 font-bold shadow-sm'
                            : 'bg-slate-800/30 border-slate-700/50 text-slate-300 hover:bg-slate-800/70 hover:border-slate-600'
                        }`}
                      >
                        <span className="truncate">{subj.labelFa}</span>
                        {selectedSubject.id === subj.id && <Check className="w-3.5 h-3.5 text-cyan-400 flex-shrink-0" />}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Mood Selector */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-fuchsia-400" />
                    <span>۲. حال و هوا و فضا (Mood & Atmosphere)</span>
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {MOOD_OPTIONS.map(mood => (
                      <button
                        key={mood.id}
                        onClick={() => {
                          setSelectedMood(mood);
                          handleBuildPrompt(selectedSubject, mood, selectedStyle);
                        }}
                        className={`text-start px-3 py-2 rounded-xl border text-xs transition-all truncate ${
                          selectedMood.id === mood.id
                            ? 'bg-fuchsia-500/20 border-fuchsia-500 text-fuchsia-300 font-bold shadow-sm'
                            : 'bg-slate-800/30 border-slate-700/50 text-slate-300 hover:bg-slate-800/70'
                        }`}
                      >
                        {mood.labelFa}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Style Selector */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-indigo-400" />
                    <span>۳. استایل هنری (Art Style)</span>
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {STYLE_OPTIONS.map(sty => (
                      <button
                        key={sty.id}
                        onClick={() => {
                          setSelectedStyle(sty);
                          handleBuildPrompt(selectedSubject, selectedMood, sty);
                        }}
                        className={`text-start px-3 py-2.5 rounded-xl border text-xs transition-all flex items-center justify-between ${
                          selectedStyle.id === sty.id
                            ? 'bg-indigo-500/20 border-indigo-500 text-indigo-300 font-bold shadow-sm'
                            : 'bg-slate-800/30 border-slate-700/50 text-slate-300 hover:bg-slate-800/70'
                        }`}
                      >
                        <span className="truncate">{sty.labelFa}</span>
                        {selectedStyle.id === sty.id && <Check className="w-3.5 h-3.5 text-indigo-400 flex-shrink-0" />}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Lighting & Ratio Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Lighting */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                      <Sun className="w-3.5 h-3.5 text-amber-400" />
                      <span>نورپردازی (Lighting)</span>
                    </label>
                    <select
                      value={selectedLighting.id}
                      onChange={(e) => {
                        const found = LIGHTING_OPTIONS.find(l => l.id === e.target.value);
                        if (found) setSelectedLighting(found);
                      }}
                      className="w-full bg-slate-800/80 border border-slate-700 rounded-xl px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 font-medium"
                    >
                      {LIGHTING_OPTIONS.map(l => (
                        <option key={l.id} value={l.id}>{l.labelFa}</option>
                      ))}
                    </select>
                  </div>

                  {/* Aspect Ratio */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                      <Maximize2 className="w-3.5 h-3.5 text-cyan-400" />
                      <span>نسبت تصویر (Aspect Ratio)</span>
                    </label>
                    <select
                      value={selectedRatio.id}
                      onChange={(e) => {
                        const found = RATIO_OPTIONS.find(r => r.id === e.target.value);
                        if (found) setSelectedRatio(found);
                      }}
                      className="w-full bg-slate-800/80 border border-slate-700 rounded-xl px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 font-medium"
                    >
                      {RATIO_OPTIONS.map(r => (
                        <option key={r.id} value={r.id}>{r.labelFa}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Custom Details Input */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                    <Sliders className="w-3.5 h-3.5 text-emerald-400" />
                    <span>جزئیات سفارشی دلخواه (اختیاری)</span>
                  </label>
                  <input
                    type="text"
                    value={customKeyword}
                    onChange={(e) => setCustomKeyword(e.target.value)}
                    placeholder="مثلا: گربه کوچک روی شانه، هولوگرام پرنده، رنگ آبی فیروزه‌ای..."
                    className="w-full bg-slate-800/80 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500 font-medium"
                  />
                </div>

              </div>

              {/* Result Preview Column */}
              <div className="lg:col-span-5 space-y-6">
                
                <div className="sticky top-24 bg-gradient-to-b from-slate-900/90 to-slate-900/95 backdrop-blur-xl border border-cyan-500/40 p-6 rounded-3xl shadow-2xl shadow-cyan-950/40 space-y-6">
                  
                  <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-cyan-400 animate-pulse" />
                      <h3 className="font-bold text-sm text-white">خروجی پرامپت هوشمند</h3>
                    </div>
                    <span className="text-[11px] bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 px-2.5 py-1 rounded-full font-bold">
                      آماده برای کپی
                    </span>
                  </div>

                  {/* English Prompt Box (Primary for AI) */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-cyan-300 flex items-center gap-1.5">
                        <Terminal className="w-3.5 h-3.5" />
                        <span>پرامپت انگلیسی (برای Midjourney / DALL-E)</span>
                      </span>
                      <button
                        onClick={() => copyToClipboard(currentPrompt.englishText, 'پرامپت انگلیسی')}
                        className="flex items-center gap-1 text-[11px] bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/40 px-2.5 py-1 rounded-lg transition-all font-bold"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        <span>کپی انگلیسی</span>
                      </button>
                    </div>
                    <div className="relative bg-slate-950/80 border border-slate-800 p-4 rounded-2xl font-mono text-xs text-slate-200 leading-relaxed max-h-40 overflow-y-auto custom-scrollbar select-all">
                      {currentPrompt.englishText}
                    </div>
                  </div>

                  {/* Persian Translation Box */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-fuchsia-300 flex items-center gap-1.5">
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>توضیح فارسی پرامپت</span>
                      </span>
                      <button
                        onClick={() => copyToClipboard(currentPrompt.persianText, 'متن فارسی')}
                        className="flex items-center gap-1 text-[11px] bg-fuchsia-500/20 hover:bg-fuchsia-500/30 text-fuchsia-300 border border-fuchsia-500/40 px-2.5 py-1 rounded-lg transition-all font-bold"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        <span>کپی فارسی</span>
                      </button>
                    </div>
                    <div className="bg-slate-950/60 border border-slate-800 p-3.5 rounded-2xl text-xs text-slate-300 leading-relaxed">
                      {currentPrompt.persianText}
                    </div>
                  </div>

                  {/* Action Buttons: AI Refine, Save & Publish */}
                  <div className="space-y-3 pt-2">
                    <button
                      onClick={handleAiRefine}
                      disabled={isAiRewriting}
                      className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-fuchsia-600 to-pink-600 hover:from-fuchsia-500 hover:to-pink-500 text-white font-bold py-3 px-4 rounded-xl shadow-lg shadow-fuchsia-500/25 transition-all active:scale-98 disabled:opacity-50 text-xs"
                    >
                      <Sparkles className={`w-4 h-4 ${isAiRewriting ? 'animate-spin' : ''}`} />
                      <span>{isAiRewriting ? 'در حال بازنویسی با هوش مصنوعی...' : 'بهینه‌سازی جادویی با هوش مصنوعی (AI Refine)'}</span>
                    </button>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => toggleFavorite(currentPrompt)}
                        className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-xs font-bold transition-all ${
                          favorites.some(f => f.promptId === currentPrompt.id || f.title === currentPrompt.title)
                            ? 'bg-rose-500/20 border-rose-500/50 text-rose-300'
                            : 'bg-slate-800/80 border-slate-700 text-slate-300 hover:bg-slate-800'
                        }`}
                      >
                        <Heart className="w-4 h-4 text-rose-400 fill-rose-400" />
                        <span>ذخیره در نشان‌شده‌ها</span>
                      </button>

                      <button
                        onClick={publishToCommunity}
                        className="flex items-center justify-center gap-2 bg-slate-800/80 hover:bg-slate-750 border border-slate-700 text-cyan-300 py-2.5 px-3 rounded-xl text-xs font-bold transition-all"
                      >
                        <Share2 className="w-4 h-4 text-cyan-400" />
                        <span>اشتراک در گالری جامعه</span>
                      </button>
                    </div>
                  </div>

                </div>

              </div>

            </div>

          </div>
        )}

        {/* TAB 2: COMMUNITY GALLERY */}
        {activeTab === 'community' && (
          <div className="space-y-6 animate-in fade-in duration-300">
            
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/60 border border-slate-800 p-6 rounded-3xl">
              <div>
                <h2 className="text-xl md:text-2xl font-black text-white flex items-center gap-2">
                  <Compass className="w-6 h-6 text-cyan-400" />
                  <span>گالری پرامپت‌های پرطرفدار جامعه</span>
                </h2>
                <p className="text-xs md:text-sm text-slate-400 mt-1">
                  از پرامپت‌های برتر ساخته‌شده توسط دیگر کاربران الهام بگیرید یا با ۱ کلیک کپی کنید.
                </p>
              </div>

              {/* Search & Filter */}
              <div className="flex flex-wrap items-center gap-3">
                <div className="relative min-w-[220px]">
                  <Search className="absolute right-3.5 top-3 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    value={communitySearch}
                    onChange={(e) => setCommunitySearch(e.target.value)}
                    placeholder="جستجو در پرامپت‌ها..."
                    className="w-full bg-slate-950 border border-slate-700/80 rounded-xl pr-10 pl-4 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500 font-medium"
                  />
                </div>

                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="bg-slate-950 border border-slate-700/80 rounded-xl px-3.5 py-2 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 font-medium"
                >
                  <option value="all">همه دسته‌بندی‌ها</option>
                  <option value="cyberpunk">سایبرپانک</option>
                  <option value="anime">انیمه و فانتزی</option>
                  <option value="portrait">پرتره مد</option>
                  <option value="minimal">مینیمال</option>
                  <option value="neon">نئون و گیمینگ</option>
                </select>
              </div>
            </div>

            {/* Community Grid */}
            {filteredCommunity.length === 0 ? (
              <div className="text-center py-20 bg-slate-900/30 border border-slate-800 rounded-3xl space-y-4">
                <Compass className="w-12 h-12 text-slate-600 mx-auto" />
                <h3 className="text-base font-bold text-slate-300">پرامپتی با این مشخصات پیدا نشد</h3>
                <p className="text-xs text-slate-500">میتوانید فیلترها را تغییر دهید یا پرامپت جدیدی بسازید.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredCommunity.map((prompt) => (
                  <div 
                    key={prompt.id} 
                    className="group bg-slate-900/80 border border-slate-800 hover:border-cyan-500/50 rounded-3xl overflow-hidden shadow-lg transition-all duration-300 flex flex-col justify-between"
                  >
                    <div>
                      {prompt.imageUrl && (
                        <div className="relative h-48 overflow-hidden">
                          <img 
                            src={prompt.imageUrl} 
                            alt={prompt.title} 
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" 
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />
                          <span className="absolute top-3 right-3 bg-slate-950/80 backdrop-blur-md border border-slate-700 text-cyan-300 text-[11px] font-bold px-3 py-1 rounded-full">
                            {prompt.style || 'پرامپت هوش مصنوعی'}
                          </span>
                        </div>
                      )}

                      <div className="p-5 space-y-3">
                        <h3 className="font-bold text-sm text-white group-hover:text-cyan-400 transition-colors">
                          {prompt.title}
                        </h3>

                        <div className="bg-slate-950/70 border border-slate-800/80 p-3 rounded-2xl font-mono text-[11px] text-slate-300 leading-relaxed max-h-24 overflow-y-auto custom-scrollbar select-all">
                          {prompt.englishText}
                        </div>

                        <p className="text-xs text-slate-400 line-clamp-2">
                          {prompt.persianText}
                        </p>
                      </div>
                    </div>

                    <div className="px-5 pb-5 pt-2 border-t border-slate-800/80 flex items-center justify-between">
                      <button
                        onClick={() => handleLikePrompt(prompt.id, prompt.likes)}
                        className="flex items-center gap-1.5 text-xs text-rose-400 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 px-3 py-1.5 rounded-xl transition-all font-bold"
                      >
                        <Heart className="w-3.5 h-3.5 fill-rose-400" />
                        <span>{prompt.likes}</span>
                      </button>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => toggleFavorite(prompt)}
                          title="ذخیره"
                          className="p-2 rounded-xl bg-slate-800 text-slate-300 hover:text-rose-400 transition-all"
                        >
                          <Bookmark className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => copyToClipboard(prompt.englishText, 'پرامپت انگلیسی')}
                          className="flex items-center gap-1.5 bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/40 px-3 py-1.5 rounded-xl text-xs font-bold transition-all"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          <span>کپی پرامپت</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

          </div>
        )}

        {/* TAB 3: PRICING & PRO */}
        {activeTab === 'pricing' && (
          <div className="space-y-10 animate-in fade-in duration-300 max-w-5xl mx-auto py-4">
            
            <div className="text-center space-y-3">
              <div className="inline-flex items-center gap-2 bg-amber-500/15 border border-amber-500/30 px-3.5 py-1.5 rounded-full text-amber-300 text-xs font-bold">
                <Crown className="w-4 h-4 text-amber-400 animate-bounce" />
                <span>پلن‌های اشتراک نئون‌پرامپت پرو</span>
              </div>
              <h2 className="text-3xl md:text-4xl font-black text-white">
                دسترسی نامحدود به ابزارهای هوش مصنوعی پیشرفته
              </h2>
              <p className="text-slate-400 text-sm max-w-xl mx-auto">
                برای طراحان، گیمیورها و خالقان دیجیتال که می‌خواهند بدون محدودیت پرامپت‌های حرفه‌ای خلق کنند.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
              
              {/* Free Plan */}
              <div className="bg-slate-900/60 border border-slate-800 p-6 rounded-3xl flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <div>
                    <span className="text-xs font-bold text-slate-400">شروع رایگان</span>
                    <h3 className="text-xl font-black text-white mt-1">پلن عادی</h3>
                  </div>
                  <div className="text-2xl font-black text-white">رایگان</div>
                  <ul className="space-y-3 text-xs text-slate-300">
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-cyan-400" />
                      <span>ساخت روزانه ۱۰ پرامپت</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-cyan-400" />
                      <span>دسترسی به مودهای پایه</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-cyan-400" />
                      <span>کپی ۱ کلیکی پرامپت</span>
                    </li>
                  </ul>
                </div>
                <button
                  onClick={() => setActiveTab('generator')}
                  className="w-full bg-slate-800 hover:bg-slate-750 text-slate-200 font-bold py-3 rounded-xl text-xs transition-all"
                >
                  شروع رایگان
                </button>
              </div>

              {/* Pro Plan (Highlighted) */}
              <div className="bg-gradient-to-b from-slate-900 via-slate-900 to-indigo-950/60 border-2 border-cyan-500/60 p-6 rounded-3xl flex flex-col justify-between space-y-6 shadow-2xl shadow-cyan-500/20 relative">
                <div className="absolute -top-3.5 right-1/2 translate-x-1/2 bg-gradient-to-r from-cyan-500 to-indigo-600 text-white text-[11px] font-black px-4 py-1 rounded-full shadow-lg">
                  پرفروش‌ترین پلن جوانان ⚡
                </div>
                <div className="space-y-4 pt-2">
                  <div>
                    <span className="text-xs font-bold text-cyan-400">ویژه حرفه‌ای‌ها</span>
                    <h3 className="text-xl font-black text-white mt-1">نئون‌پرامپت پرو</h3>
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-black text-white">۹۹,۰۰۰</span>
                    <span className="text-xs text-slate-400">تومان / ماهانه</span>
                  </div>
                  <ul className="space-y-3 text-xs text-slate-200">
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-cyan-400" />
                      <span>ساخت نامحدود پرامپت هوش مصنوعی</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-cyan-400" />
                      <span>بازنویسی پیشرفته با AI Refine اختصاصی</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-cyan-400" />
                      <span>دسترسی به تمامی پارامترهای Midjourney v6</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-cyan-400" />
                      <span>بدون تبلیغات با پشتیبانی VIP</span>
                    </li>
                  </ul>
                </div>
                <button
                  onClick={() => showToast('به درگاه پرداخت امن متصل شدید! (نسخه آزمایشی)')}
                  className="w-full bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-bold py-3.5 rounded-xl text-xs shadow-lg shadow-cyan-500/30 transition-all active:scale-98"
                >
                  خرید اشتراک پرو 🚀
                </button>
              </div>

              {/* Creator Unlimited Plan */}
              <div className="bg-slate-900/60 border border-slate-800 p-6 rounded-3xl flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <div>
                    <span className="text-xs font-bold text-fuchsia-400">استودیو و تیم‌ها</span>
                    <h3 className="text-xl font-black text-white mt-1">پلن کریتور</h3>
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-black text-white">۲۴۹,۰۰۰</span>
                    <span className="text-xs text-slate-400">تومان / ۳ ماهه</span>
                  </div>
                  <ul className="space-y-3 text-xs text-slate-300">
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-fuchsia-400" />
                      <span>تمام امکانات پلن پرو</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-fuchsia-400" />
                      <span>دسترسی زودهنگام به مدل‌های جدید (Sora & DALL-E 4)</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-fuchsia-400" />
                      <span>تخفیف ویژه دوره‌های آموزش هوش مصنوعی</span>
                    </li>
                  </ul>
                </div>
                <button
                  onClick={() => showToast('پلن کریتور انتخاب شد! (نسخه آزمایشی)')}
                  className="w-full bg-gradient-to-r from-fuchsia-600 to-pink-600 hover:from-fuchsia-500 hover:to-pink-500 text-white font-bold py-3 rounded-xl text-xs shadow-lg shadow-fuchsia-500/20 transition-all"
                >
                  انتخاب پلن کریتور ✨
                </button>
              </div>

            </div>

          </div>
        )}

      </main>

      {/* Favorites Drawer Modal */}
      {isFavoritesOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md bg-slate-950 border-s border-slate-800 h-full flex flex-col shadow-2xl animate-in slide-in-from-left duration-300">
            
            <div className="p-5 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bookmark className="w-5 h-5 text-fuchsia-400" />
                <h3 className="font-bold text-base text-white">پرامپت‌های ذخیره‌شده ({favorites.length})</h3>
              </div>
              <button 
                onClick={() => setIsFavoritesOpen(false)}
                className="p-2 rounded-xl bg-slate-900 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4 custom-scrollbar">
              {favorites.length === 0 ? (
                <div className="text-center py-20 space-y-3">
                  <Heart className="w-12 h-12 text-slate-700 mx-auto" />
                  <p className="text-sm font-bold text-slate-400">هنوز پرامپتی را ذخیره نکرده‌اید</p>
                  <p className="text-xs text-slate-600">با کلیک روی آیکون قلب، پرامپت‌های محبوبتان را اینجا نگه دارید.</p>
                </div>
              ) : (
                favorites.map(fav => (
                  <div key={fav.id} className="bg-slate-900/90 border border-slate-800 p-4 rounded-2xl space-y-3 shadow-md">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-white">{fav.title}</span>
                      <button
                        onClick={() => toggleFavorite({ id: fav.promptId || fav.id, title: fav.title, englishText: fav.englishText, persianText: fav.persianText })}
                        className="text-rose-400 hover:text-rose-300 text-xs font-bold"
                      >
                        حذف
                      </button>
                    </div>
                    <div className="bg-slate-950 p-3 rounded-xl font-mono text-[11px] text-cyan-300 leading-relaxed select-all">
                      {fav.englishText}
                    </div>
                    <div className="flex items-center justify-end">
                      <button
                        onClick={() => copyToClipboard(fav.englishText, 'پرامپت ذخیره‌شده')}
                        className="flex items-center gap-1.5 bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/40 px-3 py-1.5 rounded-xl text-xs font-bold transition-all"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        <span>کپی پرامپت</span>
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="p-4 border-t border-slate-800 text-center text-xs text-slate-500">
              ذخیره شده در حافظه مرورگر شما 🔒
            </div>

          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-slate-800 bg-[#070A12] py-8 px-4 text-center text-slate-500 text-xs">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-black text-slate-300">نئون‌پرامپت (NeonPrompt)</span>
            <span>© ۱۴۰۳ - پلتفرم اختصاصی ساخت پرامپت جوانان</span>
          </div>
          <div className="flex items-center gap-4 text-slate-400">
            <span>میدجرنی v6</span>
            <span>•</span>
            <span>دالی ۳</span>
            <span>•</span>
            <span>استیبل دیفوزیون</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
