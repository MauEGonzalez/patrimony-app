import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import es from './locales/es.json';
import en from './locales/en.json';
import { pickLanguage } from '../constants/countries.js';

// Antes de iniciar sesión usamos el idioma del navegador; después, el del perfil
// (ver ProfileProvider, que llama a i18n.changeLanguage).
i18n.use(initReactI18next).init({
  resources: { es: { translation: es }, en: { translation: en } },
  lng: pickLanguage(typeof navigator !== 'undefined' ? navigator.language : 'es'),
  fallbackLng: 'es',
  interpolation: { escapeValue: false }, // React ya escapa el contenido
  returnNull: false,
});

i18n.on('languageChanged', (lng) => {
  if (typeof document !== 'undefined') document.documentElement.lang = lng;
});

export default i18n;
