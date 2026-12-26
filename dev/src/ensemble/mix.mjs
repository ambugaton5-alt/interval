import { TRIM } from './trim.mjs'; import { STUDIO } from './studio-mix.mjs'; import { LEAD } from './studio-lead.mjs'; import { GTR_RIG } from './studio-rigs.mjs'; import { RIG_LEVEL } from './studio-rig-level.mjs'; import { HOLD } from './studio-hold.mjs'; import { KEYS } from './studio-keys.mjs';
/** The host turns this on when the studio recordings are on this machine. */
export const desk2 = { studio: false, table: null, guitars: true, rigs: true, keys: true };
/** Who holds which real guitar on this machine. Doubled parts use two different ones. "lead" is the first Ibanez, with the whole neck recorded. */
/** Who holds which guitar. The second player’s guitar was recorded with its treble down, so it only leads where the amp distorts. The Strat leads the clean styles. */
const GUITARS = { shuffle: { lead: 'gtr:strat', gtr: 'gtr:neck', gtr2: 'gtr:split' }, slowblues: { lead: 'gtr:strat', gtr: 'gtr:neck' }, funk: { lead: 'gtr:strat', gtr: 'gtr:split', gtr2: 'gtr:neck' }, soul68: { lead: 'gtr:strat', gtr: 'gtr:neck', gtr2: 'gtr:split' }, neosoul: { lead: 'gtr:strat', gtr: 'gtr:split', gtr2: 'gtr:neck' }, rock: { lead: 'gtr:second', gtrR: 'gtr:bridge', gtr2: 'gtr:split' }, grunge: { lead: 'gtr:second', gtrR: 'gtr:bridge', gtr2: 'gtr:strat' }, gallop: { lead: 'gtr:second', gtrR: 'gtr:bridge', gtr3: 'gtr:bridge' }, lowriff: { lead: 'gtr:second', gtrR: 'gtr:bridge' }, swing: { gtr: 'gtr:neck' } };
// Every style gets its own instruments, touch and room. Levels are set from
// measured parts, so no player needs to be pushed up to be heard.
const CLEAN = { model: 'riffsmith-clean', drive: .42, pre: [['hp', 65], ['ls', 198, .72, .8], ['pk', 840, .88, -2], ['pk', 2280, .72, 2.4], ['lp', 7400]], post: [['hp', 95], ['pk', 322, .88, -2], ['hs', 2650, .72, -1.4]], mk: 0 };
const GLASS = { ...CLEAN, drive: .26, pre: [['hp', 110], ['pk', 700, .9, -2.4], ['pk', 2600, .8, 2.2], ['lp', 8200]], post: [['hp', 130], ['pk', 380, .9, -2], ['hs', 3400, .72, .8]] };
const EDGE = { ...CLEAN, drive: 1.05, pre: [['hp', 85], ['pk', 760, .8, 1.4], ['lp', 7200]], post: [['hp', 95], ['pk', 330, .9, -2.2], ['pk', 3300, .9, -2], ['lp', 6800]] };
const CRUNCH = { model: 'volum-2203', drive: .16, pre: [['hp', 95], ['pk', 720, .7, 2], ['lp', 6800]], post: [['hp', 88], ['pk', 340, .9, -2], ['pk', 3500, 1.1, -3], ['lp', 7000]], mk: 0 };
const METAL = { model: 'volum-2203', drive: .42, pre: [['hp', 120], ['pk', 780, .6, 4], ['lp', 6200]], post: [['hp', 82], ['pk', 320, .9, -2.4], ['pk', 3600, 1.2, -3.2], ['lp', 7200]], mk: 0, gate: .004 };
const LOWB = { model: 'volum-herbert', drive: .32, pre: [['hp', 118], ['pk', 800, .55, 5], ['lp', 6000]], post: [['hp', 66], ['pk', 270, .9, -2.6], ['pk', 3800, 1.2, -3.4], ['lp', 7000]], mk: 0, gate: .005 };
const SOLO = { model: 'volum-slo', drive: .20, pre: [['hp', 120], ['pk', 760, .7, 2.4], ['lp', 6000]], post: [['hp', 110], ['pk', 420, .9, -1.4], ['pk', 3300, 1, -3], ['lp', 6200]], mk: 0 };
const soft = { th: -20, ratio: 2.6, att: 14, rel: 140, mk: 2 };
const B = (bank, gain, o = {}) => ({ kind: 'bass', bank, gain, er: .10, room: .06, ...o });
const G = (rig, gain, pan, o = {}) => ({ kind: 'gtr', bank: 'lead', rig, gain, pan, er: .30, room: .42, eq: rig.gate || rig.model === 'volum-2203' ? [['hp', 88], ['pk', 620, .5, -5], ['pk', 1700, .7, -2.6], ['pk', 2900, .8, -3]] : rig.model === 'volum-slo' ? [['hp', 100], ['pk', 520, .8, -1.6], ['pk', 2900, .8, -1.8]] : [['hp', 90], ['pk', 290, .8, -3], ['pk', 680, .55, -6], ['pk', 2600, .8, 1.6]], comp: soft, ...o });
const AIR = { punch: 2.8, tight: 2.2, drs: .4, jazz: -5.5, vintage: -.6, rock: -.8, metal: -.8 }; // set against take D once the room stopped hiding the cymbals
const D = (kit, gain, o = {}) => ({ kind: 'drums', bank: 'kit:' + kit, gain, er: .24, room: .5, eq: [['pk', 420, .8, -2.4], ['hs', 5200, .7, AIR[kit] ?? 1]], ...o });
const K = (bank, gain, pan, o = {}) => ({ kind: 'keys', bank, gain, pan, er: .22, room: .45, eq: bank === 'piano' ? [['hp', 150], ['pk', 430, .5, -8], ['pk', 1900, .7, 2], ['hs', 3600, .7, 3.4]] : [['hp', 120], ['pk', 300, .7, -3.6], ['pk', 1500, .7, 3.2], ['hs', 3000, .7, 4]], ...o });

