import type { Locale } from './config';

type PageMetadata = { title: string; description: string };

const msMetadata: Record<string, PageMetadata> = {
  '/': { title: 'Laman Utama | MCDP', description: 'Kenali Maryna Coazt Development Project (MCDP), bahagian pembangunan, pasukan kepimpinan, sejarah projek dan komuniti Discord rasmi.' },
  '/about.html': { title: 'Tentang Kami | MCDP', description: 'Ketahui tentang Maryna Coazt Development Project, komuniti sokongan Discord, organisasi GitHub dan tiga bahagian pembangunannya.' },
  '/history.html': { title: 'Sejarah Kami | MCDP', description: 'Sejarah Maryna Coazt dan Maryna Coazt Development Project, daripada asas komuniti pada tahun 2026 hingga penstrukturan semula MCDP.' },
  '/discord.html': { title: 'Komuniti Discord | MCDP', description: 'Kenali komuniti Discord rasmi Maryna Coazt, struktur organisasi, penyertaan komuniti dan panduan pelayan.' },
  '/github.html': { title: 'Pembangunan | MCDP', description: 'Terokai kerja pembangunan digital Maryna Coazt Development Project, termasuk pembangunan laman web, permainan dan bot.' },
  '/member.html': { title: 'Profil Ahli | MCDP', description: 'Profil ahli yang diterbitkan secara umum oleh pemiliknya di Maryna Coazt Development Project.' },
  '/403.html': { title: 'Akses Terhad | MCDP', description: 'Akses kepada sumber ini adalah terhad.' },
  '/404.html': { title: 'Halaman Tidak Ditemui | MCDP', description: 'Halaman yang diminta tidak ditemui di laman web rasmi MCDP.' },
  '/maintenance.html': { title: 'Penyelenggaraan | MCDP', description: 'Laman web MCDP sedang menjalani penyelenggaraan sementara.' },
  '/settings/': { title: 'Tetapan | MCDP', description: 'Urus keutamaan umum dan pilihan laman web MCDP.' },
  '/settings/language/': { title: 'Bahasa | MCDP', description: 'Pilih bahasa yang digunakan di seluruh laman web MCDP.' },
  '/settings/appearance/': { title: 'Penampilan | MCDP', description: 'Sesuaikan rupa laman web MCDP pada peranti anda.' },
  '/settings/accessibility/': { title: 'Kebolehcapaian | MCDP', description: 'Terokai pilihan kebolehcapaian untuk menjadikan laman web MCDP lebih mudah digunakan.' },
};

const arMetadata: Record<string, PageMetadata> = {
  '/': { title: 'Maryna Coazt Development Project | الموقع الرسمي', description: 'تعرّف على Maryna Coazt Development Project (MCDP) وأقسام التطوير وفريق القيادة وتاريخ المشروع ومجتمع Discord الرسمي.' },
  '/about.html': { title: 'من نحن | MCDP', description: 'تعرّف على Maryna Coazt Development Project ومجتمع الدعم على Discord ومنظمة GitHub وأقسام التطوير الثلاثة.' },
  '/history.html': { title: 'تاريخنا | MCDP', description: 'السجل التاريخي الموثق لـ Maryna Coazt وChillHub Community وAstryne Odyssey وMaryna Coazt Development Project.' },
  '/discord.html': { title: 'مجتمع Discord | MCDP', description: 'تعرّف على مجتمع Maryna Coazt الرسمي على Discord وهيكله التنظيمي ومشاركة المجتمع وإرشادات الخادم.' },
  '/github.html': { title: 'التطوير | MCDP', description: 'استكشف أعمال التطوير الرقمي في Maryna Coazt Development Project، بما في ذلك تطوير المواقع ومشاريع الألعاب والروبوتات.' },
  '/member.html': { title: 'الملف الشخصي للعضو | MCDP', description: 'ملف شخصي ينشره صاحبه على Maryna Coazt Development Project.' },
  '/403.html': { title: 'الوصول مقيّد | MCDP', description: 'الوصول إلى هذا المورد مقيّد.' },
  '/404.html': { title: 'الصفحة غير موجودة | MCDP', description: 'لم يتم العثور على الصفحة المطلوبة في موقع MCDP الرسمي.' },
  '/maintenance.html': { title: 'الصيانة | MCDP', description: 'يخضع موقع MCDP لصيانة مؤقتة.' },
  '/settings/': { title: 'الإعدادات | MCDP', description: 'إدارة التفضيلات العامة وخيارات موقع MCDP.' },
  '/settings/language/': { title: 'اللغة | MCDP', description: 'اختر اللغة المستخدمة في جميع صفحات موقع MCDP.' },
  '/settings/appearance/': { title: 'المظهر | MCDP', description: 'خصّص مظهر موقع MCDP على جهازك.' },
  '/settings/accessibility/': { title: 'إمكانية الوصول | MCDP', description: 'استكشف خيارات إمكانية الوصول لتسهيل استخدام موقع MCDP.' },
};

export function getPageMetadata(locale: Locale, pathname: string, fallback: PageMetadata): PageMetadata {
  const metadata = locale === 'ms' ? msMetadata : locale === 'ar' ? arMetadata : null;
  if (!metadata) return fallback;
  const normalized = pathname.replace(/\/+$/, '') || '/';
  const match = Object.keys(metadata).sort((a, b) => b.length - a.length).find((route) => {
    const normalizedRoute = route.endsWith('/') ? route.slice(0, -1) : route;
    return normalizedRoute === '/'
      ? normalized.endsWith(`/${locale}`) || normalized.endsWith(`/${locale}/index.html`) || normalized === '/'
      : normalized === normalizedRoute || normalized.endsWith(normalizedRoute);
  });
  return match ? metadata[match] : fallback;
}
