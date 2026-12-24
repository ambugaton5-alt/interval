/**
 * Interval Corpus · claude.ai Collaboration Packet Exporter & Importer.
 * - `exportPacket(...)` creates a compact, token-efficient Markdown handoff packet containing
 *   the Tess Calder voice rules, DSL reference, verified app routes/IDs, exemplar items, and return format.
 * - `importPacket(...)` extracts items from Claude's response (.md/.txt reply, fenced blocks,
 *   <<<INTERVAL_ITEM>>> envelopes, directory of .md files, or a .zip archive), validates every item,
 *   stages into dev/corpus/src/, and optionally runs a full deterministic Interval build.
 */
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { ROOT, loadInstruments, loadRouteRegistry } from './theory.mjs';
import { ALL_FACT_TAGS } from './builders.mjs';
import { splitFrontmatter, parseCorpusMarkdown } from './markdown.mjs';
import {
  loadLiveCorpus,
  searchCorpus,
  getItemAsMarkdown,
  validateParsedItem,
  stageMarkdownItem,
  buildStagedCorpus,
} from './store.mjs';

export const PACKETS_DIR = path.join(ROOT, 'dev', 'corpus', 'packets');

// ============================================================================
// Pure Node.js ZIP reader (zero external dependencies, cross-platform)
// ============================================================================

function readZipMarkdownEntries(zipPath) {
  const buf = fs.readFileSync(zipPath);
  // Locate End of Central Directory (EOCD) signature 0x06054b50
  let eocd = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65557); i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) {
      eocd = i;
      break;
    }
  }
  if (eocd < 0) throw new Error(`Invalid ZIP archive: ${zipPath}`);
  const totalEntries = buf.readUInt16LE(eocd + 10);
  const cdOffset = buf.readUInt32LE(eocd + 16);

  const files = [];
  let ptr = cdOffset;
  for (let n = 0; n < totalEntries; n++) {
    if (buf.readUInt32LE(ptr) !== 0x02014b50) break;
    const method = buf.readUInt16LE(ptr + 10);
    const compSize = buf.readUInt32LE(ptr + 20);
    const nameLen = buf.readUInt16LE(ptr + 28);
    const extraLen = buf.readUInt16LE(ptr + 30);
    const commentLen = buf.readUInt16LE(ptr + 32);
    const localHeaderOffset = buf.readUInt32LE(ptr + 42);
    const fileName = buf.toString('utf8', ptr + 46, ptr + 46 + nameLen);
    ptr += 46 + nameLen + extraLen + commentLen;

    if (fileName.endsWith('/') || !/\.(md|txt)$/i.test(fileName)) continue;
    if (buf.readUInt32LE(localHeaderOffset) !== 0x04034b50) continue;
    const lhNameLen = buf.readUInt16LE(localHeaderOffset + 26);
    const lhExtraLen = buf.readUInt16LE(localHeaderOffset + 28);
    const dataStart = localHeaderOffset + 30 + lhNameLen + lhExtraLen;
    const compData = buf.subarray(dataStart, dataStart + compSize);

    let contentBuf;
    if (method === 0) contentBuf = compData;
    else if (method === 8) contentBuf = zlib.inflateRawSync(compData);
    else throw new Error(`Unsupported ZIP compression method ${method} in ${fileName}`);

    files.push({ name: fileName, text: contentBuf.toString('utf8') });
  }
  return files;
}

// ============================================================================
// 1. PACKET EXPORTER (for claude.ai Chats & Claude Projects)
// ============================================================================