export const SHEET = {
  shuffle: { wet: -8, ch: { drums: D('punch', -3.2, { cym: 4.5 }), bass: B('finger', 1.4), gtr: G(CLEAN, -4.2, -.42), gtr2: G({ ...CLEAN, drive: .62 }, 1.2, .30), keys: K('piano', -4.6, .40, { width: .6 }), lead: G({ ...EDGE, drive: .8 }, 1.6, .06, { er: .34 }) } },
  slowblues: { wet: -5.5, ch: { drums: D('vintage', -2.4, { cym: 4 }), bass: B('finger', 1.2), gtr: G({ ...CLEAN, drive: .32 }, -3.2, -.44, { trem: [4.6, .18] }), keys: { kind: 'organ', gain: -15, pan: .36, er: .2, room: .5, eq: [['hp', 160], ['pk', 700, .8, -2], ['lp', 5200]] }, lead: G({ ...EDGE, drive: .72 }, 2.4, .04, { er: .38, room: .6 }) } },
  funk: { wet: -10, ch: { drums: D('tight', -2.6, { cym: 4.4 }), bass: B('finger', 1.6, { eq: [['pk', 700, .9, 1.4]] }), gtr: G(GLASS, -3.6, -.5, { er: .22, room: .24 }), gtr2: G({ ...GLASS, drive: .36 }, -1.6, .46, { er: .22, room: .28 }), keys: K('ep', -6.8, .24, { trem: [4.8, .16], width: .8 }), lead: G(EDGE, 1.4, .05) } },
  rock: { wet: -8, ch: { drums: D('rock', -2.6, { cym: 4 }), bass: B('pickbass', .8), gtr: G(CRUNCH, -7.4, -.68), gtr2: G({ ...EDGE, drive: .8 }, -2.6, .56), keys: { kind: 'organ', gain: -19, pan: .22, er: .2, room: .5, eq: [['hp', 180], ['pk', 800, .8, -2.4], ['lp', 4800]] }, lead: G(SOLO, -4, .04) } },
  grunge: { wet: -7.5, ch: { drums: D('rock', -2.4, { cym: 3.4 }), bass: B('pickbass', 1.2), gtr: G({ ...CRUNCH, drive: .3 }, -8, -.66), gtr2: G({ ...GLASS, drive: .34 }, -1.4, .54, { room: .6 }), lead: G(SOLO, -4, .04) } },
  soul68: { wet: -5, ch: { drums: D('vintage', -3, { cym: 3.6 }), bass: B('finger', 1.4), gtr: G({ ...GLASS, drive: .3 }, -2.8, -.5, { trem: [5.2, .2] }), gtr2: G({ ...CLEAN, drive: .4 }, .6, .3), keys: K('piano', -5.4, .36, { width: .7 }), keys2: K('strings', -14, .0, { width: 1.1, room: .8, eq: [['hp', 220], ['pk', 560, .6, -6], ['pk', 2800, .8, -2], ['lp', 8000]] }), lead: G({ ...EDGE, drive: .6 }, 1.4, .02) } },
  neosoul: { wet: -8.5, ch: { drums: D('drs', -3, { cym: 3.4 }), bass: B('finger', 2, { eq: [['lp', 2600]] }), gtr: G({ ...GLASS, drive: .24 }, -3, -.46, { er: .26 }), gtr2: G({ ...GLASS, drive: .4 }, .2, .34), keys: K('ep', -4.8, .14, { trem: [4.1, .22], width: 1 }), lead: G({ ...CLEAN, drive: .5 }, 1, .02) } },
  swing: { wet: -7, ch: { drums: D('jazz', -2.4, { cym: 6, par: .12 }), bass: B('upright', 2.2), gtr: { kind: 'pluck', bank: 'electric', gain: -8.5, pan: -.44, er: .26, room: .36, eq: [['hp', 110], ['lp', 3600]] }, keys: K('piano', -5, .34, { width: .75 }), lead: G({ ...CLEAN, drive: .3, post: [['hp', 95], ['pk', 322, .88, -1.4], ['lp', 3600]] }, 2.2, -.04) } },
  gallop: { wet: -9.5, ch: { drums: D('metal', -2.6, { cym: 4 }), bass: B('pickbass', -.2), gtr: G(METAL, -8.6, -.72), gtr2: G({ ...METAL, drive: .34 }, -7, -.18, { room: .5 }), gtr3: G({ ...METAL, drive: .34 }, -7.4, .22, { room: .5 }), lead: G(SOLO, -4, .02) } },
  lowriff: { wet: -10, ch: { drums: D('metal', -2.2, { cym: 3.6 }), bass: B('pickbass', .4), gtr: G(LOWB, -9, -.78), gtr2: G({ ...SOLO, drive: .16 }, -5, .1, { room: .66 }), keys: { kind: 'synth', patch: 'glass', gain: -13, er: .2, room: .7, eq: [['hp', 240]] }, lead: G(SOLO, -4, .02) } },
};
/** A true second take on the other side: its own hands, its own amp, never a copied file. */
const RIGS = { CLEAN, GLASS, EDGE, CRUNCH, METAL, LOWB, SOLO }, PAN = { gtr: -.46, gtr2: .4, keys: .24, keys2: -.12, lead: .03, bass: 0, drums: 0 }, LEVEL = { drums: -3, bass: 1, gtr: -4, gtr2: -3, keys: -6, keys2: -10, lead: 0 };
/** Build the desk from what a style asks for. */
function desk(style) {
  const M = style.mix, ch = {}; for (const [w, x] of Object.entries({ lead: 'EDGE', ...M })) {
    if (w === 'wet') continue; const n = w === 'kit' ? 'drums' : w, pan = PAN[n], gain = LEVEL[n]; if (n !== 'drums' && n !== 'bass' && n !== 'lead' && !style[n] && style.hook.by !== n) continue;
    if (n === 'drums') ch.drums = D(x, gain, { cym: { jazz: 6, vintage: 4, m808: 2, m909: 2, m80s: 2, mchip: 0 }[x] ?? 3.8, ...(x === 'jazz' ? { par: .12 } : {}) });
    else if (n === 'bass') ch.bass = x.startsWith('syn:') ? { kind: 'synth', patch: x.slice(4), gain, er: .04, room: .03, rel: x === 'syn:eight' ? 160 : 60 } : B(x, gain);
    else if (x.startsWith('syn:')) ch[n] = { kind: 'synth', patch: x.slice(4), gain, pan, er: .16, room: .6, width: 1.1, eq: [['hp', x === 'syn:pad' ? 170 : 220]] };
    else if (x === 'organ') ch[n] = { kind: 'organ', gain: -17, pan, er: .2, room: .5, eq: [['hp', 160], ['pk', 750, .8, -2], ['lp', 5200]] };
    else if (x.startsWith('pluck:')) ch[n] = { kind: 'keys', bank: 'uke', gain, pan, er: .26, room: .3, eq: [['hp', 260], ['pk', 2600, .8, -1]] };
    else if (RIGS[x]) ch[n] = G(RIGS[x], gain, style.gtr?.double && n === 'gtr' ? -.7 : pan, {});
    else if (['acoustic', 'nylon', 'electric'].includes(x)) ch[n] = { kind: 'pluck', bank: x, gain, pan, er: .28, room: .36, spread: .05, eq: x === 'electric' ? [['hp', 110], ['lp', 3800]] : [['hp', 90], ['pk', 220, .9, -2.4], ['pk', 2800, .8, -1.2]], comp: { th: -20, ratio: 2.2, att: 18, rel: 150, mk: 1.5 } };
    else ch[n] = K(x, gain, pan, x === 'strings' ? { width: 1.1, room: .8, eq: [['hp', 220], ['pk', 560, .6, -6], ['pk', 2800, .8, -2], ['lp', 8000]] } : x === 'ep' ? { trem: [4.4, .16], width: .9 } : { width: .7 });
  }
  return { wet: M.wet ?? -8, ch };
}
/** `more`: chairs this style doesn't have, for a song that needs them, each with the name of what is played there. */
export function sheetFor(style, sound = {}, more = null) {
  const id = style.sheet || style.id, s = SHEET[id] || desk(style), t = TRIM[id] || {}, ch = { ...s.ch };
  for (const [w, x] of Object.entries(more || {})) { if (w === 'gtrR') continue; const n = desk({ ...style, mix: { [w === 'gtr3' ? 'gtr2' : w]: x }, [w === 'gtr3' ? 'gtr2' : w]: style[w] || {} }).ch[w === 'gtr3' ? 'gtr2' : w]; if (n) ch[w] = w === 'gtr3' ? { ...n, pan: -(ch.gtr2?.pan ?? n.pan) * .7 } : ch[w] ? { ...n, pan: ch[w].pan ?? n.pan } : n; }
  // Another instrument in the same chair keeps the chair's place.
  for (const [w, x] of Object.entries(sound || {})) if (ch[w]) { const n = desk({ ...style, mix: { [w === 'drums' ? 'kit' : w]: x }, [w]: style[w] || {} }).ch[w]; if (n) ch[w] = { ...n, pan: ch[w].pan ?? n.pan }; }
  if ((style.gtr?.double || more?.gtrR) && ch.gtr) { ch.gtrR = !ch.gtr.rig ? { ...ch.gtr, pan: -(ch.gtr.pan || -.5) } : { ...ch.gtr, pan: -ch.gtr.pan, rig: { ...ch.gtr.rig, drive: ch.gtr.rig.drive * .86, post: [...ch.gtr.rig.post, ['pk', 1200, .9, 1.1]] } }; }
  const chosen = k => sound?.[k === 'gtrR' ? 'gtr' : k]; // a doubled guitar has two sides and one sound: choosing it left one side up to 4 dB louder
  for (const k in ch) if (t[k] && !chosen(k)) ch[k] = { ...ch[k], gain: (ch[k].gain || 0) + t[k] }; for (const [k, x] of Object.entries(style.nudge || {})) if (ch[k] && !chosen(k)) ch[k] = { ...ch[k], gain: (ch[k].gain || 0) + x }; // parts that were rewritten after the faders were set
  if (desk2.studio && desk2.guitars) for (const [w, x] of Object.entries(GUITARS[id] || {})) if (ch[w] && !sound?.[w] && ['gtr', 'pluck'].includes(ch[w].kind)) ch[w] = { ...ch[w], bank: x, ...(x === 'gtr:second' ? { eq: [...(ch[w].eq || []), ['pk', 420, .7, -2.2], ['hs', 1900, .7, 2]] } : {}) };
  if (desk2.studio && desk2.keys) for (const w in ch) { const c = ch[w], k = c.kind === 'organ' ? 'organ' : c.kind === 'keys' && ['piano', 'ep'].includes(c.bank) ? c.bank : null; if (k && !sound?.[w]) { const q = KEYS.by[id]?.[k] || KEYS[k]; ch[w] = { ...c, ...q, gain: (c.gain || 0) + (q.lift || 0) }; } }
  const rig2 = desk2.studio && desk2.rigs && (desk2.gtrRigs || GTR_RIG)[id]; if (rig2) for (const w in ch) { const q = rig2[w] || w === 'gtrR' && rig2.gtr && { ...rig2.gtr, drive: rig2.gtr.drive * .86, post: [...rig2.gtr.post, ['pk', 1200, .9, 1.1]] }; if (q && !sound?.[w] && ['gtr', 'pluck'].includes(ch[w].kind)) ch[w] = { ...ch[w], kind: 'gtr', rig: { ...q, was: ch[w].rig || null }, eq: [['hp', 90]], gain: (ch[w].gain || 0) + ((desk2.rigLevel || RIG_LEVEL)[id]?.[w === 'gtrR' ? 'gtr' : w] || 0) }; }
  const u = desk2.studio && (desk2.table || STUDIO)[id]; if (u) for (const w in ch) { if (sound?.[w]) continue; const g = w === 'drums' ? 'drums' : w === 'bass' ? 'bass' : 'rest', q = u[g]; if (!q) continue; const c = ch[w]; ch[w] = { ...c, ...(w === 'bass' && q.rig ? { bank: q.bank, rig: q.rig } : {}), gain: (c.gain || 0) + (q.gain || 0), eq: [...(w === 'bass' && q.rig ? [] : c.eq || []), ...(q.eq || [])] }; }
  const h = desk2.studio && (desk2.holds || HOLD)[id]; if (h) for (const w in ch) { const q = w === 'drums' ? h.drums : w === 'bass' || w === 'lead' ? null : h.rest; if (!q || sound?.[w]) continue; const c = ch[w]; ch[w] = { ...c, ...(q.hold ? { hold: q.hold } : {}), room: (c.room ?? .4) * q.roomy, er: (c.er ?? .3) * Math.min(1.6, q.roomy) }; }
  const l = desk2.studio && (desk2.leads || LEAD)[id]; if (l && ch.lead && !sound?.lead) ch.lead = { ...ch.lead, gain: (ch.lead.gain || 0) + l.gain, eq: [...(ch.lead.eq || []), ...l.eq] };
  return { ...s, ch, master: { gain: 10 ** ((t.master || 0) / 20) } };
}
