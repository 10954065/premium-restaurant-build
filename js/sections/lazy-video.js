// A muted looping video that only downloads when near the screen and only plays while visible.
// Phones (or data-saver) get the "-540p" variant if the data file points at "name.mp4".
import { h, onVisible, isPhone } from '../dom.js';

const PRELOAD_MARGIN = '600px';
const PLAY_THRESHOLD = 0.15;

const phoneVariant = (src) => src.replace(/\.mp4$/, '-540p.mp4');
const wantsSmall = () => isPhone() || navigator.connection?.saveData === true;

export function lazyVideo(src, poster) {
  const video = h('video', { muted: true, loop: true, playsinline: true, preload: 'none', poster, 'aria-hidden': 'true' });
  video.muted = true;

  const stopLoading = onVisible(video, (entry) => {
    if (!entry.isIntersecting || video.src) return;
    video.src = wantsSmall() ? phoneVariant(src) : src;
    video.addEventListener('error', () => { if (video.src.endsWith('-540p.mp4')) video.src = src; }, { once: true });
    stopLoading();
  }, { rootMargin: PRELOAD_MARGIN });

  onVisible(video, (entry) => {
    if (entry.intersectionRatio >= PLAY_THRESHOLD) video.play().catch(() => { /* autoplay blocked: poster stays */ });
    else video.pause();
  }, { threshold: [0, PLAY_THRESHOLD] });

  return video;
}
