import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, writeFile, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { run } from '../scripts/check-prices.mjs';
import { cardFixture } from './fixtures/card.mjs';

function mockFetch(prices, sent) {
  return async (url, init) => {
    if (url.startsWith('https://ntfy.sh')) { sent.push(JSON.parse(init.body)); return { ok: true, status: 200 }; }
    const id = decodeURIComponent(url.split('/').pop());
    if (!(id in prices)) return { ok: false, status: 404, json: async () => ({}) };
    return { ok: true, status: 200, json: async () => cardFixture({ id, trend: prices[id] }) };
  };
}

test('daily check records prices, sets baselines, then alerts on a big move', async () => {
  const root = await mkdtemp(join(tmpdir(), 'binder-'));
  await writeFile(join(root, 'watchlist.json'), JSON.stringify({
    market: 'cardmarket',
    cards: [
      { id: 'swsh3-20', lang: 'en', name: 'Charizard V', set: 'Darkness Ablaze', number: '20', finish: 'holo', pct: 10 },
      { id: 'base1-4', lang: 'en', name: 'Charizard', finish: 'holo', pct: 10, below: 300 },
    ],
  }));
  const sent = [];
  const logs = [];
  const opts = { root, topic: 'binder-test', appUrl: 'https://x.github.io/app/', log: (m) => logs.push(m) };

  let r = await run({ ...opts, fetch: mockFetch({ 'swsh3-20': 40, 'base1-4': 350 }, sent), today: '2026-12-20' });
  assert.equal(r.checked, 2);
  assert.equal(r.events.length, 0, 'first run only sets baselines');
  assert.equal(sent.length, 0);

  r = await run({ ...opts, fetch: mockFetch({ 'swsh3-20': 46, 'base1-4': 290 }, sent), today: '2026-12-21' });
  assert.deepEqual(r.events.map((e) => e.ev.kind).sort(), ['below', 'down', 'up']);
  assert.equal(sent.length, 1, 'one push for all alerts');
  assert.equal(sent[0].topic, 'binder-test');
  assert.equal(sent[0].click, 'https://x.github.io/app/');
  assert.match(sent[0].title, /3 of your cards moved/);

  const prices = JSON.parse(await readFile(join(root, 'data', 'prices.json'), 'utf8'));
  assert.deepEqual(prices.cards['swsh3-20'].map((p) => p.d), ['2026-12-20', '2026-12-21']);
  assert.equal(prices.cards['swsh3-20'][1].s.cm.trend, 46);

  r = await run({ ...opts, fetch: mockFetch({ 'swsh3-20': 47, 'base1-4': 280 }, sent), today: '2026-12-22' });
  assert.equal(r.events.length, 0, 'no repeat alerts for small moves or an already-crossed floor');
});

test('daily check copes with an empty watch list and failed requests', async () => {
  const root = await mkdtemp(join(tmpdir(), 'binder-'));
  await writeFile(join(root, 'watchlist.json'), JSON.stringify({ cards: [] }));
  const r = await run({ root, fetch: async () => { throw new Error('no'); }, log: () => {} });
  assert.equal(r.checked, 0);

  await writeFile(join(root, 'watchlist.json'), JSON.stringify({ cards: [{ id: 'swsh3-20', finish: 'holo', pct: 10 }, { id: 'gone-1', finish: 'normal', pct: 10 }] }));
  const r2 = await run({ root, fetch: mockFetch({ 'swsh3-20': 40 }, []), log: () => {}, today: '2026-12-20' });
  assert.equal(r2.checked, 1);
  assert.equal(r2.failed, 1);
  await assert.rejects(run({ root, fetch: async () => { throw new Error('offline'); }, log: () => {} }), /Every price request failed/);
});
