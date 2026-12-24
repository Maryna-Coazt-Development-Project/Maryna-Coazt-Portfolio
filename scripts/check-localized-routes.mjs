import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const locales = ['ms', 'hi', 'ar', 'zh'];
const routes = [
  ['home', 'index.html'],
  ['about', 'about.html'],
  ['history', 'history.html'],
  ['discord', 'discord.html'],
  ['development', 'github.html'],
  ['members', 'member.html'],
  ['forbidden', '403.html'],
  ['not-found', '404.html'],
  ['maintenance', 'maintenance.html'],
  ['settings', 'settings/index.html'],
  ['language settings', 'settings/language/index.html'],
  ['appearance settings', 'settings/appearance/index.html'],
  ['accessibility settings', 'settings/accessibility/index.html'],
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
console.log(`Localized route check passed: ${locales.length} locales × ${routes.length} routes.`);
