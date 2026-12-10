// A free-turning table, like a lazy Susan: drag it round its centre and it coasts to a stop,
// or turn it a step at a time with the buttons or the arrow keys (the single-pointer alternative).
import { prefersReducedMotion, spinVelocity, wrapDegrees } from '../lib/motion.js';

const DRAG_THRESHOLD_PX = 6;
const DEAD_CENTRE_PX = 14;   // near the axis the pointer's angle jumps wildly, so ignore it
const STEP_DEG = 36;         // one seat of ten
const FRICTION = 0.95;       // share of speed kept each frame while coasting
const MIN_SPEED_DEG = 0.04;  // coasting stops below this (degrees per frame)
const MAX_SPEED_DEG = 22;
const RELEASE_IDLE_MS = 90;  // a pointer held still this long before release lets go without a fling

/**
 * @param {HTMLElement} surface element the visitor drags and focuses
 * @param {HTMLElement} layer element that turns; it receives the angle as `--spin`
 * @param {HTMLElement[]} buttons step buttons, each with `data-turn="-1"` or `"1"`
 */
export function makeTurntable(surface, layer, buttons = []) {
  const still = prefersReducedMotion();
  let angle = 0;
  let speed = 0;
  let frame = 0;
  let drag = null;

  const setAngle = (deg) => {
    angle = deg;
    layer.style.setProperty('--spin', `${angle.toFixed(2)}deg`);
  };
  const setFree = (free) => surface.classList.toggle('is-spinning', free); // free = no easing
  const stopCoasting = () => {
    cancelAnimationFrame(frame);
    frame = 0;
  };
  const coast = () => {
    speed *= FRICTION;
    if (Math.abs(speed) < MIN_SPEED_DEG) {
      frame = 0;
      setFree(false);
      return;
    }
    setAngle(angle + speed);
    frame = requestAnimationFrame(coast);
  };
  const turnBy = (deg) => {
    stopCoasting();
    setFree(false); // a step turn eases through the CSS transition
    setAngle(angle + deg);
  };

  const centre = () => {
    const r = surface.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  };
  const pointerAngle = (e, c) => (Math.atan2(e.clientY - c.y, e.clientX - c.x) * 180) / Math.PI;

  surface.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    stopCoasting();
    const c = centre();
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, c, last: pointerAngle(e, c), lastT: e.timeStamp, active: false };
    speed = 0;
  });

  surface.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.active) {
      if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < DRAG_THRESHOLD_PX) return;
      drag.active = true;
      surface.setPointerCapture(e.pointerId);
      setFree(true);
    }
    if (Math.hypot(e.clientX - drag.c.x, e.clientY - drag.c.y) < DEAD_CENTRE_PX) return;
    const a = pointerAngle(e, drag.c);
    const delta = wrapDegrees(a - drag.last);
    speed = spinVelocity(delta, e.timeStamp - drag.lastT, MAX_SPEED_DEG);
    drag.last = a;
    drag.lastT = e.timeStamp;
    setAngle(angle + delta);
  });

  const release = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const { active, lastT } = drag;
    drag = null;
    if (!active) return;
    if (still || e.type === 'pointercancel' || e.timeStamp - lastT > RELEASE_IDLE_MS) speed = 0;
    if (Math.abs(speed) >= MIN_SPEED_DEG) frame = requestAnimationFrame(coast);
    else setFree(false);
  };
  surface.addEventListener('pointerup', release);
  surface.addEventListener('pointercancel', release);

  surface.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    turnBy(e.key === 'ArrowLeft' ? -STEP_DEG : STEP_DEG);
  });
  buttons.forEach((btn) => btn.addEventListener('click', () => turnBy(Number(btn.dataset.turn) * STEP_DEG)));
}