export function exportPacket({
  title = 'Interval Content Corpus Collaboration Packet',
  brief = 'Author or revise the requested Interval content corpus items following Tess Calder’s editorial voice and the Interval Markdown/DSL specification below.',
  items = [],
  search = '',
  domains = ['reading', 'example', 'term', 'fact', 'progression', 'lick'],
  outPath = null,
  root = ROOT,
} = {}) {
  const c = loadLiveCorpus(root);
  const inst = loadInstruments(root);
  const reg = loadRouteRegistry(root);

  const lines = [
    `# ${title}`,
    '',
    '> **How to use this packet with Claude (`claude.ai`):**',
    '> Upload or paste this file into `claude.ai`. Claude has everything needed to write or edit Interval readings, *Behind the Song* interactive studies, music examples, term cards, Stand fact cards, Jam progressions, and Partner licks without touching raw multi-megabyte JSON bundles.',
    '> Save Claude’s response to a `.md` file (or `.zip`) and run:',
    '> `node dev/corpus/cli.mjs packet import <response.md>`',
    '',
    '## 1. Collaboration Brief',
    '',
    brief,
    '',
    '## 2. Required Return Format (Machine-Importable)',
    '',
    'Wrap **each** created or edited corpus item in an `INTERVAL_ITEM` envelope (do not wrap inside outer triple-backtick fences if returning multiple items, or keep each envelope clean on its own lines):',
    '',
    '```text',
    '<<<INTERVAL_ITEM>>>',
    '---',
    'domain: reading   # reading | example | term | fact | progression | lick | collection',
    'id: YOUR-ID',
    '...',
    '---',
    '',
    'Body in Interval Markdown/DSL...',
    '<<<END_INTERVAL_ITEM>>>',
    '```',
    '',
    '## 3. Tess Calder Voice & Editorial Rules (`dev/design/TESS_VOICE.md`)',
    '',
    '- **Persona:** Tess Calder sits opposite the student with an instrument on her knee. Curious, warm, exact and good company: she asks before she tells, always says why, and allows herself one smile a screen (`dev/design/VOICE_CANON.md`). Never preachy or performative.',
    '- **Hands first, words second:** Start every concept with something concrete to play or hear before naming the theory.',
    '- **Second person, present tense, out loud:** Conditional snag fixes ("If it buzzes, roll onto the fingertip…"); never claim to know what the learner heard or felt ("you’ll feel…").',
    '- **Hard-banned words (fail build):** `"Let\'s"`, `"Great job"`, `"magic/magical"`, `"journey"`, `"unlock"`, `"dive / deep dive"`, `"secret"`, `"superpower"`, `"game-changer"`, `"Here\'s the thing"`, `"The real trick"`, `"It turns out"`, UK verb `"practise/practising/practised"` (always `"practice/practicing/practiced"`), `"the most famous"`. Exclamation marks are allowed for real moments, one at a time (see `dev/design/VOICE_CANON.md`).',
    '- **Typography:** Use `♯` and `♭` glyphs in prose (ASCII `#`/`b` inside backtick code/chords or `hear:`/`events:` specs). Straight quotes auto-convert to curly in readings/terms; write curly quotes `’` `“”` directly in licks.',
    '- **Shape targets:** Path lessons: 400–650 words, opening thread → first sound/tool → 2–4 sections (do → what happened → why → snag) → takeaway `>` box → transfer check `??` → one-line close. *Behind the Song* (`kind: song`): analytical teaching reduction (never full tab/lyrics), `[[tool play ...]]` + `iv-video` + `>` teaching reduction notice + 6–8 progressive chapters with `iv-lab` voicings & listening `[[checkpoint ...]]` blocks.',
    '',
    '## 4. Interval Markdown / DSL Reference',
    '',
    '### A. Readings & *Behind the Song* (`domain: reading`)',
    '- Frontmatter: `domain: reading`, `id`, `title`, `kind` (`lesson` | `reference` | `howto` | `song`), `topic`, `instrument` (`guitar` | `ukulele` | `bass` | `banjo`), `minutes`, `kicker`, `summary`, `collection` (e.g. `songs after:BTS-CREEP` or `guitar-path`), `related: [ID1, ID2]`, `keywords`, `asks`, `tools: ["Label | #/route | icon"]`, `sources: ["Label | https://..."]`.',
    '- Body blocks:',
    '  - `## Heading {#section-id}` and `### Subheading {#sub-id}`',
    '  - Paragraphs (`**bold**`, `*italic*`, `` `code` ``, `[text](#/route)`), `- ` bullets, `1. ` steps',
    '  - `> Takeaway box (1–2 sentences, no label)` and `?? Self-check answer`',
    '  - Markdown pipe tables (`| Head | ... |`) with optional `caption: ...` line right underneath',
    '  - `[[fig example-id | Figure Title]]`',
    '  - `[[tool tuner lead="..."]]`',
    '  - `[[tool chords chords="G:355433,G:xx543x" under=strings title="..." lead="..."]]` (Chord grips go low-string → high-string, e.g. 6→1 `355433`)',
    '  - `[[tool play id="..." name="..." key=G mode=major bars="I III IV iv" tempo=92 meter="4/4" style=indie grips="G:355433,B:x24442" lead="..."]]`',
    '  - `[[tool routine id=triad-changes-15 lead="..."]]` (a fixed set of routines; nothing keeps score, so never promise a result, a due review or a timer)',
    '  - `[[tool changes set=Em,Am mode=prep]]` or `[[tool changes set=Em,Am every=4 tempo=60]]`',
    '  - `[[checkpoint id=cp-1 youtube=VIDEO_ID at=0:19 title="..." cta="..." listen="..."]]`',
    '  - Fenced directives: ```` ```iv-video ```` (YAML or JSON), ```` ```iv-lab ```` (JSON neck/rule/pulse/fold lab), ```` ```iv-lens ```` (JSON lens), ```` ```iv-tool ```` (JSON tool with complex `vars`/`keep`), or ```` ```iv-example ```` (define & embed a figure inline!).',
    '',
    '> **CRITICAL UDF STRING NUMBERING IN LABS & EXAMPLES:**',
    '> In `iv-lab` `contacts: [[string, fret, "role"], ...]` and `iv-example` `string:fret=Pitch`:',
    '> **String `1` is always the THINNEST / HIGHEST string** (`1=E4 .. 6=E2` on standard guitar; `1=A4, 2=E4, 3=C4, 4=G4` on high-G ukulele; `1=G2 .. 4=E1` on 4-string bass; `1=D4 .. 5=g4 [short string starts at fret 5!]` on open-G banjo).',
    '> By contrast, Chord Book `grips` strings (`G:355433`) are written thick-to-thin (`6-5-4-3-2-1`, or `4-3-2-1` on uke).',
    '',
    '### B. Interactive Music Examples (`domain: example`)',
    'Frontmatter: `domain: example`, `id`, `title`, `instrument`, `tuning`, `capo`, `bpm`, `source`. Body has optional top description plus one or more `## Variant: <id> | <Label>` sections with `root`, `scale`, `tones` (`G:1 B:3 D:5`), `description`, and `events:` (`- beat | length_beats | string:fret=ExpectedPitch ...`). Every `string:fret=ExpectedPitch` is machine-verified against the tuning!',
    '',
    '### C. Terms (`domain: term`), Facts (`domain: fact`), Progressions (`domain: progression`), Licks (`domain: lick`)',
    '- **Term:** frontmatter `domain: term`, `id`, `title`, `topic` (`' + [...c.termTopics.keys()].join('` | `') + '`), `aka` (`alias; alias {!next:of}; ACRONYM {cs}`), `needs`, `rel`, `hear` (`C4 E4 G4 | C4+E4+G4`), `read` (reading ID), `see`/`practice`/`jam` (`Label | #/route`), `s` (15–45 words, `♯`/`♭` in prose), `x` (optional try-it), plus optional per-instrument overrides `s[ukulele]`, `x[bass]`, `read[ukulele]`.',
    '- **Fact:** frontmatter `domain: fact`, `id`, `kind` (`fact` | `history` | `quip`), `tags` (from `' + [...ALL_FACT_TAGS].sort().join(', ') + '`), optional `go: "Label | #/route"`, and body text ≤ 240 characters.',
    '- **Progression:** frontmatter `domain: progression`, `id`, `roman`, `mode`, `rarity` (`common` | `interesting` | `exotic`), `genres`, `mood`, `style`, `tempo`, `aka`, and body `why` explanation.',
    '- **Lick:** frontmatter `domain: lick`, `id` (must match `partner.js` `Brain.LEX` or `dev:`/`note:`), `name` (≤40 chars), `line` (≤190 chars, uses `{1}`, `{b3}`, `{chord}`, `{key}`), `about` (≤430 chars, no `{}`), `try` (≤280 chars, no `{}`), optional `quip` (≤170 chars). Curly quotes required.',
    '',
    '## 5. Verified Interval Routes, Instruments & Corpus Index',
    '',
    '- **Instruments & Tunings:** ' + inst.instruments.map((i) => `\`${i.id}\` (${i.frets} frets: ${i.tunings.map((t) => `\`${t}\``).join(', ')})`).join(' · '),
    '- **Practice tools:** `#/practice/compare?root=A&from=maj&to=min`, `#/pulse?bpm=72&meter=4/4`, `#/fretboard/chords?cv=voices`. The graded exercises and `[[tool practice]]` were removed on 18 December 2026 and fail validation.',
    '- **Fretboard Views (`#/fretboard/<view>`):** ' + [...reg.fretboardViews].sort().map((v) => `\`${v}\``).join(', '),
    '- **Collections:** ' + [...c.collections.values()].map((col) => `\`${col.id}\` (${(col.items || []).length} items)`).join(', '),
    '- **Progression Catalogue Genres:** ' + (c.progressionCatalogue.genres || []).map((g) => `\`${g}\``).join(', '),
    '',
  ];

  // Compact ID directory (or search-filtered context so Claude links accurately)
  const btsReadings = [...c.readings.values()].filter((r) => r.kind === 'song' || r.id.startsWith('BTS-'));
  lines.push('### Existing *Behind the Song* & Landmark Readings');
  for (const r of btsReadings) {
    lines.push(`- \`${r.id}\` — **${r.title}** (${r.instrument}, ${r.minutes || '?'} min): ${r.summary || ''}`);
  }
  lines.push('');

  if (search) {
    const hits = searchCorpus(search, { limit: 30, root });
    lines.push(`### Related Corpus Items Matching "${search}"`);
    for (const h of hits) {
      lines.push(`- [${h.domain}] \`${h.id}\` — **${h.title}**: ${String(h.summary || '').slice(0, 140)}`);
    }
    lines.push('');
  } else {
    // Provide compact reading ID → title list so `related:` and `read:` links never hallucinate
    lines.push('### All Valid Reading IDs (`#/library/<id>` / `read:` / `related:`)');
    const compactReadings = [...c.readings.values()].map((r) => `\`${r.id}\` (${r.title})`);
    lines.push(compactReadings.join(' · '), '');
  }

  // Include full Markdown source for requested exemplar/target items (`domain:id` or `id`)
  if (items.length > 0) {
    lines.push('## 6. Reference / Target Items (Full Editable Markdown Source)', '');
    for (const spec of items) {
      let dom = 'reading';
      let id = spec.trim();
      if (id.includes(':')) {
        const idx = id.indexOf(':');
        const maybeDom = id.slice(0, idx);
        if (['reading', 'example', 'term', 'fact', 'progression', 'lick'].includes(maybeDom)) {
          dom = maybeDom;
          id = id.slice(idx + 1);
        }
      } else if (c.terms.has(id) && !c.readings.has(id)) dom = 'term';
      else if (c.examples.has(id) && !c.readings.has(id)) dom = 'example';
      else if (c.facts.has(id) && !c.readings.has(id)) dom = 'fact';
      else if (c.progressions.has(id) && !c.readings.has(id)) dom = 'progression';

      const found = getItemAsMarkdown(dom, id, root);
      if (!found) {
        lines.push(`> Warning: Item \`${dom}:${id}\` was not found in the corpus.`, '');
        continue;
      }
      lines.push(`### \`${dom}:${id}\``, '', '<<<INTERVAL_ITEM>>>', found.markdown.trim(), '<<<END_INTERVAL_ITEM>>>', '');
    }
  }

  const content = lines.join('\n').trim() + '\n';
  fs.mkdirSync(PACKETS_DIR, { recursive: true });
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48) || 'packet';
  const dateStr = new Date().toISOString().slice(0, 10);
  const finalPath = outPath ? path.resolve(root, outPath) : path.join(PACKETS_DIR, `${dateStr}-${slug}.md`);
  fs.mkdirSync(path.dirname(finalPath), { recursive: true });
  fs.writeFileSync(finalPath, content, 'utf8');

  return {
    path: finalPath,
    bytes: Buffer.byteLength(content, 'utf8'),
    approxTokens: Math.round(content.length / 4),
  };
}

