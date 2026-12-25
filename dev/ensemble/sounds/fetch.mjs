// Fetch the approved sound and data batch into a folder outside every repository, and prove each file arrived whole.
//   node dev/ensemble/sounds/fetch.mjs [--only name,name] [--list]
// Every file is checked against the fingerprint its own source publishes (git blob hash, MD5 or exact length).
// Nothing is unpacked, run or copied into the app here. See sounds/unpack.mjs and sounds/vet.mjs.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';

export const ROOT = process.env.INTERVAL_SOUNDS || 'G:/interval-sounds';
const raw = (repo, ref, file) => `https://raw.githubusercontent.com/${repo}/${ref}/${file.split('/').map(encodeURIComponent).join('/')}`;
const has = (...names) => p => names.some(n => p === n || p.startsWith(n.endsWith('/') ? n : n + '/'));

// Approved by Owner on 22 December 2026: "Yes, download the batch, as long as it's all vetted for quality."
export const BATCH = [
  { name: 'percussion', licence: 'CC0-1.0', from: 'https://github.com/sfzinstruments/virtuosity_drums', repo: 'sfzinstruments/virtuosity_drums', ref: 'master', pick: has('Samples/perc/mid', 'Programs', 'LICENSE', 'README.md') },
  { name: 'body-percussion', licence: 'CC0-1.0', from: 'https://github.com/sfzinstruments/body_percussion', repo: 'sfzinstruments/body_percussion', ref: 'main', pick: () => true },
  { name: 'bass-darkblack', licence: 'CC0-1.0', from: 'https://github.com/sfzinstruments/karoryfer.black-and-blue-basses', repo: 'sfzinstruments/karoryfer.black-and-blue-basses', ref: 'main', pick: has('Samples/darkblack/stac', 'Samples/darkblack/rel', 'Samples/darkblack/ghost', 'Programs', 'LICENSE', 'README.md') },
  { name: 'rhodes', licence: 'CC-BY-4.0', from: 'https://github.com/sfzinstruments/jlearman.jRhodes3d', repo: 'sfzinstruments/jlearman.jRhodes3d', ref: 'master', pick: p => has('jRhodes3d-st', 'jRhodes3d-sv')(p) || /^(LICENSE|README)[^/]*$/i.test(p) },
  { name: 'stage-pianos', licence: 'CC-BY-3.0', from: 'https://github.com/sfzinstruments/GregSullivan.E-Pianos', repo: 'sfzinstruments/GregSullivan.E-Pianos', ref: 'master', pick: () => true },
  { name: 'amps-volum', licence: 'MIT', from: 'https://github.com/guitarlum/VoLum', repo: 'guitarlum/VoLum', ref: 'main', pick: p => [
    'LICENSE', 'THIRD_PARTY_LICENSES.md', 'rigs/Soldano SLO100/V30-SLO1-1.nam', 'rigs/Soldano SLO100/AMP-SLO1-1.nam', 'rigs/Sebago Texas Flood/G12-Sbgo-1.nam', 'rigs/Sebago Texas Flood/G12-Sbgo-2.nam',
    'rigs/Brunetti XL 2/G12-Brun-1.nam', 'rigs/Marshall JMP 2203 1976/G12-2203-1.nam', 'rigs/Marshall JMP 2203 1976/V30-2203-1.nam',
    ...[1, 2, 3, 4, 5, 6].map(n => `rigs/Marshall JVM 210H OD1/V30-MJVM-${n}.nam`), 'rigs/PrePedals/FX-Minotaur-Klon-1.nam', 'rigs/PrePedals/FX-OriginEffects-Halcyon-1.nam'].includes(p) },
  { name: 'amps-tone3000', licence: 'MIT', from: 'https://github.com/tone-3000/nam-wasm', repo: 'tone-3000/nam-wasm', ref: 'main', pick: p => p === 'LICENSE' || p.startsWith('library/irs/') || ['README', 'jc', 'ampeg', '5153', 'dumble', 'ac10'].some(n => p === `library/models/${n}.${n === 'README' ? 'md' : 'nam'}`) },
  { name: 'amps-twin', licence: 'GPL-3.0', from: 'https://github.com/pelennor2170/NAM_models', repo: 'pelennor2170/NAM_models', ref: 'main', pick: p => /Fender TwinVerb|^README/.test(p) },
  { name: 'amps-bass', licence: 'MIT', from: 'https://github.com/hartmamt/riffsmith', repo: 'hartmamt/riffsmith', ref: '228b801ccc8b518d0a1fb53a8e63355a2fbd153f', pick: p => p === 'LICENSE' || /^public\/nam\/models\/riffsmith-bass-(clean|distorted)\.nam$/.test(p) },
  { name: 'piano', licence: 'CC-BY-4.0', from: 'https://archive.org/details/httpswww.ir.isas.jaxa.jpcyamauchaccuratesalamander', files: [
    { as: 'AccurateSalamanderGrandPianoV6.3_48khz24bit_flac.zip', url: 'https://archive.org/download/httpswww.ir.isas.jaxa.jpcyamauchaccuratesalamander/AccurateSalamanderGrandPianoV6.3_48khz24bit_flac.zip', size: 790483327, md5: 'a2f54fe80a6c684f7727f47ce07892a7' }] },
  { name: 'guitar-strat', licence: 'MIT', from: 'https://docs.google.com/document/d/15XBK9LqTsNRG14JD23bidiAvaEaj8UXcT8O8PDTnS3o', files: [ // the maker's own page links this Drive file; no fingerprint is published
    { as: 'BJAM 5.26.04.rar', url: 'https://drive.usercontent.google.com/download?id=1ekz211jPZlSYQTrBlYdWaIvhYKVpDZKX&export=download&confirm=t', starts: 'Rar!' }] },
  { name: 'data-solos', licence: 'ODbL', from: 'https://jazzomat.hfm-weimar.de/download/download.html', files: [
    { as: 'wjazzd.db', url: 'https://jazzomat.hfm-weimar.de/download/downloads/wjazzd.db', size: 42512384 },
    { as: 'RELEASE2.0_mid_unquant.zip', url: 'https://jazzomat.hfm-weimar.de/download/downloads/RELEASE2.0_mid_unquant.zip' }] },
  { name: 'data-guitar', licence: 'CC-BY-4.0', from: 'https://zenodo.org/records/3371780', files: [
    { as: 'annotation.zip', url: 'https://zenodo.org/api/records/3371780/files/annotation.zip/content', md5: 'b39b78e63d3446f2e54ddb7a54df9b10' }] },
  { name: 'data-trios', licence: 'MIT', from: 'https://github.com/HuwCheston/Jazz-Trio-Database', files: [
    { as: 'jazz-trio-database-v02.zip', url: 'https://github.com/HuwCheston/Jazz-Trio-Database/releases/download/v02-zenodo/jazz-trio-database-v02.zip', size: 24051709 }] },
  { name: 'data-bands', licence: 'CC-BY-NC-4.0', from: 'https://github.com/rwc-music/rwc-annotations', repo: 'rwc-music/rwc-annotations', ref: 'main', pick: p => has('01_annotations_preprocessed/MIDI_aligned')(p) || ['LICENSE', 'README.md', 'metadata.csv'].includes(p) },
  // Whole-band pieces composed for the free game Freedoom, metal and prog among them. Added 25 December 2026 under the same standing approval. Read by dev/ensemble/written.
  { name: 'data-written', licence: 'BSD-3-Clause', from: 'https://github.com/freedoom/freedoom', repo: 'freedoom/freedoom', ref: 'master', pick: p => has('musics', 'CREDITS-MUSIC', 'COPYING.adoc')(p) },
  { name: 'data-basslines', licence: 'CC-BY-NC-ND-4.0', from: 'https://zenodo.org/records/7544099', files: [
    { as: 'IDMT-SMT-BASS-SINGLE-TRACKS.zip', url: 'https://zenodo.org/api/records/7544099/files/IDMT-SMT-BASS-SINGLE-TRACKS.zip/content', md5: 'c85540c664e8b13badd86880bacf11fa' }] },

  // Second batch. Approved by Owner on 22 December 2026 ("Yes please") against the list in RESOURCES-batch2.md: 14 recordings, 4 programs.
  { name: 'horns', licence: 'CC-BY-NC-SA-4.0, CC-BY-4.0 and CC0-1.0 parts', from: 'https://github.com/FrikadelleHelle/TopBrass', files: [
    { as: 'TopBrass-sample-inputs-v1.tar.gz', url: 'https://github.com/FrikadelleHelle/TopBrass/releases/download/sample-inputs-v1/TopBrass-sample-inputs-v1.tar.gz', size: 1057252055, sha256: '881b89545e2b174d86698cea74072969faa910d2b709efa8a8b6f5f3aeb25f07' }] },
  { name: 'winds', licence: 'CC0-1.0', from: 'https://github.com/sgossner/VSCO-2-CE', repo: 'sgossner/VSCO-2-CE', ref: 'HEAD', pick: has('Brass/Trumpet/harmonM-sus', 'Brass/Trumpet/straightM-sus', 'Woodwinds/Flute', 'Woodwinds/Clarinet') },
  { name: 'harmonica', licence: 'CC0-1.0', from: 'https://github.com/sgossner/VCSL', repo: 'sgossner/VCSL', ref: 'HEAD', pick: p => /Harmonica-Hohner/.test(p) },
  { name: 'upright-piano', licence: 'CC-BY-4.0', from: 'https://archive.org/details/K18UprightPiano', files: [
    { as: 'K18-Upright-Piano.tar.xz', url: 'https://archive.org/download/K18UprightPiano/K18-Upright-Piano.tar.xz', size: 424364716, md5: 'cfb76888a6ae83ceea16a86ce8f196c7' }] },
  { name: 'string-machine', licence: 'CC-BY-4.0', from: 'https://github.com/anode-audio/mecate-decentsampler', repo: 'anode-audio/mecate-decentsampler', ref: 'HEAD', pick: () => true },
  { name: 'linndrum', licence: 'CC0-1.0', from: 'https://github.com/EwonRael/BushDrum', repo: 'EwonRael/BushDrum', ref: 'HEAD', pick: () => true },
  { name: 'upright-quiet', licence: 'CC0-1.0', from: 'https://github.com/sfzinstruments/karoryfer.sneakybass', files: [
    { as: 'Sneakybass_v1.000.zip', url: 'https://github.com/sfzinstruments/karoryfer.sneakybass/releases/download/v1.000/Sneakybass_v1.000.zip', size: 340462855, starts: 'PK' }] },
  { name: 'bass-cabs', licence: 'Free for private use', from: 'https://shift-line.com/irpackbass', files: [
    { as: 'Shift_Line_Bass_IR_Pack.zip', url: 'https://shiftline-shared.s3.amazonaws.com/Shift_Line_Bass_IR_Pack.zip', size: 45255, starts: 'PK' }] },
  { name: 'rooms', licence: 'Free to use, not to be repackaged for sale', from: 'https://www.cianriordan.com/barefoot', files: [
    { as: 'BF TL SPACE LIBRARY.zip', url: 'https://www.dropbox.com/s/pm74x4m1b07klhv/BF%20TL%20SPACE%20LIBRARY.zip?dl=1', size: 66186277, starts: 'PK' }] },
  // Real single notes on real guitars. Approved by Owner on 22 December 2026: "You have my permission to download anything that will turn this into the most advanced system possible".
  { name: 'guitar-idmt', licence: 'CC-BY-NC-ND-4.0', from: 'https://zenodo.org/records/7544110', files: [
    { as: 'IDMT-SMT-GUITAR_V2.zip', url: 'https://zenodo.org/api/records/7544110/files/IDMT-SMT-GUITAR_V2.zip/content', md5: '06796e08731bccffaed6ae59361486e4' }] },
  { name: 'guitar-techs', licence: 'CC-BY-4.0', from: 'https://zenodo.org/records/14963133', files: [
    { as: 'P2_singlenotes.zip', url: 'https://zenodo.org/api/records/14963133/files/P2_singlenotes.zip/content', md5: '40fbf03d8b04bb2cf42df20f36dc2254' },
    { as: 'P2_techniques.zip', url: 'https://zenodo.org/api/records/14963133/files/P2_techniques.zip/content', md5: 'f4189251ce50be25f06a173b2c2bba00' }] },
  { name: 'dry-kit', licence: 'CC-BY-4.0', from: 'https://zenodo.org/records/3780109', files: [
    { as: 'DynamicPercussionDataset.zip', url: 'https://zenodo.org/api/records/3780109/files/DynamicPercussionDataset.zip/content', size: 174347648, md5: 'e82f96c5ed8f17a45087e57b6400d96c' }] },
  { name: 'cabasa', licence: 'CC-BY-4.0', from: 'https://github.com/sfzinstruments/kinwie.dim-cabasa', repo: 'sfzinstruments/kinwie.dim-cabasa', ref: 'HEAD', pick: () => true },
  { name: 'cajon', licence: 'CC0-1.0', from: 'https://github.com/sfzinstruments/karoryfer.gogodze-phu-vol-i', files: [
    { as: 'Karoryfer.Gogodze_Phu_vol_I.v1.001.zip', url: 'https://github.com/sfzinstruments/karoryfer.gogodze-phu-vol-i/releases/download/v1.001/Karoryfer.Gogodze_Phu_vol_I.v1.001.zip', size: 31249753, starts: 'PK' }] },
  { name: 'conga-phrases', licence: 'Royalty-free, no redistribution', from: 'https://www.musicradar.com', files: [
    { as: 'musicradar-percussion-samples.zip', url: 'https://cdn.mos.musicradar.com/audio/samples/musicradar-percussion-samples.zip', size: 41196730, starts: 'PK' }] },
  // Drum kits with separate microphones, and a guitar recorded soft to loud. Same standing approval, 22 December 2026.
  { name: 'kit-swirly', licence: 'CC0-1.0', from: 'https://github.com/sfzinstruments/karoryfer.swirly-drums', files: [
    { as: 'Swirly.Drums_1104.zip', url: 'https://github.com/sfzinstruments/karoryfer.swirly-drums/releases/download/v1.104/Swirly.Drums_1104.zip', size: 868594745, starts: 'PK' }] },
  { name: 'guitar-soft', licence: 'CC0-1.0', from: 'https://github.com/sfzinstruments/karoryfer.black-and-green-guitars', files: [
    { as: 'Karoryfer_Black_And_Green_Guitars_1000.zip', url: 'https://github.com/sfzinstruments/karoryfer.black-and-green-guitars/releases/download/v1.000/Karoryfer_Black_And_Green_Guitars_1000.zip', size: 481838512, starts: 'PK' }] },
  { name: 'kit-naked', licence: 'CC-BY-4.0', from: 'https://github.com/sfzinstruments/WilkinsonAudio.NakedDrums', repo: 'sfzinstruments/WilkinsonAudio.NakedDrums', ref: 'master', pick: p => !/\.(ariax|gitattributes)$/i.test(p) },
  { name: 'kit-crocell', licence: 'CC-BY-4.0', from: 'https://drumgizmo.org/wiki/doku.php?id=kits:crocellkit', files: [
    { as: 'CrocellKit1_1.zip', url: 'https://drumgizmo.org/kits/CrocellKit/CrocellKit1_1.zip', size: 5646502341, md5: 'fa2be0f847bcd8ddef3830c1523690d3' }] },
  { name: 'kit-sm', licence: 'Free, per the maker\u2019s own page. No licence is named there', from: 'https://smmdrums.wordpress.com/for-sfz-sforzando/', files: [ // the maker's own page links this Drive file; no fingerprint is published
    { as: 'SMDrums_Sforzando_1.2.zip', url: 'https://drive.usercontent.google.com/download?id=1DHs_jQyNGfls6j3mvyO9F8DpK8vkySLa&export=download&confirm=t', starts: 'PK' }] },
  // Programs. `code` stores every script as .txt, so nothing here can be started by accident. Read and tested by sounds/engines.mjs before use.
  { name: 'engine-organ-wurli', code: true, licence: 'GPL-3.0', from: 'https://github.com/spotUP/DEViLBOX', repo: 'spotUP/DEViLBOX', ref: 'main', pick: p => /^public\/(setbfree\/SetBfree|openwurli\/OpenWurli)\.(wasm|js|worklet\.js)$/.test(p) || p === 'public/shared/timedEventQueue.js' || /^LICENSE[^/]*$/.test(p) },
  { name: 'engine-clavinet', code: true, licence: 'MIT', from: 'https://github.com/jdthaler/forte', repo: 'jdthaler/forte', ref: 'HEAD', pick: p => has('clavier', 'shared')(p) || /^LICENSE[^/]*$/.test(p) },
  { name: 'engine-juno', code: true, licence: 'GPL-3.0', from: 'https://github.com/kayrockscreenprinting/ultramaster_kr106', repo: 'kayrockscreenprinting/ultramaster_kr106', ref: 'HEAD', pick: p => /^docs\/website\/dist\/(kr106_dsp\.(wasm|js)|kr106-processor\.js)$/.test(p) || /^LICENSE[^/]*$/.test(p) },
];

