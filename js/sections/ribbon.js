// Jelly ribbon: cocktail names flow along a gold band that sways and bends toward the pointer.
import { frameLoopWhileVisible } from '../dom.js';
import { prefersReducedMotion } from '../lib/motion.js';

const POINTS = 26;
const VIEW_H = 200;
const MID = 100;
const BAND = 34;       // half thickness of the gold band
const SWAY = 18;
const PULL_RADIUS = 220;
const SPEED = 1.1;     // text units per frame

function smoothPath(pts) {
  let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 1; i < pts.length - 1; i += 1) {
    const [x, y] = pts[i];
    const [nx, ny] = pts[i + 1];
    d += ` Q ${x.toFixed(1)} ${y.toFixed(1)} ${((x + nx) / 2).toFixed(1)} ${((y + ny) / 2).toFixed(1)}`;
  }
  const last = pts[pts.length - 1];
  return `${d} L ${last[0].toFixed(1)} ${last[1].toFixed(1)}`;
}

export function startRibbon(svg, names) {
  if (!svg) return;
  const centre = svg.querySelector('[data-ribbon-path]');
  const band = svg.querySelector('[data-ribbon-band]');
  const textPath = svg.querySelector('[data-ribbon-text]');
  const phrase = names.map((n) => n.toUpperCase()).join('   ✦   ');
  textPath.textContent = `${phrase}   ✦   ${phrase}   ✦   ${phrase}   ✦   `;

  let width = 1600;
  let phraseLength = 0; // the text repeats every phrase, so offsets wrap seamlessly
  const pointer = { x: -9999, y: MID, active: false };
  const measurePhrase = () => {
    try { phraseLength = textPath.parentNode.getComputedTextLength() / 3; } catch { phraseLength = 0; }
  };
  const resize = () => {
    // Keep text proportions: viewBox width follows the rendered aspect ratio.
    const r = svg.getBoundingClientRect();
    width = r.height ? (r.width * VIEW_H) / r.height : 1600;
    svg.setAttribute('viewBox', `0 0 ${width.toFixed(0)} ${VIEW_H}`);
    measurePhrase();
  };
  resize();
  new ResizeObserver(resize).observe(svg);
  document.fonts?.ready.then(measurePhrase);

  svg.parentElement.addEventListener('pointermove', (e) => {
    const r = svg.getBoundingClientRect();
    pointer.x = ((e.clientX - r.left) / r.width) * width;
    pointer.y = ((e.clientY - r.top) / r.height) * VIEW_H;
    pointer.active = true;
  });
  svg.parentElement.addEventListener('pointerleave', () => { pointer.active = false; });

  let t = 0;
  let offset = 0;
  let pull = 0;
  const still = prefersReducedMotion();

  let lastPointerX = NaN;
  const draw = () => {
    const target = pointer.active ? 1 : 0;
    // Reduced motion: only redraw while the pointer is bending the ribbon.
    if (still && Math.abs(target - pull) < 0.001 && pointer.x === lastPointerX && t > 0) return;
    lastPointerX = pointer.x;
    t += still ? 0.0001 : 0.02;
    pull += (target - pull) * 0.08;
    const pts = Array.from({ length: POINTS }, (_, i) => {
      const x = (i / (POINTS - 1)) * (width + 80) - 40;
      const falloff = Math.exp(-((x - pointer.x) ** 2) / (2 * PULL_RADIUS ** 2));
      const y = MID + Math.sin(i * 0.45 + t) * SWAY + (pointer.y - MID) * 0.55 * falloff * pull;
      return [x, y];
    });
    centre.setAttribute('d', smoothPath(pts));
    const top = pts.map(([x, y]) => [x, y - BAND]);
    const bottom = pts.map(([x, y]) => [x, y + BAND]).reverse();
    band.setAttribute('d', `${smoothPath(top)} L ${bottom[0][0]} ${bottom[0][1]} ${smoothPath(bottom).slice(1)} Z`);
    if (!still) {
      offset -= SPEED;
      if (phraseLength > 0 && offset < -phraseLength) offset += phraseLength;
      textPath.setAttribute('startOffset', offset.toFixed(1));
    }
  };
  draw();
  frameLoopWhileVisible(svg, draw);
}
