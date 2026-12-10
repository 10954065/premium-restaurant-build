// Small DOM helpers shared by the section modules.

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

/**
 * Create an element. Text goes through textContent, so data is never parsed as HTML.
 * @param {string} tag
 * @param {Record<string, unknown>} [attrs] class, text, dataset, style vars (--x), aria-*, on* handlers
 * @param {(Node|string|null|false)[]} [children]
 */
export function h(tag, attrs = {}, children = []) {
  const el = document.createElement(tag);
  Object.entries(attrs).forEach(([key, value]) => {
    if (value === undefined || value === null || value === false) return;
    if (key === 'class') el.className = value;
    else if (key === 'text') el.textContent = value;
    else if (key === 'dataset') Object.assign(el.dataset, value);
    else if (key.startsWith('--')) el.style.setProperty(key, value);
    else if (key.startsWith('on') && typeof value === 'function') el.addEventListener(key.slice(2), value);
    else el.setAttribute(key, value === true ? '' : value);
  });
  children.filter((c) => c !== null && c !== false && c !== undefined)
    .forEach((c) => el.append(c instanceof Node ? c : document.createTextNode(String(c))));
  return el;
}

/**
 * An <img> inside a wrapper that shows a labelled placeholder if the file is missing,
 * so the layout still reads well before the final photography is dropped in.
 */
export function picture(src, { alt = '', label = alt, cls = 'media', eager = false, sizes } = {}) {
  const wrap = h('div', { class: cls, 'data-label': label });
  const img = h('img', {
    src, alt, decoding: 'async', loading: eager ? 'eager' : 'lazy',
    fetchpriority: eager ? 'high' : undefined, sizes,
    onerror: () => wrap.classList.add('img-missing'),
  });
  wrap.append(img);
  return wrap;
}

/** A round plate image: small file first, the large one swapped in after it decodes. */
export function plateImage(dish, { eager = false, upgrade = true } = {}) {
  const wrap = picture(dish.imgSm || dish.img, { alt: dish.name, label: dish.name, cls: 'plate__img', eager });
  if (upgrade && dish.imgSm && dish.img !== dish.imgSm) {
    const full = new Image();
    full.decoding = 'async';
    full.src = dish.img;
    full.decode().then(() => {
      const img = wrap.querySelector('img');
      img.src = dish.img;
      wrap.classList.remove('img-missing');
    }).catch(() => { /* keep the small image or the placeholder */ });
  }
  return wrap;
}

/** Calls cb(entry) when the element enters/leaves the viewport (+margin). Returns a disconnect fn. */
export function onVisible(el, cb, { rootMargin = '0px', threshold = 0 } = {}) {
  if (!('IntersectionObserver' in window)) {
    cb({ isIntersecting: true, intersectionRatio: 1 });
    return () => {};
  }
  const io = new IntersectionObserver((entries) => entries.forEach(cb), { rootMargin, threshold });
  io.observe(el);
  return () => io.disconnect();
}

/** Run `tick` every animation frame only while `el` is near the viewport. */
export function frameLoopWhileVisible(el, tick, margin = '200px') {
  let raf = 0;
  const loop = () => { tick(); raf = requestAnimationFrame(loop); };
  onVisible(el, (entry) => {
    cancelAnimationFrame(raf);
    if (entry.isIntersecting) raf = requestAnimationFrame(loop);
  }, { rootMargin: `${margin} 0px` });
}

/** Absolute page top of an element (measured once, re-measured on resize by callers). */
export const pageTop = (el) => el.getBoundingClientRect().top + window.scrollY;

/**
 * Call `measure` whenever layout above a pinned section can move: width changes (not the mobile
 * URL bar's height jiggle), late image/font loads, or content swaps that change the page height.
 */
export function onLayoutChange(measure) {
  let lastWidth = window.innerWidth;
  let queued = false;
  const schedule = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; measure(); });
  };
  window.addEventListener('resize', () => {
    if (window.innerWidth === lastWidth) return;
    lastWidth = window.innerWidth;
    schedule();
  });
  window.addEventListener('load', schedule);
  if ('ResizeObserver' in window) new ResizeObserver(schedule).observe(document.body);
}

export const isPhone = () => matchMedia('(max-width: 760px)').matches;
