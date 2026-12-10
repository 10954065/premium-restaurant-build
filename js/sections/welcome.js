// The maison's welcome: on a first visit the KORA seal fades in over linen for a moment, then the
// page. Whether to show it is decided in <head> before paint (html.is-welcoming: first visit, and
// never with reduced motion). This records the visit, lets any key, tap or scroll skip it, and
// removes the layer when it is done. Without JavaScript the CSS animation still fades it away.
const WELCOMED_KEY = 'kora-welcomed';
const SKIP_EVENTS = ['keydown', 'pointerdown', 'wheel', 'touchstart'];
const SKIP_FADE_MS = 300;
const SAFETY_MS = 4000;

export function initWelcome() {
  const root = document.documentElement;
  const layer = document.querySelector('[data-welcome]');
  if (!layer) return;
  if (!root.classList.contains('is-welcoming')) {
    layer.remove();
    return;
  }
  try { localStorage.setItem(WELCOMED_KEY, '1'); } catch { /* private mode: it simply shows again next time */ }

  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    root.classList.remove('is-welcoming');
    layer.remove();
    SKIP_EVENTS.forEach((type) => window.removeEventListener(type, skip));
  };
  function skip() {
    layer.classList.add('is-skipping');
    setTimeout(finish, SKIP_FADE_MS);
  }
  SKIP_EVENTS.forEach((type) => window.addEventListener(type, skip, { passive: true }));
  layer.addEventListener('animationend', (e) => { if (e.target === layer) finish(); });
  setTimeout(finish, SAFETY_MS);
}
