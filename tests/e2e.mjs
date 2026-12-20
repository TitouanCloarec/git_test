// End-to-end check in a real browser, with the price service simulated.
// Run: node tests/e2e.mjs   (needs Playwright + Chromium; screenshots go to SHOTS dir if set)
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { readFile, mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { cardFixture } from './fixtures/card.mjs';

const require = createRequire(import.meta.url);
let playwright;
try { playwright = require('playwright'); } catch { playwright = require('/opt/node-tools/node_modules/playwright'); }
const { chromium } = playwright;

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const PORT = 8123;
const SHOTS = process.env.SHOTS || '';
const BASE = `http://localhost:${PORT}/`;

const server = spawn(process.execPath, [join(root, 'scripts/serve.mjs')], { env: { ...process.env, PORT: String(PORT) }, stdio: 'pipe' });
await new Promise((r) => server.stdout.once('data', r));

const live = { 'swsh3-20': 40, 'base1-4': 350, 'sv03.5-199': 210 };
const names = { 'swsh3-20': 'Charizard V', 'base1-4': 'Charizard', 'sv03.5-199': 'Charizard ex' };
const sets = [
  { id: 'base1', name: 'Base Set', cardCount: { official: 102, total: 102 } },
  { id: 'swsh3', name: 'Darkness Ablaze', cardCount: { official: 189, total: 201 } },
  { id: 'sv03.5', name: '151', cardCount: { official: 165, total: 207 } },
];
const gh = { puts: [] };
const errors = [];

const browser = await chromium.launch();

async function art(page, label, hue) {
  // A stand-in card picture for the simulated image server.
  return page.evaluate(async ([label, hue]) => {
    const c = document.createElement('canvas');
    c.width = 245; c.height = 342;
    const g = c.getContext('2d');
    const grad = g.createLinearGradient(0, 0, 245, 342);
    grad.addColorStop(0, `hsl(${hue} 85% 60%)`); grad.addColorStop(1, `hsl(${hue + 40} 80% 35%)`);
    g.fillStyle = '#f2d14b'; g.fillRect(0, 0, 245, 342);
    g.fillStyle = grad; g.fillRect(12, 12, 221, 318);
    g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(24, 44, 197, 130);
    g.fillStyle = '#222'; g.font = 'bold 20px sans-serif'; g.fillText(label, 24, 34);
    g.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 4; i++) g.fillRect(24, 196 + i * 30, 197 - i * 30, 14);
    return c.toDataURL('image/png').split(',')[1];
  }, [label, hue]);
}

async function setup(context) {
  const page0 = await context.newPage();
  const imgs = {
    'swsh3-20': Buffer.from(await art(page0, 'Charizard V', 10), 'base64'),
    'base1-4': Buffer.from(await art(page0, 'Charizard', 30), 'base64'),
    'sv03.5-199': Buffer.from(await art(page0, 'Charizard ex', 350), 'base64'),
  };
  const photo = Buffer.from((await page0.evaluate(async () => {
    const c = document.createElement('canvas');
    c.width = 900; c.height = 1200;
    const g = c.getContext('2d');
    g.fillStyle = '#6b5644'; g.fillRect(0, 0, 900, 1200);
    g.save(); g.translate(450, 600); g.rotate(-0.05);
    g.fillStyle = '#f2d14b'; g.fillRect(-300, -420, 600, 840);
    g.fillStyle = '#e8562a'; g.fillRect(-270, -390, 540, 780);
    g.fillStyle = '#fff'; g.fillRect(-240, -320, 480, 300);
    g.fillStyle = '#222'; g.font = 'bold 44px sans-serif'; g.fillText('Charizard V', -240, -340);
    g.restore();
    return c.toDataURL('image/jpeg', 0.9);
  })).split(',')[1], 'base64');
  await page0.close();

  await context.route('https://api.tcgdex.net/**', async (route) => {
    const url = new URL(route.request().url());
    const parts = url.pathname.split('/');
    if (url.pathname.endsWith('/sets')) return route.fulfill({ json: sets });
    if (parts[3] === 'cards' && parts.length === 4) {
      const q = (url.searchParams.get('name') || '').toLowerCase();
      const list = Object.entries(names).filter(([, n]) => n.toLowerCase().includes(q))
        .map(([id, name]) => ({ id, localId: id.split('-').pop(), name, image: `https://assets.tcgdex.net/en/x/${id}` }));
      return route.fulfill({ json: list });
    }
    const id = decodeURIComponent(parts[4]);
    if (!(id in live)) return route.fulfill({ status: 404, json: { error: 'not found' } });
    const card = cardFixture({ id, name: names[id], trend: live[id] });
    card.set = { ...card.set, ...sets.find((s) => id.startsWith(s.id + '-')) };
    card.image = `https://assets.tcgdex.net/en/x/${id}`;
    if (id === 'base1-4') card.variants = { normal: false, holo: true, reverse: false, firstEdition: true };
    if (id === 'sv03.5-199') { card.variants = { holo: true }; card.rarity = 'Special Illustration Rare'; }
    return route.fulfill({ json: card });
  });
  await context.route('https://assets.tcgdex.net/**', (route) => {
    const id = Object.keys(imgs).find((k) => route.request().url().includes(k));
    return route.fulfill({ body: imgs[id] || imgs['swsh3-20'], contentType: 'image/png' });
  });
  await context.route('https://api.github.com/**', async (route) => {
    const req = route.request();
    const url = req.url();
    if (url.endsWith('/repos/someone/git_test')) return route.fulfill({ json: { default_branch: 'main', private: false, permissions: { push: true } } });
    if (url.includes('/contents/watchlist.json') && req.method() === 'GET') return route.fulfill({ status: 404, json: { message: 'Not Found' } });
    if (url.includes('/contents/watchlist.json') && req.method() === 'PUT') { gh.puts.push(JSON.parse(req.postData())); return route.fulfill({ json: { content: {} } }); }
    return route.fulfill({ status: 404, json: {} });
  });
  return photo;
}

