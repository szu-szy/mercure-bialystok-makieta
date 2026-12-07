/** Galerie bloków: miniatury przełączają zdjęcie, strzałki przenoszą fokus. */
export function initGalleries() {
  document.querySelectorAll('[data-gallery]').forEach((gallery) => {
    const slides = [...gallery.querySelectorAll('.feature__slide')];
    const thumbs = [...gallery.querySelectorAll('.feature__thumb')];
    const current = gallery.querySelector('[data-current]');
    const show = (index) => {
      slides.forEach((s, i) => {
        s.classList.toggle('is-active', i === index);
        if (i === index) s.removeAttribute('aria-hidden'); else s.setAttribute('aria-hidden', 'true');
      });
      thumbs.forEach((t, i) => t.setAttribute('aria-pressed', String(i === index)));
      if (current) current.textContent = String(index + 1);
    };
    thumbs.forEach((thumb, i) => {
      thumb.addEventListener('click', () => show(i));
      thumb.addEventListener('keydown', (e) => {
        const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (!step) return;
        e.preventDefault();
        const next = (i + step + thumbs.length) % thumbs.length;
        thumbs[next].focus();
        show(next);
      });
    });
    gallery.querySelector('.feature__stage').addEventListener('click', () => {
      const active = slides.findIndex((s) => s.classList.contains('is-active'));
      show((active + 1) % slides.length);
    });
  });
}
