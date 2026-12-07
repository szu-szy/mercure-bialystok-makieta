const KEY = 'mercure-nye-modal';
const DELAY_MS = 8000;

/** Okienko Sylwestra: raz na sesję, po 8 s, zamykanie przyciskiem, Esc i kliknięciem w tło. */
export function initNyeModal() {
  const dialog = document.getElementById('nye-modal');
  if (!dialog || typeof dialog.showModal !== 'function') return;
  if (sessionStorage.getItem(KEY)) return;
  let opener = null;

  const close = () => dialog.close();
  dialog.addEventListener('close', () => {
    document.documentElement.style.overflow = '';
    opener?.focus?.({ preventScroll: true });
  });
  dialog.querySelector('[data-modal-close]').addEventListener('click', close);
  dialog.addEventListener('click', (e) => { if (e.target === dialog) close(); });

  setTimeout(() => {
    const drawer = document.getElementById('drawer');
    if (drawer && !drawer.hidden) return;
    opener = document.activeElement;
    sessionStorage.setItem(KEY, '1');
    document.documentElement.style.overflow = 'hidden';
    dialog.showModal();
    dialog.querySelector('[data-modal-close]').focus();
  }, DELAY_MS);
}
