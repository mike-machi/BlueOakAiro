import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

let vite, testimonials, rotation;
before(async () => {
  vite = await createServer({ configFile: false, server: { middlewareMode: true }, optimizeDeps: { noDiscovery: true, entries: [], include: [] }, appType: 'custom', logLevel: 'error' });
  ({ testimonials } = await vite.ssrLoadModule('/src/data/testimonials.ts'));
  rotation = await vite.ssrLoadModule('/src/lib/testimonial-rotation.ts');
});
after(async () => { await vite?.close(); });
const normalize = text => text.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
function randomGenerator(seed = 42) {
  return () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 2 ** 32; };
}

test('all six existing and 18 supplied quotes are distinct, role-only records', () => {
  assert.equal(testimonials.length, 24);
  assert.equal(new Set(testimonials.map(t => t.id)).size, 24);
  assert.equal(new Set(testimonials.map(t => normalize(t.quote))).size, 24);
  const counts = {};
  for (const item of testimonials) {
    assert.deepEqual(Object.keys(item).sort(), ['id', 'quote', 'role']);
    assert.ok(item.quote.trim().length > 20);
    counts[item.role] = (counts[item.role] || 0) + 1;
  }
  assert.deepEqual(counts, { 'Blue Oak Parent': 12, 'Blue Oak Teacher': 8, 'Blue Oak Student': 3, 'Blue Oak Staff': 1 });
});

test('the supplied stories remain present without truncating their statements', () => {
  for (const fragment of [
    'We enrolled our son immediately!', 'I truly could not hope for a more nurturing environment',
    'without getting burned out.', 'comfortable and fun environment to learn.',
    'you feel like you belong.', 'share our gifts with the world.',
    'Norse gods or Roman emperors', 'develop over time is a true gift.',
    'making connections and building relationships are valued.', 'students of all abilities',
    'Hands-on learning, physical experiences, and social emotional support', 'physical space of the school.',
    'what pushed us forward to enroll.', 'patience, repetition, accountability, self-worth, and encouragement.',
    'groundwork to navigate successfully through life.', 'sincere and wholesome childhood.',
    'teachers, administration and staff that pour such love', 'so great for our family.',
  ]) assert.equal(testimonials.filter(t => t.quote.includes(fragment)).length, 1, fragment);
});

test('shuffles are permutations and produce different orders and starting quotes', () => {
  const random = randomGenerator();
  const starts = new Set(), orders = new Set();
  for (let i = 0; i < 100; i++) {
    const order = rotation.shuffledQuoteOrder(24, undefined, random);
    assert.deepEqual([...order].sort((a,b) => a-b), Array.from({ length: 24 }, (_, j) => j));
    starts.add(order[0]); orders.add(order.join(','));
  }
  assert.ok(starts.size > 1);
  assert.ok(orders.size > 1);
});

test('every quote appears once in each cycle and never repeats across cycle boundaries', () => {
  const random = randomGenerator(123);
  let state = { order: rotation.shuffledQuoteOrder(24, undefined, random), position: 0 };
  let previous;
  for (let cycle = 0; cycle < 100; cycle++) {
    const seen = new Set();
    for (let i = 0; i < 24; i++) {
      const current = state.order[state.position];
      assert.notEqual(current, previous);
      assert.ok(!seen.has(current));
      seen.add(current); previous = current;
      state = rotation.nextQuote(state, random);
    }
    assert.equal(seen.size, 24);
    assert.equal(state.position, 0);
  }
});

test('previous navigation wraps and next navigation preserves order within a cycle without mutation', () => {
  const state = { order: [2, 0, 1], position: 0 };
  assert.deepEqual(rotation.previousQuote(state), { order: [2, 0, 1], position: 2 });
  const next = rotation.nextQuote(state);
  assert.equal(next.position, 1);
  assert.deepEqual(rotation.previousQuote(next), state);
  assert.deepEqual(state, { order: [2, 0, 1], position: 0 });
});

test('empty and single-quote collections are safe and invalid counts are rejected', () => {
  for (const count of [0, 1]) {
    const state = { order: rotation.shuffledQuoteOrder(count), position: 0 };
    assert.equal(rotation.nextQuote(state), state);
    assert.equal(rotation.previousQuote(state), state);
  }
  for (const count of [-1, 1.5, NaN]) assert.throws(() => rotation.shuffledQuoteOrder(count), RangeError);
});

test('all quotes rotate at a consistent eight-second interval', () => {
  assert.equal(rotation.quoteReadingTime('A short quote.'), 8000);
  assert.equal(rotation.quoteReadingTime(''), 8000);
  assert.equal(rotation.quoteReadingTime(Array(90).fill('word').join(' ')), 8000);
  assert.ok(testimonials.every(t => rotation.quoteReadingTime(t.quote) === 8000));
});

test('the rendered carousel has role-only attribution, manual controls and no identifying portraits', async () => {
  const { default: Testimonials } = await vite.ssrLoadModule('/src/components/home/Testimonials.tsx');
  const html = renderToStaticMarkup(createElement(Testimonials));
  assert.match(html, /Voices from Our Community/);
  assert.match(html, /aria-roledescription="carousel"/);
  assert.match(html, /aria-label="Previous testimonial"/);
  assert.match(html, /aria-label="Next testimonial"/);
  assert.match(html, /aria-label="Resume automatic quote rotation"/);
  assert.match(html, /aria-label="Quote 1 of 24"/);
  assert.match(html, /<figcaption[^>]*>Blue Oak (Parent|Student|Staff|Teacher)<\/figcaption>/);
  assert.doesNotMatch(html, /<img|Blue Oak Family|Parent of|7th Grade Student|Faculty Member/);
});
