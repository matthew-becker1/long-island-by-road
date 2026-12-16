// Browser smoke tests: serves public/ locally with a fake /api/geocode and drives the page in Chromium.
// Run: npm test   (first time: npx playwright install chromium)
// Screenshots land in test-results/.
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { extname } from 'node:path';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const ROOT = new URL('../public/', import.meta.url);
const OUT = new URL('../test-results/', import.meta.url);
await mkdir(OUT, { recursive: true });
const shot = n => new URL(n, OUT).pathname;

// fake geocoder: a few known answers, one miss, one outage
const FIX = {
  '314 3rd st, east northport': { lat: 40.8745, lon: -73.329, label: '314 3rd Street, East Northport', precision: 'address' },
  '10 broadway, hicksville': { lat: 40.7684, lon: -73.5251, label: '10 Broadway, Hicksville', precision: 'address' },
};
let apiDown = false;
const server = createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x');
  if (u.pathname === '/api/geocode') {
    if (apiDown) { res.writeHead(502, { 'content-type': 'application/json' }); return res.end('{"error":"geocoder error"}'); }
    const hit = FIX[(u.searchParams.get('q') || '').toLowerCase()];
    res.writeHead(hit ? 200 : 404, { 'content-type': 'application/json' });
    return res.end(JSON.stringify(hit || { error: 'notfound' }));
  }
  const path = u.pathname === '/' ? 'index.html' : u.pathname.slice(1);
  try {
    const body = await readFile(new URL(path, ROOT));
    res.writeHead(200, { 'content-type': { '.html': 'text/html', '.svg': 'image/svg+xml' }[extname(path)] || 'application/octet-stream' });
    res.end(body);
  } catch { res.writeHead(404); res.end(); }
});
await new Promise(r => server.listen(0, r));
const BASE = `http://127.0.0.1:${server.address().port}/`;

const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
let pass = 0, fail = 0;
const t = async (name, fn) => { try { await fn(); pass++; console.log('  ok  ', name); } catch (e) { fail++; console.error('  FAIL', name, '\n   ', e.message.split('\n').slice(0, 4).join('\n    ')); } };
async function open(viewport, mobile = false) {
  const ctx = await browser.newContext({ viewport, isMobile: mobile, hasTouch: mobile });
  const page = await ctx.newPage(); page.errors = [];
  page.on('pageerror', e => page.errors.push(String(e)));
  page.on('console', m => { if (m.type() === 'error' && !/fonts\.g|Failed to load resource/.test(m.text())) page.errors.push(m.text()); });
  await page.goto(BASE); await page.waitForTimeout(700); return page;
}
async function trip(page, from, to) {
  await page.fill('#from', from); await page.fill('#to', to); await page.press('#to', 'Enter');
  await page.waitForFunction(() => document.querySelector('#out .strip, #out .warn'), null, { timeout: 5000 });
  await page.waitForTimeout(150);
}

// ---------- desktop ----------
const d = await open({ width: 1440, height: 900 });
await t('desktop: loads with no errors, map fitted, options hidden', async () => {
  assert.deepEqual(d.errors, []);
  assert.equal(await d.title(), 'Long Island Road Diagram');
  assert.notEqual(await d.textContent('#zr'), '100%');
  assert.equal(await d.$eval('#opts', e => e.hidden), true);
  await d.screenshot({ path: shot('desktop-load.png') });
});
const PAIRS = [['Huntington', 'Jones Beach'], ['Jones Beach', 'Riverhead'], ['Syosset', 'Montauk'], ['New York', 'Orient Point'],
  ['Throgs Neck Br', 'Fire Island'], ['Montauk', 'New York'], ['Hauppauge', 'Smith Point'], ['Glen Oaks', 'Heckscher State Park'],
  ['Port Jeff Sta.', 'Robert Moses'], ['Seaford', 'Woodbury']];
