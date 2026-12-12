function initializeNavigation() {
  const menuButton = document.querySelector<HTMLButtonElement>('.menu-toggle');
  const navigation = document.querySelector<HTMLElement>('.main-nav');

  if (!menuButton || !navigation || menuButton.dataset.navigationReady === 'true') return;
  menuButton.dataset.navigationReady = 'true';

  menuButton.addEventListener('click', () => {
    const isOpen = navigation.classList.toggle('open');
    menuButton.textContent = isOpen ? '×' : '☰';
    menuButton.setAttribute('aria-expanded', String(isOpen));
  });

  navigation.querySelectorAll<HTMLAnchorElement>('a').forEach((link) => {
    link.addEventListener('click', () => {
      navigation.classList.remove('open');
      menuButton.textContent = '☰';
      menuButton.setAttribute('aria-expanded', 'false');
    });
  });
}

document.addEventListener('astro:page-load', initializeNavigation);
initializeNavigation();
