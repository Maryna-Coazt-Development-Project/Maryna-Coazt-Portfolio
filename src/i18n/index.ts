import { DEFAULT_LOCALE, LOCALES, LOCALE_META, type Locale } from './config';
import type { CoreMessages } from './types';
import { messages as en } from './dictionaries/en';
import { messages as ms } from './dictionaries/ms';
import { messages as hi } from './dictionaries/hi';
import { messages as ar } from './dictionaries/ar';
import { messages as zh } from './dictionaries/zh';

const dictionaries: Record<Locale, CoreMessages> = { en, ms, hi, ar, zh };

export { DEFAULT_LOCALE, LOCALES, LOCALE_META };
export { getLocaleFromPath, getUnlocalizedPath, localizePath, isLocale } from './config';
export type { Locale, CoreMessages };

/** English is the authoritative fallback for missing or invalid locale input. */
export function getMessages(locale: string): CoreMessages {
  return dictionaries[(LOCALES as readonly string[]).includes(locale) ? locale as Locale : DEFAULT_LOCALE] ?? en;
}
