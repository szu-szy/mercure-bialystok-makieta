const FOCUSABLE = 'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])';

export function initNav({ scrollTo, lenis }) {
  const header = document.querySelector('.site-header');
  const burger = document.querySelector('.menu-toggle');
  const drawer = document.getElementById('drawer');
  if (!header || !burger || !drawer) return;

  const fab = document.querySelector('.call-fab');
  fab?.classList.add('is-armed');
  let lastY = window.scrollY;
  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle('is-scrolled', y > 40);
    // przycisk telefonu pojawia się po zjechaniu z pierwszego ekranu
    fab?.classList.toggle('is-visible', y > window.innerHeight * 0.6);
    const goingDown = y > lastY && y > 600;
    const keep = header.contains(document.activeElement);
    header.classList.toggle('is-hidden', goingDown && !keep);
    lastY = y;
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  header.addEventListener('focusin', () => header.classList.remove('is-hidden'));
  onScroll();

  const open = () => {
    drawer.hidden = false;
    requestAnimationFrame(() => drawer.classList.add('is-open'));
    burger.setAttribute('aria-expanded', 'true');
    lenis?.stop();
    document.body.style.overflow = 'hidden';
    drawer.querySelector('.drawer__close').focus();
  };
  const close = (returnFocus = true) => {
    drawer.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
    lenis?.start();
    document.body.style.overflow = '';
    setTimeout(() => { drawer.hidden = true; }, 450);
    if (returnFocus) burger.focus();
  };

  burger.addEventListener('click', open);
  drawer.addEventListener('click', (e) => {
    if (e.target.closest('[data-close]')) close();
  });
  drawer.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { close(); return; }
    if (e.key !== 'Tab') return;
    const items = [...drawer.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null);
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    const id = link.getAttribute('href');
    if (id === '#' || id.length < 2) return;
    const target = document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    if (drawer.contains(link)) close(false);
    scrollTo(target);
    history.replaceState(null, '', id);
    target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  });

  const links = [...document.querySelectorAll('.main-nav a')];
  const sections = links.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      links.forEach((a) => {
        if (a.getAttribute('href') === `#${entry.target.id}`) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach((s) => io.observe(s));
}
