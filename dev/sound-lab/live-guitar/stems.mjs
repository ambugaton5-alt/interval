// Local desktop import. No input, transport, download or persistent song edits.
const rate = 48000;
// renderWav and renderWavAmped queue events two blocks in. The common master
// limiter delays both returns by another 1.5 ms. Keep the amp's own timing.
const lead = 256 + Math.round(rate * .0015);

async function trim(blob, frames) {
  const from = 44 + 4 * lead, bytes = 4 * frames;
  const wav = await new Blob([blob.slice(0,44), blob.slice(from, from + bytes)]).arrayBuffer();
  const h = new DataView(wav);
  if (wav.byteLength !== 44 + bytes || h.getUint16(20,true) !== 1 || h.getUint16(22,true) !== 2 ||
      h.getUint32(24,true) !== rate || h.getUint16(34,true) !== 16 || h.getUint32(36) !== 0x64617461)
    throw Error('Couldn’t read the band’s stereo mix. Try again.');
  h.setUint32(4, 36 + bytes, true);
  h.setUint32(40, bytes, true);
  const samples = new Int16Array(wav, 44);
  // De-click the exact loop boundaries without moving the downbeat.
  for (let i = 0; i < 480; i++) {
    if (i < 32) samples[i] = Math.round(samples[i] * (i >> 1) / 16);
    const j = samples.length - 1 - i;
    samples[j] = Math.round(samples[j] * (i >> 1) / 240);
  }
  return samples;
}

// A difference return includes the guitar's effect on the room and bus
// compression. At unity the two tracks reconstruct Jam's actual stereo mix.
// Leave room in BOTH tracks if subtracting two PCM16 values needs a 17th bit.
function split(band, mix) {
  let peak = 0, difference = 0;
  for (let i = 0; i < band.length; i++) {
    peak = Math.max(peak, Math.abs(band[i]));
    if (mix) difference = Math.max(difference, Math.abs(mix[i] - band[i]));
  }
  // Two prints of digital silence can differ by two counts of TPDF dither.
  if (peak <= 2 && difference <= 2)
    throw Error('This music is silent. Choose another section or turn up a player in Band mix.');
  if (difference <= 2) return null;
  const gain = difference > 32767 ? 32766 / difference : 1;
  for (let i = 0; i < band.length; i++) {
    band[i] = Math.round(band[i] * gain);
    mix[i] = Math.round(mix[i] * gain) - band[i];
  }
  return mix.buffer;
}

/** One complete Jam chart or one section via spec.loopExport = {section, passes:1}.
 *  Returns interleaved PCM16 stereo WAV ArrayBuffers. No count-in or release bar. */
export async function renderStems({spec = window.IntervalBand?.jamSpec(), onProgress, signal} = {}) {
  const B = window.IntervalBand;
  signal?.throwIfAborted();
  const source = spec?.song ?? (spec?.bars?.length && B.loopSong(spec));
  if (!source || B.barIssue(source)) throw Error('Choose a playable song or progression in Jam.');
  if (spec.loopExport && spec.loopExport.passes !== 1) throw Error('Choose one pass of the section.');
  let last = -1;
  function report(value) {
    if (!signal?.aborted && value > last) onProgress?.(last = value);
  }
  report(0);
  const result = await B.renderSong(source, spec, null, {async stems(song, plan, config, pass) {
    signal?.throwIfAborted();
    const frames = Math.round(plan.length * rate);
    if (!(frames > 0 && frames <= B.loopExportLimit * rate))
      throw Error('Choose a section or a song up to five minutes long.');
    const bars = Array.from({length:plan.bars}, () => []);
    for (const {bar, name} of plan.marks) bars[bar].push(name);
    // Keep even muted events in both passes. Sampler choices share a random
    // sequence across instruments, so removing notes would change the band.
    const mix = config.mix;
    const guitar = mix.gtr.vol > 0 && plan.events.some(e =>
      (e.inst === 'gtr' || e.inst === 'gtr2') && e.k !== 'damp');
    const muted = {...mix, gtr:{...mix.gtr,vol:0}, gtr2:{...mix.gtr2,vol:0}};
    const back = await pass({...config, mix:muted}, p => report(p * (guitar ? .48 : .96)), false);
    signal?.throwIfAborted();
    const band = await trim(back.blob, frames);
    let full;
    if (guitar) {
      signal?.throwIfAborted();
      const original = await pass(config, p => report(.48 + p * .48));
      if (original.room !== back.room) throw Error('The room changed during export. Try again.');
      full = await trim(original.blob, frames);
    }
    signal?.throwIfAborted();
    const reference = split(band, full);
    return {
      backing:band.buffer, reference, rate, frames, seconds:frames/rate, tempo:song.tempo,
      meter:song.meter, beats:B.METERS[song.meter].beats, bars:bars.map(names => names.join(' ') || '–'),
      title:song.title || spec.title || 'Jam', key:song.key.tonic + ' ' + song.key.mode
    };
  }});
  signal?.throwIfAborted();
  if (!result.backing) throw Error('Reload Jam to use the guitar desk.');
  report(1);
  return result;
}
