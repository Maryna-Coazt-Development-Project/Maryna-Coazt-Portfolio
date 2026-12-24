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

export function getPageMetadata(locale: Locale, pathname: string, fallback: PageMetadata): PageMetadata {
  if (locale !== 'ms') return fallback;
  const normalized = pathname.replace(/\/+$/, '') || '/';
  const match = Object.keys(msMetadata).sort((a, b) => b.length - a.length).find((route) =>
    route === '/'
      ? normalized.endsWith('/ms') || normalized.endsWith('/ms/index.html') || normalized === '/'
      : normalized.endsWith(route)
  );
  return match ? msMetadata[match] : fallback;
}