// ============================================================================
// 2. PACKET IMPORTER (extracts envelopes, fenced blocks, standalone .md, or .zip)
// ============================================================================

export function extractItemsFromText(rawText, sourceLabel = 'input') {
  const norm = String(rawText).replace(/\r\n/g, '\n');
  const extracted = [];

  // 1. Check for <<<INTERVAL_ITEM ...>>> ... <<<END_INTERVAL_ITEM>>> envelopes
  const envRe = /<<<INTERVAL_ITEM(?:\s+([^>]*))?>>>\s*\n([\s\S]*?)\n<<<END_INTERVAL_ITEM>>>/g;
  let m;
  while ((m = envRe.exec(norm)) !== null) {
    const attrStr = m[1] || '';
    const domainMatch = /domain=["']?([a-z]+)["']?/.exec(attrStr);
    extracted.push({
      source: sourceLabel,
      hintDomain: domainMatch ? domainMatch[1] : null,
      markdown: m[2].trim() + '\n',
    });
  }
  if (extracted.length > 0) return extracted;

  // 2. Check if the entire file itself starts with YAML frontmatter `---\n` and has `id:`
  if (norm.trimStart().startsWith('---\n')) {
    const { meta } = splitFrontmatter(norm.trimStart());
    if (meta && meta.id) {
      return [{ source: sourceLabel, hintDomain: meta.domain || null, markdown: norm.trim() + '\n' }];
    }
  }

  // 3. Fallback: scan ```markdown / ```md / ```yaml fenced code blocks containing frontmatter with `id:`
  const fenceRe = /```(?:markdown|md|yaml)?\s*\n(---\n[\s\S]*?\n---\n[\s\S]*?)```/g;
  while ((m = fenceRe.exec(norm)) !== null) {
    const candidate = m[1].trim();
    const { meta } = splitFrontmatter(candidate);
    if (meta && meta.id) {
      extracted.push({
        source: sourceLabel,
        hintDomain: meta.domain || null,
        markdown: candidate + '\n',
      });
    }
  }

  return extracted;
}

export function importPacket(inputPath, { dryRun = false, runAppBuild = true, root = ROOT } = {}) {
  const abs = path.resolve(root, inputPath);
  if (!fs.existsSync(abs)) {
    throw new Error(`Input path not found: ${abs}`);
  }

  const rawFiles = [];
  const stat = fs.statSync(abs);
  if (stat.isDirectory()) {
    const walk = (dir) => {
      for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, ent.name);
        if (ent.isDirectory()) walk(full);
        else if (/\.(md|txt)$/i.test(ent.name)) rawFiles.push({ name: full, text: fs.readFileSync(full, 'utf8') });
      }
    };
    walk(abs);
  } else if (abs.toLowerCase().endsWith('.zip')) {
    rawFiles.push(...readZipMarkdownEntries(abs));
  } else {
    rawFiles.push({ name: abs, text: fs.readFileSync(abs, 'utf8') });
  }

  const rawItems = [];
  for (const rf of rawFiles) {
    rawItems.push(...extractItemsFromText(rf.text, rf.name));
  }

  if (rawItems.length === 0) {
    return {
      ok: false,
      importedCount: 0,
      items: [],
      errors: [`No corpus items found in ${inputPath} (expected <<<INTERVAL_ITEM>>> blocks or frontmatter Markdown with id:)`],
      warnings: [],
    };
  }

  const parsedBatch = [];
  const errors = [];
  const warnings = [];

  for (const item of rawItems) {
    try {
      const parsed = parseCorpusMarkdown(item.markdown, { hintDomain: item.hintDomain, filePath: item.source, root });
      const id =
        parsed.reading?.id ||
        parsed.example?.id ||
        parsed.id ||
        parsed.card?.id ||
        parsed.progression?.id ||
        parsed.entry?.id ||
        parsed.collection?.id;
      parsedBatch.push({ ...item, parsed, id });
    } catch (err) {
      errors.push(`${item.source}: ${err.message}`);
    }
  }

  const extraReadings = parsedBatch.filter((x) => x.parsed.domain === 'reading').map((x) => x.id);
  const extraExamples = [
    ...parsedBatch.filter((x) => x.parsed.domain === 'example').map((x) => x.id),
    ...parsedBatch.filter((x) => x.parsed.domain === 'reading').flatMap((x) => (x.parsed.inlineExamples || []).map((e) => e.id)),
  ];
  const extraTerms = parsedBatch.filter((x) => x.parsed.domain === 'term').map((x) => x.id);

  const itemReports = [];
  for (const entry of parsedBatch) {
    const v = validateParsedItem(entry.parsed, { root, extraReadings, extraExamples, extraTerms });
    itemReports.push({
      domain: entry.parsed.domain,
      id: entry.id,
      ok: v.ok,
      errors: v.errors,
      warnings: v.warnings,
    });
    for (const e of v.errors) errors.push(`[${entry.parsed.domain}:${entry.id}] ${e}`);
    for (const w of v.warnings) warnings.push(`[${entry.parsed.domain}:${entry.id}] ${w}`);
  }

  if (errors.length > 0 || dryRun) {
    return {
      ok: errors.length === 0,
      dryRun,
      importedCount: parsedBatch.length,
      items: itemReports,
      errors,
      warnings,
    };
  }

  const stagedPaths = [];
  for (const entry of parsedBatch) {
    const st = stageMarkdownItem(entry.markdown, { hintDomain: entry.parsed.domain, root });
    stagedPaths.push(path.relative(root, st.path).replace(/\\/g, '/'));
  }

  const buildRes = buildStagedCorpus({ root, runAppBuild, dryRun: false });
  return {
    ok: buildRes.ok,
    dryRun: false,
    importedCount: parsedBatch.length,
    stagedPaths,
    items: itemReports,
    build: buildRes,
    errors: buildRes.errors,
    warnings: [...warnings, ...buildRes.warnings],
  };
}
