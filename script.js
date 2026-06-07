/* ============ UTILITIES ============ */
const qs  = (s, el = document) => el.querySelector(s);
const qsa = (s, el = document) => [...el.querySelectorAll(s)];

/* ============ YEAR ============ */
const yearEl = qs('#year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

/* ============ MOBILE NAV ============ */
const hamburger = qs('#hamburger');
const navMenu   = qs('#navMenu');
if (hamburger && navMenu) {
  hamburger.addEventListener('click', () => {
    const expanded = hamburger.getAttribute('aria-expanded') === 'true';
    hamburger.setAttribute('aria-expanded', String(!expanded));
    navMenu.classList.toggle('show');
  });
  navMenu.addEventListener('click', (e) => {
    if (e.target.matches('a') && navMenu.classList.contains('show')) {
      navMenu.classList.remove('show');
      hamburger.setAttribute('aria-expanded', 'false');
    }
  });
}

/* ============ DROPDOWNS ============ */
qsa('.has-dropdown').forEach(item => {
  const btn = item.querySelector('.nav-link');
  const dd  = item.querySelector('.dropdown');
  if (!btn || !dd) return;

  btn.addEventListener('click', () => {
    qsa('.has-dropdown .dropdown').forEach(other => {
      if (other !== dd) {
        other.setAttribute('aria-hidden', 'true');
        other.parentElement.querySelector('.nav-link').setAttribute('aria-expanded', 'false');
      }
    });
    const hidden = dd.getAttribute('aria-hidden') !== 'false';
    dd.setAttribute('aria-hidden', hidden ? 'false' : 'true');
    btn.setAttribute('aria-expanded', hidden ? 'true' : 'false');
  });
});

/* Close dropdowns on outside click / ESC */
document.addEventListener('click', (e) => {
  if (!e.target.closest('.has-dropdown')) {
    qsa('.has-dropdown .dropdown').forEach(dd => {
      dd.setAttribute('aria-hidden', 'true');
      dd.parentElement.querySelector('.nav-link').setAttribute('aria-expanded', 'false');
    });
  }
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    qsa('.has-dropdown .dropdown').forEach(dd => {
      dd.setAttribute('aria-hidden', 'true');
      dd.parentElement.querySelector('.nav-link').setAttribute('aria-expanded', 'false');
    });
    hideLightbox();
  }
});

/* ============ HERO SLIDER ============ */
const slides   = qsa('.slide');
const dotsWrap = qs('.slider__dots');
const prevBtn  = qs('.slider__btn.prev');
const nextBtn  = qs('.slider__btn.next');
let current = 0;
let autoTimer;

function goToSlide(i) {
  if (!slides.length) return;
  slides[current].classList.remove('is-active');
  if (dotsWrap?.children[current]) dotsWrap.children[current].setAttribute('aria-selected', 'false');
  current = (i + slides.length) % slides.length;
  slides[current].classList.add('is-active');
  if (dotsWrap?.children[current]) dotsWrap.children[current].setAttribute('aria-selected', 'true');
}
function nextSlide(){ goToSlide(current + 1); }
function prevSlide(){ goToSlide(current - 1); }

function startAuto(){ stopAuto(); autoTimer = setInterval(nextSlide, 5000); }
function stopAuto(){ if (autoTimer) clearInterval(autoTimer); }

if (dotsWrap) {
  slides.forEach((_, i) => {
    const b = document.createElement('button');
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
    b.addEventListener('click', () => { goToSlide(i); startAuto(); });
    dotsWrap.appendChild(b);
  });
}
prevBtn?.addEventListener('click', () => { prevSlide(); startAuto(); });
nextBtn?.addEventListener('click', () => { nextSlide(); startAuto(); });

// Swipe support
const slidesWrap = qs('.slides');
let startX = 0;
slidesWrap?.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; stopAuto(); }, {passive:true});
slidesWrap?.addEventListener('touchend', (e) => {
  const dx = e.changedTouches[0].clientX - startX;
  if (Math.abs(dx) > 50) dx > 0 ? prevSlide() : nextSlide();
  startAuto();
}, {passive:true});

startAuto();

/* ============ TO TOP BUTTON ============ */
const toTop = qs('#toTop');
window.addEventListener('scroll', () => {
  if (window.scrollY > 300) toTop?.classList.add('show'); else toTop?.classList.remove('show');
});
toTop?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

/* ============ GALLERY LIGHTBOX (FULLSCREEN) ============ */
const galleryItems = qsa('.g-item');
const lb     = qs('#lightbox');
const lbImg  = qs('#lbImg');
const lbPrev = qs('#lbPrev');
const lbNext = qs('#lbNext');
const lbClose= qs('#lbClose');
let gi = 0;

function showLightbox(index){
  if (!galleryItems.length) return;
  gi = ((index % galleryItems.length) + galleryItems.length) % galleryItems.length;
  const src = galleryItems[gi].getAttribute('src');
  lbImg?.setAttribute('src', src);
  lb?.classList.add('show');
  lb?.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden'; // prevent background scroll
}
function hideLightbox(){
  lb?.classList.remove('show');
  lb?.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}
function nextImg(){ showLightbox(gi + 1); }
function prevImg(){ showLightbox(gi - 1); }

galleryItems.forEach((img, index) => {
  img.addEventListener('click', () => showLightbox(index));
  img.setAttribute('tabindex', '0');
  img.addEventListener('keydown', (e) => { if (e.key === 'Enter') showLightbox(index); });
});
lbNext?.addEventListener('click', (e) => { e.stopPropagation(); nextImg(); });
lbPrev?.addEventListener('click', (e) => { e.stopPropagation(); prevImg(); });
lbClose?.addEventListener('click', hideLightbox);
lb?.addEventListener('click', (e) => { if (e.target === lb) hideLightbox(); });

document.addEventListener('keydown', (e) => {
  if (!lb?.classList.contains('show')) return;
  if (e.key === 'Escape') hideLightbox();
  if (e.key === 'ArrowRight') nextImg();
  if (e.key === 'ArrowLeft') prevImg();
});
// Basic swipe on mobile
let startXlb = 0;
lb?.addEventListener('touchstart', (e) => {
  if (!lb.classList.contains('show')) return;
  startXlb = e.touches[0].clientX;
}, {passive:true});
lb?.addEventListener('touchend', (e) => {
  if (!lb.classList.contains('show')) return;
  const dx = e.changedTouches[0].clientX - startXlb;
  if (Math.abs(dx) > 50) dx > 0 ? prevImg() : nextImg();
}, {passive:true});

/* ============ THEME TOGGLE (GLOBAL) ============ */
(function initTheme() {
  const fab  = document.getElementById('themeFab');
  const icon = document.getElementById('themeIcon');

  // prefer saved theme; else default to "amdocs" (light)
  const stored = localStorage.getItem('ias_theme');
  const defaultTheme = stored || 'amdocs';
  setTheme(defaultTheme);

  fab?.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme') || 'amdocs';
    const next    = current === 'amdocs' ? 'amdocs-dark' : 'amdocs';
    setTheme(next);
  });

  function setTheme(mode) {
    document.documentElement.setAttribute('data-theme', mode);
    localStorage.setItem('ias_theme', mode);
    if (icon) icon.textContent = mode === 'amdocs' ? '🌈' : '🌙';
    // subtle global feedback
    document.body.style.transition = 'filter .35s ease';
    document.body.style.filter = 'saturate(1.05)';
    setTimeout(() => (document.body.style.filter = 'saturate(1)'), 240);
  }
})();
