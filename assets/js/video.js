export function initVideo() {
  document.querySelectorAll('[data-video]').forEach((box) => {
    const button = box.querySelector('.video__play');
    button?.addEventListener('click', () => {
      const id = box.dataset.video;
      const iframe = document.createElement('iframe');
      iframe.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1&playsinline=1`;
      iframe.title = 'Film o Hotelu Mercure Białystok';
      iframe.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      iframe.allowFullscreen = true;
      box.replaceChildren(iframe);
      box.classList.add('is-playing');
      iframe.focus();
    });
  });
}
