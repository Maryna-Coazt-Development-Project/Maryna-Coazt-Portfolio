let homeObserver: IntersectionObserver | undefined;

function initializeHome() {
  homeObserver?.disconnect();
  const revealTargets = document.querySelectorAll<HTMLElement>(
    '.home-quicklinks, .home-statistics, .home-page .section-heading, .milestone-preview, .announcement-state',
  );

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!reduceMotion && 'IntersectionObserver' in window) {
    homeObserver = new IntersectionObserver((entries, activeObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          activeObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    revealTargets.forEach((element, index) => {
      element.classList.add('home-reveal');
      element.style.setProperty('--home-reveal-delay', `${(index % 3) * 70}ms`);
      homeObserver?.observe(element);
    });
  } else {
    revealTargets.forEach((element) => element.classList.add('is-visible'));
  }
}

document.addEventListener('astro:page-load', initializeHome);
initializeHome();
