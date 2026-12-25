// Studio takes: a model trained on records performs Interval's own charts, and only the takes that keep the chords survive.
//
//   node takes.mjs                       two tunes, start to finish. Add --hidden to hide the names
//   node takes.mjs list                  every tune that can be performed
//   node takes.mjs score <tune>          print the score and the words, without a server
//   node takes.mjs make <tune> [...]     --takes 3  --empty-chair  --seed 1
//   node takes.mjs check <file.wav> <tune>
//   node takes.mjs listen                rebuild the listening page
//
// Everything lands in ../out/studio-takes, which Git ignores.
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { library } from './chart.mjs';
import { read } from './dialect.mjs';
import { toScore } from './score.mjs';
import { styleLine } from './style.mjs';
import { follow, inWords, passMark } from './verify.mjs';
import { renderBand } from './band.mjs';
import { buildPage } from './listen.mjs';

export const out = fileURLToPath(new URL('../out/studio-takes/', import.meta.url));
const SERVER = process.env.YUE2 || 'http://127.0.0.1:8007';
// The two kinds of music the ACE-Step performances were judged on, on 22 December. Same question, different model.
export const FIRST = ['classic-rock', 'crimson-seven-prog'];

const save = (file, data) => writeFileSync(file, typeof data === 'string' || Buffer.isBuffer(data) ? data : JSON.stringify(data, null, 1) + '\n');
const load = file => JSON.parse(readFileSync(file, 'utf8'));

export function prepare(chart, theory, { emptyChair = false } = {}) {
  const s = toScore(chart, theory);
  const share = why => s.losses.filter(l => l.why === why).length / s.power.length;
  const style = styleLine(chart, { guitar: !emptyChair, power: s.power.filter(Boolean).length / s.power.length, colour: share('colour dropped') });
  return { ...s, style };
}

