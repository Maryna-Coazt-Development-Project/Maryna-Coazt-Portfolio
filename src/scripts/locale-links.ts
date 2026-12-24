import { localizePath, isLocale, DEFAULT_LOCALE } from '../i18n/config';

const basePath = import.meta.env.BASE_URL;
const localeFromDocument = () => {
  const value = document.documentElement.lang;
  return isLocale(value) ? value : DEFAULT_LOCALE;
};

function localizeInternalLinks() {
  const locale = localeFromDocument();
  document.querySelectorAll<HTMLAnchorElement>('a[href]').forEach((anchor) => {
    const raw = anchor.getAttribute('href');
    if (!raw || raw.startsWith('#') || raw.startsWith('mailto:') || raw.startsWith('tel:') || raw.startsWith('javascript:')) return;
    let url: URL;
    try { url = new URL(raw, window.location.href); } catch { return; }
    if (url.origin !== window.location.origin || !url.pathname.startsWith(basePath)) return;
    const localized = localizePath(url.pathname, locale, basePath);
    anchor.setAttribute('href', localized + url.search + url.hash);
  });
}

localizeInternalLinks();
document.addEventListener('astro:page-load', localizeInternalLinks);
