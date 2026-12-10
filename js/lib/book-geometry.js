// The menu book's sizing and page-turn maths, kept free of the DOM so it can be tested.
import { clamp, easeInOutCubic } from './motion.js';

export const PAGE_RATIO = 1.38; // height / width of a printed carte
export const SINGLE_RATIO = 1.62; // a phone shows one page, so it may be a taller card
const MIN_RATIO = 0.72; // the most landscape a page may get on a short screen
export const MAX_PAGE_W = 540;
const MAX_PAGE_H = 760;
const COMFORT_W = 380; // narrower than this and the dish lines start to crowd
const SPREAD_MIN_W = 600; // room needed for two pages side by side

export const TURN_START = 0.1; // each leaf turns between i + 0.1 and i + 0.9 of the scroll
export const TURN_SPAN = 0.8;
const CURL_DEG = 34; // how far the outer half of a page runs ahead while it turns
const MID_TURN_MARGIN = 0.02;
const DRAG_COMMIT = 0.12; // a drag shorter than this (in pages) springs back

const DEG = Math.PI / 180;
const even = (n) => Math.max(2, Math.floor(n / 2) * 2);

/**
 * How big the pages can be inside the space left for the book.
 * @param {number} stageW
 * @param {number} stageH
 * @returns {{ spread: boolean, pageW: number, pageH: number }}
 */
export function bookLayout(stageW, stageH) {
  const spread = stageW >= SPREAD_MIN_W;
  const maxW = Math.min(spread ? stageW / 2 : stageW, MAX_PAGE_W);
  let h = Math.max(1, Math.min(stageH, MAX_PAGE_H));
  let w = Math.min(maxW, h / PAGE_RATIO);
  if (w === maxW) h = Math.min(h, w * (spread ? PAGE_RATIO : SINGLE_RATIO)); // width decides: keep a card's shape
  else if (w < COMFORT_W) w = Math.min(maxW, COMFORT_W, h / MIN_RATIO); // short screen: widen instead
  return { spread, pageW: even(w), pageH: Math.floor(h) };
}

/**
 * How far leaf `i` has turned (0 = flat on the right, 1 = flat on the left) at scroll progress `p`,
 * measured in pages. The last leaf never turns.
 */
export function leafTurn(p, i, turns, { snap = false } = {}) {
  if (i >= turns) return 0;
  const raw = clamp((p - i - TURN_START) / TURN_SPAN, 0, 1);
  if (snap) return raw >= 0.5 ? 1 : 0;
  return easeInOutCubic(raw);
}

/** Degrees turned by the half of the page at the spine and by the outer half, which leads. */
export function curl(t) {
  return { inner: 180 * t, outer: 180 * t + CURL_DEG * Math.sin(Math.PI * t) };
}

/** 0 when a surface faces the reader, 1 when it is edge-on. */
export const shade = (deg) => 1 - Math.abs(Math.cos(deg * DEG));

/** Where the turning page's outer edge appears, in page widths from the spine (+1 right, -1 left). */
export function foreEdge(t) {
  const { inner, outer } = curl(t);
  return 0.5 * Math.cos(inner * DEG) + 0.5 * Math.cos(outer * DEG);
}

/** True when scrolling stopped with a page standing half-turned. */
export function isMidTurn(turns) {
  const frac = turns - Math.floor(turns);
  return frac > TURN_START + MID_TURN_MARGIN && frac < TURN_START + TURN_SPAN - MID_TURN_MARGIN;
}

/** Dragging a page one page-width to the left turns one page forward. */
export const dragTurns = (start, dx, pageW, turns) => clamp(start - dx / Math.max(pageW, 1), 0, turns);

/** Where a drag settles when it is let go: onward in the drag's direction, or back if it was a nudge. */
export function releaseTarget(start, current, turns) {
  const moved = current - start;
  if (Math.abs(moved) < DRAG_COMMIT) return clamp(Math.round(start), 0, turns);
  return clamp(moved > 0 ? Math.ceil(current) : Math.floor(current), 0, turns);
}
