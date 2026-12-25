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

const zhMetadata: Record<string, PageMetadata> = {
  '/': { title: 'Maryna Coazt Development Project | 官方网站', description: '了解 Maryna Coazt Development Project (MCDP)、其开发部门、领导团队、项目历史和官方 Discord 社区。' },
  '/about.html': { title: '关于我们 | MCDP', description: '了解 Maryna Coazt Development Project、Discord 支持社区、GitHub 组织及其三个开发部门。' },
  '/history.html': { title: '发展历程 | MCDP', description: 'Maryna Coazt、ChillHub Community、Astryne Odyssey 和 Maryna Coazt Development Project 的历史记录。' },
  '/discord.html': { title: 'Discord 社区 | MCDP', description: '了解 Maryna Coazt 官方 Discord 社区、组织架构、社区参与方式和服务器规范。' },
  '/github.html': { title: '开发 | MCDP', description: '探索 Maryna Coazt Development Project 的数字开发工作，包括网站开发、游戏项目和机器人开发。' },
  '/member.html': { title: '成员资料 | MCDP', description: '由成员本人在 Maryna Coazt Development Project 发布的公开个人资料。' },
  '/403.html': { title: '访问受限 | MCDP', description: '您目前没有权限访问此资源。' },
  '/404.html': { title: '页面未找到 | MCDP', description: '在 MCDP 官方网站上找不到您请求的页面。' },
  '/maintenance.html': { title: '维护中 | MCDP', description: 'MCDP 网站正在进行临时维护。' },
  '/settings/': { title: '设置 | MCDP', description: '管理 MCDP 网站的常规偏好设置和选项。' },
  '/settings/language/': { title: '语言 | MCDP', description: '选择 MCDP 网站各页面使用的语言。' },
  '/settings/appearance/': { title: '外观 | MCDP', description: '自定义 MCDP 网站在此设备上的显示方式。' },
  '/settings/accessibility/': { title: '无障碍 | MCDP', description: '查看让 MCDP 网站更易于使用的无障碍选项。' },
};

export function getPageMetadata(locale: Locale, pathname: string, fallback: PageMetadata): PageMetadata {
  const metadata = locale === 'ms' ? msMetadata : locale === 'ar' ? arMetadata : locale === 'zh' ? zhMetadata : null;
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
