// Fire & Flame: two stations in one frame with a drag handle that wipes between them.
// The handle sweeps gently by itself until the visitor touches it.
import { $, h, onVisible } from '../dom.js';
import { STATIONS } from '../data.js';
import { clamp, prefersReducedMotion } from '../lib/motion.js';
import { lazyVideo } from './lazy-video.js';

const SWEEP_AMPLITUDE = 22;
const KEY_STEP = 5;

const pane = (station) => (station.video
  ? lazyVideo(station.video, station.img)
  : h('img', { src: station.img, alt: '', loading: 'lazy', decoding: 'async' }));

const label = (station) => [h('small', { text: `${station.num} — ${station.line}` }), h('b', { text: station.title })];

export function initStations() {
  const wipe = $('[data-wipe]');
  const handle = $('[data-wipe-handle]');
  const left = $('[data-wipe-left]');
  const right = $('[data-wipe-right]');

  left.append(pane(STATIONS.left));
  right.append(pane(STATIONS.right));
  [[left, STATIONS.left], [right, STATIONS.right]].forEach(([el, st]) => {
    el.dataset.label = st.title;
    el.querySelector('img')?.addEventListener('error', () => el.classList.add('img-missing'));
  });
  $('[data-wipe-label-left]').append(...label(STATIONS.left));
  $('[data-wipe-label-right]').append(...label(STATIONS.right));
  const words = [...STATIONS.marquee, ...STATIONS.marquee, ...STATIONS.marquee];
  $('[data-stations-marquee]').append(...[...words, ...words].map((w) => h('span', { text: `${w} ·` })));

  let position = 50;
  const set = (pct, { announce = true } = {}) => {
    position = clamp(pct, 0, 100);
    wipe.style.setProperty('--x', `${position.toFixed(2)}%`);
    if (announce) handle.setAttribute('aria-valuenow', String(Math.round(position)));
  };

  let auto = !prefersReducedMotion();
  let raf = 0;
  const sweep = (time) => {
    set(50 + Math.sin(time / 1800) * SWEEP_AMPLITUDE, { announce: false }); // silent for screen readers
    raf = requestAnimationFrame(sweep);
  };
  const stopAuto = () => {
    if (!auto) return;
    auto = false;
    cancelAnimationFrame(raf);
    set(position);
  };
  handle.addEventListener('focusin', stopAuto);
  onVisible(wipe, (entry) => {
    cancelAnimationFrame(raf);
    if (auto && entry.isIntersecting) raf = requestAnimationFrame(sweep);
  });

  const fromPointer = (e) => {
    const r = wipe.getBoundingClientRect();
    set(((e.clientX - r.left) / r.width) * 100);
  };
  let dragging = false;
  wipe.addEventListener('pointerdown', (e) => {
    stopAuto();
    dragging = true;
    wipe.classList.add('is-dragging');
    wipe.setPointerCapture(e.pointerId);
    fromPointer(e);
  });
  wipe.addEventListener('pointermove', (e) => { if (dragging) fromPointer(e); });
  const end = () => { dragging = false; wipe.classList.remove('is-dragging'); };
  wipe.addEventListener('pointerup', end);
  wipe.addEventListener('pointercancel', end);
  handle.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      stopAuto();
      set(position + (e.key === 'ArrowRight' ? KEY_STEP : -KEY_STEP));
    }
  });
  set(50);
}
