import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  condense, priceFor, finishesFor, cardmarketAverages, trendInfo, evaluateAlert, upsertPoint, mergePoints,
  series, valueAt, addDays, signedPct, describeEvent,
} from '../js/pricing.js';
import { parseQuery } from '../js/api.js';
import { buildWatchlist, ruleFor, guessRepo } from '../js/github.js';
import { cardFixture } from './fixtures/card.mjs';

const snap = condense(cardFixture().pricing);

test('condense keeps useful fields and drops zero prices', () => {
  assert.equal(snap.cm.trend, 40);
  assert.equal(snap.cm.avg30, 34);
  assert.equal(snap.cm['trend-holo'], undefined, 'zero reverse prices are dropped');
  assert.deepEqual(snap.tp.holofoil, { market: 44, mid: 48, low: 36 });
  assert.equal(condense(null).cm, undefined);
  assert.deepEqual(condense({ cardmarket: null, tcgplayer: null }), {});
});

test('priceFor picks the right number per finish and market', () => {
  assert.deepEqual(priceFor(snap, 'holo', 'cardmarket'), { value: 40, approx: false });
  assert.deepEqual(priceFor(snap, 'holo', 'tcgplayer'), { value: 44, approx: false });
  // no reverse price → falls back to the main price, flagged as approximate
  assert.deepEqual(priceFor(snap, 'reverse', 'cardmarket'), { value: 40, approx: true });
  assert.deepEqual(priceFor(snap, 'normal', 'tcgplayer'), { value: 44, approx: true });
  const rev = condense({ cardmarket: { trend: 1, 'trend-holo': 3 }, tcgplayer: { 'reverse-holofoil': { marketPrice: 2.5 } } });
  assert.deepEqual(priceFor(rev, 'reverse', 'cardmarket'), { value: 3, approx: false });
  assert.deepEqual(priceFor(rev, 'reverse', 'tcgplayer'), { value: 2.5, approx: false });
  assert.equal(priceFor({}, 'normal', 'cardmarket'), null);
  assert.equal(priceFor(null, 'normal', 'cardmarket'), null);
});

test('finishesFor reads TCGdex variants', () => {
  assert.deepEqual(finishesFor({ normal: true, reverse: true, holo: false }), ['normal', 'reverse']);
  assert.deepEqual(finishesFor({ holo: true }), ['holo']);
  assert.deepEqual(finishesFor(null), ['normal', 'holo', 'reverse']);
});

test('cardmarketAverages lists the last month in order', () => {
  assert.deepEqual(cardmarketAverages(snap, 'holo').map((r) => r.label), ['30-day average', '7-day average', 'Yesterday', 'Trend now']);
});

test('trendInfo uses Cardmarket averages on day one', () => {
  const t = trendInfo([{ d: '2026-12-20', s: snap }], 'holo', 'cardmarket', '2026-12-20');
  assert.equal(t.from30, 'cardmarket');
  assert.ok(Math.abs(t.change30 - ((40 - 34) / 34) * 100) < 1e-9);
  assert.equal(t.signal, 'rising', '+17.6% in 30 days, but only +3% this week, so not a spike');
});

test('trendInfo uses its own history once it reaches back far enough', () => {
  let pts = [];
  for (let i = 40; i >= 0; i--) {
    const d = addDays('2026-12-20', -i);
    pts = upsertPoint(pts, d, { cm: { trend: 100 - i } }); // rises 1 a day
  }
  const t = trendInfo(pts, 'normal', 'cardmarket', '2026-12-20');
  assert.equal(t.from30, 'history');
  assert.ok(Math.abs(t.change30 - ((100 - 70) / 70) * 100) < 1e-9);
  assert.ok(Math.abs(t.change7 - ((100 - 93) / 93) * 100) < 1e-9);
  assert.equal(t.signal, 'hot');
  const flat = trendInfo(pts.map((p) => ({ d: p.d, s: { cm: { trend: 50 } } })), 'normal', 'cardmarket', '2026-12-20');
  assert.equal(flat.signal, 'steady');
  const down = trendInfo(pts.map((p, i) => ({ d: p.d, s: { cm: { trend: 100 - i } } })), 'normal', 'cardmarket', '2026-12-20');
  assert.equal(down.signal, 'falling');
});

