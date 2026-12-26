// The notes themselves, drawn thin over the ink: four bars at a time, high is high, as long as they last, in the color of what they are to the chord.
const SPAN = 4, LOW = 33, HIGH = 89;
export const heightOf = m => Math.max(.05, Math.min(.95, .07 + .86 * (m - LOW) / (HIGH - LOW)));
export class Notes {
  constructor(canvas) { this.c = canvas; this.g = canvas.getContext('2d'); this.L = []; this.page = null; this.old = []; }
  /** Where in the four bars we are, 0 to 1. A new page starts when they have gone by. */
  x(cur) { const p = Math.floor(cur.barInCard / SPAN), id = cur.card.id + ':' + p; if (this.page !== id) { this.page = id; this.old = this.L; this.L = []; this.turned = performance.now(); } return (cur.barInCard % SPAN + cur.frac) / SPAN; }
  add(n) { n.same = this.L.findLast(o => o.w === n.w)?.m === n.m; this.L.push(n); if (this.L.length > 500) this.L.shift(); } clear() { this.L = []; this.old = []; this.page = null; }
  draw({ x = 0, day = false, who = null, rgb, bar = 2, name = null, on = true }) {
    const c = this.c, k = Math.min(2.5, devicePixelRatio || 1), w = c.clientWidth, h = c.clientHeight; if (c.width !== Math.round(w * k) || c.height !== Math.round(h * k)) { c.width = Math.round(w * k); c.height = Math.round(h * k); } const g = this.g; g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, w, h); if (!on) return; const ink = day ? '37,32,28' : '226,216,197', fade = Math.max(0, 1 - (performance.now() - (this.turned || 0)) / 500);
    g.lineWidth = 1; for (let i = 0; i <= SPAN; i++) { const px = Math.round(i / SPAN * (w - 1)) + .5; g.strokeStyle = `rgba(${ink},${i % SPAN ? .16 : 0})`; g.beginPath(); g.moveTo(px, h * .16); g.lineTo(px, h * .9); g.stroke(); }
    const stroke = (n, a) => { const px = n.x * w, y = h - (.12 + .74 * heightOf(n.m)) * h, len = Math.max(5, (Math.min(n.d, Math.max(.05, (performance.now() - n.at) / 1000)) / (bar * SPAN)) * w), main = !who || n.w === who, col = rgb(n).map(v => Math.round((day ? .62 : 1) * 255 * Math.min(1, v))).join(); g.lineCap = 'round'; g.strokeStyle = `rgba(${col},${a * (main ? .95 : .22)})`; g.lineWidth = (n.w === 'lead' || n.w === 'you' ? 3.6 : 2.4) * (.55 + .6 * n.v) * (main ? 1 : .7); g.beginPath(); g.moveTo(px, y); g.lineTo(Math.min(w, px + len), y); g.stroke(); if (main && name && (n.w === who || n.w === 'lead' || n.w === 'you') && n.d > .16 && !n.same) { g.fillStyle = `rgba(${ink},${a * .9})`; g.font = '600 13px RoomAcc,RoomSans,sans-serif'; g.fillText(name(n), px, y - 7); } };
    if (fade) for (const n of this.old) if (typeof n.m === 'number') stroke(n, fade * .5); for (const n of this.L) if (typeof n.m === 'number') stroke(n, 1);
    g.strokeStyle = `rgba(${ink},.75)`; g.lineWidth = 1.5; const px = x * w; g.beginPath(); g.moveTo(px, h * .13); g.lineTo(px, h * .9); g.stroke();
  }
}
