// A dependency-free driver for the installed Chrome, over the DevTools protocol.
// Node 22+ (built-in WebSocket and fetch). Each launch gets a fresh temporary profile,
// so nothing here can read or write a real saved Interval session, and no service
// worker cache survives between runs.
//
//   import {serveStatic, launch} from './cdp.mjs'
//   const site = await serveStatic(root)            // http://127.0.0.1:<free port>/
//   const chrome = await launch({width: 1366, height: 768})
//   const page = await chrome.page(site.url + '#/stand')
//   await page.eval(`document.title`)
//   await page.shot('out.png')
//   await chrome.close(); site.close()
import http from 'node:http'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {spawn} from 'node:child_process'

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.webmanifest': 'application/manifest+json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff': 'font/woff', '.woff2': 'font/woff2',
  '.wav': 'audio/wav', '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg', '.flac': 'audio/flac', '.m4a': 'audio/mp4', '.wasm': 'application/wasm',
}
// The same paths .assetsignore keeps off the public site.
const PRIVATE = /^\/(dev|tools|\.claude|\.github|\.git|\.codex-attachments)(\/|$)|^\/(CLAUDE\.md|README\.md|\.mcp\.json|\.gitignore|\.assetsignore)$|\.(zip|exe)$/i

export function serveStatic(root, {block = /^\/sw\.js$/} = {}) {
  root = path.resolve(root)
  const server = http.createServer((req, res) => {
    let p
    try { p = decodeURIComponent(new URL(req.url, 'http://x').pathname) } catch { res.writeHead(400).end(); return }
    if (p.endsWith('/')) p += 'index.html'
    const file = path.join(root, p)
    // sw.js is refused by default: a specimen run must see the files on disk, never a cached shell.
    if (PRIVATE.test(p) || (block && block.test(p)) || !file.startsWith(root)) { res.writeHead(404).end(); return }
    fs.stat(file, (err, st) => {
      if (err || !st.isFile()) { res.writeHead(404).end(); return }
      const head = {'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store', 'Accept-Ranges': 'bytes'}
      const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '')
      if (m && (m[1] || m[2])) {
        const start = m[1] ? Number(m[1]) : Math.max(0, st.size - Number(m[2]))
        const end = m[1] && m[2] ? Math.min(Number(m[2]), st.size - 1) : st.size - 1
        if (start > end || start >= st.size) { res.writeHead(416, {'Content-Range': `bytes */${st.size}`}).end(); return }
        res.writeHead(206, {...head, 'Content-Range': `bytes ${start}-${end}/${st.size}`, 'Content-Length': end - start + 1})
        fs.createReadStream(file, {start, end}).pipe(res)
        return
      }
      res.writeHead(200, {...head, 'Content-Length': st.size})
      if (req.method === 'HEAD') { res.end(); return }
      fs.createReadStream(file).pipe(res)
    })
  })
  return new Promise(resolve => server.listen(0, '127.0.0.1', () => {
    resolve({url: `http://127.0.0.1:${server.address().port}/`, close: () => server.close()})
  }))
}

const CHROME = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  '/opt/pw-browsers/chromium', '/usr/bin/google-chrome', '/usr/bin/chromium',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
].filter(Boolean)

const sleep = ms => new Promise(r => setTimeout(r, ms))

