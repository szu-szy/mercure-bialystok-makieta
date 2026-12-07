const HEADER_OFFSET = 76;

/** Dzieli tytuł na słowa w maskach; czytniki ekranu dostają cały tekst. */
function splitWords(el) {
  const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const parts = [];
  el.childNodes.forEach((child) => {
    const isEl = child.nodeType === Node.ELEMENT_NODE;
    if (isEl && child.tagName === 'BR') { parts.push('<br>'); return; }
    const words = child.textContent.replace(/[ \t\n\r]+/g, ' ').split(' ');
    words.forEach((word, i) => {
      if (word) {
        let inner = esc(word);
        if (isEl) { const c = child.cloneNode(false); c.textContent = word; inner = c.outerHTML; }
        parts.push(`<span class="split-line"><span class="split-word">${inner}</span></span>`);
      }
      if (i < words.length - 1) parts.push(' ');
    });
  });
  const plain = el.textContent.replace(/[ \t\n\r]+/g, ' ').trim();
  el.innerHTML = `<span class="visually-hidden">${esc(plain)}</span><span aria-hidden="true">${parts.join('').replace(/ {2,}/g, ' ').trim()}</span>`;
  return el.querySelectorAll('.split-word');
}

function initHeroSlides(reduced) {
  const hero = document.querySelector('.hero');
  const imgs = [...document.querySelectorAll('.hero__img')];
  const tabs = [...document.querySelectorAll('.hero__tab')];
  if (!hero || imgs.length < 2) return;
  const DELAY = 7000;
  let index = 0;
  let timer = null;
  let visible = true;

  const show = (next) => {
    imgs[index].classList.remove('is-active');
    index = (next + imgs.length) % imgs.length;
    imgs[index].classList.add('is-active');
    tabs.forEach((t, i) => {
      t.setAttribute('aria-pressed', String(i === index));
      // restart paska postępu
      t.style.animation = 'none'; void t.offsetWidth; t.style.animation = '';
    });
  };
  const stop = () => { clearInterval(timer); timer = null; };
  const start = () => {
    stop();
    if (reduced || hero.classList.contains('is-paused')) return;
    timer = setInterval(() => { if (visible && !document.hidden) show(index + 1); }, DELAY);
  };

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => { show(i); start(); });
    tab.addEventListener('keydown', (e) => {
      const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!step) return;
      e.preventDefault();
      const next = (i + step + tabs.length) % tabs.length;
      tabs[next].focus();
      show(next);
      start();
    });
  });
  // pauza, gdy użytkownik jest w przełączniku
  const tabsWrap = document.querySelector('.hero__tabs');
  tabsWrap?.addEventListener('focusin', () => { hero.classList.add('is-paused'); stop(); });
  tabsWrap?.addEventListener('focusout', () => { hero.classList.remove('is-paused'); start(); });
  if (reduced) hero.classList.add('is-paused');
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(hero);
  start();
}

function initMagnetic() {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const MAX = 6;
  document.querySelectorAll('.btn').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      el.style.translate = `${((e.clientX - r.left) / r.width - 0.5) * 2 * MAX}px ${((e.clientY - r.top) / r.height - 0.5) * 2 * MAX}px`;
    });
    el.addEventListener('pointerleave', () => { el.style.translate = ''; });
  });
}