async function call(path, body) {
  let r;
  try {
    r = await fetch(SERVER + path, body && { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  } catch {
    throw Error(`Nothing is answering at ${SERVER}. In the yuey folder, run: yue2-server.exe --models-dir models`);
  }
  const reply = await r.json().catch(() => ({}));
  if (!r.ok || reply.success === false) throw Error(reply.error || `The server said ${r.status} to ${path}`);
  return reply;
}

/** Start a job and wait for it. Finished jobs are taken off the server at once, because it only keeps them for five minutes. */
async function job(path, body, say = () => {}) {
  const { session_id } = await call(path, body);
  for (let last = ''; ;) {
    const now = await call(`/poll_status/${session_id}?consume=1`);
    if (now.status === 'completed') return now;
    const line = `${now.stage || now.status} ${now.progress ?? 0}%`;
    if (line !== last) say(last = line);
    await sleep(+process.env.YUE2_POLL || 1500);
  }
}

export async function ready() {
  const h = await call('/health');
  if (!h.generation?.available || !h.transcription?.available) throw Error('The server is running without all its models. In the yuey folder, run: models.cmd --profile full');
  return h;
}

export async function makeTake(chart, theory, { seed, emptyChair, mark = passMark(), say }) {
  const s = prepare(chart, theory, { emptyChair });
  const request = { style: s.style, lyrics: '', abc: s.abc, instrumental: true, instrumental_method: 'rest', symbolic_mode: 'full', seed, audio_format: 'wav' };
  const made = await job('/generate', request, say);
  const wav = Buffer.from(made.audio_data, 'base64');
  const { result, transcript } = await listenBack(wav, s, say);
  return { wav, transcript, take: { tune: chart.id, seed: made.meta?.seed ?? seed, emptyChair: !!emptyChair, style: s.style, seconds: made.meta?.duration, encoding: made.meta?.encoding, ...result, mark, keep: result.agreement >= mark } };
}

export async function listenBack(wav, s, say) {
  const t = await job('/transcribe', { audio_data: wav.toString('base64'), mode: 'full' }, say);
  return { transcript: t.events, result: follow({ abc: s.abc, power: s.power, events: t.events.events, seconds: t.duration }) };
}

/** How well the transcriber hears this tune when every chord is known to be right. */
async function yardstick(chart, theory) {
  const dir = join(out, chart.id), file = join(dir, 'band.json');
  if (!existsSync(join(dir, 'band.wav'))) return undefined;
  if (!existsSync(file)) save(file, (await listenBack(readFileSync(join(dir, 'band.wav')), prepare(chart, theory))).result);
  return load(file).agreement;
}

async function make({ charts, theory }, ids, { takes = 3, seed = 1, emptyChair = false } = {}) {
  await ready();
  const tag = emptyChair ? 'empty-chair-' : 'take-';
  for (const id of ids) {
    const chart = find(charts, id), dir = join(out, chart.id);
    mkdirSync(dir, { recursive: true });
    save(join(dir, 'score.abc'), prepare(chart, theory, { emptyChair }).abc);
    console.log(`\n${chart.title}  ${chart.key.tonic} ${chart.key.mode}, ${chart.meter.n}/${chart.meter.d}, ${Math.round(chart.seconds)} s`);
    const best = await yardstick(chart, theory), mark = passMark(best);
    console.log(best == null ? `  A take has to get ${Math.round(mark * 100)}% of chord time right.` : `  The transcriber gets ${Math.round(best * 100)}% on today's band, which plays every chord as written. A take needs ${Math.round(mark * 100)}%.`);
    for (let n = 1; n <= takes; n++) {
      const file = join(dir, tag + n);
      if (existsSync(file + '.json')) { console.log(`  ${tag}${n}  ${inWords(load(file + '.json'))}  (already made)`); continue; }
      const began = Date.now();
      const say = line => process.stdout.isTTY && process.stdout.write(`\r  ${tag}${n}  ${line.padEnd(30)}`);
      const { wav, take, transcript } = await makeTake(chart, theory, { seed: seed + n - 1, emptyChair, mark, say });
      take.madeIn = Math.round((Date.now() - began) / 1000);
      save(file + '.wav', wav);
      save(file + '.heard.json', transcript);
      save(file + '.json', take);
      console.log(`${process.stdout.isTTY ? '\r' : ''}  ${tag}${n}  ${inWords(take)}  ${take.keep ? '' : '· REJECTED  '}(${take.madeIn} s)`);
    }
  }
}

async function band({ charts }, ids) {
  const missing = ids.map(id => find(charts, id).id).filter(id => !existsSync(join(out, id, 'band.wav')));
  if (!missing.length) return;
  console.log(`Rendering today's band on ${missing.length} ${missing.length === 1 ? 'tune' : 'tunes'}`);
  await renderBand(missing, (id, wav) => {
    mkdirSync(join(out, id), { recursive: true });
    save(join(out, id, 'band.wav'), wav);
    console.log('  ' + id);
  });
}

function find(charts, id) {
  const chart = charts.find(c => c.id === id) ?? charts.find(c => c.title.toLowerCase() === String(id).toLowerCase());
  if (!chart) throw Error(`No tune called ${id}. Try: node takes.mjs list`);
  return chart;
}

function page({ charts }, hidden) {
  const made = readdirSync(out, { withFileTypes: true }).filter(d => d.isDirectory() && existsSync(join(out, d.name, 'band.wav'))).map(d => d.name);
  const order = [...FIRST.filter(id => made.includes(id)), ...made.filter(id => !FIRST.includes(id))];
  const file = buildPage(out, order.map(id => find(charts, id)), { named: !hidden });
  console.log(file ? '\nListening page: ' + file : '\nNo take kept its chords, so there is nothing to compare yet.');
  return file;
}

const open = file => process.platform === 'win32' && spawn('cmd', ['/c', 'start', '', file], { detached: true, stdio: 'ignore' }).unref();

async function main([command = 'first', ...rest]) {
  const flag = name => { const i = rest.indexOf('--' + name); return i < 0 ? undefined : rest.splice(i, /^\d+$/.test(rest[i + 1] ?? '') ? 2 : 1)[1] ?? true; };
  const options = { takes: +(flag('takes') ?? 3), seed: +(flag('seed') ?? 1), emptyChair: !!flag('empty-chair'), hidden: !!flag('hidden') };
  const lib = await library();
  if (command === 'list') {
    for (const c of lib.charts) console.log(`${c.id.padEnd(30)} ${c.styleName.padEnd(24)} ${`${c.meter.n}/${c.meter.d}`.padEnd(6)} ${`${c.key.tonic} ${c.key.mode}`.padEnd(14)} ${Math.round(c.seconds)} s`);
  } else if (command === 'score') {
    const s = prepare(find(lib.charts, rest[0]), lib.theory, options);
    console.log(`${s.style}\n\n${s.abc}`);
    const count = why => s.losses.filter(l => l.why === why).length;
    console.log(`${s.power.length} chords. ${count('colour dropped')} lose a colour note. ${count('third guessed')} power chords are given a third. ${count('bass dropped')} lose their bass note.`);
  } else if (command === 'make') {
    await make(lib, rest, options);
  } else if (command === 'check') {
    await ready();
    const { result } = await listenBack(readFileSync(rest[0]), prepare(find(lib.charts, rest[1]), lib.theory, options));
    console.log(inWords(result));
  } else if (command === 'listen') {
    open(page(lib, options.hidden));
  } else if (command === 'first') {
    const h = await ready();
    console.log(`YuE2 server ${h.version} on ${h.device}`);
    await band(lib, FIRST);
    await make(lib, FIRST, options);
    const file = page(lib, options.hidden);
    if (file) open(file);
  } else throw Error(`Unknown command: ${command}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch(e => { console.error('\n' + e.message); process.exitCode = 1; });
}
