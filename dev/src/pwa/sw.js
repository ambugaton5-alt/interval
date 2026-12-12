/* Interval Selective-Cache Offline Service Worker (F-004)
 * Precaches ONLY the ~11 MiB app shell (root files, paper/, rooms/, rig/, fonts/).
 * NEVER precaches inst/ or kits/ (~250 MiB): audio samples are cached strictly on demand
 * with an LRU cap and explicit offline client feedback when an uncached sample is requested. */
const SHELL_CACHE = 'interval-shell-/*@@SHELL_VERSION@@*/';
const AUDIO_CACHE = 'interval-audio-v1';
const AUDIO_META_URL = '/__iv_audio_lru_v1__';
const MAX_AUDIO_ENTRIES = 120;
const MAX_AUDIO_BYTES = 80 * 1024 * 1024;
const SHELL_URLS = /*@@SHELL_URLS@@*/;
const CRITICAL_SHELL = new Set(['./index.html', './folio.css', './manifest.webmanifest']);

let metaQueue = Promise.resolve();
let reconciled = false;

function enqueueMeta(fn) {
  const next = metaQueue.then(fn, fn);
  metaQueue = next.catch(() => {});
  return next;
}

function isAudioSamplePath(pathname) {
  return /(?:^|\/)(?:inst|kits)\//.test(pathname);
}

async function measureResponseBytes(res) {
  if (!res) return 0;
  const hdr = parseInt(res.headers.get('content-length') || '0', 10);
  if (hdr > 0) return hdr;
  try {
    const buf = await res.clone().arrayBuffer();
    return buf ? buf.byteLength : 0;
  } catch (e) {
    return 0;
  }
}

async function loadAudioMeta(cache) {
  try {
    const res = await cache.match(AUDIO_META_URL);
    if (res) {
      const parsed = await res.json();
      if (parsed && typeof parsed === 'object') return parsed;
    }
  } catch (e) {}
  return null;
}

async function saveAudioMeta(cache, meta) {
  try {
    await cache.put(
      AUDIO_META_URL,
      new Response(JSON.stringify(meta), { headers: { 'Content-Type': 'application/json' } })
    );
    reconciled = true;
  } catch (e) {
    reconciled = false;
  }
}

async function pruneAudioMeta(cache, meta) {
  const entries = Object.entries(meta).sort((a, b) => (a[1].at || 0) - (b[1].at || 0));
  let totalBytes = entries.reduce((sum, [, v]) => sum + (v.bytes || 0), 0);
  while (entries.length > MAX_AUDIO_ENTRIES || totalBytes > MAX_AUDIO_BYTES) {
    const oldest = entries.shift();
    if (!oldest) break;
    const [oldKey, info] = oldest;
    totalBytes -= info.bytes || 0;
    await cache.delete(oldKey);
    delete meta[oldKey];
  }
  return meta;
}

async function reconcileAudioMetaUnlocked(cache) {
  const meta = await loadAudioMeta(cache) || {};
  const reqs = await cache.keys();
  const present = new Set();
  for (const r of reqs) {
    const url = new URL(r.url);
    if (!isAudioSamplePath(url.pathname)) continue;
    const p = url.pathname + url.search;
    present.add(p);
    if (!meta[p] || !(meta[p].bytes > 0)) {
      const res = await cache.match(r);
      const bytes = await measureResponseBytes(res);
      meta[p] = { at: (meta[p] && meta[p].at) || Date.now(), bytes };
    }
  }
  for (const k of Object.keys(meta)) {
    if (!present.has(k)) delete meta[k];
  }
  await pruneAudioMeta(cache, meta);
  await saveAudioMeta(cache, meta);
  return meta;
}

function touchAudioLru(cache, key, bytes, response) {
  return enqueueMeta(async () => {
    const meta = (reconciled && await loadAudioMeta(cache)) || await reconcileAudioMetaUnlocked(cache);
    // Another request may have evicted this hit before its turn in the queue.
    if (!response && !meta[key]) return;
    reconciled = false;
    if (response) await cache.put(key, response);
    meta[key] = { at: Date.now(), bytes: bytes || meta[key]?.bytes || 0 };
    await pruneAudioMeta(cache, meta);
    await saveAudioMeta(cache, meta);
    return meta;
  });
}

async function notifyOfflineSample(url) {
  try {
    const clients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of clients) c.postMessage({ type: 'iv-offline-sample', url });
  } catch (e) {}
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then(async (cache) => {
      // E02: fail install if critical shell assets fail so the previous working shell cache is preserved
      for (const u of SHELL_URLS) {
        try {
          await cache.add(new Request(u, { cache: 'reload' }));
        } catch (e) {
          if (CRITICAL_SHELL.has(u)) throw e;
        }
      }
      await self.skipWaiting();
    })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then(async (keys) => {
      for (const k of keys) {
        if (k.startsWith('interval-shell-') && k !== SHELL_CACHE) await caches.delete(k);
      }
      try {
        const audioCache = await caches.open(AUDIO_CACHE);
        await enqueueMeta(() => reconcileAudioMetaUnlocked(audioCache));
      } catch (e) {}
      await self.clients.claim();
    })
  );
});

self.addEventListener('message', (event) => {
  const d = event.data;
  if (!d) return;
  if (d.type === 'iv-sw-status' && event.ports && event.ports[0]) {
    event.waitUntil(caches.open(AUDIO_CACHE).then(async (cache) => {
      const meta = await enqueueMeta(() => reconcileAudioMetaUnlocked(cache));
      const keys = Object.keys(meta);
      const bytes = keys.reduce((s, k) => s + (meta[k].bytes || 0), 0);
      event.ports[0].postMessage({ shellCache: SHELL_CACHE, audioCount: keys.length, audioBytes: bytes });
    }));
  }
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // 1. On-demand LRU cache for inst/ and kits/ audio samples (never precached)
  if (isAudioSamplePath(url.pathname)) {
    event.respondWith(
      caches.open(AUDIO_CACHE).then(async (cache) => {
        const key = url.pathname + url.search;
        const hit = await cache.match(key);
        if (hit) {
          event.waitUntil(touchAudioLru(cache, key, 0));
          return hit;
        }
        try {
          const net = await fetch(req);
          if (net && net.ok && net.status !== 206) {
            const copyForCache = net.clone();
            event.waitUntil(
              (async () => {
                const len = await measureResponseBytes(copyForCache);
                if (len > 0 && len <= MAX_AUDIO_BYTES) await touchAudioLru(cache, key, len, copyForCache);
              })()
            );
          }
          return net;
        } catch (err) {
          event.waitUntil(notifyOfflineSample(url.pathname));
          return new Response('Offline: audio sample not cached', {
            status: 503,
            statusText: 'Service Unavailable',
            headers: { 'Content-Type': 'text/plain; charset=utf-8', 'X-Interval-Offline': '1' },
          });
        }
      })
    );
    return;
  }

  // 2. Navigation requests: serve precached index.html offline
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req).catch(() => caches.open(SHELL_CACHE).then((c) => c.match('./index.html', { ignoreSearch: true }) || c.match('index.html', { ignoreSearch: true })))
    );
    return;
  }

  // 3. App shell assets: cache-first from versioned shell cache, falling back to network
  event.respondWith(
    caches.open(SHELL_CACHE).then(async (cache) => {
      const hit = await cache.match(req, { ignoreSearch: true });
      if (hit) return hit;
      try {
        return await fetch(req);
      } catch (err) {
        return new Response('Offline', { status: 503, statusText: 'Service Unavailable' });
      }
    })
  );
});
