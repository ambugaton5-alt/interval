// Today's band against the two best takes of each tune. The page itself belongs to ../compare.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { hear, writePage } from '../compare/compare.mjs';

export function buildPage(out, charts, options) {
  const rounds = [];
  for (const chart of charts) {
    const dir = join(out, chart.id);
    const takes = readdirSync(dir).filter(f => /^take-\d+\.json$/.test(f)).map(f => ({ file: f.replace('.json', ''), ...JSON.parse(readFileSync(join(dir, f), 'utf8')) }))
      .filter(t => t.keep).sort((a, b) => b.agreement - a.agreement).slice(0, 2);
    if (!takes.length || !existsSync(join(dir, 'band.wav'))) continue;
    const bar = chart.seconds / takes[0].bars.length;
    const versions = [
      { who: "Today's band", file: 'band', at: takes[0].bars.map((_, k) => +(k * bar).toFixed(3)) },
      ...takes.map(t => ({ who: `Studio take ${t.file.replace('take-', '')}`, file: t.file, at: t.bars.map(b => b.at), note: `${Math.round(t.agreement * 100)}% of chord time right` })),
    ].map(({ file, ...v }) => ({ ...v, src: `${chart.id}/${file}.wav`, ...hear(join(dir, file + '.wav')) }));
    rounds.push({ title: chart.title, about: `${chart.styleName} · ${chart.key.tonic} ${chart.key.mode} · ${chart.meter.n}/${chart.meter.d} · ${Math.round(chart.bpm)} BPM`, sections: takes[0].bars.map(b => b.section), versions });
  }
  return rounds.length ? writePage(join(out, 'listen.html'), rounds, options) : null;
}
