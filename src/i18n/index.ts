import i18n from 'i18next'
import LanguageDetector from 'i18next-browser-languagedetector'
import { initReactI18next } from 'react-i18next'
import en from './locales/en.json'
import ptBR from './locales/pt-BR.json'

/**
 * Internationalization. English (`en`) is the source language; every key
 * must also exist in every other locale (checked by locales.test.ts).
 * To add a language, see docs/how-to/add-a-language.md.
 */
export const LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'pt-BR', label: 'Português (Brasil)' },
] as const

export type LanguageCode = (typeof LANGUAGES)[number]['code']

export const DEFAULT_LANGUAGE: LanguageCode = 'en'
export const LANGUAGE_STORAGE_KEY = 'overload.language'

export const resources = {
  en: { translation: en },
  'pt-BR': { translation: ptBR },
} as const satisfies Record<LanguageCode, unknown>

/** Maps browser languages (e.g. "pt", "pt-PT", "en-US") to a supported code. */
export function toSupportedLanguage(language: string): LanguageCode {
  const lower = language.toLowerCase()
  if (lower.startsWith('pt')) return 'pt-BR'
  return DEFAULT_LANGUAGE
}

void i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: DEFAULT_LANGUAGE,
    supportedLngs: LANGUAGES.map((language) => language.code),
    interpolation: { escapeValue: false }, // React already escapes
    detection: {
      order: ['localStorage', 'navigator'],
      lookupLocalStorage: LANGUAGE_STORAGE_KEY,
      caches: ['localStorage'],
      convertDetectedLanguage: toSupportedLanguage,
    },
  })

i18n.on('languageChanged', (language) => {
  document.documentElement.lang = language
})

export default i18n
