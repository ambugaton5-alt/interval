// What keeps a left drill's DOM alive? Read-only: visit a route four times, take a heap snapshot, and print the
// retainer chains of detached .udf-board-ish elements (nearest non-DOM retainers first).
import {serveStatic, launch} from '../cdp.mjs'
const site = await serveStatic(process.argv[2] || process.cwd()), chrome = await launch({width: 1366, height: 768})
const X = process.env.ROUTE || 'practice/find-note?level=1'
try {
  const p = await chrome.page('about:blank', {init: `try{localStorage.setItem('interval.tour.v1','done')}catch(e){};Object.defineProperty(navigator,'mediaDevices',{value:undefined})`})
  await p.goto(site.url + 'index.html?r=1#/stand'); await p.sleep(2000)
  for (let i = 0; i < 4; i++) { await p.eval(`location.hash='#/${X}'`); await p.sleep(1500); await p.eval(`location.hash='#/stand'`); await p.sleep(1000) }
  if (process.env.SETTLE) { await p.sleep(+process.env.SETTLE); await p.eval(`location.hash='#/library'`); await p.sleep(1200); await p.eval(`location.hash='#/stand'`); await p.sleep(1200) }
  await p.send('HeapProfiler.enable'); await p.send('HeapProfiler.collectGarbage')
  let chunks = []; const off = p.on(m => { if (m.method === 'HeapProfiler.addHeapSnapshotChunk') chunks.push(m.params.chunk) })
  await p.send('HeapProfiler.takeHeapSnapshot', {reportProgress: false}, 180000); off()
  const snap = JSON.parse(chunks.join('')); chunks = null
  const {node_fields: NF, edge_fields: EF, node_types: [NT], edge_types: [ET]} = snap.snapshot.meta
  const N = snap.nodes, E = snap.edges, S = snap.strings, nf = NF.length, ef = EF.length
  const iT = NF.indexOf('type'), iN = NF.indexOf('name'), iE = NF.indexOf('edge_count'), iD = NF.indexOf('detachedness')
  const eT = EF.indexOf('type'), eN = EF.indexOf('name_or_index'), eTo = EF.indexOf('to_node')
  const count = N.length / nf, firstEdge = new Uint32Array(count + 1)
  for (let i = 0, e = 0; i < count; i++) { firstEdge[i] = e; e += N[i * nf + iE] * ef } firstEdge[count] = E.length
  const ret = Array.from({length: count}, () => [])
  for (let i = 0; i < count; i++) for (let e = firstEdge[i]; e < firstEdge[i + 1]; e += ef) {
    const t = ET[E[e + eT]]; if (t === 'weak') continue
    const to = E[e + eTo] / nf; ret[to].push([i, t === 'element' || t === 'hidden' ? String(E[e + eN]) : S[E[e + eN]]])
  }
  const name = i => S[N[i * nf + iN]], type = i => NT[N[i * nf + iT]]
  const det = [...Array(count).keys()].filter(i => (iD >= 0 ? N[i * nf + iD] === 2 : name(i).startsWith('Detached')) && (process.env.ANY ? true : /udf-n|udf-scroller|iv-pr-neck|udf-wrap|udf-board/.test(name(i))))
  console.log('detached board-ish elements:', det.length)
  // Shortest strong path from the GC root to each of the first detached boards
  const par = new Int32Array(count).fill(-1), pe = new Array(count); par[0] = 0; let q = [0]
  while (q.length) { const nq = []; for (const n of q) for (let e = firstEdge[n]; e < firstEdge[n + 1]; e += ef) { const tt = ET[E[e + eT]]; if (tt === "weak") continue; const to = E[e + eTo] / nf; if (par[to] !== -1) continue; par[to] = n; pe[to] = tt === "element" || tt === "hidden" ? "[" + E[e + eN] + "]" : S[E[e + eN]]; nq.push(to) } q = nq }
  for (const d of (process.env.ANY ? (() => { const seenP = new Set(), out = []; for (const i of det) { let r = i; for (let k = 0; k < 60 && par[r] > 0 && N[par[r] * nf + iD] === 2; k++) r = par[r]; if (!seenP.has(r)) { seenP.add(r); out.push(r) } } console.log("detached roots", out.length); return out.slice(0, 4) })() : det.filter(i => /udf-board/.test(name(i))).slice(0, 2))) {
    const path = []; for (let n = d; n && path.length < 40; n = par[n]) path.push(type(n) + ":" + name(n).slice(0, 70) + "  via ." + pe[n])
    console.log("\n== path (root first)"); for (const s of path.reverse()) console.log("   ", s)
  }
  console.log('errors', p.errors.slice(0, 3))
} finally { await chrome.close(); site.close() }