export async function launch({width = 1366, height = 768, scale = 1, args = []} = {}) {
  const exe = CHROME.find(p => fs.existsSync(p))
  if (!exe) throw new Error('Chrome not found. Set CHROME_PATH.')
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'interval-chrome-'))
  const proc = spawn(exe, [
    '--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, `--window-size=${width},${height}`,
    '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--mute-audio', '--hide-scrollbars',
    '--autoplay-policy=no-user-gesture-required', '--enable-unsafe-swiftshader', '--force-color-profile=srgb', ...args, 'about:blank',
  ], {stdio: 'ignore'})
  let port = 0
  for (let i = 0; i < 100 && !port; i++) {
    await sleep(100)
    try { port = Number(fs.readFileSync(path.join(profile, 'DevToolsActivePort'), 'utf8').split('\n')[0]) } catch {}
  }
  if (!port) { proc.kill(); throw new Error('Chrome did not open a debugging port') }
  const base = `http://127.0.0.1:${port}`

  async function page(url, opts = {}) {
    const target = await (await fetch(`${base}/json/new?about:blank`, {method: 'PUT'})).json()
    const ws = new WebSocket(target.webSocketDebuggerUrl)
    await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej })
    let seq = 0
    const waiting = new Map(), listeners = new Set(), errors = []
    ws.onmessage = ev => {
      const msg = JSON.parse(ev.data)
      if (msg.id && waiting.has(msg.id)) {
        const {res, rej} = waiting.get(msg.id); waiting.delete(msg.id)
        msg.error ? rej(new Error(msg.error.message)) : res(msg.result)
      } else if (msg.method) {
        if (msg.method === 'Runtime.exceptionThrown') errors.push(msg.params.exceptionDetails.exception?.description || msg.params.exceptionDetails.text)
        if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') errors.push(msg.params.args.map(a => a.value ?? a.description).join(' '))
        for (const fn of listeners) fn(msg)
      }
    }
    const send = (method, params = {}, timeout = 30000) => new Promise((res, rej) => {
      const id = ++seq
      const timer = setTimeout(() => { waiting.delete(id); rej(new Error(`${method} did not answer in ${timeout} ms`)) }, timeout)
      waiting.set(id, {res: v => { clearTimeout(timer); res(v) }, rej: e => { clearTimeout(timer); rej(e) }})
      ws.send(JSON.stringify({id, method, params}))
    })
    await send('Page.enable'); await send('Runtime.enable')
    const self = {
      send, errors,
      on: fn => { listeners.add(fn); return () => listeners.delete(fn) },
      async size(w, h, s = scale, mobile = false) {
        await send('Emulation.setDeviceMetricsOverride', {width: w, height: h, deviceScaleFactor: s, mobile})
      },
      async goto(u) {
        const loaded = new Promise(res => { const off = self.on(m => { if (m.method === 'Page.loadEventFired') { off(); res() } }) })
        await send('Page.navigate', {url: u}); await loaded
      },
      // Evaluate an expression (or an async IIFE) in the page and return its JSON value.
      async eval(expression) {
        const r = await send('Runtime.evaluate', {expression, awaitPromise: true, returnByValue: true, userGesture: true})
        if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text)
        return r.result.value
      },
      async wait(expression, {timeout = 15000, every = 100} = {}) {
        const t0 = Date.now()
        for (;;) {
          try { const v = await self.eval(expression); if (v) return v } catch {}
          if (Date.now() - t0 > timeout) throw new Error('Timed out waiting for: ' + expression)
          await sleep(every)
        }
      },
      sleep,
      async png({clip, fullPage = false, format = 'png', quality} = {}) {
        const params = {format, captureBeyondViewport: fullPage || !!clip}
        if (quality) params.quality = quality
        if (clip) params.clip = {...clip, scale: clip.scale || 1}
        else if (fullPage) {
          const m = await send('Page.getLayoutMetrics')
          params.clip = {x: 0, y: 0, width: m.cssContentSize.width, height: m.cssContentSize.height, scale: 1}
        }
        await send('Page.bringToFront')
        return Buffer.from((await send('Page.captureScreenshot', params)).data, 'base64')
      },
      async shot(file, opts2) { const b = await self.png(opts2); fs.mkdirSync(path.dirname(path.resolve(file)), {recursive: true}); fs.writeFileSync(file, b); return file },
      async click(x, y) {
        for (const type of ['mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', {type, x, y, button: 'left', clickCount: 1})
      },
      async close() { try { ws.close() } catch {} ; try { await fetch(`${base}/json/close/${target.id}`) } catch {} },
    }
    await self.size(opts.width || width, opts.height || height, opts.scale || scale, !!opts.mobile)
    if (opts.init) await send('Page.addScriptToEvaluateOnNewDocument', {source: opts.init})
    if (url) await self.goto(url)
    return self
  }

  async function close() {
    proc.kill()
    for (let i = 0; i < 20; i++) { try { fs.rmSync(profile, {recursive: true, force: true}); break } catch { await sleep(150) } }
  }
  return {page, close, port}
}