function watch(page) {
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error' && !/favicon/.test(m.text())) errors.push(`console: ${m.text()}`); });
}

const shot = async (page, name) => { if (SHOTS) await page.waitForTimeout(350); if (SHOTS) await page.screenshot({ path: join(SHOTS, `${name}.png`), fullPage: false }); };

async function addCard(page, query, pickId, { finish, qty, paid, above, photo } = {}) {
  await page.click('[data-add] >> visible=true');
  await page.fill('#q', query);
  await page.click('#searchForm button[type=submit]');
  await page.waitForSelector(`[data-pick="${pickId}"]`);
  await page.click(`[data-pick="${pickId}"]`);
  await page.waitForSelector('#editDlg[open]');
  if (finish) await page.selectOption('#fFinish', finish);
  if (qty) await page.fill('#fQty', String(qty));
  if (paid) await page.fill('#fPaid', String(paid));
  if (above) await page.fill('#fAbove', String(above));
  if (photo) {
    await page.setInputFiles('#photoInput', { name: 'my-card.jpg', mimeType: 'image/jpeg', buffer: photo });
    await page.waitForSelector('#photoList .thumb img');
  }
  await page.click('#saveBtn');
  await page.waitForSelector('#editDlg:not([open])', { state: 'attached' });
  await page.waitForSelector('#addDlg:not([open])', { state: 'attached' });
}

