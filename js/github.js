// Optional: keep watchlist.json in your GitHub repository up to date, so the daily
// price check (GitHub Actions) knows which cards to watch and can push alerts to your phone.
// The watchlist holds card ids and alert rules only: no quantities, prices paid or photos.

import { MARKETS } from './pricing.js';

const GH = 'https://api.github.com';

// When served from https://<owner>.github.io/<repo>/, guess the repository.
export function guessRepo(loc = location) {
  const m = loc.hostname.match(/^([a-z0-9-]+)\.github\.io$/i);
  if (!m) return '';
  const repo = loc.pathname.split('/').filter(Boolean)[0];
  return repo ? `${m[1]}/${repo}` : `${m[1]}/${m[1]}.github.io`;
}

export function buildWatchlist(entries, settings) {
  const seen = new Map();
  for (const e of entries) {
    const rule = ruleFor(e, settings);
    if (!rule) continue;
    const key = `${e.tcgId}|${e.finish}`;
    if (seen.has(key)) continue;
    seen.set(key, {
      id: e.tcgId,
      lang: e.lang || 'en',
      name: e.name,
      set: e.setName,
      number: e.number,
      finish: e.finish,
      ...rule,
    });
  }
  return {
    note: 'Written by the Binder app. The daily price check reads this file.',
    market: settings.market,
    updated: new Date().toISOString(),
    cards: [...seen.values()],
  };
}

// The alert rule that applies to an entry, or null when its alerts are off.
export function ruleFor(e, settings) {
  const a = e.alert || { mode: 'default' };
  if (a.mode === 'off') return null;
  const rule = { pct: a.mode === 'custom' && Number(a.pct) > 0 ? Number(a.pct) : Number(settings.alertPct) || null };
  // Targets are in the currency they were set in; skip them if the price source changed since.
  const sameCur = !a.cur || a.cur === (MARKETS[settings.market] || MARKETS.cardmarket).currency;
  if (sameCur && Number(a.above) > 0) rule.above = Number(a.above);
  if (sameCur && Number(a.below) > 0) rule.below = Number(a.below);
  return rule;
}

const b64 = (str) => {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
};

async function gh(path, token, init = {}) {
  const res = await fetch(GH + path, {
    ...init,
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token}`,
      'X-GitHub-Api-Version': '2022-11-28',
      ...(init.body ? { 'Content-Type': 'application/json' } : {}),
    },
  });
  if (res.status === 404 && init.allow404) return null;
  if (!res.ok) {
    let msg = `GitHub answered ${res.status}`;
    try { msg += `: ${(await res.json()).message}`; } catch { /* keep status */ }
    throw new Error(msg);
  }
  return res.json();
}

export async function checkRepo(repo, token) {
  const info = await gh(`/repos/${repo}`, token);
  if (info.permissions && !info.permissions.push) throw new Error('This token cannot write to that repository.');
  return { branch: info.default_branch, private: info.private };
}

export async function pushWatchlist(repo, token, branch, watchlist) {
  const path = `/repos/${repo}/contents/watchlist.json`;
  const current = await gh(`${path}?ref=${encodeURIComponent(branch)}`, token, { allow404: true });
  const content = JSON.stringify(watchlist, null, 2) + '\n';
  if (current && current.content) {
    try {
      const old = JSON.parse(decodeURIComponent(escape(atob(current.content.replace(/\n/g, '')))));
      if (JSON.stringify({ ...old, updated: '' }) === JSON.stringify({ ...watchlist, updated: '' })) return 'unchanged';
    } catch { /* overwrite unreadable file */ }
  }
  await gh(path, token, {
    method: 'PUT',
    body: JSON.stringify({
      message: `Update watchlist (${watchlist.cards.length} cards)`,
      content: b64(content),
      branch,
      ...(current ? { sha: current.sha } : {}),
    }),
  });
  return 'saved';
}
