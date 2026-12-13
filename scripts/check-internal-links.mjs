import { readdir, access, readFile } from 'node:fs/promises';
import path from 'node:path';

const dist = path.resolve('dist');
const basePath = '/Maryna-Coazt-Portfolio/';
const siteOrigin = 'https://maryna-coazt-development-project.github.io';
const htmlFiles = [];

async function walk(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) await walk(fullPath);
    else if (entry.isFile() && entry.name.endsWith('.html')) htmlFiles.push(fullPath);
  }
}

async function exists(file) {
  try { await access(file); return true; } catch { return false; }
}

function localTarget(urlPath) {
  if (!urlPath.startsWith(basePath)) return null;
  const relative = decodeURIComponent(urlPath.slice(basePath.length)).replace(/^\/+/, '');
  if (relative.split('/').some(part => part === '..')) return null;
  const direct = path.resolve(dist, relative || 'index.html');
  if (!direct.startsWith(dist + path.sep) && direct !== path.join(dist, 'index.html')) return null;
  return [
    direct,
    path.join(direct, 'index.html'),
    relative && !relative.endsWith('.html') ? path.join(direct, 'index.html') : null,
    relative.endsWith('.html') ? path.join(direct, 'index.html') : null,
  ].filter(Boolean);
}

await walk(dist);
const failures = [];
let checked = 0;

for (const file of htmlFiles) {
  const html = await readFile(file, 'utf8');
  const sourceRelative = path.relative(dist, file).replaceAll(path.sep, '/');
  const sourceUrl = new URL(sourceRelative.replace(/\/index\.html$/, '/'), siteOrigin + basePath);
  const attributes = /\b(?:href|src|action)\s*=\s*(["'])(.*?)\1/gi;
  for (const match of html.matchAll(attributes)) {
    const raw = match[2].trim();
    if (!raw || raw.startsWith('#') || /^(?:data:|mailto:|tel:|javascript:|blob:)/i.test(raw)) continue;
    let parsed;
    try { parsed = new URL(raw, sourceUrl); } catch { continue; }
    if (parsed.origin !== siteOrigin || !parsed.pathname.startsWith(basePath)) continue;
    checked++;
    const candidates = localTarget(parsed.pathname) || [];
    let found = false;
    for (const candidate of candidates) {
      if (await exists(candidate)) { found = true; break; }
    }
    if (!found) failures.push({ source: sourceRelative, href: raw, target: parsed.pathname });
  }
}

if (failures.length) {
  console.error('Broken internal website links:');
  for (const failure of failures) console.error(`- ${failure.source}: ${failure.href} -> ${failure.target}`);
  process.exitCode = 1;
} else {
  console.log(`Checked ${checked} internal links across ${htmlFiles.length} generated HTML files.`);
}