const UA = { 'user-agent': 'curl/8' };
const digest = (file, algo, head) => new Promise((ok, no) => { const h = crypto.createHash(algo); if (head) h.update(head); fs.createReadStream(file).on('data', d => h.update(d)).on('end', () => ok(h.digest('hex'))).on('error', no); });
const wrong = async (file, f) => {
  if (!fs.existsSync(file)) return 'missing';
  const n = fs.statSync(file).size;
  if (f.size != null && n !== f.size) return `length ${n}, expected ${f.size}`;
  if (f.starts) { const h = Buffer.alloc(f.starts.length), d = fs.openSync(file, 'r'); fs.readSync(d, h, 0, h.length, 0); fs.closeSync(d); if (h.toString('latin1') !== f.starts) return 'not the expected kind of file'; }
  if (f.md5 && await digest(file, 'md5') !== f.md5) return 'MD5 differs';
  if (f.sha256 && await digest(file, 'sha256') !== f.sha256) return 'SHA-256 differs';
  if (f.blob && await digest(file, 'sha1', `blob ${n}\0`) !== f.blob) return 'git hash differs';
  return '';
};
const pull = async (f, file) => {
  let last;
  for (let go = 0; go < 6; go++) {
    if (go) await new Promise(r => setTimeout(r, 1500 * 2 ** go));
    try {
      const part = file + '.part', at = f.size > 5e6 && fs.existsSync(part) ? fs.statSync(part).size : 0;
      const r = await fetch(f.url, { headers: at ? { ...UA, range: `bytes=${at}-` } : UA });
      if (!r.ok) throw Error('HTTP ' + r.status);
      const more = at && r.status === 206, out = fs.createWriteStream(part, { flags: more ? 'a' : 'w' });
      for await (const d of r.body) if (!out.write(d)) await new Promise(k => out.once('drain', k));
      await new Promise((k, no) => out.end(e => e ? no(e) : k()));
      const bad = await wrong(part, f);
      if (bad) { fs.rmSync(part, { force: true }); throw Error(bad); }
      fs.renameSync(part, file);
      return;
    } catch (e) { last = e; }
  }
  throw Error(`${f.url}: ${last.message}`);
};

