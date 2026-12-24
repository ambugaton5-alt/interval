// node dev/design/tokens/sections.mjs
// Draws sections.svg from families.json: the home square of each family, cut through one stroke of its letter,
// at rest and sounding, with every identifying feature checked against one CSS pixel at the phone size (rule 1).
import { readFileSync, writeFileSync } from 'node:fs';
const here = new URL('./', import.meta.url);
const D = JSON.parse(readFileSync(new URL('families.json', here), 'utf8'));
const S = 260, PW = 760, PH = 392, HEAD = 86;
const C = { paper: '#EFECE7', ink: '#2B2825', dye: '#D8452B', core: '#CFC7B4', cream: '#F3ECDB', ebony: '#2A2622', bone: '#EDE5D2', porcelain: '#F4F1EA', glaze: '#7FB4C4', brass: '#B8923A', warm: '#F2A33A', block: '#8A857C', bg: '#FBFAF7' };
const n = v => +v.toFixed(1);
const px = (f, W) => (f * W).toFixed(1);
const LW = 0.13 * S; // one letter stroke, drawn wide enough to read in section

const shapes = {
  board(cx, y0, f) {
    const h = S / 2, t = f.body.thickness * S, r = f.body.shoulderRadius * S, fp = f.layers[0].thickness * S, ins = Math.max(2, f.layers[1].thickness * S);
    const body = `M${cx - h},${y0} L${cx - h},${y0 - t + r} Q${cx - h},${y0 - t} ${cx - h + r},${y0 - t} L${cx + h - r},${y0 - t} Q${cx + h},${y0 - t} ${cx + h},${y0 - t + r} L${cx + h},${y0} Z`;
    let o = `<path d="${body}" fill="${C.core}" stroke="${C.ink}" stroke-width="1"/>`;
    for (let i = 1; i < f.body.plies; i++) o += `<line x1="${cx - h}" x2="${cx + h}" y1="${n(y0 - (t - fp) * i / f.body.plies)}" y2="${n(y0 - (t - fp) * i / f.body.plies)}" stroke="#A9A08C" stroke-width=".8"/>`;
    o += `<path d="M${cx - h + r * .4},${y0 - t} h${2 * h - r * .8} v${Math.max(3, fp)} h${-(2 * h - r * .8)} Z" fill="${C.dye}"/>`;
    o += `<rect x="${cx - LW / 2}" y="${y0 - t - 1}" width="${LW}" height="${t + 2}" fill="${C.bg}"/>`;
    o += `<rect x="${cx - LW / 2 - 3}" y="${y0 - t + Math.max(3, fp)}" width="${LW + 6}" height="${ins}" fill="${C.cream}" stroke="${C.ink}" stroke-width=".6"/>`;
    return { svg: o, top: y0 - t, pass: [[cx - LW / 2 + 4, cx + LW / 2 - 4]], stop: [[cx - h, cx - LW / 2 - 4], [cx + LW / 2 + 4, cx + h]] };
  },
  inlay(cx, y0, f) {
    const h = S / 2, t = f.body.thickness * S, c = f.body.chamfer * S, a = f.body.arris * S;
    const body = `M${cx - h + a},${y0} L${cx - h},${y0 - a} L${cx - h},${y0 - t + c} L${cx - h + c},${y0 - t} L${cx + h - c},${y0 - t} L${cx + h},${y0 - t + c} L${cx + h},${y0 - a} L${cx + h - a},${y0} Z`;
    let o = `<path d="${body}" fill="${C.ebony}" stroke="${C.ink}" stroke-width="1"/>`;
    o += `<line x1="${cx - h}" y1="${y0 - t + c}" x2="${cx - h + c}" y2="${y0 - t}" stroke="#fff" stroke-width="2.2"/>`;
    o += `<rect x="${cx - LW / 2}" y="${y0 - t}" width="${LW}" height="${t}" fill="${C.bone}" stroke="${C.ink}" stroke-width=".6"/>`;
    return { svg: o, top: y0 - t, pass: [[cx - LW / 2 + 4, cx + LW / 2 - 4]], stop: [[cx - h, cx - LW / 2 - 4], [cx + LW / 2 + 4, cx + h]] };
  },
  ceramic(cx, y0, f) {
    const h = S / 2, r = f.body.lipRadius * S, k = f.body.crown * S, ft = f.body.foot, rec = ft.recess * S, inset = ft.inset * S, fw = ft.width * S;
    const yb = y0 - rec, yt = yb - 2 * r;
    const upper = `M${cx - h + r},${yb} A${r} ${r} 0 0 1 ${cx - h + r},${yt} Q${cx},${yt - 2 * k} ${cx + h - r},${yt} A${r} ${r} 0 0 1 ${cx + h - r},${yb}`;
    const under = `L${cx + h - inset},${yb} L${cx + h - inset},${y0} L${cx + h - inset - fw},${y0} L${cx + h - inset - fw},${yb} L${cx - h + inset + fw},${yb} L${cx - h + inset + fw},${y0} L${cx - h + inset},${y0} L${cx - h + inset},${yb} Z`;
    let o = `<path d="${upper} ${under}" fill="${C.porcelain}" stroke="${C.ink}" stroke-width="1"/>`;
    o += `<path d="M${cx - h + r * 1.1},${yt + 3} Q${cx},${yt - 2 * k + 3} ${cx + h - r * 1.1},${yt + 3}" fill="none" stroke="${C.dye}" stroke-width="3"/>`;
    o += `<path d="M${cx - LW / 2},${yt - k + 4.2} Q${cx},${yt - k + 2.4} ${cx + LW / 2},${yt - k + 4.2}" fill="none" stroke="${C.ink}" stroke-width="3.4"/>`;
    o += `<path d="${upper}" fill="none" stroke="${C.glaze}" stroke-width="3.2" stroke-linecap="round" opacity=".85"/>`;
    return { svg: o, top: yt - k, faint: [[cx - h + inset + fw + 8, cx - LW], [cx + LW, cx + h - inset - fw - 8]], pass: [[cx - h + 2, cx - h + inset - 4], [cx + h - inset + 4, cx + h - 2]], stop: [[cx - h + inset, cx - h + inset + fw], [cx + h - inset - fw, cx + h - inset]] };
  },
  enamel(cx, y0, f) {
    const h = S / 2, t = f.body.thickness * S, bw = f.body.bezelWidth * S, seat = f.body.seatHeight * S, ft = f.layers[1].thickness * S, dome = f.body.dome * S;
    let o = '';
    for (const sgn of [-1, 1]) {
      const x = sgn < 0 ? cx - h : cx + h - bw;
      o += `<rect x="${x}" y="${y0 - t}" width="${bw}" height="${t}" fill="${C.brass}" stroke="${C.ink}" stroke-width="1"/>`;
      o += `<rect x="${sgn < 0 ? cx - h + bw : cx + h - bw - 9}" y="${y0 - seat}" width="9" height="4" fill="${C.brass}" stroke="${C.ink}" stroke-width=".8"/>`;
    }
    const xl = cx - h + bw, xr = cx + h - bw, yb = y0 - seat, yt = yb - ft;
    o += `<path d="M${xl},${yb} L${xl},${yt} Q${cx},${yt - 2 * dome} ${xr},${yt} L${xr},${yb} Z" fill="${C.dye}" fill-opacity=".55" stroke="${C.ink}" stroke-width="1"/>`;
    o += `<path d="M${cx - LW / 2},${yt - dome + 1.2} Q${cx},${yt - dome - .6} ${cx + LW / 2},${yt - dome + 1.2}" fill="none" stroke="${C.ink}" stroke-width="3.4"/>`;
    return { svg: o, top: y0 - t, pass: [[xl + 8, cx - LW / 2 - 6], [cx + LW / 2 + 6, xr - 8]], stop: [[cx - h, xl], [xr, cx + h], [cx - LW / 2, cx + LW / 2]], tint: C.dye };
  },
};

