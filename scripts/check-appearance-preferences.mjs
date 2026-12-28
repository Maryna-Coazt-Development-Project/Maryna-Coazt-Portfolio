import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const css = readFileSync('public/design-system.css', 'utf8');
const script = readFileSync('public/script.js', 'utf8');
const layout = readFileSync('src/layouts/SiteLayout.astro', 'utf8');
const appearance = readFileSync('src/pages/settings/appearance/index.astro', 'utf8');
const serviceWorker = readFileSync('public/sw.js', 'utf8');

const palettes = ['midnight', 'daylight', 'evergreen', 'amethyst'];
for (const palette of palettes) {
  if (palette === 'midnight') {
    assert.ok(css.includes('Midnight deliberately inherits the original site styling unchanged.'), 'Midnight must preserve the original design.');
  } else {
    assert.ok(css.includes(`data-background-style="${palette}"`), `Missing ${palette} palette CSS.`);
  }
  if (palette !== 'midnight') {
    assert.ok(css.includes(`html[data-background-style="${palette}"] body {`), `Missing dark ${palette} surface tokens.`);
    assert.ok(css.includes(`html[data-background-style="${palette}"] body.light {`), `Missing light ${palette} surface tokens.`);
  }
  assert.ok(appearance.includes(`key: '${palette}'`), `Appearance selector is missing ${palette}.`);
  assert.ok(script.includes(`'${palette}'`), `Preference controller does not validate ${palette}.`);
}

for (const phrase of [
  'mcdp-theme', 'mcdp-background-style', 'window.mcdpApplyBackgroundStyle',
  "addEventListener('storage'", "addEventListener('visibilitychange'",
  "addEventListener('astro:page-load'"
]) {
  assert.ok(script.includes(phrase), `Preference restore/synchronization is missing: ${phrase}`);
}
assert.ok(layout.includes('data-base-path={basePath}'), 'Shared layout must expose the deployed base path.');
assert.ok(layout.includes("localStorage.getItem('mcdp-theme')"), 'Theme must be restored before styles load.');
assert.ok(layout.includes("localStorage.getItem('mcdp-background-style')"), 'Background style must be restored before styles load.');
assert.ok(layout.includes("localStorage.getItem('mcdp-language')"), 'Language preference bootstrap is missing.');
for (const palette of palettes) {
  assert.ok(appearance.includes(`data-background-choice={style.key}`), 'Appearance cards must use delegated palette selection.');
}
assert.ok(css.includes('.development-page .division-card'), 'Official development division card styling must be protected.');
assert.ok(css.includes('.development-page .dev-member'), 'Development member card accents must be protected.');
assert.match(serviceWorker, /const CACHE_VERSION = 'v5';/, 'Service-worker cache must be versioned for the integrated styles.');

function balanced(source, open, close, label) {
  let depth = 0;
  for (const char of source) {
    if (char === open) depth++;
    if (char === close) depth--;
    assert.ok(depth >= 0, `Unexpected closing ${label} delimiter.`);
  }
  assert.equal(depth, 0, `Unbalanced ${label} delimiters.`);
}
const cssWithoutComments = css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g, '');
balanced(cssWithoutComments, '{', '}', 'CSS brace');
balanced(cssWithoutComments, '(', ')', 'CSS parenthesis');

console.log('Appearance integration checks passed: four palettes, light/dark variants, preference persistence, localized bootstrap, branded-card protection, cache version and CSS delimiter balance.');
