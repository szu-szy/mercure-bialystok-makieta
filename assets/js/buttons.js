const ARROW = '<svg class="btn__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

/** Owija tekst przycisku w dwie warstwy do efektu przewijanego napisu. */
export function initButtons() {
  document.querySelectorAll('.btn').forEach((btn) => {
    if (btn.querySelector('.btn__roll')) return;
    const hidden = btn.querySelector('.visually-hidden');
    const label = [...btn.childNodes].filter((n) => n.nodeType === Node.TEXT_NODE).map((n) => n.textContent).join('').trim();
    if (!label) return;
    const roll = document.createElement('span');
    roll.className = 'btn__roll';
    const a = document.createElement('span');
    a.textContent = label;
    const b = document.createElement('span');
    b.textContent = label;
    b.setAttribute('aria-hidden', 'true');
    roll.append(a, b);
    btn.replaceChildren(roll);
    if (hidden) btn.append(hidden);
    if (btn.hasAttribute('data-arrow')) btn.insertAdjacentHTML('beforeend', ARROW);
  });
}
