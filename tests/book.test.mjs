import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  bookLayout, leafTurn, curl, shade, foreEdge, isMidTurn, dragTurns, releaseTarget,
  PAGE_RATIO, SINGLE_RATIO, MAX_PAGE_W,
} from '../js/lib/book-geometry.js';

test('wide screens get a two-page spread, phones a single page', () => {
  assert.equal(bookLayout(1300, 600).spread, true);
  assert.equal(bookLayout(740, 900).spread, true); // tablet portrait still fits two pages
  assert.equal(bookLayout(358, 560).spread, false);
});

test('a phone page fills the width and uses the spare height, up to a tall card', () => {
  const roomy = bookLayout(358, 600);
  assert.equal(roomy.pageW, 358);
  assert.ok(roomy.pageH / roomy.pageW > PAGE_RATIO);
  assert.ok(roomy.pageH / roomy.pageW <= SINGLE_RATIO + 0.01);
  const huge = bookLayout(358, 2000);
  assert.ok(Math.abs(huge.pageH / huge.pageW - SINGLE_RATIO) < 0.01);
});

test('a spread keeps the printed card shape even with height to spare', () => {
  const { pageW, pageH } = bookLayout(700, 900);
  assert.ok(Math.abs(pageH / pageW - PAGE_RATIO) < 0.01);
});

test('big screens stop growing the page at a readable maximum', () => {
  const { pageW, pageH } = bookLayout(1800, 1000);
  assert.equal(pageW, MAX_PAGE_W);
  assert.ok(pageH <= 760);
});

test('short laptop screens widen the page instead of shrinking it to a strip', () => {
  const { pageW, pageH } = bookLayout(1280, 360);
  assert.equal(pageH, 360);
  assert.ok(pageW >= 380, `page is ${pageW}px wide`);
  assert.ok(pageH / pageW >= 0.72);
});

test('a phone on its side still gets a usable spread', () => {
  const { spread, pageW, pageH } = bookLayout(800, 230);
  assert.equal(spread, true);
  assert.ok(pageW >= 300 && pageW * 2 <= 800, `page is ${pageW}px wide`);
  assert.equal(pageH, 230);
});

test('page sizes are whole, even pixels so the two halves of a leaf meet cleanly', () => {
  for (const [w, h] of [[1301, 611], [359, 597], [845, 233]]) {
    const { pageW, pageH } = bookLayout(w, h);
    assert.equal(pageW % 2, 0);
    assert.ok(Number.isInteger(pageH));
  }
});

test('a leaf turns only inside its own stretch of scroll', () => {
  assert.equal(leafTurn(0, 0, 6), 0);
  assert.equal(leafTurn(1, 0, 6), 1);
  assert.equal(leafTurn(1, 1, 6), 0);
  assert.equal(leafTurn(1.5, 1, 6), 0.5);
  assert.equal(leafTurn(9, 6, 6), 0); // the last leaf never turns
});

test('with reduced motion a leaf is either flat right or flat left', () => {
  assert.equal(leafTurn(1.3, 1, 6, { snap: true }), 0);
  assert.equal(leafTurn(1.6, 1, 6, { snap: true }), 1);
});

test('the outer half of a page leads the turn and both halves land flat', () => {
  assert.deepEqual(curl(0), { inner: 0, outer: 0 });
  const mid = curl(0.5);
  assert.equal(mid.inner, 90);
  assert.ok(mid.outer > 90);
  const end = curl(1);
  assert.equal(end.inner, 180);
  assert.ok(Math.abs(end.outer - 180) < 1e-9);
});

test('pages are lit face-on and darkest edge-on', () => {
  assert.equal(shade(0), 0);
  assert.ok(Math.abs(shade(90) - 1) < 1e-9);
  assert.ok(Math.abs(shade(180)) < 1e-9);
});

test('the fore-edge sweeps from the right page to the left page', () => {
  assert.equal(foreEdge(0), 1);
  assert.ok(Math.abs(foreEdge(1) + 1) < 1e-9);
  assert.ok(foreEdge(0.25) > foreEdge(0.5));
});

test('only a half-turned page counts as mid-turn', () => {
  assert.equal(isMidTurn(2), false);
  assert.equal(isMidTurn(2.05), false);
  assert.equal(isMidTurn(2.5), true);
  assert.equal(isMidTurn(2.95), false);
});

test('dragging a page width to the left turns one page, within the book', () => {
  assert.equal(dragTurns(2, -400, 400, 6), 3);
  assert.equal(dragTurns(2, 200, 400, 6), 1.5);
  assert.equal(dragTurns(0, 300, 400, 6), 0);
  assert.equal(dragTurns(6, -900, 400, 6), 6);
});

test('letting go finishes the turn in the direction of the drag', () => {
  assert.equal(releaseTarget(2, 2.3, 6), 3);
  assert.equal(releaseTarget(2, 1.8, 6), 1);
  assert.equal(releaseTarget(2, 2.05, 6), 2); // a nudge springs back
  assert.equal(releaseTarget(6, 6, 6), 6);
});
