// Rising embers on a canvas. One pre-blurred glow sprite is drawn many times (no per-particle blur),
// and the loop only runs while the canvas is on screen.
import { frameLoopWhileVisible } from '../dom.js';
import { prefersReducedMotion } from '../lib/motion.js';

const SPRITE_SIZE = 32;
const MAX_DPR = 2;

function makeSprite() {
  const c = document.createElement('canvas');
  c.width = c.height = SPRITE_SIZE;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(16, 16, 0, 16, 16, 16);
  grad.addColorStop(0, 'rgba(255, 230, 170, 1)');
  grad.addColorStop(0.25, 'rgba(255, 160, 60, 0.85)');
  grad.addColorStop(1, 'rgba(255, 90, 20, 0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, SPRITE_SIZE, SPRITE_SIZE);
  return c;
}

const spawn = (w, h, anywhere) => ({
  x: Math.random() * w,
  y: anywhere ? Math.random() * h : h + 10,
  r: 2 + Math.random() * 6,
  vy: 0.4 + Math.random() * 1.1,
  sway: Math.random() * Math.PI * 2,
  life: 0.4 + Math.random() * 0.6,
});

export function startEmbers(canvas, { density = 0.00005 } = {}) {
  if (!canvas || prefersReducedMotion()) return;
  const ctx = canvas.getContext('2d');
  const sprite = makeSprite();
  let particles = [];
  let w = 0;
  let h = 0;

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.round(w * h * density);
    particles = Array.from({ length: count }, () => spawn(w, h, true));
  };
  resize();
  new ResizeObserver(resize).observe(canvas);

  frameLoopWhileVisible(canvas, () => {
    ctx.clearRect(0, 0, w, h);
    particles = particles.map((p) => {
      const next = { ...p, y: p.y - p.vy, sway: p.sway + 0.03 };
      return next.y < -20 ? spawn(w, h, false) : next;
    });
    particles.forEach((p) => {
      const fade = Math.min(1, p.y / (h * 0.6));
      ctx.globalAlpha = Math.max(0, fade * p.life);
      const s = p.r * 2;
      ctx.drawImage(sprite, p.x + Math.sin(p.sway) * 12 - s / 2, p.y - s / 2, s, s);
    });
    ctx.globalAlpha = 1;
  });
}
