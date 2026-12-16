'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { translations, Language } from './translations';

interface LangContextType {
  lang: Language;
  setLang: (lang: Language) => void;
  t: (key: keyof typeof translations['de'], params?: Record<string, string | number>) => string;
}

const LangContext = createContext<LangContextType | undefined>(undefined);

export function LangProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Language>('en');

  useEffect(() => {
    try {
      const saved = localStorage.getItem('kalkan_lang') as Language;
      if (saved && ['de', 'tr', 'en'].includes(saved)) {
        setLangState(saved);
      }
    } catch (e) {
      console.error(e);
    }
  }, []);

  const setLang = (newLang: Language) => {
    setLangState(newLang);
    try {
      localStorage.setItem('kalkan_lang', newLang);
    } catch (e) {
      console.error(e);
    }
  };

  const t = (key: keyof typeof translations['de'], params?: Record<string, string | number>): string => {
    const dict = translations[lang] || translations['en'];
    let text = dict[key] || translations['en'][key] || translations['de'][key] || key;

    if (params) {
      Object.entries(params).forEach(([k, val]) => {
        text = text.replace(`{${k}}`, String(val));
      });
    }

    return text;
  };

  return (
    <LangContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LangContext.Provider>
  );
}

export function useLang() {
  const context = useContext(LangContext);
  if (!context) throw new Error('useLang must be used within LangProvider');
  return context;
}

