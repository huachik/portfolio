'use strict';

const THEME_STORAGE_KEY = 'hitode_theme';

function applyTheme(theme) {
  const isDark = theme === 'dark';
  document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');

  const btn = document.getElementById('themeToggle');
  if (btn) {
    btn.textContent = isDark ? 'Светлая тема' : 'Тёмная тема';
    btn.setAttribute('aria-pressed', String(isDark));
  }
}

function initThemeToggle() {
  let savedTheme = 'light';
  try {
    savedTheme = localStorage.getItem(THEME_STORAGE_KEY) || 'light';
  } catch {
    savedTheme = 'light';
  }
  applyTheme(savedTheme);

  const btn = document.getElementById('themeToggle');
  if (!btn) return;

  btn.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    const next = current === 'dark' ? 'light' : 'dark';
    applyTheme(next);

    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Игнорируем ошибку доступа к localStorage (например, в строгом режиме приватного окна)
    }
  });
}

function initFeaturedCarousel() {
  const slides = Array.from(document.querySelectorAll('.carousel-slide'));
  const prevBtn = document.querySelector('.carousel-btn.prev');
  const nextBtn = document.querySelector('.carousel-btn.next');
  if (!slides.length || !prevBtn || !nextBtn) return;

  let current = 0;
  const render = (index) => {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, idx) => {
      slide.classList.toggle('is-active', idx === current);
    });
  };

  prevBtn.addEventListener('click', () => render(current - 1));
  nextBtn.addEventListener('click', () => render(current + 1));
}

function initServiceTabs() {
  const tabs = Array.from(document.querySelectorAll('.service-tab'));
  const groups = Array.from(document.querySelectorAll('.services-cards'));
  if (!tabs.length || !groups.length) return;

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const category = tab.dataset.category;
      tabs.forEach((t) => {
        const isActive = t === tab;
        t.classList.toggle('is-active', isActive);
        t.setAttribute('aria-selected', String(isActive));
      });
      groups.forEach((group) => {
        group.classList.toggle('is-hidden', group.dataset.group !== category);
      });
    });
  });
}

function initCardCarousels() {
  document.querySelectorAll('.card-carousel').forEach((box) => {
    let slides = [];
    try {
      slides = JSON.parse(box.dataset.slides || '[]');
    } catch {
      slides = [];
    }

    const img = box.querySelector('img');
    const label = box.querySelector('.img-placeholder span');
    const prevBtn = box.querySelector('.prev');
    const nextBtn = box.querySelector('.next');
    if (!slides.length || !img || !prevBtn || !nextBtn) return;

    let idx = 0;
    const update = (nextIdx) => {
      idx = (nextIdx + slides.length) % slides.length;
      img.style.display = 'block';
      img.src = slides[idx];
      if (label) label.textContent = slides[idx].split('/').pop();
    };

    prevBtn.addEventListener('click', () => update(idx - 1));
    nextBtn.addEventListener('click', () => update(idx + 1));
  });
}

function initArchiveLightbox() {
  const grid = document.querySelector('.archive-grid');
  const modal = document.getElementById('lightbox');
  if (!grid || !modal) return;

  const modalImg = modal.querySelector('img');
  const closeBtn = modal.querySelector('.lightbox-close');
  let lastFocused = null;

  const close = () => {
    modal.classList.remove('is-open');
    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus();
    }
  };

  grid.addEventListener('click', (event) => {
    const card = event.target.closest('.archive-card');
    if (!card || card.classList.contains('is-missing')) return;

    const src = card.dataset.src;
    const thumb = card.querySelector('img');
    if (!src || !modalImg) return;

    lastFocused = card;
    modalImg.src = src;
    modalImg.alt = thumb ? thumb.alt : 'Работа из архива';
    modal.classList.add('is-open');
    if (closeBtn) closeBtn.focus();
  });

  if (closeBtn) closeBtn.addEventListener('click', close);
  modal.addEventListener('click', (event) => {
    if (event.target === modal) close();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && modal.classList.contains('is-open')) {
      close();
    }
  });
}

async function initRepoMeta() {
  const el = document.getElementById('repoMeta');
  if (!el) return;

  const repo = el.dataset.repo;
  if (!repo) return;

  try {
    const response = await fetch(`https://api.github.com/repos/${encodeURIComponent(repo.split('/')[0])}/${encodeURIComponent(repo.split('/')[1])}`);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const data = await response.json();
    const updated = data.updated_at ? new Date(data.updated_at).toLocaleDateString('ru-RU') : 'недавно';
    el.textContent = `Репозиторий: ${data.full_name} · обновлено ${updated}`;
  } catch {
    el.textContent = `Репозиторий: ${repo} (данные GitHub API временно недоступны)`;
  }
}

function initAnimations() {
  if (typeof gsap === 'undefined') return;
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) return;

  if (typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
  }

  gsap.from('.hero-kicker, .hero-title', {
    y: 24,
    opacity: 0,
    duration: 0.8,
    stagger: 0.14,
    ease: 'power3.out',
    clearProps: 'transform'
  });

  if (typeof ScrollTrigger !== 'undefined') {
    gsap.to('.hero-bg', {
      yPercent: 10,
      ease: 'none',
      scrollTrigger: {
        trigger: '.hero',
        start: 'top top',
        end: 'bottom top',
        scrub: true
      }
    });

    gsap.utils.toArray('.section .section-head, .term-card, .service-card').forEach((el) => {
      gsap.from(el, {
        y: 20,
        opacity: 0,
        duration: 0.65,
        ease: 'power2.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          once: true
        }
      });
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  initThemeToggle();
  initFeaturedCarousel();
  initServiceTabs();
  initCardCarousels();
  initArchiveLightbox();
  initRepoMeta();
  initAnimations();
});