const arrow = (x1, y1, x2, y2, col, w = 2, dash = '') => `<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" stroke="${col}" stroke-width="${w}" ${dash ? `stroke-dasharray="${dash}"` : ''} marker-end="url(#a-${col.slice(1)})"/>`;
const text = (x, y, s, o = '') => `<text x="${x}" y="${y}" ${o}>${s}</text>`;

function panel(key, f0, oy) {
  const kept = f0.stage2 && (f0.variants || []).find(v => v.id === f0.stage2.kept);
  const f = { ...f0, body: { ...f0.body, ...(kept ? kept.body : {}) } };
  const draw = shapes[key], paperY = 206, cx1 = 195, cx2 = 545, lift = 0.22 * S, h = S / 2;
  let o = `<g transform="translate(0,${oy})"><rect x="8" y="0" width="${PW - 16}" height="${PH - 10}" rx="10" fill="#fff" stroke="#DDD8CE"/>`;
  o += text(24, 30, f.name + (f0.stage2 ? ' · profile ' + f0.stage2.kept.toUpperCase() : ''), 'font-size="18" font-weight="700"');
  o += text(24, 50, { letter: 'Opaque body. Light leaves through the letter.', body: 'Glazed translucent body. Light leaves through the lip and, faintly, the body.', face: 'Metal rim, translucent face. Light leaves through the face in the role’s colour.' }[f.lightPath], 'font-size="13" fill="#5F5B55"');
  o += text(cx1, 76, 'At rest', 'font-size="13" text-anchor="middle" font-weight="600"') + text(cx2, 76, 'Sounding, 180 ms (lift drawn short)', 'font-size="13" text-anchor="middle" font-weight="600"');
  // rest
  const a = draw(cx1, paperY, f);
  o += `<rect x="${cx1 - h - 40}" y="${paperY}" width="${S + 80}" height="7" fill="${C.paper}" stroke="#C9C3B6" stroke-width=".8"/>` + a.svg;
  const tt = key === 'ceramic' ? f.body.foot.recess + 2 * f.body.lipRadius + f.body.crown : f.body.thickness;
  o += `<line x1="${cx1 + h + 14}" x2="${cx1 + h + 14}" y1="${paperY}" y2="${n(paperY - tt * S)}" stroke="${C.ink}" stroke-width="1"/><line x1="${cx1 + h + 9}" x2="${cx1 + h + 19}" y1="${paperY}" y2="${paperY}" stroke="${C.ink}"/><line x1="${cx1 + h + 9}" x2="${cx1 + h + 19}" y1="${n(paperY - tt * S)}" y2="${n(paperY - tt * S)}" stroke="${C.ink}"/>`;
  o += text(cx1 + h + 24, paperY - tt * S / 2 + 4, `${tt.toFixed(2)} W`, 'font-size="12"');
  o += `<line x1="${cx1 - h}" x2="${cx1 + h}" y1="${paperY + 20}" y2="${paperY + 20}" stroke="${C.ink}" stroke-width="1"/><line x1="${cx1 - h}" x2="${cx1 - h}" y1="${paperY + 15}" y2="${paperY + 25}" stroke="${C.ink}"/><line x1="${cx1 + h}" x2="${cx1 + h}" y1="${paperY + 15}" y2="${paperY + 25}" stroke="${C.ink}"/>`;
  o += text(cx1, paperY + 37, 'W, the face width', 'font-size="12" text-anchor="middle"');
  // sounding
  const y0 = paperY - lift, b = draw(cx2, y0, f), by = paperY - lift * 0.5, tint = b.tint || C.warm;
  o += `<rect x="${cx2 - h - 40}" y="${paperY}" width="${S + 80}" height="7" fill="${C.paper}" stroke="#C9C3B6" stroke-width=".8"/>`;
  o += `<rect x="${cx2 - h - 40}" y="${paperY}" width="${S + 80}" height="7" fill="${tint}" opacity=".38"/><rect x="${cx2 - 0.62 * h}" y="${paperY}" width="${1.24 * h}" height="7" fill="${tint}" opacity=".4"/>`;
  o += `<ellipse cx="${cx2}" cy="${by}" rx="${0.55 * h}" ry="9" fill="#FFE3A6" stroke="${C.warm}" stroke-width="1.2"/>` + b.svg;
  for (const [x1, x2] of b.pass) { const k = Math.max(1, Math.round((x2 - x1) / 34)); for (let i = 0; i < k; i++) { const x = x1 + (x2 - x1) * (i + .5) / k; o += arrow(x, y0 - 2, x, b.top - 26, tint, 2.4); } }
  for (const [x1, x2] of b.faint || []) { const x = (x1 + x2) / 2; o += arrow(x, y0 - 6, x, b.top - 16, C.warm, 1.4, '3 3'); }
  for (const [x1, x2] of b.stop) { const x = (x1 + x2) / 2; if (x2 - x1 > 12) o += `<line x1="${n(cx2 + (x - cx2) * .45)}" y1="${by - 8}" x2="${n(x)}" y2="${y0 + 3}" stroke="${C.block}" stroke-width="1.4"/><line x1="${n(x - 6)}" x2="${n(x + 6)}" y1="${y0 + 3}" y2="${y0 + 3}" stroke="${C.block}" stroke-width="2.4"/>`; }
  for (const sgn of [-1, 1]) o += arrow(cx2 + sgn * 0.5 * h, by + 2, cx2 + sgn * (h + 30), paperY - 2, C.warm, 1.8);
  o += text(PW - 20, b.top - 30, 'to the eye', 'font-size="11" fill="#5F5B55" text-anchor="end"') + text(cx2, by + 4, 'frosted bulb', 'font-size="10" text-anchor="middle" fill="#7A5A12"') + text(PW - 20, paperY - 10, 'pool', 'font-size="11" fill="#5F5B55" text-anchor="end"');
  // rule 1 table
  const ty = 268;
  o += text(24, ty, 'What identifies it', 'font-size="12" font-weight="700"') + text(390, ty, '× W', 'font-size="12" font-weight="700" text-anchor="end"') + text(470, ty, `phone ${D.sizes.phoneWrite.W} px`, 'font-size="12" font-weight="700" text-anchor="end"') + text(550, ty, `desk ${D.sizes.desk.W} px`, 'font-size="12" font-weight="700" text-anchor="end"') + text(570, ty, 'Rule 1', 'font-size="12" font-weight="700"');
  f.identifiers.forEach((it, i) => {
    const y = ty + 20 + i * 19, ok = it.size >= D.pixelFloor;
    o += text(24, y, it.feature, 'font-size="12.5"') + text(390, y, it.size.toFixed(3).replace(/0$/, ''), 'font-size="12.5" text-anchor="end"') + text(470, y, px(it.size, D.sizes.phoneWrite.W), 'font-size="12.5" text-anchor="end"') + text(550, y, px(it.size, D.sizes.desk.W), 'font-size="12.5" text-anchor="end"') + text(570, y, ok ? 'counts' : 'under a pixel on the phone', `font-size="12.5" fill="${ok ? '#1F6B3A' : '#A2401F'}" font-weight="600"`);
  });
  return o + '</g>';
}

const keys = Object.keys(D.families);
const mk = c => `<marker id="a-${c.slice(1)}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="${c}"/></marker>`;
let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${PW} ${HEAD + keys.length * PH}" width="${PW}" font-family="Segoe UI, Helvetica, Arial, sans-serif" fill="${C.ink}"><defs>${[C.warm, C.dye].map(mk).join('')}</defs><rect width="100%" height="100%" fill="${C.bg}"/>`;
svg += text(24, 34, `Token cross-sections · draft ${D.version.replace('-draft', '')} · ${new Date(D.date + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}`, 'font-size="21" font-weight="700"');
svg += text(24, 56, 'The home square of each family, cut through one stroke of its letter. Heights are true to width; the lift is drawn short.', 'font-size="12.5" fill="#5F5B55"');
svg += text(24, 73, 'The profile kept for each construction after the form study. No construction is chosen and nothing here is in the app.', 'font-size="12.5" fill="#5F5B55"');
keys.forEach((k, i) => { svg += panel(k, D.families[k], HEAD + i * PH); });
writeFileSync(new URL('sections.svg', here), svg + '</svg>\n');
console.log('sections.svg', keys.length, 'families');
