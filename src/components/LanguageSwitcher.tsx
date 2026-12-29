'use client';

import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import type { Language } from '@/lib/i18n';

type LanguageSwitcherProps = {
  currentLang?: Language;
};

export default function LanguageSwitcher({ currentLang: initialLang }: LanguageSwitcherProps) {
  const router = useRouter();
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
    router.refresh();
  };

  return (
    <div className="flex items-center gap-1 bg-neutral-100 dark:bg-neutral-800 p-1 rounded-lg border border-neutral-200 dark:border-neutral-700">
      <button
        onClick={() => switchLanguage('en')}
        className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors flex items-center gap-1.5 ${
          currentLang === 'en'
            ? 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white shadow-sm'
            : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
        }`}
        title="English"
      >
        <span>🇬🇧</span>
        <span>EN</span>
      </button>
      <button
        onClick={() => switchLanguage('pl')}
        className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors flex items-center gap-1.5 ${
          currentLang === 'pl'
            ? 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white shadow-sm'
            : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
        }`}
        title="Polski"
      >
        <span>🇵🇱</span>
        <span>PL</span>
      </button>
    </div>
  );
}
