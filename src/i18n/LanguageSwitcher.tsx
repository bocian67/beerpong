'use client';

import { useRouter } from 'next/navigation';

const SUPPORTED_LOCALES = ['en', 'de'] as const;
type Locale = (typeof SUPPORTED_LOCALES)[number];

const LOCALE_LABELS: Record<Locale, string> = {
  en: '🇺🇸',
  de: '🇩🇪',
};

export function LanguageSwitcher({ currentLocale }: { currentLocale: Locale }) {
  const router = useRouter();

  const setLocale = (locale: Locale) => {
    document.cookie = `NEXT_LOCALE=${locale};path=/;max-age=31536000`;
    router.refresh();
    window.location.reload();
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 flex items-center gap-1 bg-zinc-900/90 border border-zinc-700/50 rounded-full px-3 py-1.5 shadow-lg backdrop-blur-sm">
      {SUPPORTED_LOCALES.map((locale) => (
        <button
          key={locale}
          onClick={() => setLocale(locale)}
          className={`text-lg transition-transform hover:scale-110 ${
            currentLocale === locale
              ? 'ring-2 ring-amber-500 rounded-full'
              : 'opacity-60 hover:opacity-100'
          }`}
          title={locale === 'en' ? 'English' : 'Deutsch'}
          aria-label={locale === 'en' ? 'Switch to English' : 'Zu Deutsch wechseln'}
          type="button"
        >
          {LOCALE_LABELS[locale]}
        </button>
      ))}
    </div>
  );
}
