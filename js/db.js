// Tiny IndexedDB wrapper. Everything the app keeps lives on this device.
//   cards   : your collection entries        (key: uid)
//   photos  : your own photos, as blobs       (key: id)
//   prices  : price history per TCGdex card   (key: tcgId)
//   alerts  : alert feed                      (key: id, auto)
//   meta    : settings and small state        (key: k)

const NAME = 'binder';
const VERSION = 1;
let dbp;

function open() {
  if (dbp) return dbp;
  dbp = new Promise((resolve, reject) => {
    const req = indexedDB.open(NAME, VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('cards')) db.createObjectStore('cards', { keyPath: 'uid' });
      if (!db.objectStoreNames.contains('photos')) db.createObjectStore('photos', { keyPath: 'id' });
      if (!db.objectStoreNames.contains('prices')) db.createObjectStore('prices', { keyPath: 'tcgId' });
      if (!db.objectStoreNames.contains('alerts')) db.createObjectStore('alerts', { keyPath: 'id', autoIncrement: true });
      if (!db.objectStoreNames.contains('meta')) db.createObjectStore('meta', { keyPath: 'k' });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbp;
}

const wrap = (req) => new Promise((resolve, reject) => {
  req.onsuccess = () => resolve(req.result);
  req.onerror = () => reject(req.error);
});

async function store(name, mode = 'readonly') {
  const db = await open();
  return db.transaction(name, mode).objectStore(name);
}

export const all = async (name) => wrap((await store(name)).getAll());
export const get = async (name, key) => wrap((await store(name)).get(key));
export const put = async (name, value) => wrap((await store(name, 'readwrite')).put(value));
export const del = async (name, key) => wrap((await store(name, 'readwrite')).delete(key));
export const clear = async (name) => wrap((await store(name, 'readwrite')).clear());

export async function getMeta(k, fallback) {
  const row = await get('meta', k);
  return row ? row.v : fallback;
}
export const setMeta = (k, v) => put('meta', { k, v });

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
