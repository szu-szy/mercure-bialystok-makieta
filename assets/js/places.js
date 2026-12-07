/** Zakładki „W hotelu”: kliknięcie, najechanie, strzałki, Home i End. */
export function initPlaces() {
  const list = document.querySelector('.places__tabs');
  if (!list) return;
  const tabs = [...list.querySelectorAll('[role="tab"]')];
  const select = (tab, focus = false) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(t.getAttribute('aria-controls'));
      panel.hidden = !on;
      panel.classList.toggle('is-active', on);
    });
    if (focus) tab.focus();
  };
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(tab));
    if (fine) tab.addEventListener('pointerenter', () => select(tab));
    tab.addEventListener('keydown', (e) => {
      const map = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 };
      if (!(e.key in map)) return;
      e.preventDefault();
      select(tabs[(map[e.key] + tabs.length) % tabs.length], true);
    });
  });
}
