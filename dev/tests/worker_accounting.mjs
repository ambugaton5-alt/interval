import assert from 'node:assert/strict';
import test from 'node:test';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';

const origin = 'https://interval.test';
const meta = '/__iv_audio_lru_v1__';
const source = readFileSync(new URL('../src/pwa/sw.js', import.meta.url), 'utf8')
  .replace('/*@@SHELL_URLS@@*/', '["./index.html"]');

function worker(files = new Map()) {
  const listeners = {};
  const cache = {
    async keys() { return [...files.keys()].map(path => ({ url: origin + path })); },
    async match(key) { return files.get(key.url?.slice(origin.length) || key)?.clone(); },
    async put(key, value) { files.set(key, value); },
    async delete(key) { return files.delete(key); },
  };
  vm.runInNewContext(source, {
    URL, Response, caches: { open: async () => cache },
    self: { location: { origin }, addEventListener(name, fn) { listeners[name] = fn; } },
    fetch: async req => new Response(req.url.slice(origin.length)),
  });
  async function load(path) {
    const jobs = [];
    let reply;
    listeners.fetch({
      request: new Request(origin + path),
      respondWith(p) { reply = p; }, waitUntil(p) { jobs.push(p); },
    });
    const body = await (await reply).text();
    await Promise.all(jobs);
    return body;
  }
  async function status() {
    let result;
    const jobs = [];
    listeners.message({ data: { type: 'iv-sw-status' }, waitUntil(p) { jobs.push(p); },
      ports: [{ postMessage(value) { result = value; } }] });
    await Promise.all(jobs);
    return result;
  }
  return { load, status, files, cache };
}

test('concurrent cold fills obey the entry limit and survive a worker restart', async () => {
  const { load, files } = worker();
  await Promise.all(Array.from({ length: 125 }, (_, i) => load('/inst/' + i)));
  const saved = await files.get(meta).clone().json();
  const paths = [...files.keys()].filter(key => key !== meta);
  assert.equal(paths.length, 120);
  assert.deepEqual(Object.keys(saved).sort(), paths.sort());
  files.delete(meta);
  const status = await worker(files).status();
  assert.equal(status.audioCount, paths.length);
  assert.equal(status.audioBytes, paths.join('').length);
});

test('requested audio revisions are separate and counted after restart', async () => {
  const { load, files } = worker();
  await load('/kits/click?v=1');
  assert.equal(await load('/kits/click?v=2'), '/kits/click?v=2');
  assert.equal((await worker(files).status()).audioCount, 2);
});

test('a lost metadata write triggers reconciliation on the next mutation', async () => {
  const { load, files, cache } = worker();
  await load('/inst/a');
  const put = cache.put;
  cache.put = (key, value) => key === meta ? Promise.reject(new Error('quota')) : put(key, value);
  await load('/inst/b');
  cache.put = put;
  await load('/inst/c');
  assert.equal(Object.keys(await files.get(meta).clone().json()).length, 3);
});

test('restart prunes the oldest sample when byte budget is exceeded', async () => {
  const bytes = 41 * 1024 * 1024;
  const files = new Map(['/inst/old', '/inst/new'].map(key => [
    key, new Response('fixture', { headers: { 'content-length': String(bytes) } }),
  ]));
  const status = await worker(files).status();
  assert.equal(status.audioCount, 1);
  assert.equal(status.audioBytes, bytes);
  assert.ok(files.has('/inst/new'));
});
