'use client';

import { useState, useEffect } from 'react';
import type { Language } from '@/lib/i18n';

type LanguageSwitcherProps = {
  currentLang?: Language;
};

export default function LanguageSwitcher({ currentLang: initialLang }: LanguageSwitcherProps) {
  const [currentLang, setCurrentLang] = useState<Language>(initialLang || 'en');

  useEffect(() => {
    if (initialLang) {
      setCurrentLang(initialLang);
      return;
    }
    const match = document.cookie.match(/(?:^|;)\s*lang=([^;]*)/);
    const lang = match ? decodeURIComponent(match[1]) : 'en';
    if (lang === 'pl' || lang === 'en') {
      setCurrentLang(lang);
    }
  }, [initialLang]);

  const switchLanguage = (lang: Language) => {
    document.cookie = `lang=${lang}; path=/; max-age=31536000; SameSite=Lax`;
    setCurrentLang(lang);
    window.location.reload();
  };

  return (
    <div className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-neutral-100 p-1">
      <button
        type="button"
        onClick={() => switchLanguage('en')}
        className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
          currentLang === 'en'
            ? 'bg-white text-neutral-900 shadow-sm'
            : 'text-neutral-600 hover:text-neutral-900'
        }`}
        title="English"
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => switchLanguage('pl')}
        className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
          currentLang === 'pl'
            ? 'bg-white text-neutral-900 shadow-sm'
            : 'text-neutral-600 hover:text-neutral-900'
        }`}
        title="Polski"
      >
        PL
      </button>
    </div>
  );
}