/** Ruch strony: Lenis, odsłony słów i zdjęć, parallax, przypięty pas kart, liczniki. */
export function initMotion({ reduced }) {
  const { gsap, ScrollTrigger, Lenis } = window;
  const nativeScrollTo = (target) => {
    const y = target.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET;
    window.scrollTo({ top: y, behavior: reduced ? 'auto' : 'smooth' });
  };

  initHeroSlides(reduced);
  if (!gsap || !ScrollTrigger || reduced) return { scrollTo: nativeScrollTo, lenis: null };

  document.documentElement.classList.add('js-motion');
  gsap.registerPlugin(ScrollTrigger);
  const ease = 'expo.out';

  let lenis = null;
  if (Lenis) {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  // Przypięty poziomy pas kart (desktop) - tworzony jako pierwszy
  const mm = gsap.matchMedia();
  mm.add('(min-width: 901px)', () => {
    document.querySelectorAll('[data-hscroll]').forEach((section) => {
      const track = section.querySelector('.hscroll__track');
      const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);
      gsap.to(track, {
        x: () => -distance(), ease: 'none',
        scrollTrigger: { trigger: section, start: 'top top', end: () => `+=${distance()}`, pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1 },
      });
    });
  });

  // Hero: tytuł słowo po słowie, zdjęcie oddala się przy przewijaniu
  const heroTitle = document.querySelector('.hero__title, .page-hero__title, .nye-hero__title');
  const intro = gsap.timeline({ defaults: { ease } });
  if (heroTitle) intro.from(splitWords(heroTitle), { yPercent: 115, duration: 1.4, stagger: 0.07 }, 0.15);
  intro.from('[data-hero-fade]', { y: 30, opacity: 0, duration: 1.2, stagger: 0.1 }, 0.5);
  const heroMedia = document.querySelector('.hero__media, .page-hero__media');
  if (heroMedia) {
    gsap.fromTo(heroMedia, { scale: 1.15 }, { scale: 1, duration: 2.4, ease: 'power3.out' });
    gsap.to(heroMedia, { yPercent: 18, ease: 'none', scrollTrigger: { trigger: heroMedia.parentElement, start: 'top top', end: 'bottom top', scrub: true } });
  }

  document.querySelectorAll('[data-split]').forEach((el) => {
    gsap.from(splitWords(el), { yPercent: 115, duration: 1.3, stagger: 0.05, ease, scrollTrigger: { trigger: el, start: 'top 85%', once: true } });
  });
  gsap.utils.toArray('[data-fade]').forEach((el) => {
    gsap.to(el, { opacity: 1, y: 0, duration: 1.2, ease, scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
  });
  gsap.utils.toArray('[data-reveal]').forEach((el) => {
    gsap.to(el, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.6, ease: 'expo.inOut', scrollTrigger: { trigger: el, start: 'top 85%', once: true } });
    const img = el.querySelector('img');
    if (img) gsap.from(img, { scale: 1.3, duration: 2, ease, scrollTrigger: { trigger: el, start: 'top 85%', once: true } });
  });
  // Parallax wewnątrz ramek
  gsap.utils.toArray('[data-parallax]').forEach((el) => {
    gsap.set(el, { scale: 1.15 });
    gsap.fromTo(el, { yPercent: -7 }, { yPercent: 7, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  // Elementy kolażu w różnych prędkościach
  gsap.utils.toArray('[data-speed]').forEach((el) => {
    const s = parseFloat(el.dataset.speed);
    gsap.to(el, { yPercent: -s * 10, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  // Liczniki
  document.querySelectorAll('[data-count]').forEach((el) => {
    const end = parseFloat(el.dataset.count);
    const obj = { v: 0 };
    el.textContent = '0';
    gsap.to(obj, { v: end, duration: 2, ease: 'power2.out', onUpdate: () => { el.textContent = Math.round(obj.v).toString(); },
      scrollTrigger: { trigger: el, start: 'top 85%', once: true } });
  });

  // Fokus klawiatury od razu pokazuje ukryty jeszcze element
  document.addEventListener('focusin', (e) => {
    const el = e.target.closest('[data-fade], [data-reveal]');
    if (el) gsap.set(el, { opacity: 1, y: 0, clipPath: 'inset(0% 0% 0% 0%)' });
  });

  initMagnetic();
  window.addEventListener('load', () => ScrollTrigger.refresh());
  const scrollTo = (target) => (lenis ? lenis.scrollTo(target, { offset: -HEADER_OFFSET, duration: 1.2 }) : nativeScrollTo(target));
  return { scrollTo, lenis };
}
