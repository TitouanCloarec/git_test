// TCGdex: free, open Pokémon TCG database with Cardmarket (EUR) and TCGplayer (USD) prices.
// https://tcgdex.dev — no key needed, and it allows calls straight from the browser.

export const API = 'https://api.tcgdex.net/v2';

export const LANGS = { en: 'English', fr: 'Français', de: 'Deutsch', es: 'Español', it: 'Italiano', pt: 'Português' };

async function getJSON(url, signal) {
  const res = await fetch(url, { signal });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`TCGdex answered ${res.status}`);
  return res.json();
}

// Image URLs: TCGdex gives a base, we add quality and format.
export const cardImage = (base, quality = 'low') => (base ? `${base}/${quality}.webp` : '');

const setCache = {};
export async function sets(lang) {
  if (!setCache[lang]) {
    setCache[lang] = getJSON(`${API}/${lang}/sets`).then((list) => {
      const map = {};
      for (const s of list || []) map[s.id] = s;
      return map;
    }).catch((e) => { delete setCache[lang]; throw e; });
  }
  return setCache[lang];
}

// "charizard", "charizard 4", "charizard 4/102", "pikachu #25" → { name, number }
export function parseQuery(q) {
  const m = q.trim().match(/^(.*?)[\s#]+([A-Za-z]{0,4}\d+[a-z]?)(?:\s*\/\s*\w+)?$/);
  if (m && m[1].trim()) return { name: m[1].trim(), number: m[2] };
  return { name: q.trim(), number: null };
}

const normNum = (s) => String(s || '').toLowerCase().replace(/^0+(?=\d)/, '');

export async function search(q, lang, signal) {
  const { name, number } = parseQuery(q);
  if (name.length < 2) return [];
  // No server-side limit: TCGdex would cut the oldest-first list before we can sort it newest-first.
  const url = `${API}/${lang}/cards?name=${encodeURIComponent(name)}`;
  const [list, setMap] = await Promise.all([getJSON(url, signal), sets(lang).catch(() => ({}))]);
  let cards = (list || []).map((c) => {
    const local = String(c.localId);
    const setId = c.id.endsWith('-' + local) ? c.id.slice(0, -(local.length + 1)) : c.id.split('-')[0];
    const set = setMap[setId];
    return { ...c, setId, setName: set ? set.name : setId, official: set && set.cardCount ? set.cardCount.official : null };
  });
  if (number) cards = cards.filter((c) => normNum(c.localId) === normNum(number));
  // Newest sets first: TCGdex lists sets oldest → newest.
  const order = Object.keys(setMap);
  cards.sort((a, b) => order.indexOf(b.setId) - order.indexOf(a.setId));
  return cards;
}

export const card = (id, lang) => getJSON(`${API}/${lang}/cards/${encodeURIComponent(id)}`);
