// The 94 tunes as plain charts, read through the app's own song builder and arranger.
import { session } from '../../tools/sound_audit.mjs';

export async function library() {
  const { band, tracks, sourceHash } = await session();
  const { theory, arranger } = band.mods;
  const charts = tracks.map(track => {
    const song = band.buildTrackV2Song(track);
    const played = arranger.arrange(song);
    const [n, d] = track.metre.split('/').map(Number);
    const sections = song.sections.map((s, i) => {
      if (s.chords.length !== s.bars) throw new RangeError(`${track.id}: ${s.name} has ${s.chords.length} chord bars for ${s.bars}`);
      return { name: s.name, energy: track.sections[i]?.energy ?? s.energy ?? 3, mute: track.sections[i]?.mute ?? {}, bars: structuredClone(s.chords) };
    });
    // 6/8 and 12/8 count dotted quarters in Jam and quarter notes in the score. The arranger's bar settles it.
    const bpm = 60 / (played.barSec / (n * 4 / d));
    return {
      id: track.id.replace(/^v2:/, ''), title: track.title, style: track.style, styleName: band.STYLES[track.style]?.name ?? track.style,
      styleNote: band.STYLES[track.style]?.desc ?? '', feel: track.feel ?? [], arc: track.arc, parts: structuredClone(track.parts ?? {}),
      key: { tonic: track.key.tonic, mode: track.key.mode }, meter: { n, d }, bpm, sections, seconds: played.barSec * sections.reduce((s, x) => s + x.bars.length, 0),
    };
  });
  return { charts, theory, sourceHash };
}
