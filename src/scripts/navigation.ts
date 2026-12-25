function initializeNavigation() {
  const menuButton = document.querySelector<HTMLButtonElement>('.menu-toggle');
  const navigation = document.querySelector<HTMLElement>('.main-nav');

  if (!menuButton || !navigation || menuButton.dataset.navigationReady === 'true') return;
  menuButton.dataset.navigationReady = 'true';

  const isCompact = () => window.matchMedia('(max-width: 1100px)').matches;
  const isMalay = document.documentElement.lang === 'ms';
  const isHindi = document.documentElement.lang === 'hi';
  const isArabic = document.documentElement.lang === 'ar';
  const isChinese = document.documentElement.lang === 'zh';
  const setMenuOpen = (open: boolean) => {
    navigation.classList.toggle('open', open);
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? (isMalay ? 'Tutup menu navigasi' : isHindi ? 'नेविगेशन मेनू बंद करें' : isArabic ? 'إغلاق قائمة التنقل' : isChinese ? '关闭导航菜单' : 'Close navigation menu') : (isMalay ? 'Buka menu navigasi' : isHindi ? 'नेविगेशन मेनू खोलें' : isArabic ? 'فتح قائمة التنقل' : isChinese ? '打开导航菜单' : 'Open navigation menu'));
    menuButton.textContent = open ? '×' : '☰';
  };

  menuButton.addEventListener('click', () => {
    setMenuOpen(menuButton.getAttribute('aria-expanded') !== 'true');
  });

  navigation.querySelectorAll<HTMLAnchorElement>('a').forEach((link) => {
    link.addEventListener('click', () => setMenuOpen(false));
  });

  document.addEventListener('pointerdown', (event) => {
    if (!isCompact() || !navigation.classList.contains('open')) return;
    const target = event.target;
    if (target instanceof Node && !navigation.contains(target) && !menuButton.contains(target)) {
      setMenuOpen(false);
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && navigation.classList.contains('open')) {
      setMenuOpen(false);
      menuButton.focus();
    }
  });

  window.addEventListener('resize', () => {
    if (!isCompact()) setMenuOpen(false);
  });
}

document.addEventListener('astro:page-load', initializeNavigation);
initializeNavigation();
