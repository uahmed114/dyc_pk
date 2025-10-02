import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './locales/en/common.json';
import ur from './locales/ur/common.json';

const getInitialLang = () => {
  if (typeof window === 'undefined') return 'en';
  const saved = localStorage.getItem('lang');
  if (saved === 'ur' || saved === 'en') return saved;
  const nav = navigator.language || (navigator as any).userLanguage || 'en';
  return nav.startsWith('ur') ? 'ur' : 'en';
};

const updateHtmlLangDir = (lng: string) => {
  if (typeof document === 'undefined') return;
  const html = document.documentElement;
  html.setAttribute('lang', lng === 'ur' ? 'ur' : 'en');
  html.setAttribute('dir', lng === 'ur' ? 'rtl' : 'ltr');
};

const initialLang = getInitialLang();

i18n
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      ur: { translation: ur },
    },
    lng: initialLang,
    fallbackLng: 'en',
    interpolation: { escapeValue: false },
    keySeparator: false,
    returnEmptyString: false,
  })
  .then(() => updateHtmlLangDir(i18n.language));

i18n.on('languageChanged', (lng) => {
  try {
    if (typeof window !== 'undefined') localStorage.setItem('lang', lng);
  } catch {}
  updateHtmlLangDir(lng);
});

export default i18n;
