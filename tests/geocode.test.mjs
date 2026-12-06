// Unit tests for api/geocode.js with the network mocked. Run: node tests/geocode.test.mjs
import assert from 'node:assert/strict';
import handler from '../api/geocode.js';

function mockRes() {
  return { statusCode: 0, headers: {}, body: null,
    status(c) { this.statusCode = c; return this; },
    json(b) { this.body = b; return this; },
    setHeader(k, v) { this.headers[k.toLowerCase()] = v; } };
}
const realFetch = globalThis.fetch;
let lastUrl, lastInit;
const fakeFetch = (status, body) => async (url, init) => { lastUrl = String(url); lastInit = init; return { status, ok: status >= 200 && status < 300, json: async () => body }; };
let pass = 0;
const t = async (name, fn) => { try { await fn(); pass++; console.log('  ok  ', name); } catch (e) { console.error('  FAIL', name, '\n', e); process.exitCode = 1; } };

await t('missing q → 400', async () => {
  const res = mockRes(); await handler({ query: {} }, res); assert.equal(res.statusCode, 400);
});
await t('address → lat/lon, short label, precision address, bounded to Long Island, cached', async () => {
  globalThis.fetch = fakeFetch(200, [{ lat: '40.8745', lon: '-73.329', name: '', display_name: 'x',
    address: { house_number: '314', road: '3rd Street', hamlet: 'East Northport' } }]);
  const res = mockRes(); await handler({ query: { q: '314 3rd St, East Northport' } }, res);
  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body, { lat: 40.8745, lon: -73.329, label: '314 3rd Street, East Northport', precision: 'address' });
  assert.match(lastUrl, /bounded=1/); assert.match(lastUrl, /viewbox=/); assert.match(lastUrl, /countrycodes=us/);
  assert.match(lastInit.headers['User-Agent'], /^long-island-by-road/);
  assert.match(res.headers['cache-control'], /s-maxage/);
});
await t('town only → precision town', async () => {
  globalThis.fetch = fakeFetch(200, [{ lat: '40.85', lon: '-73.2', name: 'Smithtown', address: { town: 'Smithtown' } }]);
  const res = mockRes(); await handler({ query: { q: 'Smithtown' } }, res);
  assert.equal(res.body.precision, 'town'); assert.equal(res.body.label, 'Smithtown');
});
await t('no hits → 404 notfound', async () => {
  globalThis.fetch = fakeFetch(200, []);
  const res = mockRes(); await handler({ query: { q: 'Atlantis' } }, res);
  assert.equal(res.statusCode, 404); assert.equal(res.body.error, 'notfound');
});
await t('Nominatim rate limit → 429', async () => {
  globalThis.fetch = fakeFetch(429, {});
  const res = mockRes(); await handler({ query: { q: 'Huntington' } }, res); assert.equal(res.statusCode, 429);
});
await t('network failure → 502', async () => {
  globalThis.fetch = async () => { throw new Error('down'); };
  const res = mockRes(); await handler({ query: { q: 'Huntington' } }, res); assert.equal(res.statusCode, 502);
});
globalThis.fetch = realFetch;
console.log(`geocode: ${pass} passed`);
