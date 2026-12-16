'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {once} = require('node:events');
const {get} = require('node:http');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const {preview, targets, nearby, qr} = require('./preview.cjs');
const loop = {address:'127.0.0.1'};
test('only private IPv4 on the same subnet', () => {
  const rows = ['10.0.0.1','172.16.0.1','172.31.0.1','192.168.1.4','127.0.0.1',
    '0.0.0.0','::1','192.0.2.2','172.15.0.1','172.32.0.1','169.254.3.6']
    .map(address => ({address, netmask:'255.255.255.0'}));
  assert.equal(targets({mock:rows}).length, 4);
  assert(nearby('192.168.1.8',rows[3]));
  assert(!nearby('192.168.2.8',rows[3]));
  assert(!nearby('192.0.2.8',rows[3]));
});
test('loopback serves just the exact file and URL', async t => {
  const {url, stop, server} = await preview(loop,0);
  t.after(stop);
  assert.equal(server.address().address, loop.address);
  const expected = readFileSync(join(__dirname,'..','Interval-Beginners.html'));
  const r = await fetch(url);
  assert.equal(r.status,200);
  assert.equal(r.headers.get('cache-control'),'no-store');
  assert.equal(Buffer.compare(Buffer.from(await r.arrayBuffer()),expected),0);
  const head = await fetch(url,{method:'HEAD'});
  assert.equal(+head.headers.get('content-length'),expected.length);
  assert.equal(await head.text(),'');
  for (const p of ['/','/favicon.ico','/../build.cjs',url + '?x',url + '/file'])
    assert.equal((await fetch(new URL(p, url))).status,404);
  assert.equal((await fetch(url,{method:'POST'})).status,404);
  const [response] = await once(get(url,{headers:{Host:'other.example'}}),'response');
  assert.equal(response.statusCode,404);
  response.resume();
});
test('link rotates and expires', async () => {
  const a = await preview(loop,0,80);
  assert.match(new URL(a.url).pathname,/^\/[A-Za-z0-9_-]{24}$/);
  await once(a.server,'close');
  assert.equal(a.server.listening,false);
  const b = await preview(loop,0);
  b.stop();
  assert.notEqual(new URL(a.url).pathname,new URL(b.url).pathname);
  assert(qr(a.url).length);
});
