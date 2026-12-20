// Price logic shared by the web app (browser) and the daily price check (Node).
// No DOM or browser APIs in here.

export const FINISHES = {
  normal: 'Normal',
  holo: 'Holo',
  reverse: 'Reverse holo',
};

export const MARKETS = {
  cardmarket: { label: 'Cardmarket', currency: 'EUR', symbol: '€' },
  tcgplayer: { label: 'TCGplayer', currency: 'USD', symbol: '$' },
};

const CM_FIELDS = ['avg', 'low', 'trend', 'avg1', 'avg7', 'avg30',
  'avg-holo', 'low-holo', 'trend-holo', 'avg1-holo', 'avg7-holo', 'avg30-holo'];

const TP_KEYS = {
  normal: ['normal', 'unlimited-normal', '1st-edition-normal'],
  holo: ['holofoil', 'unlimited-holofoil', '1st-edition-holofoil'],
  reverse: ['reverse-holofoil'],
};

const num = (v) => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : null);
const first = (...vals) => { for (const v of vals) if (num(v) !== null) return v; return null; };

// Turn the `pricing` object of a TCGdex card into a small snapshot worth storing.
export function condense(pricing) {
  const out = {};
  const cm = pricing && pricing.cardmarket;
  if (cm && typeof cm === 'object') {
    out.cm = {};
    for (const f of CM_FIELDS) if (num(cm[f]) !== null) out.cm[f] = cm[f];
    if (cm.updated) out.cmAt = cm.updated;
  }
  const tp = pricing && pricing.tcgplayer;
  if (tp && typeof tp === 'object') {
    out.tp = {};
    for (const [k, v] of Object.entries(tp)) {
      if (!v || typeof v !== 'object') continue;
      const p = { market: num(v.marketPrice), mid: num(v.midPrice), low: num(v.lowPrice) };
      if (p.market || p.mid || p.low) out.tp[k] = p;
    }
    if (tp.updated) out.tpAt = tp.updated;
  }
  return out;
}

// Which finishes a card can come in, from TCGdex `variants`.
export function finishesFor(variants) {
  if (!variants) return Object.keys(FINISHES);
  const list = [];
  if (variants.normal || variants.firstEdition) list.push('normal');
  if (variants.holo) list.push('holo');
  if (variants.reverse) list.push('reverse');
  return list.length ? list : Object.keys(FINISHES);
}

// The current value of one copy of a card, from a snapshot.
// Returns { value, approx } or null. `approx` means the exact finish had no price,
// so another finish of the same card was used.
export function priceFor(snap, finish, market) {
  if (!snap) return null;
  if (market === 'tcgplayer') {
    const tp = snap.tp || {};
    const pick = (k) => tp[k] && first(tp[k].market, tp[k].mid, tp[k].low);
    for (const k of TP_KEYS[finish] || []) { const v = pick(k); if (v) return { value: v, approx: false }; }
    for (const k of Object.keys(tp)) { const v = pick(k); if (v) return { value: v, approx: true }; }
    return null;
  }
  const cm = snap.cm || {};
  const base = first(cm.trend, cm.avg7, cm.avg30, cm.avg, cm.low);
  if (finish === 'reverse') {
    const rev = first(cm['trend-holo'], cm['avg7-holo'], cm['avg30-holo'], cm['avg-holo'], cm['low-holo']);
    if (rev) return { value: rev, approx: false };
    return base ? { value: base, approx: true } : null;
  }
  return base ? { value: base, approx: false } : null;
}

// Cardmarket's own rolling averages for the finish: what the last month looked like
// even before we have stored any history ourselves.
export function cardmarketAverages(snap, finish) {
  const cm = (snap && snap.cm) || {};
  const s = finish === 'reverse' && (cm['avg30-holo'] || cm['trend-holo']) ? '-holo' : '';
  const rows = [
    ['30-day average', cm['avg30' + s]],
    ['7-day average', cm['avg7' + s]],
    ['Yesterday', cm['avg1' + s]],
    ['Trend now', cm['trend' + s]],
  ];
  return rows.filter(([, v]) => num(v) !== null).map(([label, value]) => ({ label, value }));
}

// --- dates -------------------------------------------------------------------

export function localDate(d = new Date()) {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function addDays(dateStr, days) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return localDate(new Date(y, m - 1, d + days));
}

// --- history -------------------------------------------------------------------

// points: [{ d: 'YYYY-MM-DD', s: snapshot }] sorted by date.
export function upsertPoint(points, date, snap) {
  const list = points.filter((p) => p.d !== date);
  list.push({ d: date, s: snap });
  list.sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : 0));
  return list;
}

export function mergePoints(a, b) {
  const map = new Map();
  for (const p of a || []) map.set(p.d, p);
  for (const p of b || []) if (!map.has(p.d)) map.set(p.d, p);
  return [...map.values()].sort((x, y) => (x.d < y.d ? -1 : x.d > y.d ? 1 : 0));
}

// [{ d, v }] value series for one card.
export function series(points, finish, market) {
  const out = [];
  for (const p of points || []) {
    const r = priceFor(p.s, finish, market);
    if (r) out.push({ d: p.d, v: r.value });
  }
  return out;
}

// Value on or before a date (last known value).
export function valueAt(ser, date) {
  let v = null;
  for (const p of ser) { if (p.d <= date) v = p.v; else break; }
  return v;
}

