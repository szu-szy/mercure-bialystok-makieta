/** Opinie: przewijany pas kart, przyciski wstecz i dalej. */
export function initReviews() {
  const root = document.querySelector('[data-reviews]');
  if (!root) return;
  const track = root.querySelector('.reviews__track');
  const prev = root.querySelector('[data-prev]');
  const next = root.querySelector('[data-next]');
  const step = () => (track.querySelector('.review')?.offsetWidth ?? 300) + 24;
  const update = () => {
    const max = track.scrollWidth - track.clientWidth - 2;
    prev.disabled = track.scrollLeft <= 2;
    next.disabled = track.scrollLeft >= max;
    root.classList.toggle('is-static', max <= 0);
  };
  prev.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: 'smooth' }));
  next.addEventListener('click', () => track.scrollBy({ left: step(), behavior: 'smooth' }));
  track.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
}