for (const [f, to] of PAIRS) await t(`desktop route: ${f} → ${to}`, async () => {
  await trip(d, f, to);
  assert.ok(await d.$('#out svg.strip'), 'strip drawn');
  assert.match(await d.textContent('#sum'), /change|no changes/);
  assert.ok(await d.$$eval('#route path', p => p.length) > 0, 'route drawn on map');
  assert.deepEqual(d.errors, []);
});
await d.screenshot({ path: shot('desktop-route.png') });
await t('desktop: tapping a shield avoids that road', async () => {
  await trip(d, 'Huntington', 'Jones Beach'); const before = await d.innerHTML('#out');
  await d.click('#out .shb rect >> nth=0'); await d.waitForTimeout(500);
  assert.ok(await d.$('#via [data-unavoid]'), 'removed road can be put back'); assert.notEqual(await d.innerHTML('#out'), before);
});
await t('desktop: modify route: × on each road, + adds a road', async () => {
  await trip(d, 'Huntington', 'Jones Beach');
  assert.equal(await d.$eval('#optp', e => e.hidden), true, 'starts folded away');
  assert.equal(await d.$eval('#out .sx', e => getComputedStyle(e).display), 'none', 'no × until modifying');
  await d.click('#optb'); assert.equal(await d.$eval('#optp', e => e.hidden), false);
  assert.notEqual(await d.$eval('#out .sx', e => getComputedStyle(e).display), 'none', '× shown while modifying');
  const adds = await d.$$('#via [data-via]'); assert.ok(adds.length > 0, 'roads offered to add');
  const k = await adds[0].getAttribute('data-via');
  const before = await d.innerHTML('#out'); await adds[0].click(); await d.waitForTimeout(500);
  assert.notEqual(await d.innerHTML('#out'), before); assert.ok(await d.$(`#out .shb[data-avoid="${k}"]`), 'added road is on the trip');
  assert.equal(await d.$eval('#optp', e => e.hidden), false, 'stays open while modifying');
  await d.click(`#out .shb[data-avoid="${k}"] .sx`); await d.waitForTimeout(500);
  assert.equal(await d.$(`#out .shb[data-avoid="${k}"]`), null, '× takes it off');
  await d.click('#optb');
});
await t('desktop: typed intent "Syosset to Montauk via the LIE"', async () => {
  await d.fill('#from', 'Syosset to Montauk via the LIE'); await d.fill('#to', ''); await d.press('#from', 'Enter');
  await d.waitForSelector('#out .strip'); assert.equal(await d.inputValue('#to'), 'Montauk');
});
await t('desktop: address start (via /api/geocode) gets a dot, stub and miles', async () => {
  await trip(d, '314 3rd St, East Northport', 'Robert Moses');
  const txt = await d.textContent('#out'); assert.match(txt, /314 3rd St/); assert.match(txt, /≈\d/);
  await d.screenshot({ path: shot('desktop-address.png') });
});
await t('desktop: unknown address says so', async () => {
  await trip(d, '99 Nowhere Lane, Atlantis', 'Montauk'); assert.match(await d.textContent('#out'), /Couldn’t|Couldn't/);
});
await t('desktop: geocoder outage says so, without breaking the page', async () => {
  apiDown = true; await trip(d, '10 Broadway, Hicksville', 'Montauk'); apiDown = false;
  assert.match(await d.textContent('#out'), /isn’t available|Couldn’t/); assert.deepEqual(d.errors, []);
});
await t('desktop: swap and clear', async () => {
  await trip(d, 'Huntington', 'Jones Beach'); await d.click('#swap');
  assert.equal(await d.inputValue('#from'), 'Jones Beach'); assert.equal(await d.inputValue('#to'), 'Huntington');
  assert.equal(await d.$eval('#go', e => e.classList.contains('x')), true);
  await d.click('#go'); await d.waitForTimeout(300);
  assert.equal(await d.inputValue('#from'), ''); assert.equal(await d.$eval('#opts', e => e.hidden), true);
  assert.equal(await d.textContent('#sum'), '');
});
await t('desktop: a start with no destination keeps the whole island in view and moves on to To', async () => {
  await d.click('#zfit'); await d.waitForTimeout(600);
  const zr = () => d.$eval('#zr', e => e.textContent);
  const before = await zr();
  await d.fill('#from', 'Riverhead'); await d.fill('#to', ''); await d.press('#from', 'Enter'); await d.waitForTimeout(600);
  assert.equal(await zr(), before);
  assert.equal(await d.$eval('#info', e => e.hidden), true);
  assert.equal(await d.evaluate(() => document.activeElement.id), 'to');
  await d.fill('#from', '');
});

await t('desktop: click an exit for the start, another for the end; × on the map takes one off', async () => {
  await d.click('#go'); await d.waitForTimeout(300); if (await d.inputValue('#from')) { await d.click('#go'); await d.waitForTimeout(300); }
  await d.click('#zfit'); await d.waitForTimeout(700);
  const at = async sel => { const b = await (await d.$(sel)).boundingBox(); await d.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await d.waitForTimeout(600); };
  await at('.mk[data-m="lie_38"]'); assert.equal(await d.inputValue('#from'), 'East Hills'); assert.equal(await d.inputValue('#to'), '');
  assert.equal(await d.$$eval('#pins .pinx', e => e.length), 1, 'start has an ×');
  await at('.mk[data-m="rmc_oc"]'); assert.equal(await d.inputValue('#to'), 'Captree'); assert.ok(await d.$('#out svg.strip'));
  assert.equal(await d.$$eval('#pins .pinx', e => e.length), 2, 'both ends have an ×');
  await at('#pins .pinx[data-end="from"] circle'); assert.equal(await d.inputValue('#from'), ''); assert.equal(await d.inputValue('#to'), 'Captree');
  assert.equal(await d.$('#out svg.strip'), null, 'route goes with the start');
  await at('.mk[data-m="sag_lie"]'); assert.equal(await d.inputValue('#from'), 'Brentwood'); assert.ok(await d.$('#out svg.strip'));
  assert.deepEqual(d.errors, []);
  await d.click('#go'); await d.waitForTimeout(300);
});
await t('desktop: zooming in drops the header back to the top; fitting lifts it again', async () => {
  await d.click('#zfit'); await d.waitForTimeout(900);
  const hd = () => d.$eval('#sound', e => e.classList.contains('lifted'));
  assert.equal(await hd(), true);
  await d.click('#zin'); await d.waitForTimeout(600);
  assert.equal(await hd(), false);
  await d.click('#zfit'); await d.waitForTimeout(900);
  assert.equal(await hd(), true);
});

await t('desktop: zoomed in, dragging down can\'t pull the land below the header', async () => {
  await d.click('#zfit'); await d.waitForTimeout(900);
  await d.click('#zin'); await d.click('#zin'); await d.waitForTimeout(700);
  const box = await d.$eval('#map', e => { const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 } });
  await d.mouse.move(box.x, box.y); await d.mouse.down(); await d.mouse.move(box.x, box.y + 400, { steps: 8 }); await d.mouse.up(); await d.waitForTimeout(300);
  const top = await d.$eval('#world', e => { const m = e.getAttribute('transform').match(/translate\(([-\d.e]+) ([-\d.e]+)\) scale\(([-\d.e]+)\)/); return 140 * +m[3] + +m[2] });
  assert.ok(top <= 0.5, `land top at ${top}px`);
  await d.click('#zfit'); await d.waitForTimeout(900);
});

