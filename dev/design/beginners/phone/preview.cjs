'use strict';
// User-launched, local preview. No directory routes or external QR service.
const {readFileSync} = require('node:fs');
const {join, dirname} = require('node:path');
const {randomBytes} = require('node:crypto');
const {createServer} = require('node:http');
const {networkInterfaces} = require('node:os');
const {isIPv4} = require('node:net');

const local = ip => isIPv4(ip) && /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(ip);
const value = ip => ip.split('.').reduce((v, n) => v * 256 + Number(n), 0);
function targets(all) {
  return Object.entries(all).flatMap(([name, rows]) => rows
    .filter(r => !r.internal && local(r.address) && isIPv4(r.netmask))
    .map(r => ({name, address:r.address, netmask:r.netmask})));
}
function nearby(ip, {address, netmask}) {
  return local(ip) && local(address) &&
    (value(ip) & value(netmask)) === (value(address) & value(netmask));
}

function preview(network, port = 49321, lifetime = 20 * 60 * 1000) {
  const {address} = network;
  const self = address === '127.0.0.1';
  if (!self && !local(address)) throw new Error('Choose a private network.');
  const html = readFileSync(join(__dirname, '..', 'Interval-Beginners.html'));
  const route = '/' + randomBytes(18).toString('base64url');
  const server = createServer((req, res) => {
    const peer = req.socket.remoteAddress;
    const allowed = self ? peer === address : nearby(peer, network);
    res.setHeader('Cache-Control','no-store');
    res.setHeader('Referrer-Policy','strict-origin-when-cross-origin');
    if (!allowed || req.headers.host !== address + ':' + server.address()?.port ||
        req.url !== route || !['GET', 'HEAD'].includes(req.method)) {
      res.writeHead(404).end();
      return;
    }
    res.writeHead(200, {'Content-Type':'text/html; charset=utf-8','Content-Length':html.length});
    res.end(req.method === 'HEAD' ? undefined : html);
  });
  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, address, () => {
      const stop = () => {
        clearTimeout(timer);
        server.close();
        server.closeAllConnections();
      };
      const timer = setTimeout(stop, lifetime);
      resolve({server, stop, url:'http://' + address + ':' + server.address().port + route});
    });
  });
}

function qr(url) {
  try {
    const code = require(join(dirname(process.execPath), 'node_modules/npm/node_modules/qrcode-terminal'));
    let text;
    code.generate(url, {small:true}, s => { text = s; });
    return text;
  } catch {
    return 'QR unavailable. Type the address above into your phone browser.';
  }
}

async function main() {
  const choices = targets(networkInterfaces());
  if (!choices.length) throw new Error('Connect the PC to your private Wi-Fi network first.');
  console.log('Interval Beginners  |  Connect both devices to the same trusted home network.');
  let selected = choices[0];
  if (choices.length > 1) {
    choices.forEach((r,i) => console.log((i + 1) + '. ' + r.name + '   ' + r.address));
    const rl = require('node:readline/promises').createInterface({input:process.stdin, output:process.stdout});
    const choice = await rl.question('Enter the number of your home Wi-Fi or Ethernet connection: ');
    rl.close();
    selected = choices[Number(choice) - 1];
    if (!selected) throw new Error('No connection selected.');
  }
  const {url, stop, server} = await preview(selected);
  process.once('SIGINT', stop);
  console.log('\nScan with your phone camera or type this address\n' + url + '\n');
  console.log(qr(url));
  console.log('Keep this window open. The link expires in 20 minutes. Ctrl+C stops it now.');
  server.on('close', () => console.log('Preview closed.'));
}
if (require.main === module) main().catch(err => {
  console.error(err.code === 'EADDRINUSE' ? 'Close the earlier preview and try again.' :
    err.code === 'ENOENT' ? 'Keep the phone folder next to Interval-Beginners.html.' : err.message);
  process.exitCode = 1;
});
module.exports = {preview, targets, nearby, qr};
