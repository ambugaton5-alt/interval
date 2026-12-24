// Offline only. The kit's own room microphones, EQ, compression and tone are
// part of its sound. Stop before the fader, shared room and master processing.
export function renderDrums(Processor, config, kits, events, frames, sr) {
  if (sr !== 48000 || !Number.isSafeInteger(frames) || frames < 1)
    throw Error('Expected a 48 kHz drum loop with a positive frame count');
  const kit = config.voices.kit;
  if (config.voices.drumsSample || !kits.some(bank => bank.id === kit))
    throw Error('Missing recorded drum kit ' + kit);

  const engine = new Processor();
  engine.onMessage({type:'config', voices:{kit}, mix:{drums:config.mix.drums}});
  let tail = 0;
  for (const bank of kits) {
    if (bank.type !== 'kit' || !Number.isFinite(bank.sr) || bank.sr <= 0 || !bank.pcm?.byteLength)
      throw Error('Invalid drum bank ' + bank.id);
    for (const zone of bank.zones) {
      if (!Number.isInteger(zone.start) || zone.start < 0 || !Number.isInteger(zone.len) ||
          zone.len <= 3 || (zone.start + zone.len) * 4 > bank.pcm.byteLength)
        throw Error('Invalid stereo recording in ' + bank.id + ' lane ' + zone.lane);
      tail = Math.max(tail, Math.ceil(zone.len * sr / bank.sr));
    }
    engine.onMessage(bank);
  }
  // Preserve the real selector and its shared percussion lanes. A missing hit
  // ordinarily falls back to a synthesised sound, which would hide a bad pack.
  let hits = 0;
  const play = engine.playKitHit.bind(engine);
  engine.playKitHit = (bank, e) => {
    if (!play(bank, e)) throw Error('Missing recorded drum lane ' + e.p + ' for ' + kit);
    hits++;
    return true;
  };
  const list = events.map(e => {
    if (e.inst !== 'drums' || e.k !== 'hit' || !Number.isFinite(e.t) || !Number.isFinite(e.v))
      throw Error('Invalid drum event');
    // A humanised downbeat can arrive just before zero.
    const f = (Math.round(e.t * sr) % frames + frames) % frames;
    return {...e, f};
  });
  engine.onMessage({type:'events', gen:0, list});

  // Let the longest sample and the kit microphones decay, then wrap any
  // sound after the barline onto the start of the same loop.
  const channels = [new Float32Array(frames), new Float32Array(frames)];
  const block = [new Float32Array(128), new Float32Array(128)];
  const end = frames + tail + sr;
  for (let at = 0; at < end; at += 128) {
    engine.process([], [block]);
    const {drL, drR} = engine.bus;
    for (let i = 0; i < 128 && at+i < end; i++) {
      const j = (at+i) % frames;
      channels[0][j] += drL[i];
      channels[1][j] += drR[i];
    }
  }
  if (hits !== events.length) throw Error('Some drum hits were not recorded');
  return {channels, hits};
}
