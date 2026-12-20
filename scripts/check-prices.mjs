#!/usr/bin/env node
// Daily price check, run by GitHub Actions (.github/workflows/price-check.yml).
//
//  1. Reads watchlist.json (written by the Binder app: card ids and alert rules).
//  2. Fetches today's prices from TCGdex and adds them to data/prices.json,
//     which the app reads to draw history for days it wasn't opened.
//  3. Compares each card with its alert rule and sends a push notification
//     through ntfy.sh to the topic in the NTFY_TOPIC secret.
//
// Usage: node scripts/check-prices.mjs   (env: NTFY_TOPIC, APP_URL optional)

import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { condense, upsertPoint, priceFor, evaluateAlert, describeEvent, localDate, addDays } from '../js/pricing.js';

const API = 'https://api.tcgdex.net/v2';
const KEEP_DAYS = 730;

async function readJSON(path, fallback) {
  try { return JSON.parse(await readFile(path, 'utf8')); } catch { return fallback; }
}

async function writeJSON(path, data) {
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, JSON.stringify(data, null, 1) + '\n');
}

export async function run({
  root = join(dirname(fileURLToPath(import.meta.url)), '..'),
  fetch: f = globalThis.fetch,
  topic = process.env.NTFY_TOPIC,
  appUrl = process.env.APP_URL,
  today = localDate(),
  log = console.log,
} = {}) {
  const watch = await readJSON(join(root, 'watchlist.json'), { cards: [] });
  const cards = Array.isArray(watch.cards) ? watch.cards.filter((c) => c && typeof c.id === 'string') : [];
  const market = watch.market === 'tcgplayer' ? 'tcgplayer' : 'cardmarket';
  const pricesPath = join(root, 'data', 'prices.json');
  const statePath = join(root, 'data', 'alert-state.json');
  const prices = await readJSON(pricesPath, { cards: {} });
  const state = await readJSON(statePath, {});
  prices.cards = prices.cards || {};

  if (!cards.length) {
    log('watchlist.json has no cards yet. Add cards in the app and connect GitHub in its settings.');
    return { checked: 0, failed: 0, events: [] };
  }

  // 1. prices
  const ids = [...new Map(cards.map((c) => [c.id, c.lang || 'en'])).entries()];
  let failed = 0;
  for (const [id, lang] of ids) {
    try {
      const res = await f(`${API}/${lang}/cards/${encodeURIComponent(id)}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const card = await res.json();
      const cutoff = addDays(today, -KEEP_DAYS);
      prices.cards[id] = upsertPoint(prices.cards[id] || [], today, condense(card.pricing)).filter((p) => p.d >= cutoff);
    } catch (err) {
      failed++;
      log(`Could not fetch ${id}: ${err.message}`);
    }
  }
  prices.updated = new Date().toISOString();

  // 2. alerts
  const events = [];
  const live = new Set();
  for (const c of cards) {
    const key = `${c.id}|${c.finish || 'normal'}|${market}`;
    live.add(key);
    const pts = prices.cards[c.id] || [];
    const last = pts[pts.length - 1];
    if (!last || last.d !== today) continue;
    const p = priceFor(last.s, c.finish || 'normal', market);
    if (!p) continue;
    const rule = { pct: Number(c.pct) > 0 ? Number(c.pct) : null, above: Number(c.above) > 0 ? Number(c.above) : null, below: Number(c.below) > 0 ? Number(c.below) : null };
    const r = evaluateAlert(p.value, rule, state[key]);
    state[key] = r.state;
    for (const ev of r.events) events.push({ card: c, ev, ...describeEvent(ev, c.name || c.id, market) });
  }
  for (const k of Object.keys(state)) if (!live.has(k)) delete state[k];

  await writeJSON(pricesPath, prices);
  await writeJSON(statePath, state);

  // 3. push
  for (const e of events) log(`ALERT ${e.title}: ${e.body}`);
  if (events.length && topic) {
    const message = events.length === 1
      ? { title: events[0].title, message: `${events[0].body}\n${events[0].card.set || ''} #${events[0].card.number || ''}`.trim() }
      : { title: `${events.length} of your cards moved`, message: events.map((e) => `${e.title} (${e.body})`).join('\n') };
    const up = events.filter((e) => e.ev.kind === 'up' || e.ev.kind === 'above').length;
    const body = {
      topic,
      ...message,
      tags: [up >= events.length - up ? 'chart_with_upwards_trend' : 'chart_with_downwards_trend'],
      ...(appUrl ? { click: appUrl } : {}),
    };
    try {
      const res = await f('https://ntfy.sh/', { method: 'POST', body: JSON.stringify(body) });
      log(res.ok ? `Sent ${events.length} alert(s) to ntfy.` : `ntfy answered ${res.status}`);
    } catch (err) {
      log(`Could not reach ntfy: ${err.message}`);
    }
  } else if (events.length) {
    log('NTFY_TOPIC is not set, so no push was sent. Add it under Settings → Secrets and variables → Actions.');
  }

  log(`Checked ${ids.length - failed}/${ids.length} cards, ${events.length} alert(s).`);
  if (failed === ids.length) throw new Error('Every price request failed.');
  return { checked: ids.length - failed, failed, events };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  run().catch((err) => { console.error(err.message); process.exit(1); });
}