try {
  // ---------------- phone
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: SHOTS ? 2 : 1, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
  const photo = await setup(ctx);
  const page = await ctx.newPage();
  watch(page);
  await page.goto(BASE);
  await page.waitForSelector('#empty:not([hidden])');
  await shot(page, '1-empty');

  await addCard(page, 'charizard', 'swsh3-20', { qty: 2, paid: 30, above: 45, photo });
  await page.waitForSelector('#grid .tile');
  assert.equal(await page.textContent('#total'), '€80.00');
  assert.match(await page.textContent('#grid .tile .price'), /€40\.00/);
  assert.ok(await page.getAttribute('#grid .tile img', 'src').then((s) => s.startsWith('blob:')), 'your own photo is shown on the tile');

  // finish options show each price; base set charizard has holo only
  await page.click('[data-add] >> visible=true');
  await page.fill('#q', 'charizard 4/102');
  await page.click('#searchForm button[type=submit]');
  await page.waitForSelector('[data-pick="base1-4"]');
  assert.equal(await page.locator('#results li').count(), 1, 'number narrows the search');
  await page.click('[data-pick="base1-4"]');
  await page.waitForSelector('#editDlg[open]');
  assert.deepEqual(await page.$$eval('#fFinish option', (o) => o.map((x) => x.textContent)), ['Normal · €350.00', 'Holo · €350.00']);
  await page.selectOption('#fFinish', 'holo');
  await page.click('#saveBtn');
  await page.waitForSelector('#addDlg:not([open])', { state: 'attached' });
  await addCard(page, 'charizard ex', 'sv03.5-199', { paid: 150 });
  assert.equal(await page.locator('#grid .tile').count(), 3);
  assert.equal(await page.textContent('#total'), '€640.00');

  // Pretend Binder has been recording prices for 90 days.
  await page.evaluate(async () => {
    const db = await import('./js/db.js');
    const { addDays, localDate } = await import('./js/pricing.js');
    const today = localDate();
    const walk = (id, end, drift, vol, seed) => {
      let x = seed;
      const rnd = () => { x = (x * 16807) % 2147483647; return x / 2147483647 - 0.5; };
      const pts = [];
      let v = end / (1 + drift);
      for (let i = 90; i >= 1; i--) {
        v = Math.max(1, v * (1 + drift / 90 + rnd() * vol));
        pts.push({ d: addDays(today, -i), s: { cm: { trend: Math.round(v * 100) / 100 }, tp: { holofoil: { market: Math.round(v * 110) / 100 } } } });
      }
      return pts;
    };
    for (const [id, end, drift, vol, seed] of [['swsh3-20', 40, 0.35, 0.05, 7], ['base1-4', 350, -0.12, 0.03, 11], ['sv03.5-199', 210, 0.02, 0.04, 5]]) {
      const rec = await db.get('prices', id);
      rec.points = [...walk(id, end, drift, vol, seed), ...rec.points];
      await db.put('prices', rec);
    }
  });
  await page.reload();
  await page.waitForSelector('#totalChart svg path.line');
  await page.waitForFunction(() => /Prices checked/.test(document.querySelector('#status').textContent));
  await shot(page, '2-collection');

  // Prices move: Charizard V jumps 15% (alert: moved ≥10% and crossed the €45 target)
  live['swsh3-20'] = 46;
  await page.click('#refresh');
  await page.waitForFunction(() => !document.querySelector('#badge').hidden);
  assert.equal(await page.textContent('#badge'), '2');
  await page.click('#openAlerts');
  const alerts = await page.$$eval('#alertList li b', (b) => b.map((x) => x.textContent));
  assert.deepEqual(alerts.sort(), ['Charizard V is up 15%', 'Charizard V reached €45.00'].sort());
  await shot(page, '3-alerts');
  await page.click('#alertsDlg [data-close]');
  const st = await page.evaluate(() => new Promise((r) => setTimeout(() => r({ open: document.querySelector('#alertsDlg').open, badge: document.querySelector('#badge').hidden, txt: document.querySelector('#badge').textContent }), 300)));
  assert.deepEqual(st, { open: false, badge: true, txt: '0' }, 'opening alerts marks them read');

  // Refresh again with no change: no new alerts
  await page.click('#refresh');
  await page.waitForFunction(() => !document.querySelector('#refresh').classList.contains('spin'));
  assert.equal(await page.isHidden('#badge'), true);

  // Card detail
  await page.click('#grid .tile >> text=Charizard V');
  await page.waitForSelector('#cardDlg[open] #detailChart svg path.line');
  const kpis = await page.$$eval('#cardBody .kpis dd', (d) => d.map((x) => x.textContent.trim()));
  assert.equal(kpis[0], '€46.00');
  assert.equal(kpis[1], '€92.00');
  assert.equal(kpis[5], '+53%', 'gain on €30 paid');
  await page.waitForTimeout(300);
  await shot(page, '4-detail');
  await page.locator('#cardBody').evaluate((el) => el.scrollTo(0, 99999));
  await shot(page, '4b-detail-lower');

  // Edit from detail: change quantity
  await page.click('#cardBody [data-edit]');
  await page.waitForSelector('#editDlg[open]');
  assert.equal(await page.locator('#photoList .thumb').count(), 1, 'existing photo loads in the editor');
  await page.fill('#fQty', '3');
  await page.click('#saveBtn');
  await page.waitForSelector('#editDlg:not([open])', { state: 'attached' });
  assert.equal((await page.$$eval('#cardBody .kpis dd', (d) => d.map((x) => x.textContent.trim())))[1], '€138.00');
  await page.click('#cardDlg [data-close]');

  // Switch to TCGplayer prices
  await page.click('#openSettings');
  await page.selectOption('#sMarket', 'tcgplayer');
  await page.click('#setDlg [data-close]');
  assert.match(await page.textContent('#total'), /^\$/);
  await page.click('#openSettings');
  await page.selectOption('#sMarket', 'cardmarket');

  // GitHub sync of the watch list
  await page.fill('#sRepo', 'someone/git_test');
  await page.fill('#sToken', 'github_pat_test');
  await page.click('#ghConnect');
  await page.waitForFunction(() => /Watch list saved/.test(document.querySelector('#ghState').textContent), null, { timeout: 5000 })
    .catch(async (e) => { console.log('ghState:', await page.textContent('#ghState'), gh); throw e; });
  const wl = JSON.parse(Buffer.from(gh.puts[0].content, 'base64').toString('utf8'));
  assert.equal(gh.puts[0].branch, 'main');
  assert.deepEqual(wl.cards.map((c) => c.id).sort(), ['base1-4', 'sv03.5-199', 'swsh3-20']);
  assert.equal(wl.cards.find((c) => c.id === 'swsh3-20').above, 45);
  assert.equal(JSON.stringify(wl).includes('"qty"'), false);
  await shot(page, '5-settings');

  // Backup and restore
  const [download] = await Promise.all([page.waitForEvent('download'), page.click('#exportBtn')]);
  const backupPath = join(await mkdtemp(join(tmpdir(), 'binder-e2e-')), 'backup.json');
  await download.saveAs(backupPath);
  const backup = JSON.parse(await readFile(backupPath, 'utf8'));
  assert.equal(backup.cards.length, 3);
  assert.equal(backup.photos.length, 1);
  assert.equal(JSON.stringify(backup).includes('github_pat_test'), false, 'token is not in the backup');
  await page.click('#setDlg [data-close]');

  const ctx2 = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
  await setup(ctx2);
  const page2 = await ctx2.newPage();
  watch(page2);
  page2.on('dialog', (d) => d.accept());
  await page2.goto(BASE);
  await page2.waitForSelector('#empty:not([hidden])');
  await page2.click('#openSettings');
  await page2.setInputFiles('#importInput', backupPath);
  await page2.waitForFunction(() => /Restored 3 cards/.test(document.querySelector('#backupState').textContent));
  await page2.click('#setDlg [data-close]');
  assert.equal(await page2.locator('#grid .tile').count(), 3);
  assert.ok((await page2.getAttribute('#grid .tile img[data-photo]', 'src')).startsWith('blob:'), 'photo restored');
  await ctx2.close();

  // Remove a card
  page.on('dialog', (d) => d.accept());
  await page.click('#grid .tile >> text=Charizard ex');
  await page.click('#cardBody [data-edit]');
  await page.click('#delBtn');
  await page.waitForFunction(() => document.querySelectorAll('#grid .tile').length === 2);

  // Price service down: keeps last prices and says so
  await ctx.route('https://api.tcgdex.net/v2/en/cards/**', (r) => r.abort());
  await page.click('#refresh');
  await page.waitForFunction(() => /Couldn’t reach the price service/.test(document.querySelector('#status').textContent));
  assert.match(await page.textContent('#total'), /€/);
  await ctx.close();

  // ---------------- desktop
  const dctx = await browser.newContext({ viewport: { width: 1280, height: 860 }, serviceWorkers: 'block' });
  await setup(dctx);
  const dpage = await dctx.newPage();
  watch(dpage);
  await dpage.goto(BASE);
  await dpage.click('#openSettings');
  await dpage.setInputFiles('#importInput', backupPath);
  await dpage.waitForFunction(() => /Restored/.test(document.querySelector('#backupState').textContent));
  await dpage.click('#setDlg [data-close]');
  await dpage.waitForSelector('#totalChart svg path.line');
  await shot(dpage, '6-desktop');
  await dpage.click('#grid .tile >> text=Charizard V');
  await dpage.waitForSelector('#detailChart svg path.line');
  await dpage.waitForTimeout(300);
  await shot(dpage, '7-desktop-detail');

  // ---------------- dark mode
  const kctx = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: 'dark', serviceWorkers: 'block' });
  await setup(kctx);
  const kpage = await kctx.newPage();
  watch(kpage);
  kpage.on('dialog', (d) => d.accept());
  await kpage.goto(BASE);
  await kpage.click('#openSettings');
  await kpage.setInputFiles('#importInput', backupPath);
  await kpage.waitForFunction(() => /Restored/.test(document.querySelector('#backupState').textContent));
  await kpage.click('#setDlg [data-close]');
  await kpage.waitForSelector('#totalChart svg path.line');
  await shot(kpage, '8-dark');

  // ---------------- day one (no stored history): Cardmarket averages fill in
  const nctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
  await setup(nctx);
  const npage = await nctx.newPage();
  watch(npage);
  await npage.goto(BASE);
  await npage.waitForSelector('#empty:not([hidden])');
  await addCard(npage, 'charizard', 'swsh3-20', {});
  await npage.waitForSelector('#totalChart .bars li');
  assert.equal(await npage.locator('#totalChart .bars li').count(), 3);
  assert.match(await npage.textContent('#totalChanges'), /30 days/);
  await shot(npage, '9-day-one');

  const real = errors.filter((e) => !/ERR_FAILED|Failed to load resource/.test(e));
  assert.deepEqual(real, [], 'no script errors');
  console.log('E2E OK');
} catch (err) {
  console.error('E2E FAILED:', err);
  console.error(errors.join('\n'));
  process.exitCode = 1;
} finally {
  await browser.close();
  server.kill();
}
