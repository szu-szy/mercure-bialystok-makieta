import { initButtons } from './buttons.js';
import { initMotion } from './motion.js';
import { initNav } from './nav.js';
import { initForm } from './form.js';
import { initVideo } from './video.js';
import { initReviews } from './reviews.js';
import { initNyeModal } from './nye-modal.js';
import { initGalleries } from './gallery.js';
import { initPlaces } from './places.js';

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

initButtons();
const motion = initMotion({ reduced });
initNav({ scrollTo: motion.scrollTo, lenis: motion.lenis });
initForm();
initVideo();
initReviews();
initNyeModal();
initGalleries();
initPlaces();
