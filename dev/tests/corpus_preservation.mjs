import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import test from 'node:test';
import { buildStagedCorpus, getItemAsMarkdown, stageMarkdownItem } from '../corpus/store.mjs';
import { ROOT } from '../corpus/theory.mjs';

const layer = 'dev/content/layers/corpus.json';
const read = file => fs.readFileSync(file, 'utf8');

function fixture(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'interval-corpus-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const copy = (from, to = from) =>
    fs.cpSync(path.join(ROOT, from), path.join(root, to), { recursive: true });
  for (const file of ['dev/content', 'dev/src', 'dev/tools/build_node.mjs', 'partner.js', 'readtools.js', 'content.json', 'content-text.json']) copy(file);
  for (const file of fs.readdirSync(path.join(ROOT, 'dev/corpus')))
    if (file.endsWith('.mjs')) copy('dev/corpus/' + file);
  const file = path.join(root, layer);
  const build = options => buildStagedCorpus({ root, runAppBuild: false, ...options });
  return { root, file, build, copy };
}

test('empty staging never rewrites or unlinks the layer', t => {
  const { file, build } = fixture(t);
  const before = fs.statSync(file);
  assert.equal(build().ok, true);
  assert.equal(fs.statSync(file).mtimeMs, before.mtimeMs);
  assert.ok(read(file) === read(path.join(ROOT, layer)));
});

test('a partial lesson edit is idempotent and preserves patches, paths and other lessons', t => {
  const { root, file, build } = fixture(t);
  const original = JSON.parse(read(file));
  const lesson = getItemAsMarkdown('reading', 'u13', root).markdown;
  stageMarkdownItem(lesson + '\nPlay it once more.\n', { root });
  const result = build();
  assert.ok(result.ok, result.errors.join('\n'));
  const updated = read(file);
  const next = JSON.parse(updated);
  assert.equal(next.patches?.length, original.patches.length);
  assert.deepEqual(next.patches, original.patches);
  assert.deepEqual(next.collections, original.collections);
  assert.deepEqual(next.readings.map(x => x.id), original.readings.map(x => x.id));
  assert.deepEqual(next.readings.filter(x => x.id !== 'u13'), original.readings.filter(x => x.id !== 'u13'));
  assert.match(next.readings.find(x => x.id === 'u13').blocks.at(-1).html, /once more/);
  assert.equal(build().layerWritten, false);
  assert.ok(read(file) === updated);
});

test('a shrinking path is refused before writing, including in preview', t => {
  const { root, file, build } = fixture(t);
  stageMarkdownItem('---\ndomain: collection\nid: uke-path\ntitle: Ukulele\nkind: path\nitems: [u00]\n---\n', { root });
  for (const dryRun of [true, false]) {
    const result = build({ dryRun });
    assert.equal(result.ok, false);
    assert.match(result.errors.join(' '), /uke-path/);
    assert.ok(read(file) === read(path.join(ROOT, layer)));
  }
});

test('a reproducible build with broken live copy fails check even with empty staging', t => {
  const { root, copy, file } = fixture(t);
  for (const name of fs.readdirSync(ROOT)) {
    if (/^[a-z0-9-]+\.(js|json|html|css)$/i.test(name)) copy(name);
  }
  const layer = JSON.parse(read(file));
  layer.readings.find(r => r.id === 'u13').blocks.push({t:'table',head:['Title'],rows:[['Great job']]});
  fs.writeFileSync(file, JSON.stringify(layer));
  const run = cmd => spawnSync(process.execPath,['dev/tools/build_node.mjs',cmd],{cwd:root, encoding:'utf8'});
  const build = run('build');
  assert.equal(build.status,0,build.stderr);
  const check = run('check');
  assert.equal(check.status,1);
  assert.match(check.stdout,/ALL ARTIFACTS MATCH SOURCES/);
  assert.match(check.stdout,/Staged files: 0/);
  assert.match(check.stderr,/u13: Voice \(great-job\)/);
});

test('the linked ukulele pilot compiles without displacing existing library content', t => {
  const { root, copy, build } = fixture(t);
  for (const file of fs.readdirSync(ROOT)) {
    if (/^[a-z0-9-]+\.(js|json|html|css)$/i.test(file)) copy(file);
  }
  for (const file of ['readings/u14.md', 'examples/u14-answer.md', 'collections/uke-mastery-path.md'])
    copy('dev/project/handoffs/conv10-pilot/' + file, 'dev/corpus/src/' + file);
  const result = build({ runAppBuild: true });
  assert.ok(result.ok, result.errors.join('\n'));
  for (const file of ['content.json', 'content-text.json']) {
    const before = JSON.parse(read(path.join(ROOT, file)));
    const after = JSON.parse(read(path.join(root, file)));
    if (file === 'content.json') {
      assert.equal(after.readings.pop().id, 'u14');
      assert.deepEqual(after.collections.pop().items, ['u14']);
    } else {
      assert.ok(after.bodies.u14.blocks.length);
      assert.equal(after.examples['u14-answer'].variants.length, 8);
      delete after.bodies.u14;
      delete after.examples['u14-answer'];
    }
    assert.deepEqual(after, before);
  }
});
