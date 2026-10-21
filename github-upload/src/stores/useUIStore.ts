import { create } from 'zustand';

interface UIState {
  language: 'zh' | 'en';
  setLanguage: (lang: 'zh' | 'en') => void;
}

export const useUIStore = create<UIState>((set) => ({
  language: 'zh',
  setLanguage: (lang) => set({ language: lang }),
}));