// ---------- every pair of places, run through the router and both diagrams ----------
await t('all place pairs: route + desktop strip + phone diagram render without exceptions', async () => {
  const r = await d.evaluate(() => {
    const L = __LI, names = [...L.PL.keys()].filter(n => !/exit/.test(n)); let ok = 0, noRoute = [], bad = [];
    for (const f of names) for (const to of names) { if (f === to) continue;
      const A = L.PL.get(f), B = L.PL.get(to); if (A.nodes.some(n => B.nodes.includes(n))) continue;
      try { const legs = L.route(A.nodes, B.nodes, false); if (!legs) { noRoute.push(f + '→' + to); continue; }
        const a = { name: f, nodes: A.nodes }, b = { name: to, nodes: B.nodes };
        if (!L.stripMap(legs, a, b).s || !L.stripCompass(legs, a, b, 360).s) throw new Error('empty'); ok++;
      } catch (e) { bad.push(f + '→' + to + ': ' + e.message); } }
    return { ok, noRoute: noRoute.length, noRouteEx: noRoute.slice(0, 5), bad: bad.slice(0, 10), badN: bad.length };
  });
  console.log(`        ${r.ok} pairs drawn, ${r.noRoute} with no route${r.noRoute ? ' e.g. ' + r.noRouteEx.join(', ') : ''}`);
  assert.equal(r.badN, 0, r.bad.join('\n'));
});

