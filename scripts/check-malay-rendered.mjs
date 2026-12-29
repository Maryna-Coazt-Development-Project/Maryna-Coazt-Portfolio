import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const pages = [
  { route: 'index.html', label: 'homepage', required: ['Membangunkan projek,', 'Tiga bahagian.', 'Individu di sebalik', 'Alti', 'Unbreakilo', 'Sameer', 'RayGaming', '1ts_alticraft', 'unbreakilo', 'ng.whoknowsme', 'raygaming0729', 'Terokai MCDP'] },
  { route: 'about.html/index.html', label: 'about', required: ['Terokai direktori pelayan Discord', 'TENTANG KAMI', 'STANDARD & PRINSIP KAMI', 'Visi Kami', 'Misi Kami'] },
  { route: 'history.html/index.html', label: 'history', required: ['MCDP / ARKIB SEJARAH', 'REKOD PERKEMBANGAN KAMI', 'Satu komuniti. Pelbagai identiti.', 'Terokai garis masa', 'DITUBUHKAN 2026'] },
  { route: 'discord.html/index.html', label: 'Discord', required: ['MCDP / KOMUNITI', 'KOMUNITI RASMI', 'Pelayan sokongan untuk setiap projek', 'Sertai Komuniti Discord Kami'] },
  { route: 'github.html/index.html', label: 'development', required: ['PEMBANGUNAN', 'PENGHASILAN INTERAKTIF', 'PENGENDALIAN LAMAN WEB', 'Lawati Organisasi GitHub'] },
  { route: 'settings/index.html', label: 'settings', required: ['Tetapan', 'Keutamaan Umum', 'Penampilan', 'Kebolehcapaian'] },
  { route: 'settings/language/index.html', label: 'language settings', required: ['Pilih bahasa pilihan anda'], requiredAttributes: ['aria-label="Bahasa yang tersedia"'] },
  { route: 'settings/appearance/index.html', label: 'appearance settings', required: ['Penampilan', 'Gaya latar belakang', 'Midnight', 'Daylight', 'Evergreen', 'Amethyst'] },
  { route: 'settings/accessibility/index.html', label: 'accessibility settings', required: ['Kebolehcapaian', 'Belum dikonfigurasikan'] },

  { route: 'account/index.html', label: 'account management', required: ['Pengurusan akaun', 'Utama', 'Keselamatan', 'Tentang Saya', 'Ahli Sejak', 'Edit Profil', 'Alamat e-mel'] },
  { route: 'account/edit-profile/index.html', label: 'account profile editor', required: ['Edit Profil', 'Kembali ke profil', 'Nama paparan', 'Nama pengguna', 'Tentang Saya', 'Simpan perubahan', 'Muat naik gambar', 'Muat naik banner'] },
  { route: 'account/sign-in/index.html', label: 'account sign-in', required: ['Log masuk', 'Alamat e-mel', 'Kata laluan', 'Lupa kata laluan?'] },
  { route: 'account/sign-up/index.html', label: 'account sign-up', required: ['Cipta akaun', 'Nama paparan', 'Sahkan kata laluan'] },
  { route: 'account/forgot-password/index.html', label: 'account recovery', required: ['Tetapkan semula kata laluan', 'Hantar pautan pemulihan'] },
  { route: 'account/reset-password/index.html', label: 'account password reset', required: ['Pilih kata laluan baharu', 'Kata laluan baharu'] },
];
const forbiddenEnglish = [
  'Official website of Maryna Coazt Development Project', 'Explore MCDP',
  'Back to General Preferences', 'Loading member profile', 'Profile unavailable.',
  'This profile is private, has been unpublished, or the link is invalid.',
  'Late 2026 – Ongoing', 'Position currently unassigned.',
];
function visibleText(html) {
  return html.replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ').replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim();
}
for (const page of pages) {
  const file = join('dist', 'ms', page.route);
  assert.ok(existsSync(file), `Missing generated Malay ${page.label} page: ${file}`);
  const html = readFileSync(file, 'utf8');
  assert.match(html, /<html[^>]*lang=["']ms["']/, `Malay document language missing on ${page.label}`);
  const text = visibleText(html);
  for (const phrase of page.required) assert.ok(text.includes(phrase), `Malay ${page.label} page is missing rendered text: ${phrase}`);
  for (const attribute of page.requiredAttributes ?? []) assert.ok(html.includes(attribute), `Malay ${page.label} page is missing localized control text: ${attribute}`);
  for (const phrase of forbiddenEnglish) assert.ok(!text.includes(phrase), `English fallback remains visible on Malay ${page.label} page: ${phrase}`);
}
console.log(`Rendered Malay coverage passed: ${pages.length} generated public and settings pages checked for actual visible text.`);
