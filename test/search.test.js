const { test } = require('node:test');
const assert = require('node:assert');
const { buildSearchQuery } = require('../src/search');

test('full-text query boosts name and allows typos', () => {
  const q = buildSearchQuery({ q: 'headphones' });
  const mm = q.query.bool.must[0].multi_match;
  assert.strictEqual(mm.query, 'headphones');
  assert.ok(mm.fields.includes('name^3'));
  assert.strictEqual(mm.fuzziness, 'AUTO');
});

test('filters and price range are applied', () => {
  const q = buildSearchQuery({ category: 'audio', maxPrice: '10000', inStock: 'true' });
  assert.deepStrictEqual(q.query.bool.filter, [
    { term: { category: 'audio' } },
    { term: { inStock: true } },
    { range: { price: { lte: 10000 } } },
  ]);
});

test('pagination and sorting', () => {
  const q = buildSearchQuery({ page: 3, size: 10, sort: 'price_asc' });
  assert.strictEqual(q.from, 20);
  assert.deepStrictEqual(q.sort, [{ price: 'asc' }]);
});
