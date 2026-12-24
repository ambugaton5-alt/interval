#!/usr/bin/env node
/** release.json: what is deployed, in a form anyone can fetch and compare.
 *    node tools/release.mjs write <label>   # record label and SHA-256 hashes of built files
 *    node tools/release.mjs check           # CI: release.json matches files on disk (exit 1 if stale)
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FILES = [
  'index.html',
  'lenses.js',
  'practice.js',
  'partner.js',
  'play.js',
  'content.json',
  'lib2.js',
  'readtools.js',
  'sliderule.js',
  'band-v2.js',
  'fb.js',
  'compare.js',
  'chords.js',
];

const sha = (p) => crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, p))).digest('hex');
const now = () => Object.fromEntries(FILES.map((f) => [f, sha(f)]));
const outPath = path.join(ROOT, 'release.json');
const [cmd, label] = process.argv.slice(2);

if (cmd === 'write' && label) {
  const payload = { app: 'interval', release: label, sha256: now() };
  fs.writeFileSync(outPath, JSON.stringify(payload, null, 1) + '\n', 'utf8');
  console.log('release.json:', label);
} else if (cmd === 'check') {
  const have = JSON.parse(fs.readFileSync(outPath, 'utf8'));
  const want = now();
  const bad = FILES.filter((f) => have.sha256?.[f] !== want[f]);
  if (bad.length) {
    console.error(`release.json is stale for: ${bad.join(', ')} - run: node tools/release.mjs write <label>`);
    process.exit(1);
  }
  console.log('release.json matches:', have.release);
} else {
  console.log('Usage: node tools/release.mjs <write <label> | check>');
  process.exit(2);
}
