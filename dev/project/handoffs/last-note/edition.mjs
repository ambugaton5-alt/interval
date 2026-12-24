// Build the single-file listening copy from the same Markdown as the Library.
// Run from Interval with node dev/project/handoffs/last-note/edition.mjs [ffmpeg executable].
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {parseExampleMarkdown, parseReadingMarkdown} from '../../../corpus/markdown.mjs';
import assert from 'node:assert/strict';

const local = name => new URL(name, import.meta.url);
const read = path => fs.readFileSync(path, 'utf8');
const {reading} = parseReadingMarkdown(read(local('readings/LX-LASTNOTE.md')));
const examples = reading.blocks.filter(b => b.t === 'figure').map(({example}) =>
  parseExampleMarkdown(read(local('examples/' + example + '.md'))).example);
const byID = Object.fromEntries(examples.map(e => [e.id, e.variants]));
const open = [64,59,55,50,45,40];
const pitches = new Set();
for (const {variants} of examples) for (const v of variants) {
  const ends = new Map();
  for (const {midi, contact:{string,fret}, at, length} of v.score) {
    assert.equal(open[string-1]+fret, midi);
    assert(at >= (ends.get(string) || 0) - .0001, v.label + ' overlaps string ' + string);
    assert(length > 0 && length <= 3.1);
    ends.set(string, at+length);
    pitches.add(string + '-' + fret);
  }
}
for (const b of reading.blocks.filter(b => b.tool === 'chords')) {
  for (const grip of b.chords.split(',')) {
    const frets = grip.split(':')[1].split('/')[0];
    assert.equal(frets.length, 6);
    [...frets].forEach((f,i) => { if (f !== 'x') pitches.add((6-i)+'-'+f); });
  }
}

// Last G and F sharp change length or placement, but the band never changes time.
const [first, second, voice] = byID['last-takes'].map(v => v.score);
const support = notes => notes.filter(n => n.contact.string !== 1);
assert.deepEqual(support(first),support(second));
assert.deepEqual(support(second),support(voice));
assert.equal(first.at(-1).midi,66);
assert.equal(second.at(-1).midi,66);
assert.equal(first.at(-1).at,3.036);
assert.equal(second.at(-1).at,3.75);
assert(!voice.some(n => n.midi === 66));
const [major, minor] = byID['last-fork'].map(v => v.score);
assert.deepEqual(major.slice(0,-1),minor.slice(0,-1));
assert.deepEqual([major.at(-1).midi,minor.at(-1).midi],[66,65]);
const [full, part] = byID['last-verse'].map(v => v.score);
assert.deepEqual(full.filter(n => ![3,5,11,14].includes(n.at/.75)),part);
assert.deepEqual(full.filter(n => [3,5,11,14].includes(n.at/.75)).map(n => n.midi),[62,61,67,66]);

// Extract only the notes this lesson plays. Keep the exact string, fret and tuning
// correction of each recording. One encoded mono stream also works offline.
const inst = JSON.parse(read('inst/acoustic-hd.json'));
const slot = 3.5, zones = {}, chunks = [];
const ffmpeg = args => execFileSync(process.argv[2] || 'ffmpeg',
  ['-v','error', ...args], {windowsHide:true, maxBuffer: 60000000});
function samples() {
  for (const key of [...pitches].sort()) {
    const [s,f] = key.split('-').map(Number);
    const z = inst.zones.find(z => z.str === 6-s && z.root === open[s-1]+f && z.vlo <= .65 && z.vhi > .65);
    assert(z, key);
    const input = 'inst/'+inst.parts[z.part].file;
    const slotFrames = inst.sr*slot;
    const raw = ffmpeg(['-i',input,'-af','atrim=start_sample='+z.start+':end_sample='+(z.start+slotFrames),
      '-f','f32le','-ac','1','-']);
    assert.equal(raw.length,slotFrames*4);
    const pcm = new Float32Array(raw.buffer,raw.byteOffset,slotFrames);
    // Balance the sustained part of the note but leave the attack intact.
    let energy = 0, peak = 0;
    for(let i=0; i<pcm.length; i++) {
      if(i<inst.sr*.28) energy += pcm[i]*pcm[i];
      peak = Math.max(peak, Math.abs(pcm[i]));
      pcm[i] *= Math.min(1, i/32, (slotFrames-i)/3000);
    }
    const rms = Math.sqrt(energy/(inst.sr*.28));
    assert(rms > .001, 'Silent recording '+key);
    zones[key] = {at:slot*chunks.length, cents:z.tune, gain:Math.min(.28/peak, .052/rms)};
    chunks.push(raw);
  }
  const args = ['-v','error','-f','f32le','-ar',String(inst.sr),'-ac','1','-i','pipe:0','-b:a','144k','-f','mp3','pipe:1'];
  const encoded = execFileSync(process.argv[2] || 'ffmpeg',args,{windowsHide:true,input:Buffer.concat(chunks),maxBuffer:4000000});
  return {audio:encoded.toString('base64'), zones, origin:inst.source};
}

const template = read(local('player.html.in'));
const data = {reading, byID, ...samples()};
const fonts = ['newsreader-normal','newsreader-italic','instrument-normal','accidentals-normal'].map((id,i) => {
  const file = fs.readdirSync('fonts').find(f => f.startsWith('folio-'+id+'-'));
  const name = ['Newsreader','Newsreader','Instrument Sans','Signs'][i];
  return '@font-face{font-family:"'+name+'";font-style:'+(i===1?'italic':'normal')+';font-weight:'+
    (i===3?'400':'200 800')+';src:url(data:font/woff2;base64,'+fs.readFileSync('fonts/'+file).toString('base64')+') format("woff2")}';
});
const out = template.replace('/*fonts*/',()=>fonts.join('\n'))
  .replace('<!--licenses-->',()=> '<!--\n'+read('fonts/FOLIO-LICENSES.txt').replaceAll('--','–')+'\n-->')
  .replace('/*lesson*/',()=>JSON.stringify(data).replaceAll('<','\\u003c'))
  .replaceAll('@@title',reading.title);
const target = local('Last-note.html');
fs.writeFileSync(target,out);
console.log(fileURLToPath(target),Object.keys(zones).length,'recordings,',out.length,'characters');
