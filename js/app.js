import * as db from './db.js';
import * as api from './api.js';
import { lineChart, sparkline } from './chart.js';
import { buildWatchlist, guessRepo, checkRepo, pushWatchlist } from './github.js';
import {
  FINISHES, MARKETS, SIGNALS, condense, finishesFor, priceFor, cardmarketAverages, localDate, addDays,
  upsertPoint, mergePoints, series, valueAt, trendInfo, evaluateAlert, money, signedPct, describeEvent,
} from './pricing.js';

{
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const REFRESH_EVERY = 3 * 3600 * 1000;

  const S = {
    settings: { market: 'cardmarket', lang: 'en', alertPct: 10, topic: '', repo: '', token: '', branch: '' },
    cards: [],
    prices: new Map(),
    alerts: [],
    range: 30,
    detailRange: 90,
    edit: null,
    refreshing: false,
    lastRefresh: 0,
    refreshError: '',
  };
  const photoURLs = new Map();
  let totalChart = null, detailChart = null;

  const mk = () => S.settings.market;
  const fmt = (v) => money(v, mk());
  const today = () => localDate();
  const cur = () => MARKETS[mk()].currency;

  // ---------------------------------------------------------------- valuation

  function points(e) { return (S.prices.get(e.tcgId) || {}).points || []; }
  function latestSnap(e) { const p = points(e); return p.length ? p[p.length - 1].s : null; }

  function valuation(e) {
    const pts = points(e);
    const p = priceFor(pts.length ? pts[pts.length - 1].s : null, e.finish, mk());
    const t = trendInfo(pts, e.finish, mk(), today());
    return { unit: p ? p.value : null, approx: p ? p.approx : false, total: p ? p.value * e.qty : null, t, ser: series(pts, e.finish, mk()) };
  }

  // Value of one entry `days` ago: own history first, Cardmarket averages as a fallback.
  function pastUnit(e, ser, days) {
    const date = addDays(today(), -days);
    if (ser.length && ser[0].d <= date) return valueAt(ser, date);
    if (mk() === 'cardmarket') {
      const avg = cardmarketAverages(latestSnap(e), e.finish).find((r) => r.label === (days <= 7 ? '7-day average' : '30-day average'));
      if (avg) return avg.value;
    }
    return null;
  }

  // Daily total of the cards you own now, over the chosen range.
  function totalSeries(range) {
    const all = S.cards.map((e) => ({ e, ser: series(points(e), e.finish, mk()) })).filter((x) => x.ser.length);
    if (!all.length) return [];
    let start = all.reduce((m, x) => (x.ser[0].d < m ? x.ser[0].d : m), today());
    if (range) { const r = addDays(today(), -range); if (r > start) start = r; }
    const out = [];
    for (let d = start; d <= today(); d = addDays(d, 1)) {
      let sum = 0;
      for (const { e, ser } of all) sum += (valueAt(ser, d) ?? ser[0].v) * e.qty;
      out.push({ d, v: Math.round(sum * 100) / 100 });
      if (out.length > 4000) break;
    }
    return out;
  }

  // ---------------------------------------------------------------- render

  function chip(p, label) {
    if (p === null || p === undefined) return '';
    const cls = p > 0.5 ? 'up' : p < -0.5 ? 'down' : 'flat';
    return `<span class="chip ${cls}">${esc(signedPct(p))}${label ? ` <small>${esc(label)}</small>` : ''}</span>`;
  }

  function render() {
    renderHero();
    renderGrid();
    renderBadge();
    $('#tools').hidden = S.cards.length < 4;
    $('#empty').hidden = S.cards.length > 0;
    $('#fab').hidden = !S.cards.length;
    $('.trend').hidden = !S.cards.length;
    renderStatus();
  }

  function renderHero() {
    let now = 0, w = 0, wn = 0, m = 0, mn = 0, priced = 0, copies = 0;
    for (const e of S.cards) {
      copies += e.qty;
      const v = valuation(e);
      if (v.unit === null) continue;
      priced++;
      now += v.total;
      const u7 = pastUnit(e, v.ser, 7), u30 = pastUnit(e, v.ser, 30);
      if (u7) { w += u7 * e.qty; wn += v.total; }
      if (u30) { m += u30 * e.qty; mn += v.total; }
    }
    $('#total').textContent = S.cards.length ? fmt(now) : fmt(0);
    const parts = [];
    if (S.cards.length) parts.push(`${copies} card${copies === 1 ? '' : 's'}`);
    if (S.cards.length && priced < S.cards.length) parts.push(`${S.cards.length - priced} without a price yet`);
    parts.push(`${MARKETS[mk()].label} prices`);
    $('#totalMeta').textContent = S.cards.length ? parts.join(' · ') : 'Add your first card to start tracking.';
    $('#totalChanges').innerHTML = (w ? chip(((wn - w) / w) * 100, '7 days') : '') + (m ? chip(((mn - m) / m) * 100, '30 days') : '');

    const ser = totalSeries(S.range);
    const host = $('#totalChart');
    if (totalChart) totalChart.destroy();
    totalChart = null;
    $('.trend .ranges').hidden = ser.length < 2;
    if (!S.cards.length) {
      host.replaceChildren();
    } else if (ser.length >= 2) {
      totalChart = lineChart(host, ser, { format: fmt });
    } else {
      // Day one: no stored history yet, so show what Cardmarket's averages say about the last month.
      host.classList.remove('chart');
      const rows = [];
      if (m) rows.push(['30-day average', m]);
      if (w) rows.push(['7-day average', w]);
      if (mn && m) rows.push(['Now', mn]);
      host.innerHTML = rows.length
        ? `<ul class="bars dark" aria-label="Your cards at Cardmarket's recent averages">${rows.map(([l, v]) => {
          const max = Math.max(...rows.map((r) => r[1]));
          return `<li><span>${esc(l)}</span><span class="track"><span class="fill" style="width:${((v / max) * 100).toFixed(1)}%"></span></span><b>${esc(fmt(v))}</b></li>`;
        }).join('')}</ul><p class="label">Your own value line starts as daily prices are recorded.</p>`
        : '<p class="label">Your value line starts as daily prices are recorded.</p>';
    }
  }

  function sortRows(rows) {
    const by = $('#sort').value;
    const n = (x) => (x === null || x === undefined ? -Infinity : x);
    const cmp = {
      value: (a, b) => n(b.total) - n(a.total),
      change: (a, b) => Math.abs(n(b.t.change30 ?? b.t.change7)) - Math.abs(n(a.t.change30 ?? a.t.change7)),
      gain: (a, b) => n(gain(b)) - n(gain(a)),
      name: (a, b) => a.e.name.localeCompare(b.e.name),
      added: (a, b) => b.e.addedAt - a.e.addedAt,
    }[by];
    return rows.sort(cmp);
  }

  function gain(r) {
    if (!r.e.paid || r.unit === null || r.e.paidCur !== cur()) return null;
    return ((r.unit - r.e.paid) / r.e.paid) * 100;
  }

  function renderGrid() {
    const q = $('#filter').value.trim().toLowerCase();
    let rows = S.cards.map((e) => ({ e, ...valuation(e) }));
    if (q) rows = rows.filter((r) => `${r.e.name} ${r.e.setName} ${r.e.number}`.toLowerCase().includes(q));
    rows = sortRows(rows);
    $('#grid').innerHTML = rows.map((r) => {
      const { e, t } = r;
      const ch = t.change30 ?? t.change7;
      const chLabel = t.change30 !== null ? '30d' : t.change7 !== null ? '7d' : '';
      const recent = r.ser.filter((p) => p.d >= addDays(today(), -30));
      const official = api.cardImage(e.image, 'low');
      const photo = e.photos && e.photos[0];
      return `<li><button class="tile" type="button" data-open="${esc(e.uid)}" aria-label="${esc(e.name)}, ${esc(r.unit === null ? 'no price' : fmt(r.unit))}">
        <span class="art">
          ${photo || official ? `<img class="${photo ? '' : 'official'}" ${official ? `src="${esc(official)}"` : ''} ${photo ? `data-photo="${esc(photo)}"` : ''} alt="" loading="lazy">` : ''}
          ${e.qty > 1 ? `<span class="qty">×${esc(e.qty)}</span>` : ''}
          ${r.unit !== null ? `<span class="sig ${t.signal}">${SIGNALS[t.signal].label}</span>` : ''}
        </span>
        <span class="info">
          <span class="name">${esc(e.name)}</span>
          <span class="set">${esc(e.setName)} · #${esc(e.number)}${e.finish !== 'normal' ? ` · ${esc(FINISHES[e.finish])}` : ''}</span>
          ${r.unit === null
            ? '<span class="na">No market price yet</span>'
            : `<span class="price">${esc(fmt(r.unit))}${r.approx ? ' <small>≈</small>' : ''}</span>
          <span class="subrow">${chip(ch, chLabel) || '<span></span>'}${sparkline(recent, 64, 24)}</span>
          ${e.qty > 1 ? `<span class="na">${esc(fmt(r.total))} for ${esc(e.qty)}</span>` : ''}`}
        </span>
      </button></li>`;
    }).join('');
    for (const img of $$('img[data-photo]', $('#grid'))) {
      photoURL(img.dataset.photo).then((u) => { if (u) img.src = u; });
    }
    if (!rows.length && S.cards.length) $('#grid').innerHTML = '<li class="na">No cards match that filter.</li>';
  }

  function renderBadge() {
    const n = S.alerts.filter((a) => !a.read).length;
    $('#badge').hidden = !n;
    $('#badge').textContent = n > 99 ? '99+' : n;
  }

  function ago(ts) {
    const s = (Date.now() - ts) / 1000;
    if (s < 60) return 'just now';
    if (s < 3600) return `${Math.round(s / 60)} min ago`;
    if (s < 86400) return `${Math.round(s / 3600)} h ago`;
    return new Date(ts).toLocaleDateString();
  }

  function renderStatus() {
    const el = $('#status');
    if (S.refreshing) el.textContent = 'Checking today’s prices…';
    else if (S.refreshError) el.textContent = S.refreshError;
    else if (S.lastRefresh && S.cards.length) el.textContent = `Prices checked ${ago(S.lastRefresh)}.`;
    else el.textContent = '';
    $('#refresh').classList.toggle('spin', S.refreshing);
  }

  async function photoURL(id) {
    if (photoURLs.has(id)) return photoURLs.get(id);
    const row = await db.get('photos', id);
    if (!row) return null;
    const u = URL.createObjectURL(row.blob);
    photoURLs.set(id, u);
    return u;
  }

  let toastTimer;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { t.hidden = true; }, 3200);
  }

  // ---------------------------------------------------------------- prices

  async function pool(items, n, fn) {
    let i = 0;
    await Promise.all(Array.from({ length: Math.min(n, items.length) }, async () => {
      while (i < items.length) await fn(items[i++]);
    }));
  }

  async function storeSnap(tcgId, lang, pricing) {
    const rec = S.prices.get(tcgId) || { tcgId, lang, points: [] };
    rec.points = upsertPoint(rec.points, today(), condense(pricing));
    rec.fetchedAt = Date.now();
    S.prices.set(tcgId, rec);
    await db.put('prices', rec);
  }

  async function refreshPrices({ quiet = false } = {}) {
    if (S.refreshing || !S.cards.length) return;
    S.refreshing = true;
    S.refreshError = '';
    renderStatus();
    const ids = [...new Map(S.cards.map((e) => [e.tcgId, e.lang || 'en'])).entries()];
    let ok = 0, failed = 0;
    await pool(ids, 4, async ([id, lang]) => {
      try {
        const c = await api.card(id, lang);
        if (!c) { failed++; return; }
        await storeSnap(id, lang, c.pricing);
        ok++;
      } catch { failed++; }
    });
    S.refreshing = false;
    if (ok) {
      S.lastRefresh = Date.now();
      await db.setMeta('lastRefresh', S.lastRefresh);
    }
    if (!ok && failed) S.refreshError = 'Couldn’t reach the price service. Showing the last prices saved on this device.';
    else if (failed) S.refreshError = `Prices updated, but ${failed} card${failed === 1 ? '' : 's'} couldn’t be checked.`;
    await checkAlerts();
    render();
    if (!quiet && ok) toast('Prices updated');
  }

  async function mergeRemoteHistory() {
    // When the daily GitHub check is set up, it saves history next to the app.
    try {
      const res = await fetch('data/prices.json', { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      let changed = false;
      for (const e of S.cards) {
        const remote = data.cards && data.cards[e.tcgId];
        if (!Array.isArray(remote)) continue;
        const rec = S.prices.get(e.tcgId) || { tcgId: e.tcgId, lang: e.lang, points: [] };
        const merged = mergePoints(rec.points, remote.filter((p) => p && typeof p.d === 'string' && p.s));
        if (merged.length !== rec.points.length) {
          rec.points = merged;
          S.prices.set(e.tcgId, rec);
          await db.put('prices', rec);
          changed = true;
        }
      }
      if (changed) render();
    } catch { /* not hosted with the daily check: fine */ }
  }

  // ---------------------------------------------------------------- alerts

  function ruleOf(e) {
    const a = e.alert || { mode: 'default' };
    if (a.mode === 'off') return null;
    const sameCur = !a.cur || a.cur === cur();
    return {
      pct: a.mode === 'custom' && Number(a.pct) > 0 ? Number(a.pct) : Number(S.settings.alertPct) || null,
      above: sameCur && Number(a.above) > 0 ? Number(a.above) : null,
      below: sameCur && Number(a.below) > 0 ? Number(a.below) : null,
    };
  }

  async function checkAlerts() {
    const fresh = [];
    for (const e of S.cards) {
      const rule = ruleOf(e);
      const p = priceFor(latestSnap(e), e.finish, mk());
      if (!rule || !p) continue;
      const states = e.alertState || {};
      const { events, state } = evaluateAlert(p.value, rule, states[mk()]);
      if (JSON.stringify(state) !== JSON.stringify(states[mk()])) {
        e.alertState = { ...states, [mk()]: state };
        await db.put('cards', e);
      }
      for (const ev of events) {
        const { title, body } = describeEvent(ev, e.name, mk());
        const a = { at: Date.now(), uid: e.uid, kind: ev.kind, title, body, read: false };
        a.id = await db.put('alerts', a);
        S.alerts.unshift(a);
        fresh.push(a);
      }
    }
    if (fresh.length) {
      renderBadge();
      if (fresh.length <= 3) for (const a of fresh) notify(a.title, a.body, a.uid);
      else notify(`${fresh.length} price alerts`, fresh.slice(0, 3).map((a) => a.title).join('\n'), 'many');
    }
  }

  async function notify(title, body, tag) {
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    try {
      const reg = navigator.serviceWorker && (await navigator.serviceWorker.getRegistration());
      if (reg) { await reg.showNotification(title, { body, tag, icon: 'icons/icon-192.png', badge: 'icons/icon-192.png' }); return; }
    } catch { /* fall back below */ }
    try { new Notification(title, { body, tag }); } catch { /* not allowed here */ }
  }

  function renderAlerts() {
    const list = $('#alertList');
    if (!S.alerts.length) {
      list.innerHTML = `<li class="none">No alerts yet. You’ll get one when a card moves ${esc(S.settings.alertPct)}% or more, or hits a target you set.</li>`;
      $('#clearAlerts').hidden = true;
      return;
    }
    $('#clearAlerts').hidden = false;
    list.innerHTML = S.alerts.map((a) => `<li class="${esc(a.kind)} ${a.read ? '' : 'unread'}">
      <div><b>${esc(a.title)}</b><p>${esc(a.body)}</p><time>${esc(new Date(a.at).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }))}</time></div>
    </li>`).join('');
  }

  // ---------------------------------------------------------------- add / search

  let searchCtl;
  async function doSearch() {
    const q = $('#q').value;
    const list = $('#results');
    const hint = $('#searchHint');
    if (q.trim().length < 2) { hint.textContent = 'Type at least 2 letters of the card name.'; return; }
    if (searchCtl) searchCtl.abort();
    searchCtl = new AbortController();
    hint.textContent = 'Searching…';
    list.innerHTML = '';
    try {
      const cards = await api.search(q, S.settings.lang, searchCtl.signal);
      const shown = cards.slice(0, 300);
      hint.textContent = cards.length
        ? `${cards.length} match${cards.length === 1 ? '' : 'es'}${cards.length > shown.length ? `, showing ${shown.length}` : ''}. Tap yours.`
        : 'No cards found. Check the spelling, or search the name without the number.';
      list.innerHTML = shown.map((c) => `<li><button type="button" data-pick="${esc(c.id)}">
        ${c.image ? `<img src="${esc(api.cardImage(c.image, 'low'))}" alt="" loading="lazy">` : `<span class="noimg">${esc(c.name)}</span>`}
        <b>${esc(c.name)}</b><span>${esc(c.setName)} · #${esc(c.localId)}${c.official ? '/' + esc(c.official) : ''}</span>
      </button></li>`).join('');
    } catch (err) {
      if (err.name === 'AbortError') return;
      hint.textContent = 'Couldn’t reach the card database. Check your connection and try again.';
    }
  }

  async function pick(id) {
    const btn = $(`[data-pick="${CSS.escape(id)}"]`);
    if (btn) btn.style.opacity = '.5';
    try {
      const c = await api.card(id, S.settings.lang);
      if (!c) throw new Error('missing');
      const variants = c.variants || null;
      const finishes = finishesFor(variants);
      const entry = {
        uid: db.uid(),
        tcgId: c.id,
        lang: S.settings.lang,
        name: c.name,
        setName: (c.set && c.set.name) || '',
        setId: (c.set && c.set.id) || '',
        number: c.localId,
        official: c.set && c.set.cardCount ? c.set.cardCount.official : null,
        rarity: c.rarity || '',
        image: c.image || '',
        variants,
        finish: finishes.includes('normal') ? 'normal' : finishes[0],
        qty: 1,
        cond: 'Near mint',
        paid: null,
        paidCur: cur(),
        notes: '',
        photos: [],
        alert: { mode: 'default', cur: cur() },
        addedAt: Date.now(),
      };
      openEdit(entry, true, condense(c.pricing), c.pricing);
    } catch {
      toast('Couldn’t load that card. Try again.');
    } finally {
      if (btn) btn.style.opacity = '';
    }
  }

  // ---------------------------------------------------------------- edit

  function openEdit(entry, isNew, snap, rawPricing) {
    const s = snap || latestSnap(entry);
    S.edit = { entry: { ...entry }, isNew, snap: s, rawPricing, photos: [], removed: [] };
    $('#editTitle').textContent = isNew ? 'Your copy' : 'Edit card';
    $('#saveBtn').textContent = isNew ? 'Add to binder' : 'Save changes';
    $('#delBtn').hidden = isNew;
    const img = api.cardImage(entry.image, 'low');
    $('#picked').innerHTML = `${img ? `<img src="${esc(img)}" alt="">` : '<span></span>'}
      <div><h3>${esc(entry.name)}</h3><p>${esc(entry.setName)} · #${esc(entry.number)}${entry.official ? '/' + esc(entry.official) : ''}${entry.rarity ? ' · ' + esc(entry.rarity) : ''}</p></div>`;

    $('#fFinish').innerHTML = finishesFor(entry.variants).map((f) => {
      const p = priceFor(s, f, mk());
      return `<option value="${f}">${esc(FINISHES[f])}${p && !p.approx ? ` · ${esc(fmt(p.value))}` : ''}</option>`;
    }).join('');
    $('#fFinish').value = entry.finish;
    $('#fQty').value = entry.qty;
    $('#fCond').value = entry.cond || 'Near mint';
    $('#fPaid').value = entry.paid ?? '';
    $('#paidCur').textContent = `(${MARKETS[mk()].symbol})`;
    $('#fNotes').value = entry.notes || '';
    const a = entry.alert || { mode: 'default' };
    $(`input[name="amode"][value="${a.mode}"]`).checked = true;
    $('#fPct').value = a.pct ?? '';
    $('#fAbove').value = a.above ?? '';
    $('#fBelow').value = a.below ?? '';
    $('#defPct').textContent = `(${S.settings.alertPct}%)`;
    syncAlertMode();

    const E = S.edit;
    Promise.all((entry.photos || []).map(async (id) => ({ id, url: await photoURL(id) }))).then((list) => {
      if (S.edit !== E) return;
      E.photos = [...list.filter((p) => p.url), ...E.photos.filter((p) => p.blob)];
      renderPhotos();
    });
    renderPhotos();
    $('#editDlg').showModal();
  }

  function syncAlertMode() {
    const mode = $('input[name="amode"]:checked').value;
    $('#customRow').hidden = mode !== 'custom';
    for (const id of ['fAbove', 'fBelow']) $('#' + id).disabled = mode === 'off';
  }

  function renderPhotos() {
    $('#photoList').innerHTML = (S.edit ? S.edit.photos : []).map((p, i) => `<div class="thumb">
      <img src="${esc(p.url)}" alt="Your photo ${i + 1}"><button type="button" data-rmphoto="${i}" aria-label="Remove photo ${i + 1}">×</button></div>`).join('');
  }

  async function shrink(file) {
    // Phone photos are big: keep a sharp but light copy (longest side 1600px).
    try {
      const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
      const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
      const c = document.createElement('canvas');
      c.width = Math.round(bmp.width * k);
      c.height = Math.round(bmp.height * k);
      c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
      const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.86));
      return blob || file;
    } catch {
      return file;
    }
  }

  async function saveEdit(ev) {
    ev.preventDefault();
    const E = S.edit;
    if (!E) return;
    const e = E.entry;
    const mode = $('input[name="amode"]:checked').value;
    const numOr = (v) => (v === '' || v === null || Number.isNaN(Number(v)) || Number(v) <= 0 ? null : Number(v));
    e.finish = $('#fFinish').value;
    e.qty = Math.max(1, Math.round(Number($('#fQty').value) || 1));
    e.cond = $('#fCond').value;
    const paid = numOr($('#fPaid').value);
    if (paid !== e.paid) e.paidCur = cur();
    e.paid = paid;
    e.notes = $('#fNotes').value.trim();
    const old = e.alert || {};
    e.alert = { mode, pct: numOr($('#fPct').value), above: numOr($('#fAbove').value), below: numOr($('#fBelow').value), cur: cur() };
    if (old.above !== e.alert.above || old.below !== e.alert.below || old.cur !== e.alert.cur) {
      // New targets: re-arm them.
      for (const st of Object.values(e.alertState || {})) { st.firedAbove = false; st.firedBelow = false; }
    }

    for (const p of E.photos) if (p.blob) await db.put('photos', { id: p.id, blob: p.blob, cardUid: e.uid });
    for (const id of E.removed) { await db.del('photos', id); photoURLs.delete(id); }
    e.photos = E.photos.map((p) => p.id);

    if (E.isNew) {
      // Start this card's alert baseline at today's price.
      const p = priceFor(E.snap, e.finish, mk());
      if (p) e.alertState = { [mk()]: evaluateAlert(p.value, { pct: null }, null).state };
      if (E.rawPricing) await storeSnap(e.tcgId, e.lang, E.rawPricing);
    }
    await db.put('cards', e);
    const i = S.cards.findIndex((x) => x.uid === e.uid);
    if (i >= 0) S.cards[i] = e; else S.cards.push(e);
    $('#editDlg').close();
    if (E.isNew) $('#addDlg').close();
    S.edit = null;
    render();
    if ($('#cardDlg').open) openDetail(e.uid);
    toast(E.isNew ? `${e.name} added` : 'Saved');
    scheduleSync();
  }

  async function removeEntry() {
    const e = S.edit && S.edit.entry;
    if (!e || !confirm(`Remove ${e.name} from your binder?`)) return;
    for (const id of e.photos || []) { await db.del('photos', id); photoURLs.delete(id); }
    await db.del('cards', e.uid);
    S.cards = S.cards.filter((x) => x.uid !== e.uid);
    if (!S.cards.some((x) => x.tcgId === e.tcgId)) { await db.del('prices', e.tcgId); S.prices.delete(e.tcgId); }
    $('#editDlg').close();
    $('#cardDlg').close();
    S.edit = null;
    render();
    toast(`${e.name} removed`);
    scheduleSync();
  }

  // ---------------------------------------------------------------- detail

  async function openDetail(uid) {
    const e = S.cards.find((x) => x.uid === uid);
    if (!e) return;
    const r = valuation(e);
    const { t } = r;
    const snap = latestSnap(e);
    const other = mk() === 'cardmarket' ? 'tcgplayer' : 'cardmarket';
    const otherP = priceFor(snap, e.finish, other);
    const avgs = mk() === 'cardmarket' ? cardmarketAverages(snap, e.finish) : [];
    const g = gain({ e, ...r });
    const sig = SIGNALS[t.signal];
    const label7 = t.from7 === 'cardmarket' ? 'vs Cardmarket 7-day avg' : t.from7 === 'history-short' ? 'since added' : '7 days';
    const label30 = t.from30 === 'cardmarket' ? 'vs Cardmarket 30-day avg' : t.from30 === 'history-short' ? 'since added' : '30 days';
    const cls = (p) => (p === null || p === undefined ? '' : p > 0.5 ? 'up' : p < -0.5 ? 'down' : '');
    const a = e.alert || { mode: 'default' };
    const rule = ruleOf(e);
    const alertText = !rule ? 'Alerts are off for this card.'
      : [`When it moves ${rule.pct}% or more`, rule.above ? `if it rises to ${fmt(rule.above)}` : '', rule.below ? `if it drops to ${fmt(rule.below)}` : '']
        .filter(Boolean).join(', ') + (a.mode === 'default' ? ' (your default).' : '.');
    const max = Math.max(...avgs.map((x) => x.value), 0);
    const q = encodeURIComponent(e.name);

    $('#cardTitle').textContent = e.name;
    $('#cardBody').innerHTML = `<div class="detail">
      <div>
        <div class="gallery" id="gallery">
          ${(e.photos || []).map((id, i) => `<figure><img data-photo="${esc(id)}" alt="Your photo ${i + 1}"><figcaption>Your photo</figcaption></figure>`).join('')}
          ${e.image ? `<figure><img src="${esc(api.cardImage(e.image, 'high'))}" alt="${esc(e.name)} card art"><figcaption>Official image</figcaption></figure>` : ''}
        </div>
      </div>
      <div style="display:grid;gap:18px;align-content:start">
        <div class="facts">
          <span>${esc(e.setName)} · #${esc(e.number)}${e.official ? '/' + esc(e.official) : ''}</span>
          ${e.rarity ? `<span>${esc(e.rarity)}</span>` : ''}
          <span>${esc(FINISHES[e.finish])}</span><span>${esc(e.cond)}</span><span>×${esc(e.qty)}</span>
        </div>
        <dl class="kpis">
          <div><dt>Value each</dt><dd>${esc(r.unit === null ? '—' : fmt(r.unit))}${r.approx ? ' <small>≈ other finish</small>' : ''}</dd></div>
          <div><dt>Your copies</dt><dd>${esc(r.total === null ? '—' : fmt(r.total))}</dd></div>
          <div><dt>${esc(label7)}</dt><dd class="${cls(t.change7)}">${esc(signedPct(t.change7))}</dd></div>
          <div><dt>${esc(label30)}</dt><dd class="${cls(t.change30)}">${esc(signedPct(t.change30))}</dd></div>
          ${e.paid ? `<div><dt>Paid each</dt><dd>${esc(money(e.paid, e.paidCur === 'USD' ? 'tcgplayer' : 'cardmarket'))}</dd></div>
          <div><dt>Gain</dt><dd class="${cls(g)}">${g === null ? '<small>Prices are in another currency</small>' : esc(signedPct(g))}</dd></div>` : ''}
        </dl>
        ${r.unit !== null ? `<div class="callout ${t.signal}"><b>${esc(sig.label)}</b><p>${esc(sig.hint)}</p></div>` : '<div class="callout unknown"><b>No market price yet</b><p>TCGdex has no Cardmarket or TCGplayer listing for this card. Some promos and very new cards take a while to appear.</p></div>'}
        <div>
          <div class="dhead"><h3>Price history</h3>
            <div class="ranges light" role="group" aria-label="History range">
              ${[[30, '1M'], [90, '3M'], [365, '1Y'], [0, 'All']].map(([d, l]) => `<button type="button" data-drange="${d}" aria-pressed="${S.detailRange === d}">${l}</button>`).join('')}
            </div>
          </div>
          <div id="detailChart" class="mid"></div>
        </div>
        ${avgs.length ? `<div><h3>Cardmarket, last 30 days</h3><ul class="bars" style="margin-top:10px">${avgs.map((x) => `<li><span>${esc(x.label)}</span><span class="track"><span class="fill" style="width:${((x.value / max) * 100).toFixed(1)}%"></span></span><b>${esc(money(x.value, 'cardmarket'))}</b></li>`).join('')}</ul></div>` : ''}
        <p class="both">${otherP ? `<span>${esc(MARKETS[other].label)}: <b>${esc(money(otherP.value, other))}</b></span>` : ''}
          <a href="https://www.cardmarket.com/en/Pokemon/Products/Search?searchString=${q}" target="_blank" rel="noopener">Find on Cardmarket</a>
          <a href="https://www.tcgplayer.com/search/pokemon/product?productLineName=pokemon&q=${q}" target="_blank" rel="noopener">Find on TCGplayer</a></p>
        <div><h3>Alerts</h3><p class="hint" style="margin-top:4px">${esc(alertText)}</p></div>
        ${e.notes ? `<div><h3>Notes</h3><p class="notes">${esc(e.notes)}</p></div>` : ''}
        <div class="btnrow"><button type="button" class="primary" data-edit="${esc(e.uid)}">Edit card</button></div>
      </div>
    </div>`;
    for (const img of $$('img[data-photo]', $('#cardBody'))) photoURL(img.dataset.photo).then((u) => { if (u) img.src = u; });
    if (!$('#cardDlg').open) $('#cardDlg').showModal();
    drawDetailChart(e);
  }

  function drawDetailChart(e) {
    if (detailChart) detailChart.destroy();
    const from = S.detailRange ? addDays(today(), -S.detailRange) : '';
    const ser = series(points(e), e.finish, mk()).filter((p) => p.d >= from);
    detailChart = lineChart($('#detailChart'), ser, { format: fmt });
  }

  // ---------------------------------------------------------------- settings

  function fillSettings() {
    const s = S.settings;
    $('#sMarket').value = s.market;
    $('#sLang').innerHTML = Object.entries(api.LANGS).map(([k, v]) => `<option value="${k}">${esc(v)}</option>`).join('');
    $('#sLang').value = s.lang;
    $('#sPct').value = s.alertPct;
    $('#topic').textContent = s.topic;
    $('#sRepo').value = s.repo || guessRepo();
    $('#sToken').value = s.token ? '••••••••' : '';
    $('#ghState').textContent = s.repo && s.token ? `Connected to ${s.repo} (${s.branch}).` : '';
    renderWatchJson();
    renderNotifyState();
  }

  function renderWatchJson() {
    $('#watchJson').textContent = JSON.stringify(buildWatchlist(S.cards, S.settings), null, 2);
  }

  function renderNotifyState() {
    const st = $('#notifyState');
    const btn = $('#notifyBtn');
    if (!('Notification' in window)) {
      btn.hidden = true;
      st.textContent = 'This browser can’t show notifications. On iPhone, add Binder to your Home Screen first (Share → Add to Home Screen).';
      return;
    }
    btn.hidden = Notification.permission === 'granted';
    st.textContent = Notification.permission === 'granted' ? 'Notifications are on.'
      : Notification.permission === 'denied' ? 'Notifications are blocked in your browser settings.' : '';
  }

  async function saveSettings(patch) {
    Object.assign(S.settings, patch);
    await db.setMeta('settings', S.settings);
  }

  let syncTimer;
  function scheduleSync() {
    if (!S.settings.repo || !S.settings.token) return;
    clearTimeout(syncTimer);
    syncTimer = setTimeout(syncWatchlist, 1500);
  }

  async function syncWatchlist() {
    const s = S.settings;
    if (!s.repo || !s.token) return;
    const st = $('#ghState');
    try {
      st.textContent = 'Syncing watch list…';
      const res = await pushWatchlist(s.repo, s.token, s.branch, buildWatchlist(S.cards, s));
      st.textContent = res === 'unchanged' ? `Watch list is up to date on ${s.repo}.` : `Watch list saved to ${s.repo}.`;
    } catch (err) {
      st.textContent = `Couldn’t sync: ${err.message}`;
      toast('Couldn’t sync your watch list to GitHub');
    }
  }

  // ---------------------------------------------------------------- backup

  const blobToB64 = (blob) => new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(String(r.result).split(',')[1]);
    r.onerror = () => rej(r.error);
    r.readAsDataURL(blob);
  });

  async function exportBackup() {
    const photos = [];
    for (const p of await db.all('photos')) photos.push({ id: p.id, cardUid: p.cardUid, type: p.blob.type, data: await blobToB64(p.blob) });
    const { token, ...settings } = S.settings;
    const data = { app: 'binder', version: 1, exportedAt: new Date().toISOString(), settings, cards: S.cards, prices: [...S.prices.values()], alerts: S.alerts, photos };
    const blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `binder-backup-${today()}.json`;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    $('#backupState').textContent = `Backup saved: ${S.cards.length} cards, ${photos.length} photos.`;
  }

  async function importBackup(file) {
    let data;
    try { data = JSON.parse(await file.text()); } catch { data = null; }
    if (!data || data.app !== 'binder' || !Array.isArray(data.cards)) { $('#backupState').textContent = 'That file isn’t a Binder backup.'; return; }
    if (S.cards.length && !confirm(`Replace the ${S.cards.length} cards on this device with the ${data.cards.length} cards in the backup?`)) return;
    for (const store of ['cards', 'photos', 'prices', 'alerts']) await db.clear(store);
    for (const c of data.cards) await db.put('cards', c);
    for (const p of data.prices || []) await db.put('prices', p);
    for (const a of data.alerts || []) await db.put('alerts', a);
    for (const p of data.photos || []) {
      const bin = atob(p.data);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      await db.put('photos', { id: p.id, cardUid: p.cardUid, blob: new Blob([bytes], { type: p.type || 'image/jpeg' }) });
    }
    if (data.settings) await saveSettings({ ...data.settings, token: S.settings.token, branch: S.settings.branch, repo: S.settings.repo || data.settings.repo });
    photoURLs.clear();
    await load();
    render();
    fillSettings();
    $('#backupState').textContent = `Restored ${data.cards.length} cards.`;
    scheduleSync();
  }

  // ---------------------------------------------------------------- events

  function bind() {
    document.addEventListener('click', (ev) => {
      const t = ev.target.closest('button, [data-close]');
      if (!t) return;
      if (t.matches('[data-add]')) { $('#addDlg').showModal(); setTimeout(() => $('#q').focus(), 50); }
      else if (t.matches('[data-close]')) t.closest('dialog').close();
      else if (t.dataset.open) openDetail(t.dataset.open);
      else if (t.dataset.pick) pick(t.dataset.pick);
      else if (t.dataset.edit) { const e = S.cards.find((x) => x.uid === t.dataset.edit); if (e) openEdit(e, false); }
      else if (t.dataset.rmphoto !== undefined) {
        const [p] = S.edit.photos.splice(Number(t.dataset.rmphoto), 1);
        if (p && !p.blob) S.edit.removed.push(p.id);
        renderPhotos();
      } else if (t.dataset.range !== undefined) {
        S.range = Number(t.dataset.range);
        for (const b of $$('[data-range]')) b.setAttribute('aria-pressed', b === t);
        renderHero();
      } else if (t.dataset.drange !== undefined) {
        S.detailRange = Number(t.dataset.drange);
        for (const b of $$('[data-drange]')) b.setAttribute('aria-pressed', b === t);
        const uid = $('[data-edit]', $('#cardBody'))?.dataset.edit;
        const e = S.cards.find((x) => x.uid === uid);
        if (e) drawDetailChart(e);
      } else if (t.dataset.copy) {
        const text = $('#' + t.dataset.copy).textContent;
        navigator.clipboard.writeText(text).then(() => toast('Copied'), () => toast('Couldn’t copy. Select the text and copy it instead.'));
      }
    });

    for (const d of $$('dialog')) {
      // Tap outside a sheet to close it.
      d.addEventListener('click', (ev) => { if (ev.target === d) d.close(); });
    }
    $('#alertsDlg').addEventListener('close', () => {
      const unread = S.alerts.filter((a) => !a.read);
      for (const a of unread) a.read = true;
      renderBadge();
      for (const a of unread) db.put('alerts', a).catch(() => {});
    });
    $('#cardDlg').addEventListener('close', () => { if (detailChart) detailChart.destroy(); detailChart = null; });
    $('#editDlg').addEventListener('close', () => { S.edit = null; });

    $('#refresh').addEventListener('click', () => refreshPrices());
    $('#openAlerts').addEventListener('click', () => { renderAlerts(); $('#alertsDlg').showModal(); });
    $('#openSettings').addEventListener('click', () => { fillSettings(); $('#setDlg').showModal(); });
    $('#clearAlerts').addEventListener('click', async () => {
      await db.clear('alerts');
      S.alerts = [];
      renderAlerts();
      renderBadge();
    });

    $('#searchForm').addEventListener('submit', (ev) => { ev.preventDefault(); doSearch(); });
    let typing;
    $('#q').addEventListener('input', () => { clearTimeout(typing); typing = setTimeout(() => { if ($('#q').value.trim().length >= 3) doSearch(); }, 450); });

    $('#editForm').addEventListener('submit', saveEdit);
    $('#delBtn').addEventListener('click', removeEntry);
    for (const r of $$('input[name="amode"]')) r.addEventListener('change', syncAlertMode);
    $('#photoInput').addEventListener('change', async (ev) => {
      const files = [...ev.target.files];
      ev.target.value = '';
      for (const f of files) {
        const blob = await shrink(f);
        S.edit.photos.push({ id: db.uid(), blob, url: URL.createObjectURL(blob) });
      }
      renderPhotos();
    });

    $('#filter').addEventListener('input', renderGrid);
    $('#sort').addEventListener('change', renderGrid);

    $('#sMarket').addEventListener('change', async (ev) => {
      await saveSettings({ market: ev.target.value });
      await checkAlerts();
      render();
      renderWatchJson();
      scheduleSync();
    });
    $('#sLang').addEventListener('change', (ev) => saveSettings({ lang: ev.target.value }));
    $('#sPct').addEventListener('change', async (ev) => {
      const v = Math.min(500, Math.max(1, Math.round(Number(ev.target.value) || 10)));
      ev.target.value = v;
      await saveSettings({ alertPct: v });
      renderWatchJson();
      scheduleSync();
    });
    $('#notifyBtn').addEventListener('click', async () => {
      try { await Notification.requestPermission(); } catch { /* old Safari */ }
      renderNotifyState();
      if (Notification.permission === 'granted') notify('Notifications are on', 'Binder will tell you when your cards move.', 'hello');
    });
    $('#testPush').addEventListener('click', async () => {
      const st = $('#pushState');
      st.textContent = 'Sending…';
      try {
        const res = await fetch('https://ntfy.sh/', {
          method: 'POST',
          body: JSON.stringify({ topic: S.settings.topic, title: 'Binder is connected', message: 'Price alerts for your cards will arrive here.', tags: ['chart_with_upwards_trend'] }),
        });
        st.textContent = res.ok ? 'Sent. Check your phone.' : `ntfy answered ${res.status}.`;
      } catch {
        st.textContent = 'Couldn’t reach ntfy.sh.';
      }
    });
    $('#sToken').addEventListener('focus', (ev) => { if (ev.target.value === '••••••••') ev.target.value = ''; });
    $('#ghConnect').addEventListener('click', async () => {
      const repo = $('#sRepo').value.trim().replace(/^https?:\/\/github\.com\//, '').replace(/\/+$/, '');
      const typed = $('#sToken').value.trim();
      const token = typed && typed !== '••••••••' ? typed : S.settings.token;
      const st = $('#ghState');
      if (!/^[\w.-]+\/[\w.-]+$/.test(repo) || !token) { st.textContent = 'Enter the repository (name/repo) and a token.'; return; }
      st.textContent = 'Checking…';
      try {
        const { branch } = await checkRepo(repo, token);
        await saveSettings({ repo, token, branch });
        await syncWatchlist();
        $('#sToken').value = '••••••••';
      } catch (err) {
        st.textContent = `Couldn’t connect: ${err.message}`;
      }
    });
    $('#exportBtn').addEventListener('click', exportBackup);
    $('#importInput').addEventListener('change', (ev) => { const f = ev.target.files[0]; ev.target.value = ''; if (f) importBackup(f); });

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && Date.now() - S.lastRefresh > REFRESH_EVERY) refreshPrices({ quiet: true });
    });
    setInterval(() => {
      if (document.visibilityState === 'visible' && Date.now() - S.lastRefresh > REFRESH_EVERY) refreshPrices({ quiet: true });
    }, 15 * 60 * 1000);
  }

  // ---------------------------------------------------------------- boot

  async function load() {
    S.settings = { ...S.settings, ...(await db.getMeta('settings', {})) };
    if (!S.settings.topic) {
      const rnd = crypto.getRandomValues(new Uint8Array(9));
      S.settings.topic = 'binder-' + [...rnd].map((b) => 'abcdefghijkmnpqrstuvwxyz23456789'[b % 32]).join('');
      await db.setMeta('settings', S.settings);
    }
    S.cards = (await db.all('cards')).sort((a, b) => a.addedAt - b.addedAt);
    S.prices = new Map((await db.all('prices')).map((p) => [p.tcgId, p]));
    S.alerts = (await db.all('alerts')).sort((a, b) => b.at - a.at);
    S.lastRefresh = await db.getMeta('lastRefresh', 0);
  }

  async function boot() {
    bind();
    try {
      await load();
    } catch {
      $('#status').textContent = 'This browser is blocking storage (private mode?), so cards can’t be saved here.';
    }
    render();
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
    await mergeRemoteHistory();
    if (Date.now() - S.lastRefresh > REFRESH_EVERY) refreshPrices({ quiet: true });
  }

  boot();
}
