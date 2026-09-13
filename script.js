const root = document.documentElement;
const themeButton = document.querySelector('.theme-toggle');
const themeColor = document.querySelector('meta[name="theme-color"]');
const navbar = document.querySelector('.navbar');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function applyTheme(theme, save = false) {
  root.dataset.theme = theme;
  const light = theme === 'light';

  themeButton?.setAttribute('aria-pressed', String(light));
  themeButton?.setAttribute('aria-label', `Switch to ${light ? 'dark' : 'light'} mode`);
  themeColor?.setAttribute('content', light ? '#f5f8fa' : '#0c1015');

  if (save) {
    try {
      localStorage.setItem('portfolio-theme', theme);
    } catch (_) {
      // The portfolio still works when browser storage is unavailable.
    }
  }
}

applyTheme(root.dataset.theme || 'dark');
themeButton?.addEventListener('click', () => {
  applyTheme(root.dataset.theme === 'dark' ? 'light' : 'dark', true);
});

const collapse = document.querySelector('#navbarMenu');
document.querySelectorAll('#navbarMenu a').forEach((link) => {
  link.addEventListener('click', () => {
    if (collapse?.classList.contains('show') && window.bootstrap) {
      window.bootstrap.Collapse.getOrCreateInstance(collapse).hide();
    }
  });
});

const navLinks = [...document.querySelectorAll('.nav-link[href^="#"]')];
const sections = [...document.querySelectorAll('main section[id]')];

if ('IntersectionObserver' in window) {
  const sectionObserver = new IntersectionObserver((entries) => {
    const visible = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

    if (!visible) return;
    navLinks.forEach((link) => {
      const active = link.hash === `#${visible.target.id}`;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
  }, { rootMargin: '-28% 0px -62%', threshold: [0, 0.15] });

  sections.forEach((section) => sectionObserver.observe(section));

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -8%', threshold: 0.08 });

  document.querySelectorAll('.reveal').forEach((element) => revealObserver.observe(element));
} else {
  document.querySelectorAll('.reveal').forEach((element) => element.classList.add('is-visible'));
}

function updateNavbar() {
  navbar?.classList.toggle('scrolled', window.scrollY > 20);
}

updateNavbar();
window.addEventListener('scroll', updateNavbar, { passive: true });

if (reduceMotion.matches && window.bootstrap) {
  document.querySelectorAll('.carousel').forEach((element) => {
    window.bootstrap.Carousel.getOrCreateInstance(element).pause();
  });
}

const year = document.querySelector('[data-year]');
if (year) year.textContent = new Date().getFullYear();
