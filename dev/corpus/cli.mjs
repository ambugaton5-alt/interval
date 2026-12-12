#!/usr/bin/env node
/**
 * Interval Corpus CLI — unified authoring, search, voice/theory validation, build & claude.ai packet workflow.
 *
 * Commands:
 *   node dev/corpus/cli.mjs overview
 *   node dev/corpus/cli.mjs search <query> [--domain reading|example|term|fact|progression|lick] [--instrument guitar] [--limit 20]
 *   node dev/corpus/cli.mjs show <domain> <id>
 *   node dev/corpus/cli.mjs checkout <domain> <id>
 *   node dev/corpus/cli.mjs new <domain> <id> [--kind lesson|reference|song] [--instrument guitar]
 *   node dev/corpus/cli.mjs voicing <tuning> <grip-or-contacts> [--root G] [--capo 0]
 *   node dev/corpus/cli.mjs lint [file-or-dir]
 *   node dev/corpus/cli.mjs build [--dry-run] [--no-app-build]
 *   node dev/corpus/cli.mjs packet export [--title "..."] [--brief "..."] [--items reading:BTS-CREEP,term:octave] [--search "..."] [--out file.md]
 *   node dev/corpus/cli.mjs packet import <file.md|file.zip|dir> [--dry-run] [--no-app-build]
 */
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, analyzeVoicing } from './theory.mjs';
import {
  getCorpusOverview,
  reportLiveLibrary,
  searchCorpus,
  getItemAsMarkdown,
  validateMarkdownText,
  stageMarkdownItem,
  buildStagedCorpus,
  scaffoldTemplate,
} from './store.mjs';
import { exportPacket, importPacket } from './packets.mjs';

function parseFlags(argv) {
  const pos = [];
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const eq = a.indexOf('=');
      if (eq > 0) {
        flags[a.slice(2, eq)] = a.slice(eq + 1);
      } else if (i + 1 < argv.length && !argv[i + 1].startsWith('--')) {
        flags[a.slice(2)] = argv[++i];
      } else {
        flags[a.slice(2)] = true;
      }
    } else {
      pos.push(a);
    }
  }
  return { pos, flags };
}

function printUsage() {
  console.log(`Interval Corpus CLI — Content Authoring & Claude Collaboration Toolkit

Usage:
  node dev/corpus/cli.mjs overview
  node dev/corpus/cli.mjs search <query> [--domain reading|example|term|fact|progression|lick] [--instrument guitar] [--limit 20]
  node dev/corpus/cli.mjs show <domain> <id>
  node dev/corpus/cli.mjs checkout <domain> <id>
  node dev/corpus/cli.mjs new <domain> <id> [--kind lesson|reference|song] [--instrument guitar]
  node dev/corpus/cli.mjs voicing <tuning> <grip-or-contacts> [--root G] [--capo 0]
  node dev/corpus/cli.mjs lint [file-or-dir]
  node dev/corpus/cli.mjs lint --live
  node dev/corpus/cli.mjs build [--dry-run] [--no-app-build]
  node dev/corpus/cli.mjs packet export [--title "..."] [--brief "..."] [--items reading:BTS-CREEP,term:octave] [--search "..."] [--out path.md]
  node dev/corpus/cli.mjs packet import <file.md|file.zip|dir> [--dry-run] [--no-app-build]
`);
}

const { pos, flags } = parseFlags(process.argv.slice(2));
const cmd = pos[0];

if (!cmd || cmd === 'help' || flags.help) {
  printUsage();
  process.exit(0);
}

if (cmd === 'overview' || cmd === 'stats') {
  const ov = getCorpusOverview(ROOT);
  const c = ov.counts;
  console.log('=== Interval Content Corpus Overview ===');
  console.log(`Readings:     ${c.readings} (${Object.entries(c.readingsByKind).map(([k, n]) => `${k}: ${n}`).join(', ')})`);
  console.log(`  By inst:    ${Object.entries(c.readingsByInstrument).map(([k, n]) => `${k}: ${n}`).join(', ')}`);
  console.log(`Examples:     ${c.examples}`);
  console.log(`Collections:  ${c.collections} (${ov.collections.map((x) => `${x.id}[${x.itemCount}]`).join(', ')})`);
  console.log(`Terms:        ${c.terms} across ${c.termTopics} topics`);
  console.log(`Fact cards:   ${c.facts}`);
  console.log(`Progressions: ${c.progressions}`);
  console.log(`Partner licks:${c.licks}`);
  console.log(`Staged edits: ${c.stagedMarkdownFiles} file(s) in dev/corpus/src/`);
  if (ov.stagedFiles.length) {
    for (const sf of ov.stagedFiles) console.log(`  - ${sf}`);
  }
  process.exit(0);
}

