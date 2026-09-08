const root = document.documentElement;
const themeButton = document.querySelector('.theme-toggle');
const themeColor = document.querySelector('meta[name="theme-color"]');

function applyTheme(theme, save = false) {
  root.dataset.theme = theme;
  const light = theme === 'light';
  themeButton.setAttribute('aria-pressed', String(light));
  themeButton.setAttribute('aria-label', `Switch to ${light ? 'dark' : 'light'} mode`);
  themeColor.setAttribute('content', light ? '#f5f8fa' : '#101216');
  if (save) {
    try { localStorage.setItem('portfolio-theme', theme); } catch (_) { /* Storage may be disabled. */ }
  }
}

applyTheme(root.dataset.theme || 'dark');
themeButton.addEventListener('click', () => applyTheme(root.dataset.theme === 'dark' ? 'light' : 'dark', true));

const collapse = document.querySelector('#navbarMenu');
document.querySelectorAll('#navbarMenu a').forEach((link) => link.addEventListener('click', () => {
  if (collapse.classList.contains('show')) bootstrap.Collapse.getOrCreateInstance(collapse).hide();
}));

const links = [...document.querySelectorAll('.nav-link')];
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    links.forEach((link) => link.classList.toggle('active', link.hash === `#${entry.target.id}`));
  });
}, { rootMargin: '-35% 0px -55%' });
document.querySelectorAll('main section[id]').forEach((section) => observer.observe(section));

document.querySelector('[data-year]').textContent = new Date().getFullYear();
