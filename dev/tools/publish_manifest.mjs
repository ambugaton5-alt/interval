// Positive publish allowlist for Interval.
// Usage:
//   node dev/tools/publish_manifest.mjs --check   # fail on missing allowlisted entry or unexpected root entry
//   node dev/tools/publish_manifest.mjs --build   # clean public/ and copy only allowlisted entries
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const PUBLIC_DIR = path.join(ROOT, 'public');

export const ALLOW_FILES = [
  'index.html',
  'sw.js',
  'manifest.webmanifest',
  'icon.svg',
  'release.json',
  'recording.html',
  'band.css',
  'band-catalogue.json',
  'band-response.js',
  'bandtext.json',
  'band-v2.js',
  'bassrigs.json',
  'chords.js',
  'circle.js',
  'co-composer.js',
  'compare.js',
  'content.json',
  'content-text.json',
  'facts.json',
  'fb.js',
  'fb-calliper.js',
  'fb-export.js',
  'fb-ribbon.js',
  'feel.js',
  'feel.json',
  'folio.css',
  'folio-lit.js',
  'folio-studio.js',
  'gesture.js',
  'groove.js',
  'haptics.js',
  'jam.css',
  'lab.js',
  'lenses.js',
  'lib2.js',
  'licks.json',
  'listen-worklet.js',
  'moments.js',
  'music-brain.js',
  'partner.js',
  'plain.css',
  'play.js',
  'practice.css',
  'practice.js',
  'practice-session.js',
  'caged.js',
  'pulse.js',
  'readtools.js',
  'rhythm.js',
  'rig-ui.js',
  'room.css',
  'sliderule.js',
  'stand.js',
  'stretch.js',
  'studio.css',
  'studio-export.js',
  'studio.js',
  'studio-room.js',
  'synth.js',
  'terms.js',
  'terms.json',
  'tess.js',
  'tour.js',
  'track-browser.js',
  'tracks-v2.json',
  'tuner.js',
  'turns.json',
];

export const ALLOW_DIRS = ['fonts', 'inst', 'kits', 'optics', 'paper', 'rig', 'rooms'];

// Known non-public root entries kept out of deploy (must also appear in .assetsignore).
export const NON_PUBLIC = new Set([
  '.assetsignore',
  '.claude',
  '.codex-attachments',
  '.git',
  '.github',
  '.gitignore',
  '.mcp.json',
  'AGENTS.md',
  'CLAUDE.md',
  'Interval.exe',
  'README.md',
  'dev',
  'public',
  'tools',
]);

const mode = process.argv[2] || '--check';
const allowSet = new Set([...ALLOW_FILES, ...ALLOW_DIRS]);

const missing = [];
for (const f of ALLOW_FILES) {
  if (!fs.existsSync(path.join(ROOT, f))) missing.push(f);
}
for (const d of ALLOW_DIRS) {
  if (!fs.existsSync(path.join(ROOT, d))) missing.push(d + '/');
}

const unexpected = [];
for (const entry of fs.readdirSync(ROOT)) {
  if (!allowSet.has(entry) && !NON_PUBLIC.has(entry)) {
    unexpected.push(entry);
  }
}

if (missing.length || unexpected.length) {
  if (missing.length) console.error('publish_manifest: MISSING allowlisted entries:', missing.join(', '));
  if (unexpected.length) console.error('publish_manifest: UNEXPECTED root entries (classify in allowlist or NON_PUBLIC):', unexpected.join(', '));
  process.exit(1);
}

if (mode === '--check') {
  console.log(`publish_manifest: PASS (${ALLOW_FILES.length} files, ${ALLOW_DIRS.length} asset dirs, 0 unexpected)`);
  process.exit(0);
}

if (mode === '--build') {
  fs.rmSync(PUBLIC_DIR, { recursive: true, force: true });
  fs.mkdirSync(PUBLIC_DIR, { recursive: true });
  for (const f of ALLOW_FILES) {
    fs.copyFileSync(path.join(ROOT, f), path.join(PUBLIC_DIR, f));
  }
  for (const d of ALLOW_DIRS) {
    fs.cpSync(path.join(ROOT, d), path.join(PUBLIC_DIR, d), { recursive: true });
  }
  console.log(`publish_manifest: BUILT public/ (${ALLOW_FILES.length} root files + ${ALLOW_DIRS.length} asset dirs)`);
  process.exit(0);
}

console.error('Usage: node dev/tools/publish_manifest.mjs [--check|--build]');
process.exit(2);