if (cmd === 'search') {
  const query = pos.slice(1).join(' ');
  const hits = searchCorpus(query, {
    domain: flags.domain || 'all',
    instrument: flags.instrument || null,
    limit: Number(flags.limit || 25),
    root: ROOT,
  });
  if (!hits.length) {
    console.log(`No matches found for "${query}".`);
    process.exit(0);
  }
  for (const h of hits) {
    const tag = `[${h.domain}${h.kind ? ':' + h.kind : ''}${h.instrument ? ':' + h.instrument : ''}]`;
    console.log(`${tag.padEnd(24)} ${h.id.padEnd(20)} ${h.title}`);
    if (h.summary) console.log(`  ${String(h.summary).slice(0, 120)}`);
  }
  process.exit(0);
}

if (cmd === 'show' || cmd === 'inspect') {
  const [, domain, id] = pos;
  if (!domain || !id) {
    console.error('Usage: node dev/corpus/cli.mjs show <domain> <id>');
    process.exit(1);
  }
  const res = getItemAsMarkdown(domain, id, ROOT);
  if (!res) {
    console.error(`Not found: ${domain}:${id}`);
    process.exit(1);
  }
  console.log(res.markdown);
  process.exit(0);
}

if (cmd === 'checkout') {
  const [, domain, id] = pos;
  if (!domain || !id) {
    console.error('Usage: node dev/corpus/cli.mjs checkout <domain> <id>');
    process.exit(1);
  }
  const res = getItemAsMarkdown(domain, id, ROOT);
  if (!res) {
    console.error(`Not found: ${domain}:${id}`);
    process.exit(1);
  }
  const staged = stageMarkdownItem(res.markdown, { hintDomain: domain, root: ROOT });
  console.log(`Checked out ${domain}:${id} -> ${path.relative(ROOT, staged.path).replace(/\\/g, '/')}`);
  process.exit(0);
}

if (cmd === 'new' || cmd === 'scaffold') {
  const [, domain, id] = pos;
  if (!domain || !id) {
    console.error('Usage: node dev/corpus/cli.mjs new <domain> <id> [--kind lesson|reference|song] [--instrument guitar]');
    process.exit(1);
  }
  const tpl = scaffoldTemplate(domain, id, {
    kind: flags.kind || 'lesson',
    instrument: flags.instrument || 'guitar',
  });
  const staged = stageMarkdownItem(tpl, { hintDomain: domain, root: ROOT });
  console.log(`Scaffolded ${domain}:${id} -> ${path.relative(ROOT, staged.path).replace(/\\/g, '/')}`);
  process.exit(0);
}

if (cmd === 'voicing') {
  const [, tuning, spec] = pos;
  if (!tuning || !spec) {
    console.error('Usage: node dev/corpus/cli.mjs voicing <tuning> <grip-or-contacts> [--root G] [--capo 0]');
    console.error('Examples:');
    console.error('  node dev/corpus/cli.mjs voicing standard x35543 --root C');
    console.error('  node dev/corpus/cli.mjs voicing ukuleleHighG 4:0,3:2,2:3,1:2 --root G');
    process.exit(1);
  }
  let opts = { tuning, capo: Number(flags.capo || 0), root: flags.root || null };
  if (spec.includes(':')) {
    opts.contacts = spec.split(',').map((pair) => {
      const [s, f] = pair.split(':').map(Number);
      return [s, f];
    });
  } else {
    opts.grip = spec;
  }
  const v = analyzeVoicing(opts, ROOT);
  console.log(`Voicing on ${v.instrument} (${v.tuning}, capo ${v.capo})${v.root ? ', root ' + v.root : ''}: ${v.ok ? 'PLAYABLE' : 'INVALID'}`);
  for (const n of v.notes) {
    console.log(`  String ${n.string} (open ${n.openNote}) fret ${String(n.fret).padStart(2)} -> ${n.note.padEnd(4)} (MIDI ${n.midi})${n.interval ? ' · ' + n.interval : ''}`);
  }
  for (const w of v.warnings) console.warn(`  WARN: ${w}`);
  for (const e of v.errors) console.error(`  ERROR: ${e}`);
  process.exit(v.ok ? 0 : 1);
}

