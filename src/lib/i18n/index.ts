// src/lib/i18n/index.ts
// One file per language in ./locales; the Translations type is derived from English.
import { en, type Translations } from "./locales/en"
import { es } from "./locales/es"
import { de } from "./locales/de"

export type { Translations }

export const translations: Record<string, Translations> = { en, es, de }

export const LANGUAGE_LABELS: Record<string, string> = {
  en: "English",
  es: "Español",
  de: "Deutsch",
}
