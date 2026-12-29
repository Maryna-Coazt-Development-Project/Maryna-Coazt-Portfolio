import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const locales = ['ms', 'hi', 'ar', 'zh'];
const routes = [
  ['home', 'index.html'],
  ['about', 'about.html/index.html'],
  ['history', 'history.html/index.html'],
  ['discord', 'discord.html/index.html'],
  ['development', 'github.html/index.html'],
  ['forbidden', '403.html/index.html'],
  ['not-found', '404.html/index.html'],
  ['maintenance', 'maintenance.html/index.html'],
  ['settings', 'settings/index.html'],
  ['language settings', 'settings/language/index.html'],
  ['appearance settings', 'settings/appearance/index.html'],
  ['accessibility settings', 'settings/accessibility/index.html'],
  ['account management', 'account/index.html'],
  ['account profile editor', 'account/edit-profile/index.html'],
  ['account sign-in', 'account/sign-in/index.html'],
  ['account sign-up', 'account/sign-up/index.html'],
  ['account password recovery', 'account/forgot-password/index.html'],
  ['account password reset', 'account/reset-password/index.html'],
];

for (const locale of locales) {
  for (const [label, route] of routes) {
    const file = join('dist', locale, route);
    assert.ok(existsSync(file), `Missing localized ${label} route: ${file}`);
    const html = readFileSync(file, 'utf8');
    assert.match(html, new RegExp(`<html[^>]*lang=["']${locale}["']`), `Incorrect html lang for ${file}`);
    if (locale === 'ar') {
      assert.match(html, /dir=["']rtl["']/, `Arabic route must declare RTL direction: ${file}`);
    }
  }
}

const excludedPages = [
  { route: '403.html/index.html', label: '403', phrases: ['Access ', 'restricted.', 'This resource is not available with the current access permissions.', 'Return home', 'Contact MCDP'] },
  { route: '404.html/index.html', label: '404', phrases: ['Page not ', 'found.', 'The page may have moved, been renamed, or no longer exists.', 'Return home', 'About MCDP'] },
  { route: 'maintenance.html/index.html', label: 'maintenance', phrases: ['We’ll be ', 'right back.', 'The website is temporarily undergoing maintenance while improvements are being applied.', 'Return home', 'Official Discord'] },
];

for (const locale of locales) {
  for (const page of excludedPages) {
    const html = readFileSync(join('dist', locale, page.route), 'utf8');
    for (const phrase of page.phrases) {
      assert.ok(html.includes(phrase), `Excluded ${page.label} body content changed for ${locale}: missing "${phrase}"`);
    }
  }
}

const sharedScript = readFileSync('public/script.js', 'utf8');
assert.match(sharedScript, /preserveEnglishBody/, 'Shared language script must preserve excluded error-page body content.');

console.log(`Localized route check passed: ${locales.length} locales × ${routes.length} routes; excluded error-page body content preserved.`);
