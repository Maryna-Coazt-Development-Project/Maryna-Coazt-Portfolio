import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const pages = [
  { route: 'index.html', label: 'homepage', title: 'Maryna Coazt Development Project | الموقع الرسمي', description: 'تعرّف على Maryna Coazt Development Project (MCDP)', required: ['تطوير المشاريع', 'مشروع واحد.', 'إمكانات متعددة.', 'من نحن', 'ثلاثة أقسام.', 'منظمة واحدة.', 'مجتمعنا', 'Alti', 'Unbreakilo', 'Sameer', 'RayGaming', '1ts_alticraft', 'unbreakilo', 'ng.whoknowsme', 'raygaming0729'] },
  { route: 'about.html/index.html', label: 'about', title: 'من نحن | MCDP', description: 'استكشف قوائم خوادم Discord ومعايير Maryna Coazt ومبادئها وتعاوناتها ونمو مجتمعها.', required: ['استكشف دليل خوادم Discord', 'من نحن', 'معاييرنا ومبادئنا', 'رؤيتنا', 'مهمتنا'] },
  { route: 'history.html/index.html', label: 'history', title: 'تاريخنا | MCDP', description: 'تاريخ Maryna Coazt وMaryna Coazt Development Project، من بدايات المجتمع في عام 2026 مرورًا بحقبة ChillHub وإعادة هيكلة MCDP.', required: ['MCDP / الأرشيف التاريخي','سجل تطورنا','مجتمع واحد. هويات متعددة.','استكشف الخط الزمني','تأسس عام 2026'] },
  { route: 'discord.html/index.html', label: 'Discord', title: 'خادم Discord | MCDP', description: 'انضم إلى Maryna Coazt، مجتمع الدعم الرسمي لجميع المشاريع التابعة لـ Maryna Coazt Development Project (MCDP). اطّلع على معايير المجتمع واستكشف أقسامنا.', required: ['MCDP / المجتمع', 'المجتمع الرسمي', 'خادم الدعم لجميع المشاريع', 'انضم إلى مجتمع Discord الخاص بنا'] },
  { route: 'github.html/index.html', label: 'development', title: 'التطوير | MCDP', description: 'استكشف أعمال التطوير الرقمي في Maryna Coazt Development Project (MCDP)، بما في ذلك تطوير المواقع ومشاريع الألعاب وتطوير الروبوتات.', required: ['منظمة الشيفرة', 'إنتاج التفاعلات', 'تشغيل الموقع', 'أتمتة Discord'] },
  { route: 'settings/index.html', label: 'settings', title: 'الإعدادات', description: 'إدارة التفضيلات العامة', required: ['الإعدادات', 'التفضيلات العامة', 'المظهر', 'إمكانية الوصول'] },
  { route: 'settings/language/index.html', label: 'language settings', title: 'اللغة', description: 'اختر اللغة المستخدمة', required: ['اختر لغتك المفضلة'], requiredAttributes: ['aria-label="اللغات المتاحة"'] },
  { route: 'settings/appearance/index.html', label: 'appearance settings', title: 'المظهر', description: 'خصّص مظهر موقع MCDP', required: ['المظهر', 'نمط الخلفية', 'Midnight', 'Daylight', 'Evergreen', 'Amethyst'] },
  { route: 'settings/accessibility/index.html', label: 'accessibility settings', title: 'إمكانية الوصول', description: 'استكشف خيارات إمكانية الوصول', required: ['إمكانية الوصول', 'لم يتم الإعداد بعد'] },

  { route: 'account/index.html', label: 'account management', title: 'إدارة الحساب | MCDP', description: 'إدارة حساب MCDP وملفك الشخصي.', required: ['إدارة الحساب', 'اسم العرض', 'عنوان البريد الإلكتروني', 'الأمان'] },
  { route: 'account/sign-in/index.html', label: 'account sign-in', title: 'تسجيل الدخول | MCDP', description: 'إدارة حساب MCDP وملفك الشخصي.', required: ['تسجيل الدخول', 'عنوان البريد الإلكتروني', 'كلمة المرور'] },
  { route: 'account/sign-up/index.html', label: 'account sign-up', title: 'إنشاء حساب | MCDP', description: 'إدارة حساب MCDP وملفك الشخصي.', required: ['إنشاء حساب', 'اسم العرض', 'تأكيد كلمة المرور'] },
  { route: 'account/forgot-password/index.html', label: 'account recovery', title: 'إعادة تعيين كلمة المرور | MCDP', description: 'إدارة حساب MCDP وملفك الشخصي.', required: ['إعادة تعيين كلمة المرور', 'إرسال رابط الاسترداد'] },
  { route: 'account/reset-password/index.html', label: 'account password reset', title: 'اختر كلمة مرور جديدة | MCDP', description: 'إدارة حساب MCDP وملفك الشخصي.', required: ['اختر كلمة مرور جديدة', 'كلمة المرور الجديدة'] },
];