const pct = (now, then) => (num(now) !== null && num(then) !== null ? ((now - then) / then) * 100 : null);

// Change over the last 7 and 30 days, and a plain-words signal.
// Uses our own history when it reaches back far enough, otherwise Cardmarket's averages.
export function trendInfo(points, finish, market, today = localDate()) {
  const ser = series(points, finish, market);
  const last = ser.length ? ser[ser.length - 1].v : null;
  const oldest = ser.length ? ser[0].d : null;
  const cmAvg = market === 'cardmarket' && points && points.length
    ? Object.fromEntries(cardmarketAverages(points[points.length - 1].s, finish).map((r) => [r.label, r.value]))
    : {};

  const since = (days, avgLabel) => {
    const date = addDays(today, -days);
    if (oldest && oldest <= date) return { pct: pct(last, valueAt(ser, date)), from: 'history' };
    if (cmAvg[avgLabel]) return { pct: pct(last, cmAvg[avgLabel]), from: 'cardmarket' };
    if (oldest && oldest < today) return { pct: pct(last, ser[0].v), from: 'history-short' };
    return { pct: null, from: null };
  };

  const w = since(7, '7-day average');
  const m = since(30, '30-day average');
  const c30 = m.pct ?? w.pct;
  let signal = 'unknown';
  if (c30 !== null) {
    if (c30 >= 15 && (w.pct ?? 0) >= 5) signal = 'hot';
    else if (c30 >= 5) signal = 'rising';
    else if (c30 <= -15) signal = 'falling';
    else if (c30 <= -5) signal = 'cooling';
    else signal = 'steady';
  }
  return { value: last, change7: w.pct, change30: m.pct, from7: w.from, from30: m.from, signal };
}

export const SIGNALS = {
  hot: { label: 'Spiking', hint: 'Well above its usual price and still climbing. If you were thinking of selling, prices like this often settle back down.' },
  rising: { label: 'Rising', hint: 'Steadily gaining value over the past month. Holding has been paying off.' },
  steady: { label: 'Steady', hint: 'Price has barely moved this month. No rush either way.' },
  cooling: { label: 'Cooling', hint: 'Slipping a little over the past month. Worth keeping an eye on.' },
  falling: { label: 'Falling', hint: 'Lost a good chunk of value this month. Decide whether you are holding long-term or cutting losses.' },
  unknown: { label: 'New', hint: 'Not enough price data yet. The trend appears as prices are recorded each day.' },
};

// --- alerts ------------------------------------------------------------------

// rule: { pct, above, below }  (pct: alert when the price moves this many % from the
//        reference; above/below: alert once when the price crosses these values)
// state: { ref, firedAbove, firedBelow } ; ref = price when last alerted (or when added)
// Returns { events, state }.
export function evaluateAlert(value, rule, state) {
  const s = { ref: null, firedAbove: false, firedBelow: false, ...(state || {}) };
  const events = [];
  if (num(value) === null) return { events, state: s };
  if (num(s.ref) === null) {
    s.ref = value;
  } else if (num(rule.pct) !== null) {
    const change = pct(value, s.ref);
    if (Math.abs(change) >= rule.pct) {
      events.push({ kind: change > 0 ? 'up' : 'down', pct: change, value, ref: s.ref });
      s.ref = value;
    }
  }
  if (num(rule.above) !== null) {
    if (value >= rule.above && !s.firedAbove) {
      events.push({ kind: 'above', value, target: rule.above });
      s.firedAbove = true;
    } else if (value < rule.above * 0.97) s.firedAbove = false;
  } else s.firedAbove = false;
  if (num(rule.below) !== null) {
    if (value <= rule.below && !s.firedBelow) {
      events.push({ kind: 'below', value, target: rule.below });
      s.firedBelow = true;
    } else if (value > rule.below * 1.03) s.firedBelow = false;
  } else s.firedBelow = false;
  return { events, state: s };
}

export function money(v, market, digits) {
  if (num(v) === null && v !== 0) return '—';
  const { currency } = MARKETS[market] || MARKETS.cardmarket;
  const d = digits ?? (Math.abs(v) >= 1000 ? 0 : 2);
  try {
    return new Intl.NumberFormat(undefined, { style: 'currency', currency, minimumFractionDigits: d, maximumFractionDigits: d }).format(v);
  } catch {
    return `${MARKETS[market].symbol}${v.toFixed(d)}`;
  }
}

export function signedPct(p) {
  if (p === null || p === undefined || !Number.isFinite(p)) return '—';
  const a = Math.abs(p);
  const r = a < 10 ? a.toFixed(1) : Math.round(a).toString();
  if (r === '0.0') return '0%';
  return (p > 0 ? '+' : '−') + r + '%';
}

export function describeEvent(ev, name, market) {
  const m = (v) => money(v, market);
  switch (ev.kind) {
    case 'up': return { title: `${name} is up ${signedPct(ev.pct).replace('+', '')}`, body: `${m(ev.ref)} → ${m(ev.value)}` };
    case 'down': return { title: `${name} is down ${signedPct(ev.pct).replace('−', '')}`, body: `${m(ev.ref)} → ${m(ev.value)}` };
    case 'above': return { title: `${name} reached ${m(ev.target)}`, body: `Now ${m(ev.value)}, at or above your target.` };
    case 'below': return { title: `${name} dropped to ${m(ev.value)}`, body: `At or below your floor of ${m(ev.target)}.` };
    default: return { title: name, body: m(ev.value) };
  }
}
