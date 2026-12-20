// Small SVG charts: a price line with hover/touch readout, and sparklines.

const NS = 'http://www.w3.org/2000/svg';
const el = (tag, attrs = {}) => {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  return n;
};

const fmtDate = (d) => {
  const [y, m, day] = d.split('-').map(Number);
  return new Date(y, m - 1, day).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
};

function tone(points) {
  if (points.length < 2) return 'flat';
  const a = points[0].v, b = points[points.length - 1].v;
  return b > a * 1.005 ? 'up' : b < a * 0.995 ? 'down' : 'flat';
}

// points: [{ d: 'YYYY-MM-DD', v: number }]
// opts: { format(v) → string, empty: text }
export function lineChart(host, points, opts = {}) {
  const ro = new ResizeObserver(() => draw());
  host.replaceChildren();
  host.classList.add('chart');
  const svg = el('svg', { role: 'img' });
  const tip = document.createElement('div');
  tip.className = 'tip';
  host.append(svg, tip);

  function draw() {
    const W = host.clientWidth || 320;
    const H = host.clientHeight || 180;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.setAttribute('width', W);
    svg.setAttribute('height', H);
    svg.replaceChildren();
    tip.hidden = true;

    if (points.length < 2) {
      const t = el('text', { x: W / 2, y: H / 2, 'text-anchor': 'middle', class: 'empty' });
      t.textContent = opts.empty || 'Prices are recorded once a day. The line appears after the second day.';
      svg.append(t);
      if (points.length === 1) {
        svg.append(el('circle', { cx: W / 2, cy: H / 2 + 22, r: 4, class: 'dot flat' }));
      }
      svg.setAttribute('aria-label', t.textContent);
      return;
    }

    const pad = { l: 8, r: 8, t: 26, b: 42 };
    const vs = points.map((p) => p.v);
    let lo = Math.min(...vs), hi = Math.max(...vs);
    if (hi - lo < hi * 0.02) { lo -= hi * 0.02; hi += hi * 0.02; }
    const t0 = Date.parse(points[0].d), t1 = Date.parse(points[points.length - 1].d);
    const x = (p) => pad.l + ((Date.parse(p.d) - t0) / Math.max(1, t1 - t0)) * (W - pad.l - pad.r);
    const y = (v) => pad.t + (1 - (v - lo) / (hi - lo)) * (H - pad.t - pad.b);
    const cls = tone(points);

    const line = points.map((p, i) => `${i ? 'L' : 'M'}${x(p).toFixed(1)},${y(p.v).toFixed(1)}`).join('');
    const area = `${line}L${x(points[points.length - 1]).toFixed(1)},${H - pad.b}L${x(points[0]).toFixed(1)},${H - pad.b}Z`;
    svg.append(el('path', { d: area, class: `area ${cls}` }));
    svg.append(el('path', { d: line, class: `line ${cls}` }));

    // high / low labels
    const hiP = points.reduce((a, b) => (b.v > a.v ? b : a));
    const loP = points.reduce((a, b) => (b.v < a.v ? b : a));
    const label = (p, above) => {
      const px = Math.min(Math.max(x(p), 40), W - 40);
      const t = el('text', { x: px, y: above ? y(p.v) - 9 : y(p.v) + 17, 'text-anchor': 'middle', class: 'hl' });
      t.textContent = opts.format ? opts.format(p.v) : p.v;
      svg.append(t);
    };
    label(hiP, true);
    if (loP !== hiP && y(loP.v) - y(hiP.v) > 28) label(loP, false);

    const d0 = el('text', { x: pad.l, y: H - 6, class: 'ax' });
    d0.textContent = fmtDate(points[0].d);
    const d1 = el('text', { x: W - pad.r, y: H - 6, 'text-anchor': 'end', class: 'ax' });
    d1.textContent = fmtDate(points[points.length - 1].d);
    svg.append(d0, d1);

    const guide = el('line', { y1: pad.t - 6, y2: H - pad.b, class: 'guide', visibility: 'hidden' });
    const dot = el('circle', { r: 4.5, class: `dot ${cls}`, visibility: 'hidden' });
    svg.append(guide, dot);
    const last = points[points.length - 1];
    svg.append(el('circle', { cx: x(last), cy: y(last.v), r: 3.5, class: `dot ${cls}` }));

    const show = (clientX) => {
      const r = svg.getBoundingClientRect();
      const px = clientX - r.left;
      let best = points[0];
      for (const p of points) if (Math.abs(x(p) - px) < Math.abs(x(best) - px)) best = p;
      const bx = x(best), by = y(best.v);
      guide.setAttribute('x1', bx); guide.setAttribute('x2', bx);
      dot.setAttribute('cx', bx); dot.setAttribute('cy', by);
      guide.setAttribute('visibility', 'visible'); dot.setAttribute('visibility', 'visible');
      tip.hidden = false;
      tip.textContent = `${fmtDate(best.d)} · ${opts.format ? opts.format(best.v) : best.v}`;
      const tw = tip.offsetWidth;
      tip.style.left = `${Math.min(Math.max(bx - tw / 2, 0), W - tw)}px`;
    };
    const hide = () => {
      guide.setAttribute('visibility', 'hidden'); dot.setAttribute('visibility', 'hidden');
      tip.hidden = true;
    };
    svg.onpointermove = (e) => show(e.clientX);
    svg.onpointerdown = (e) => show(e.clientX);
    svg.onpointerleave = hide;
    svg.setAttribute('aria-label', `From ${opts.format ? opts.format(points[0].v) : points[0].v} on ${fmtDate(points[0].d)} to ${opts.format ? opts.format(last.v) : last.v} on ${fmtDate(last.d)}`);
  }

  ro.observe(host);
  draw();
  return { destroy: () => ro.disconnect() };
}

export function sparkline(points, w = 96, h = 28) {
  if (!points || points.length < 2) return '';
  const vs = points.map((p) => p.v);
  let lo = Math.min(...vs), hi = Math.max(...vs);
  if (hi - lo < hi * 0.02) { lo -= hi * 0.02 || 1; hi += hi * 0.02 || 1; }
  const n = points.length - 1;
  const d = points.map((p, i) => `${i ? 'L' : 'M'}${((i / n) * (w - 4) + 2).toFixed(1)},${((1 - (p.v - lo) / (hi - lo)) * (h - 4) + 2).toFixed(1)}`).join('');
  return `<svg class="spark ${tone(points)}" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true"><path d="${d}"/></svg>`;
}