if (cmd === 'lint' || cmd === 'validate') {
  if (flags.live) process.exit(reportLiveLibrary() ? 0 : 1);
  const target = pos[1];
  if (!target) {
    const res = buildStagedCorpus({ root: ROOT, dryRun: true });
    console.log(`Validated ${res.stagedCount} staged file(s): ${res.ok ? 'PASS' : 'FAIL'}`);
    for (const w of res.warnings) console.warn(`  WARN  ${w}`);
    for (const e of res.errors) console.error(`  ERROR ${e}`);
    process.exit(res.ok ? 0 : 1);
  }
  const abs = path.resolve(ROOT, target);
  const files = [];
  if (fs.statSync(abs).isDirectory()) {
    const walk = (d) => {
      for (const ent of fs.readdirSync(d, { withFileTypes: true })) {
        const full = path.join(d, ent.name);
        if (ent.isDirectory()) walk(full);
        else if (ent.name.endsWith('.md')) files.push(full);
      }
    };
    walk(abs);
  } else {
    files.push(abs);
  }
  let allOk = true;
  for (const f of files) {
    const res = validateMarkdownText(fs.readFileSync(f, 'utf8'), {
      hintDomain: flags.domain || null,
      filePath: f,
      root: ROOT,
    });
    const rel = path.relative(ROOT, f).replace(/\\/g, '/');
    console.log(`${res.ok ? 'PASS' : 'FAIL'} ${rel} (${res.domain}:${res.id})`);
    for (const w of res.warnings) console.warn(`  WARN  ${w}`);
    for (const e of res.errors) console.error(`  ERROR ${e}`);
    if (!res.ok) allOk = false;
  }
  process.exit(allOk ? 0 : 1);
}

if (cmd === 'build') {
  const dryRun = Boolean(flags['dry-run']);
  const runAppBuild = !flags['no-app-build'];
  const res = buildStagedCorpus({ root: ROOT, dryRun, runAppBuild });
  for (const w of res.warnings) console.warn(`  WARN  ${w}`);
  for (const e of res.errors) console.error(`  ERROR ${e}`);
  if (!res.ok) {
    console.error(`Corpus build failed with ${res.errors.length} error(s).`);
    process.exit(1);
  }
  if (dryRun) {
    console.log(`Dry-run passed across ${res.stagedCount} staged file(s).`);
  } else {
    console.log(`Compiled ${res.stagedCount} staged corpus file(s).`);
    if (res.buildOutput) console.log(res.buildOutput);
  }
  process.exit(0);
}

if (cmd === 'packet') {
  const sub = pos[1];
  if (sub === 'export') {
    const items = flags.items ? String(flags.items).split(',').map((s) => s.trim()).filter(Boolean) : [];
    const res = exportPacket({
      title: flags.title || 'Interval Content Corpus Collaboration Packet',
      brief: flags.brief || undefined,
      items,
      search: flags.search || '',
      outPath: flags.out || null,
      root: ROOT,
    });
    console.log(`Exported claude.ai packet -> ${path.relative(ROOT, res.path).replace(/\\/g, '/')}`);
    console.log(`Size: ${res.bytes.toLocaleString()} bytes (~${res.approxTokens.toLocaleString()} tokens)`);
    process.exit(0);
  }
  if (sub === 'import') {
    const inputPath = pos[2];
    if (!inputPath) {
      console.error('Usage: node dev/corpus/cli.mjs packet import <file.md|file.zip|dir> [--dry-run] [--no-app-build]');
      process.exit(1);
    }
    const res = importPacket(inputPath, {
      dryRun: Boolean(flags['dry-run']),
      runAppBuild: !flags['no-app-build'],
      root: ROOT,
    });
    console.log(`Packet import (${res.dryRun ? 'dry-run' : 'apply'}): ${res.importedCount} item(s) found -> ${res.ok ? 'PASS' : 'FAIL'}`);
    for (const it of res.items) {
      console.log(`  [${it.ok ? 'OK' : 'FAIL'}] ${it.domain}:${it.id}`);
    }
    for (const w of res.warnings) console.warn(`  WARN  ${w}`);
    for (const e of res.errors) console.error(`  ERROR ${e}`);
    if (res.stagedPaths?.length) {
      console.log(`Staged into:\n  ${res.stagedPaths.join('\n  ')}`);
    }
    if (res.build?.buildOutput) {
      console.log(res.build.buildOutput);
    }
    process.exit(res.ok ? 0 : 1);
  }
  console.error('Usage: node dev/corpus/cli.mjs packet <export|import> ...');
  process.exit(1);
}

console.error(`Unknown command "${cmd}". Run with --help for usage.`);
process.exit(1);
