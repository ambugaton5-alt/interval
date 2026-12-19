/* Interval Selective-Cache Offline Service Worker (F-004)
 * Precaches ONLY the ~11 MiB app shell (root files, paper/, rooms/, rig/, fonts/).
 * NEVER precaches inst/ or kits/ (~250 MiB): audio samples are cached strictly on demand
 * with an LRU cap and explicit offline client feedback when an uncached sample is requested. */
const SHELL_CACHE = 'interval-shell-/*@@SHELL_VERSION@@*/';
const AUDIO_CACHE = 'interval-audio-v1';
const AUDIO_META_URL = '/__iv_audio_lru_v1__';
const MAX_AUDIO_ENTRIES = 120;
const MAX_AUDIO_BYTES = 80 * 1024 * 1024;
// The three render plates are optional. The precision controls also work offline.
const ampArt = /\/rig\/amp-(?:alder|regent|strata|picker)\.webp$/;
const SHELL_URLS = /*@@SHELL_URLS@@*/.filter(path => !ampArt.test(path));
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

// Is a cached shell file the version the page asked for? Checked once per file and version while this worker lives.
const versionSeen = new Map();
async function sameVersion(res, path, v) {
  const k = path + '?' + v;
  if (!versionSeen.has(k)) {
    versionSeen.set(k, (async () => {
      try {
        const d = new Uint8Array(await crypto.subtle.digest('SHA-256', await res.clone().arrayBuffer()));
        let hex = '';
        for (let i = 0; i < 5; i++) hex += d[i].toString(16).padStart(2, '0');
        return hex === v;
      } catch (e) { return true; } // cannot check: keep the old behaviour
    })());
  }
  return versionSeen.get(k);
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
      // Let old tabs finish with the previous complete shell before activation.
      // An update may not lose a file the existing installation can serve.
      const previous = (await caches.keys()).filter(k=>k.startsWith('interval-shell-') && k!==SHELL_CACHE);
      if (previous.length) {
        const present = new Set((await cache.keys()).map(r=>r.url));
        for (const path of SHELL_URLS) {
          const url = new URL(path,self.location.href).href;
          if (!present.has(url) && await caches.match(url)) throw Error('Incomplete update: '+path);
        }
      }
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
      const status = { shellCache: SHELL_CACHE, audioCount: keys.length, audioBytes: bytes };
      if (d.inventory) {
        const shell = await caches.open(SHELL_CACHE);
        const present = new Set((await shell.keys()).map(req=>req.url));
        status.missing = SHELL_URLS.filter(path=>!present.has(new URL(path,self.location.href).href));
        status.recordings = keys;
      }
      event.ports[0].postMessage(status);
    }));
  }
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Keep only the requested, verified optics and amp images with this shell.
  if ((ampArt.test(url.pathname) || /\/optics\/(folio\.js|[a-z-]+\.bin)$/.test(url.pathname)) && /^\?v=[0-9a-f]{10}$/.test(url.search)) {
    event.respondWith((async()=>{
      const cache=await caches.open(SHELL_CACHE).catch(()=>null);
      const hit=await cache?.match(req);
      if(hit)return hit;
      const response=await fetch(req);
      if(cache && response.status===200 && !response.redirected) {
        const copy=response.clone();
        event.waitUntil((async()=>{
          if(await sameVersion(copy,url.pathname,url.searchParams.get('v')))await cache.put(req,copy);
        })().catch(()=>{}));
      }
      return response;
    })());
    return;
  }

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
      fetch(req).catch(() => caches.open(SHELL_CACHE).then(async (c) =>
        (await c.match('./index.html', { ignoreSearch: true })) || (await c.match('index.html', { ignoreSearch: true })) ||
        new Response('Interval is offline and its page is not saved on this device yet.', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } })))
    );
    return;
  }

  // 3. App shell assets: cache-first from versioned shell cache, falling back to network.
  // The page names each file by version (?v= the first 10 hex of its SHA-256). Right after a deploy the old worker
  // still answers the new page: a cached copy that is not the version asked for goes to the network instead, so the
  // new page never runs against old modules or data (12 Dec audit). Offline, the old copy is still better than nothing.
  event.respondWith(
    caches.open(SHELL_CACHE).then(async (cache) => {
      const hit = await cache.match(req, { ignoreSearch: true });
      const v = url.searchParams.get('v');
      if (hit && (!v || !/^[0-9a-f]{10}$/.test(v) || (await sameVersion(hit, url.pathname, v)))) return hit;
      try {
        return await fetch(req);
      } catch (err) {
        return hit || new Response('Offline', { status: 503, statusText: 'Service Unavailable' });
      }
    })
  );
});
