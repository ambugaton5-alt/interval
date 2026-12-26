// Everything that is set once. Whatever changes the music while you play is on the stage or on a card, and not in here.
// One list draws the sheet, keeps the values and says where each of them applies: `live` needs the band itself, `soon` isn't built yet and says so.
export const SETTINGS = [
  { name: 'The band', rows: [
    { id: 'land', name: 'A section you press comes in', live: true, pick: [['bar', 'At the next bar'], ['round', 'When the chords come round']], at: 'bar' },
    { id: 'count', name: 'Count in', live: true, pick: [[false, 'No'], [true, 'One bar']], at: false },
    { id: 'start', name: 'A new song begins with', live: true, pick: [['mix', 'The band’s own mix'], ['mine', 'My places on the stage']], at: 'mix', soon: true } ] },
  { name: 'Hearing you', rows: [
    { id: 'input', name: 'Input', live: true, kind: 'device', say: 'The guitar goes into one of these.' },
    { id: 'sense', name: 'How soft counts as playing', live: true, pick: [[.6, 'Only loud'], [1, 'Normal'], [1.6, 'Very soft']], at: 1 },
    { id: 'delay', name: 'Delay check', live: true, soon: true, say: 'Plays eight clicks and listens for them, so that your notes land where you played them.' } ] },
  { name: 'Hands on the guitar', rows: [
    { id: 'keys', name: 'Keys', kind: 'keys' },
    { id: 'pedal', name: 'Foot pedal', live: true, soon: true, say: 'A pedal that types a key works now. One that speaks MIDI comes later.' },
    { id: 'buzz', name: 'A small knock under the finger', pick: [[true, 'On'], [false, 'Off']], at: true } ] },
  { name: 'Light and ink', rows: [
    { id: 'light', name: 'Light', pick: [['pc', 'As this device'], ['day', 'Day'], ['night', 'Night']], at: 'pc' },
    { id: 'view', name: 'Show', pick: [['ink', 'Ink'], ['both', 'Ink and notes'], ['notes', 'Notes']], at: 'both' },
    { id: 'hue', name: 'Colors', pick: [['role', 'What a note is'], ['who', 'Who plays it']], at: 'role' },
    { id: 'fine', name: 'Detail', pick: [['auto', 'As this device can'], ['low', 'Low'], ['mid', 'Medium'], ['high', 'High'], ['most', 'All of it']], at: 'auto', say: 'How finely the water is worked out. All of it is meant for a strong graphics card.' },
    { id: 'calm', name: 'Movement', pick: [['full', 'Full'], ['less', 'Less']], at: 'full' } ] },
];
/** Keys that work from anywhere, so a cheap pedal can press them. */
export const KEYS = [['Space', 'Play or stop'], ['1 to 9', 'Go to that section'], ['N', 'Next section'], ['S', 'Stay here, or go on'], ['E', 'Bring it home'], ['B', 'Before and after, while you write'], ['L', 'Soloist in or out'], ['M', 'The guitar sits out, so that you can play it'], ['Ctrl Z', 'Take back the last change']];
const KEY = 'interval.room.v1'; let have = {}; try { have = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { /* a page that may not keep anything */ }
const all = SETTINGS.flatMap(g => g.rows), told = new Set();
export const get = id => have[id] ?? all.find(r => r.id === id)?.at, onSet = f => told.add(f);
export function put(id, v) { have = { ...have, [id]: v }; try { localStorage.setItem(KEY, JSON.stringify(have)); } catch { /* it holds until the page closes */ } for (const f of told) f(id, v); }
