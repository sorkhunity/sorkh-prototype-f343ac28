export interface PromptItem {
  id: string;
  title: string;
  persianText: string;
  englishText: string;
  category: 'cyberpunk' | 'anime' | 'portrait' | 'fantasy' | 'minimal' | 'neon';
  style: string;
  mood: string;
  likes: number;
  imageUrl?: string;
  created_at?: string;
  updated_at?: string;
}

export interface FavoriteItem {
  id: string;
  promptId: string;
  title: string;
  englishText: string;
  persianText: string;
  category: string;
  created_at?: string;
}

export type ActiveTab = 'generator' | 'community' | 'pricing';

export interface GeneratedPrompt {
  id: string;
  title: string;
  persianText: string;
  englishText: string;
  category: 'cyberpunk' | 'anime' | 'portrait' | 'fantasy' | 'minimal' | 'neon';
  style: string;
  mood: string;
  aspectRatio: string;
  lighting: string;
  engine: 'midjourney' | 'dalle3' | 'stableDiffusion';
  likes: number;
}
