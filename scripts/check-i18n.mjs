import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const locales = ['en', 'ms', 'hi', 'ar', 'zh'];
const files = Object.fromEntries(await Promise.all(locales.map(async (locale) => {
  const source = await readFile(new URL(`../src/i18n/dictionaries/${locale}.ts`, import.meta.url), 'utf8');
  const keys = [...source.matchAll(/^  ([A-Za-z][A-Za-z0-9]*):/gm)].map((match) => match[1]);
  return [locale, { source, keys }];
})));

const expected = files.en.keys;
assert.ok(expected.length > 0, 'English dictionary must define core messages');
for (const locale of locales) {
  const { source, keys } = files[locale];
  assert.deepEqual(keys.slice(0, expected.length), expected, `${locale} dictionary must preserve all English core keys in order`);
  assert.equal(new Set(keys).size, keys.length, `${locale} dictionary must not contain duplicate keys`);
  for (const key of keys) {
    const value = source.match(new RegExp(`^  ${key}: ['"]([^'"]*)['"],?$`, 'm'))?.[1];
    assert.ok(value?.trim(), `${locale}.${key} must have a non-empty translation`);
  }
}
assert.match(files.ar.source, /اللغة/, 'Arabic dictionary must contain Arabic-script content');
assert.match(files.zh.source, /语言/, 'Chinese dictionary must contain Chinese-script content');
console.log(`i18n foundation check passed: ${locales.length} locales, ${expected.length} core messages, optional locale-specific messages supported.`);