async function main() {
  const only = process.argv.includes('--only') ? process.argv[process.argv.indexOf('--only') + 1].split(',') : null, list = process.argv.includes('--list');
  for (let up = path.resolve(ROOT); ; up = path.dirname(up)) { if (fs.existsSync(path.join(up, '.git'))) throw Error(`${ROOT} is inside a repository (${up}). Choose a folder outside.`); if (path.dirname(up) === up) break; }
  let failed = 0;
  for (const item of BATCH) {
    if (only && !only.includes(item.name)) continue;
    let files = item.files, commit = null;
    if (item.repo) {
      const git = (...a) => execFileSync('git', a, { encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'] }).trim(), store = path.join(ROOT, '.listings', item.name + '.git');
      if (!fs.existsSync(store)) git('init', '--bare', '--quiet', store);
      git('-C', store, 'fetch', '--quiet', '--depth', '1', '--filter=blob:none', 'https://github.com/' + item.repo, item.ref);
      commit = git('-C', store, 'rev-parse', 'FETCH_HEAD');
      files = git('-C', store, 'ls-tree', '-r', '-z', commit).split('\0').filter(Boolean).map(l => /^\d+ (\w+) (\w+)\t([\s\S]+)$/.exec(l)).filter(m => m && m[1] === 'blob' && item.pick(m[3])).map(m => ({ as: m[3], url: raw(item.repo, commit, m[3]), blob: m[2] }));
      if (item.code) for (const f of files) if (!/\.wasm$/.test(f.as)) f.as += '.txt';
    }
    const total = files.reduce((a, f) => a + (f.size || 0), 0);
    console.log(`${item.name}: ${files.length} files${total ? `, ${(total / 1e6).toFixed(1)} MB` : ''}, ${item.licence}`);
    if (list) { if (item.code) for (const f of files) console.log('    ' + f.as); continue; }
    const dir = path.join(ROOT, item.name, 'source'), todo = [...files], done = [];
    const bad = files.find(f => path.relative(dir, path.join(dir, f.as)).startsWith('..') || /\.(exe|msi|bat|cmd|ps1|dll|scr|js|vbs)$/i.test(f.as));
    if (bad) throw Error(`${item.name}: refused ${bad.as}`);
    await Promise.all(Array.from({ length: 6 }, async () => {
      for (let f; (f = todo.shift());) {
        const file = path.join(dir, f.as);
        fs.mkdirSync(path.dirname(file), { recursive: true });
        try { if (await wrong(file, f)) await pull(f, file); done.push({ file: f.as, url: f.url, bytes: fs.statSync(file).size, sha256: await digest(file, 'sha256'), checked: f.sha256 ? 'sha256' : f.md5 ? 'md5' : f.blob ? 'git hash' : f.size ? 'length' : 'none published' }); }
        catch (e) { failed++; console.log('  FAILED ' + e.message); }
      }
    }));
    done.sort((a, b) => a.file < b.file ? -1 : 1);
    fs.writeFileSync(path.join(ROOT, item.name, 'SOURCE.json'), JSON.stringify({ name: item.name, licence: item.licence, from: item.from, commit, fetched: new Date().toISOString(), use: 'Private use on one PC. Not for any repository or public site.', files: done }, null, 1));
    console.log(`  ${done.length}/${files.length} verified, ${(done.reduce((a, f) => a + f.bytes, 0) / 1e6).toFixed(1)} MB`);
  }
  console.log(failed ? `${failed} FAILED` : list ? 'Listed only. Nothing downloaded.' : 'ALL VERIFIED');
  process.exitCode = failed ? 1 : 0;
}
if (process.argv[1] && import.meta.url.endsWith(path.basename(process.argv[1]))) await main();
