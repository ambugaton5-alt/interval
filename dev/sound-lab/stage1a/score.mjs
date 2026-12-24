import { compileChart, CHARTS } from '../session-players/session-chart.mjs';
import { composeDrumTrack } from '../session-players/players/drummer.mjs';
import { composeGuitarTrack } from '../session-players/players/guitarist.mjs';
import { composeBassTrack } from '../session-players/players/bassist.mjs';
import { createGrooveClock, createBandCues } from '../session-players/band-director.mjs';

export function score(tempo=114) {
  const spec=CHARTS['chicago-shuffle-A'];
  const chart=compileChart({...spec,tempo,seed:1968,sections:[spec.sections[1]]});
  const drums=composeDrumTrack(chart);
  const guitar=composeGuitarTrack(chart,drums,{cues:createGrooveClock(chart,drums)});
  const bass=composeBassTrack(chart,drums,{cues:createBandCues(chart,drums,guitar)});
  return {chart,drums,guitar,bass};
}