test('history helpers', () => {
  const a = [{ d: '2026-12-01', s: { cm: { trend: 1 } } }, { d: '2026-12-03', s: { cm: { trend: 3 } } }];
  const b = [{ d: '2026-12-02', s: { cm: { trend: 2 } } }, { d: '2026-12-03', s: { cm: { trend: 9 } } }];
  const m = mergePoints(a, b);
  assert.deepEqual(m.map((p) => p.d), ['2026-12-01', '2026-12-02', '2026-12-03']);
  assert.equal(m[2].s.cm.trend, 3, 'local point wins');
  const ser = series(m, 'normal', 'cardmarket');
  assert.equal(valueAt(ser, '2026-12-02'), 2);
  assert.equal(valueAt(ser, '2026-12-10'), 3);
  assert.equal(valueAt(ser, '2026-11-30'), null);
  assert.equal(upsertPoint(a, '2026-12-01', { x: 1 }).length, 2);
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(addDays('2026-03-01', -1), '2026-02-28');
});

test('evaluateAlert: percentage moves from the last alert', () => {
  const rule = { pct: 10 };
  let r = evaluateAlert(100, rule, null);
  assert.deepEqual(r.events, []);
  assert.equal(r.state.ref, 100);
  r = evaluateAlert(108, rule, r.state);
  assert.deepEqual(r.events, [], 'below threshold');
  r = evaluateAlert(111, rule, r.state);
  assert.equal(r.events[0].kind, 'up');
  assert.equal(r.state.ref, 111, 'baseline moves to the alerted price');
  r = evaluateAlert(99, rule, r.state);
  assert.equal(r.events[0].kind, 'down');
});

test('evaluateAlert: targets fire once, then re-arm', () => {
  const rule = { pct: null, above: 50, below: 20 };
  let r = evaluateAlert(40, rule, null);
  r = evaluateAlert(52, rule, r.state);
  assert.deepEqual(r.events.map((e) => e.kind), ['above']);
  r = evaluateAlert(55, rule, r.state);
  assert.deepEqual(r.events, [], 'no repeat while still above');
  r = evaluateAlert(45, rule, r.state);
  r = evaluateAlert(51, rule, r.state);
  assert.deepEqual(r.events.map((e) => e.kind), ['above'], 're-armed after falling back');
  r = evaluateAlert(19, rule, r.state);
  assert.deepEqual(r.events.map((e) => e.kind), ['below']);
});

test('formatting', () => {
  assert.equal(signedPct(12.345), '+12%');
  assert.equal(signedPct(-3.21), '−3.2%');
  assert.equal(signedPct(null), '—');
  assert.equal(signedPct(-12.5), '−13%');
  assert.equal(signedPct(0.01), '0%');
  const d = describeEvent({ kind: 'down', pct: -12.5, value: 35, ref: 40 }, 'Charizard V', 'cardmarket');
  assert.match(d.title, /Charizard V is down 13%/);
  assert.match(d.body, /40.*35/);
});

test('parseQuery splits name and number', () => {
  assert.deepEqual(parseQuery('Charizard 4/102'), { name: 'Charizard', number: '4' });
  assert.deepEqual(parseQuery('pikachu #58'), { name: 'pikachu', number: '58' });
  assert.deepEqual(parseQuery('Charizard ex 199/165'), { name: 'Charizard ex', number: '199' });
  assert.deepEqual(parseQuery('Mew ex'), { name: 'Mew ex', number: null });
  assert.deepEqual(parseQuery('Porygon2'), { name: 'Porygon2', number: null });
  assert.deepEqual(parseQuery('Umbreon VMAX TG23'), { name: 'Umbreon VMAX', number: 'TG23' });
});

test('watch list: one row per card and finish, no private data', () => {
  const settings = { market: 'cardmarket', alertPct: 10 };
  const base = { tcgId: 'swsh3-20', lang: 'en', name: 'Charizard V', setName: 'Darkness Ablaze', number: '20', finish: 'holo', qty: 3, paid: 12, notes: 'secret' };
  const wl = buildWatchlist([
    { ...base, alert: { mode: 'default', above: 60, cur: 'EUR' } },
    { ...base, alert: { mode: 'custom', pct: 5 } },
    { ...base, tcgId: 'base1-4', alert: { mode: 'off' } },
    { ...base, tcgId: 'base1-2', alert: { mode: 'custom', pct: 25, below: 5, cur: 'USD' } },
  ], settings);
  assert.equal(wl.cards.length, 2);
  assert.deepEqual(wl.cards[0], { id: 'swsh3-20', lang: 'en', name: 'Charizard V', set: 'Darkness Ablaze', number: '20', finish: 'holo', pct: 10, above: 60 });
  assert.equal(wl.cards[1].below, undefined, 'USD target is skipped while prices are in EUR');
  assert.equal(JSON.stringify(wl).includes('secret'), false);
  assert.equal(ruleFor({ alert: { mode: 'off' } }, settings), null);
});

test('guessRepo reads GitHub Pages addresses', () => {
  assert.equal(guessRepo({ hostname: 'someone.github.io', pathname: '/git_test/' }), 'someone/git_test');
  assert.equal(guessRepo({ hostname: 'localhost', pathname: '/' }), '');
});
