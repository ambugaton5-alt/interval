'use strict';
// node tools/loop.cjs [n]   does this PC reliably connect to itself? Prints the system's own reason for each failure
const net = require('net'), http = require('http'); (async () => { const n = +process.argv[2] || 300, why = {}; let ok = 0, big = 0; const s = http.createServer((q, r) => r.end(Buffer.alloc(7e6))); await new Promise(r => s.listen(0, '127.0.0.1', r)); const port = s.address().port;
  for (let i = 0; i < n; i++) await new Promise(r => { const t = Date.now(), c = net.connect(port, '127.0.0.1', () => { ok++; c.destroy(); r(); }); c.on('error', e => { const k = e.code + ' ' + e.syscall; (why[k] ??= []).push(Date.now() - t); r(); }); });
  for (let i = 0; i < 40; i++) await new Promise(r => http.get({ port, host: '127.0.0.1' }, a => { let l = 0; a.on('data', d => l += d.length); a.on('end', () => { if (l === 7e6) big++; r(); }); a.on('error', e => { (why['large ' + e.code] ??= []).push(l); r(); }); }).on('error', e => { (why['large ' + e.code + ' ' + e.syscall] ??= []).push(0); r(); }));
  console.log(`${ok} of ${n} connections, ${big} of 40 large files`, JSON.stringify(why).slice(0, 600)); s.close(); process.exit(0); })();
