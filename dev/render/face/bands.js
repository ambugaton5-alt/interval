// Which band is playing. Both answer the same calls (band.js, ensemble.js), and only the one in use is asked anything.
// The app's band plays the app's songs. The new band plays whatever is made from a scale, and any song you hand it.
import * as app from './band.js'; import * as ours from './ensemble.js';
let now = app; const mine = form => !!(form?.page || form?.next); export { ours };
/** Say whose turn it is. The other one stops. */
export const use = form => { const b = mine(form) ? ours : app; if (b !== now) { now.stop(); now = b; } return now; }, isNew = () => now === ours;
export const on = f => { const a = app.on(() => (now === app || app.status() === 'round') && f()), b = ours.on(() => now === ours && f()); return () => { a(); b(); }; }, expect = () => now === ours && ours.expect(), open = () => now === ours ? Promise.all([ours.open(), app.open()]).then(x => x[0]) : app.open(), status = () => now.status(), reason = () => now.reason(), ready = () => now.ready(), playing = () => now.playing(), busy = () => now.busy();
export const landing = () => now.landing?.() ?? null;
export const build = app.build, yours = app.yours, shelf = app.shelf, raw = () => now.raw(), score = s => now.score(s);
export const drumScore = (s,tempo) => (mine(s) ? ours : app).drumScore(s,tempo);
let how = {}; export const play = (form, h) => { how = h; return use(form).play(form, h); }, stop = () => { now.stop(); if (now !== app) app.stop(); }, tempo = v => { how = { ...how, tempo: v }; now.tempo(v); };
/** A change that hands the song to the other band goes on from the same bar. */
export const edit = form => { const was = now, at = was.playing() && was.where(), due = was.busy(); use(form); if (now === was) return now.edit(form); if (!at && due) return play(form, how); if (at) play(form, { ...how, section: at.section || 0, bar: at.bar || 0, seg: at.seg || 0, countIn: false }); };
export const volume = v => { app.volume(v); ours.volume(v); }, where = a => now.where(a), next = () => now.next(), beats = w => app.turning() ? app.beats(w) : now.beats(w), strings = i => now.strings(i), levels = (a, i) => now.levels(a, i);
// Exercises, loops from lessons and the drum under a finger are the app's own, whichever band has the song.
/** A rhythm by itself, on the same clock. The song's band makes room for it. */
export const round = (plan, bpm, song) => { if (now !== app) now.stop(); return app.round(plan, bpm, song); }, turning = app.turning, under = app.under, parts = app.parts, seat = app.seat, groove = (s, i) => app.groove(s, i);
export const loop = app.loop, styles = app.styles, players = app.players, tap = app.tap, grid = () => now === app ? app.grid() : null, save = (s, kind, bpm) => (mine(s) ? ours : app).save(s, kind, bpm);

// Read the engine that actually opened. A saved band preference says nothing
// about whether the studio library was reachable on this launch.
export function source(info = { isNew:isNew(), ready:ready(), studio:ours.studio(), reason:reason() }) {
  const name = info.isNew ? 'New band' : 'First band';
  if (!info.ready) return info.reason
    ? { short:'Strum only', detail:name + ' unavailable. Play uses a plain strum.' }
    : { short:'', detail:name + ' · Loading sounds…' };
  if (info.isNew && info.studio) return { short:'Studio', detail:'New band · Studio library' };
  return info.isNew
    ? { short:'App recordings', detail:'New band · App recordings. The studio library is unavailable.' }
    : { short:'', detail:'First band · App recordings' };
}
