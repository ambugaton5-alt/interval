// Adapter to the real app arranger. The standalone format lives in openings/.
import {session} from '../tools/sound_audit.mjs';
import {createHash} from 'node:crypto';
import {selections, opening, routes} from './openings/score.mjs';

export const rate = 48000;
export const sha = b => createHash('sha256').update(b).digest('hex');

export function arrangeOpening({band, tracks, sourceHash}, [id, title, hint], {pass = 1, rate: sr = rate} = {}) {
  const track = tracks.find(t => t.id === 'v2:' + id);
  if (!track) throw Error('Missing chart ' + id);
  // The app rejects overfull Roman bars on import. Also check structured
  // chords before slicing to the opening or asking the arranger to schedule.
  const song = band.buildTrackV2Song(track);
  const issue = band.barIssue(song);
  if (issue) throw Object.assign(new RangeError(issue), {code: 'unsupported-bar'});
  song.seed = 21;
  song.sections = song.sections.slice(0, 1);
  const arranged = band.mods.arranger.arrange(song);
  const roles = id === 'funk-pocket' ? ['drums', 'bass'] : ['drums', 'bass', 'gtr'];
  const config = band.mods.transport.configMessage(song);
  if (song.sections[0].bars !== 8 || arranged.marks[0]?.t !== 0 || config.voices.bass !== 'finger' ||
      (roles.includes('gtr') && config.voices.gtr !== 'clean')) throw Error('Unexpected chart ' + id);
  const tuning = Array.from(band.mods.theory.activeGuitarTuning());
  // Do not retain objects or array prototypes from the disposable app VM.
  return structuredClone(opening({id, title, hint, song, tuning, roles, arranged, config, sourceHash, pass, rate: sr}));
}

export async function openings(options) {
  const app = await session();
  return selections.map(selection => arrangeOpening(app, selection, options));
}

// The original sampler and studio consume raw arranger payloads. Keep that
// contract, including property order and the byte-level event fingerprints.
export async function scores() {
  return (await openings()).map(score => {
    const {id, title, hint, roles, frames, config, meter, sourceHash, seed} = score;
    const events = routes(score).audio.map(row => row.data);
    const marks = score.marks.map(({frame, name}) => ({frame, name}));
    return {id, title, hint, roles, events, frames, marks, config, rate, bpm: score.tempo[0].bpm, meter,
      sourceHash, seed, eventHash: sha(JSON.stringify(events))};
  });
}
