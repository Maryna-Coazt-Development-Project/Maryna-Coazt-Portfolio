export const DEFAULT_LOCALE = 'en' as const;

export const LOCALES = ['en', 'ms', 'hi', 'ar', 'zh'] as const;
export type Locale = (typeof LOCALES)[number];

export const LOCALE_META: Record<Locale, { name: string; nativeName: string; dir: 'ltr' | 'rtl' }> = {
  en: { name: 'English', nativeName: 'English', dir: 'ltr' },
  ms: { name: 'Malay', nativeName: 'Bahasa Melayu', dir: 'ltr' },
  hi: { name: 'Hindi', nativeName: 'हिन्दी', dir: 'ltr' },
  ar: { name: 'Arabic', nativeName: 'العربية', dir: 'rtl' },
  zh: { name: 'Chinese (Simplified)', nativeName: '简体中文', dir: 'ltr' },
};

export function isLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value);
}

/** Resolve a locale from a pathname. Unprefixed paths are the English default. */
export function getLocaleFromPath(pathname: string, basePath = '/'): Locale {
  const base = `/${basePath.split('/').filter(Boolean).join('/')}`;
  const prefix = base === '/' ? '' : base;
  const pathWithoutBase = prefix && pathname.startsWith(prefix) ? pathname.slice(prefix.length) : pathname;
  const firstSegment = pathWithoutBase.replace(/^\/+/, '').split('/')[0];
  return isLocale(firstSegment) ? firstSegment : DEFAULT_LOCALE;
}

/** Remove a locale prefix while retaining the rest of the path and query-independent URL shape. */
export function getUnlocalizedPath(pathname: string): string {
  const normalized = pathname.startsWith('/') ? pathname : `/${pathname}`;
  const segments = normalized.split('/');
  if (segments.length > 1 && isLocale(segments[1])) {
    const remainder = `/${segments.slice(2).join('/')}`;
    return remainder === '/' ? '/' : remainder;
  }
  return normalized || '/';
}

/** Build a locale URL while preserving GitHub Pages' configured repository base path. */
export function localizePath(pathname: string, locale: Locale, basePath = '/'): string {
  const base = `/${basePath.split('/').filter(Boolean).join('/')}`;
  const basePrefix = base === '/' ? '' : base;
  const withoutBase = basePrefix && pathname.startsWith(basePrefix) ? pathname.slice(basePrefix.length) : pathname;
  const unlocalized = getUnlocalizedPath(withoutBase || '/');
  const localized = locale === DEFAULT_LOCALE ? unlocalized : `/${locale}${unlocalized === '/' ? '/' : unlocalized}`;
  return `${basePrefix}${localized}` || '/';
}