const forbiddenEnglish = [
  'The community, in motion.', 'Connect with', 'Explore MCDP', 'Main navigation',
  'Official MCDP footer', 'Back to top', 'Explore this milestone', 'view evidence',
  'Download PNG', 'Original cooperation agreement', 'Position currently unassigned.',
  'Search positions, departments or people...', 'Expand all', 'Collapse all',
  'Search and filter historical milestones', 'Showing all 30 recorded milestones.'
];

function visibleText(html) {
  return html.replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ').trim();
}

for (const page of pages) {
  const file = join('dist', 'ar', page.route);
  assert.ok(existsSync(file), `Missing generated Arabic ${page.label} page: ${file}`);
  const html = readFileSync(file, 'utf8');
  assert.match(html, /<html[^>]*lang=["']ar["'][^>]*dir=["']rtl["']|<html[^>]*dir=["']rtl["'][^>]*lang=["']ar["']/, `Arabic RTL document attributes missing on ${page.label}`);
  const title = html.match(/<title>([\s\S]*?)<\/title>/i)?.[1] ?? '';
  const description = html.match(/<meta name=["']description["'] content=["']([^"']*)["']/i)?.[1] ?? '';
  assert.ok(title.includes(page.title), `Arabic ${page.label} title is missing localized metadata: ${page.title}`);
  if (page.route.startsWith('account/')) assert.ok(description.includes(page.description), `Arabic ${page.label} description is missing localized metadata: ${page.description}`);
  const text = visibleText(html);
  for (const phrase of page.required) assert.ok(text.includes(phrase), `Arabic ${page.label} page is missing rendered text: ${phrase}`);
  for (const attribute of page.requiredAttributes ?? []) assert.ok(html.includes(attribute), `Arabic ${page.label} page is missing localized control text: ${attribute}`);
  for (const phrase of [...forbiddenEnglish, ...(page.forbidden ?? [])]) assert.ok(!text.includes(phrase), `English fallback remains visible on Arabic ${page.label} page: ${phrase}`);
}

const rtlCss = readFileSync('public/responsive.css', 'utf8');
assert.ok(rtlCss.includes('html[dir="rtl"] .timeline'), 'Arabic RTL timeline overrides are missing.');
assert.ok(rtlCss.includes('html[dir="rtl"] .org-node-children'), 'Arabic RTL organization-chart overrides are missing.');
const sharedScript = readFileSync('public/script.js', 'utf8');
assert.ok(sharedScript.includes('routeLanguage=document.documentElement.lang'), 'Localized route must take priority over stale language preferences.');
for (const phrase of ['العودة إلى الأعلى','إظهار زر العودة إلى الأعلى','arabicAttributeTranslations','preserveEnglishBody']) {
  assert.ok(sharedScript.includes(phrase), `Shared Arabic browser localization is missing: ${phrase}`);
}
const navigationScript = readFileSync('src/scripts/navigation.ts', 'utf8');
assert.ok(navigationScript.includes('إغلاق قائمة التنقل') && navigationScript.includes('فتح قائمة التنقل'), 'Arabic navigation labels are missing.');
const presenceScript = readFileSync('src/scripts/presence.ts', 'utf8');
assert.ok(presenceScript.includes('متصل') && presenceScript.includes('غير متصل'), 'Arabic presence labels are missing.');

console.log(`Rendered Arabic coverage passed: ${pages.length} public and settings pages checked for RTL, visible content, metadata and shared controls.`);
