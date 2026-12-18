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
  themeColor?.setAttribute('content', light ? '#ffffff' : '#101827');

  if (save) {
    try {
      localStorage.setItem('portfolio-theme', theme);
    } catch (_) {
      // The portfolio still works when browser storage is unavailable.
    }
  }
}

applyTheme(root.dataset.theme || 'light');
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

// One viewer serves each project's own screenshot collection.
const viewer = document.querySelector('.image-viewer');
if (viewer && typeof viewer.showModal === 'function') {
  const viewerImage = viewer.querySelector('.viewer-image');
  const viewerError = viewer.querySelector('.viewer-error');
  const viewerStage = viewer.querySelector('.viewer-stage');
  const zoomButton = viewer.querySelector('.viewer-zoom');
  let collection = [];
  let selected = 0;
  let opener;

  function showImage(index) {
    selected = (index + collection.length) % collection.length;
    const image = collection[selected];
    viewerStage.classList.remove('is-zoomed');
    zoomButton.textContent = 'Zoom in';
    zoomButton.setAttribute('aria-pressed', 'false');
    viewerError.hidden = true;
    viewerImage.src = image.src;
    viewerImage.alt = image.alt;
    viewer.querySelector('#viewer-title').textContent = image.closest('figure')?.querySelector('figcaption')?.textContent || image.alt;
    viewer.querySelector('.viewer-counter').textContent = `${selected + 1} / ${collection.length}`;
    viewer.querySelector('.viewer-original').href = image.src;
  }

  viewerImage.addEventListener('error', () => { viewerError.hidden = false; });
  zoomButton.addEventListener('click', () => {
    const zoomed = viewerStage.classList.toggle('is-zoomed');
    zoomButton.textContent = zoomed ? 'Fit image' : 'Zoom in';
    zoomButton.setAttribute('aria-pressed', String(zoomed));
    viewerStage.scrollTo(0, 0);
  });
  viewer.querySelector('.viewer-close').addEventListener('click', () => viewer.close());
  viewer.querySelector('.viewer-prev').addEventListener('click', () => showImage(selected - 1));
  viewer.querySelector('.viewer-next').addEventListener('click', () => showImage(selected + 1));
  viewer.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      showImage(selected + (event.key === 'ArrowRight' ? 1 : -1));
    }
  });
  viewer.addEventListener('click', (event) => {
    if (event.target !== viewer) return;
    const rect = viewer.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) viewer.close();
  });
  viewer.addEventListener('close', () => {
    document.body.classList.remove('gallery-open');
    opener?.focus({ preventScroll: true });
  });

  document.querySelectorAll('.project-media .carousel').forEach((carousel) => {
    const images = [...carousel.querySelectorAll('.carousel-item img')];
    if (!images.length) return;
    carousel.classList.add('has-gallery');
    const toolbar = document.createElement('div');
    toolbar.className = 'gallery-toolbar';
    const counter = document.createElement('span');
    counter.className = 'gallery-counter';
    const expand = document.createElement('button');
    expand.type = 'button';
    expand.className = 'gallery-expand';
    expand.innerHTML = 'View full size <i class="bi bi-arrows-fullscreen" aria-hidden="true"></i>';
    const projectName = carousel.closest('.project-card').querySelector('h3').textContent;
    expand.setAttribute('aria-label', `View ${projectName} screenshots at full size`);
    toolbar.append(counter, expand);
    carousel.append(toolbar);
    const updateCounter = () => {
      const active = images.findIndex((image) => image.closest('.carousel-item').classList.contains('active'));
      counter.textContent = `${String(active + 1).padStart(2, '0')} / ${String(images.length).padStart(2, '0')}`;
    };
    updateCounter();
    carousel.addEventListener('slid.bs.carousel', updateCounter);
    expand.addEventListener('click', () => {
      opener = expand;
      collection = images;
      const active = images.findIndex((image) => image.closest('.carousel-item').classList.contains('active'));
      viewer.querySelector('#viewer-project').textContent = projectName;
      showImage(Math.max(0, active));
      viewer.showModal();
      document.body.classList.add('gallery-open');
    });
  });
}