// ---------- narrow desktop windows ----------
await t('narrow window: strip fits the width, then the phone diagram takes over below 960px', async () => {
  const n = await open({ width: 1440, height: 900 });
  const fits = () => n.evaluate(() => { const w = document.querySelector('.stripw'), s = w.querySelector('.strip');
    return { cls: s.getAttribute('class'), over: w.scrollWidth - w.clientWidth, doc: document.documentElement.scrollWidth - innerWidth }; });
  await trip(n, 'Syosset', 'Montauk');
  for (const [w, mobile] of [[1440, false], [1000, false], [960, true], [700, true]]) {
    await n.setViewportSize({ width: w, height: 800 }); await n.waitForTimeout(250);
    const f = await fits();
    assert.equal(f.cls.includes('cstrip'), mobile, `${w}px: ${f.cls}`);
    assert.ok(f.over <= 1 && f.doc <= 1, `${w}px: nothing scrolls sideways`);
  }
  assert.deepEqual(n.errors, []); await n.screenshot({ path: shot('narrow-desktop.png') }); await n.context().close();
});

// ---------- phone ----------
const m = await open({ width: 390, height: 844 }, true);
await t('phone: loads with no errors', async () => { assert.deepEqual(m.errors, []); await m.screenshot({ path: shot('phone-load.png') }); });
for (const [f, to] of [['Jones Beach', 'Riverhead'], ['314 3rd St, East Northport', 'Robert Moses'], ['Glen Oaks', 'Heckscher State Park']])
  await t(`phone route: ${f} → ${to} fits the screen`, async () => {
    await trip(m, f, to);
    const box = await m.$eval('#out svg.cstrip', s => { const b = s.getBoundingClientRect(); return { l: b.left, r: b.right, h: b.height }; });
    assert.ok(box.l >= 0 && box.r <= 390, `diagram inside the screen (${box.l}–${box.r})`);
    const header = await m.$eval('#sound', e => e.getBoundingClientRect().height);
    assert.ok(header < 844 * 0.8, `header leaves room for the map (${header}px)`);
    const outScroll = await m.$eval('#out', e => e.scrollHeight - e.clientHeight);
    assert.ok(outScroll <= 2, `whole diagram visible without scrolling (${outScroll}px hidden)`);
    assert.deepEqual(m.errors, []);
    await m.screenshot({ path: shot(`phone-${f.split(/[ ,]/)[0].toLowerCase()}.png`) });
  });
await t('phone: tapping a shield avoids that road', async () => {
  await trip(m, 'Huntington', 'Jones Beach'); await m.tap('#out .shb >> nth=0'); await m.waitForTimeout(500);
  assert.ok(await m.$('#via [data-unavoid]'), 'removed road can be put back');
});

await browser.close(); server.close();
console.log(`smoke: ${pass} passed, ${fail} failed`);
if (fail) process.exitCode = 1;
