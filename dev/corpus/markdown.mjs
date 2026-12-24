/**
 * Interval Corpus · Clean Markdown + Frontmatter/DSL Compiler & Decompiler.
 * Supports bidirectional authoring across all 7 Interval corpus domains:
 *   1. reading (lesson, reference, howto, song / Behind the Song)
 *   2. example (interactive fretboard figures with machine-checked string:fret=Pitch scores)
 *   3. term (interconnected term cards with per-instrument overrides & alias guards)
 *   4. fact (Stand fact/history/quip cards <= 240 chars)
 *   5. progression (Jam Band Progression Catalogue + `why` prose)
 *   6. lick (Partner Lickbook entries checked against partner.js degrees)
 *   7. collection (Library paths & shelves)
 */
import {
  escapeHtml,
  typoHtml,
  smartTermQuotes,
  inlineMarkdownToHtml,
  htmlToInlineMarkdown,
  slugify,
} from './voice.mjs';
import {
  ROOT,
  resolveTuning,
  checkContact,
  parseNoteMidi,
  parsePitchClass,
} from './theory.mjs';

// ============================================================================
// Lightweight YAML-subset / Frontmatter & Directive Block Parser
// ============================================================================

function parseScalar(raw) {
  const s = raw.trim();
  if (s === '') return '';
  if (s === 'true') return true;
  if (s === 'false') return false;
  if (s === 'null' || s === '~') return null;
  if (/^-?\d+$/.test(s)) return Number(s);
  if (/^-?\d+\.\d+$/.test(s)) return Number(s);
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
    if (s.startsWith('"')) {
      try {
        return JSON.parse(s);
      } catch {
        return s.slice(1, -1);
      }
    }
    return s.slice(1, -1).replace(/''/g, "'");
  }
  if (s.startsWith('[') && s.endsWith(']')) {
    try {
      return JSON.parse(s);
    } catch {
      const inner = s.slice(1, -1).trim();
      if (!inner) return [];
      return inner.split(',').map((item) => parseScalar(item));
    }
  }
  if (s.startsWith('{') && s.endsWith('}')) {
    try {
      return JSON.parse(s);
    } catch {
      return s;
    }
  }
  return s;
}

/**
 * Parse a simple YAML-like key/value block (supports scalars, `- item` lists, `|` multiline strings, or raw JSON).
 */
export function parseStructuredBlock(rawText) {
  const trimmed = rawText.trim();
  if (!trimmed) return {};
  if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
    return JSON.parse(trimmed);
  }
  const lines = rawText.replace(/\r\n/g, '\n').split('\n');
  const out = {};
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim() || line.trim().startsWith('#')) {
      i++;
      continue;
    }
    const m = /^([A-Za-z0-9_.\-[\],]+):\s*(.*)$/.exec(line);
    if (!m) {
      i++;
      continue;
    }
    const key = m[1].trim();
    const rest = m[2];
    i++;

    if (rest === '|' || rest === '>') {
      const joiner = rest === '>' ? ' ' : '\n';
      const buf = [];
      while (i < lines.length && (lines[i].startsWith('  ') || !lines[i].trim())) {
        buf.push(lines[i].startsWith('  ') ? lines[i].slice(2) : '');
        i++;
      }
      while (buf.length && buf[buf.length - 1] === '') buf.pop();
      out[key] = buf.join(joiner);
      continue;
    }

    if (!rest.trim()) {
      const arr = [];
      while (i < lines.length) {
        const next = lines[i];
        if (!next.trim() || next.trim().startsWith('#')) {
          i++;
          continue;
        }
        const itemMatch = /^\s*-\s+(.*)$/.exec(next);
        if (!itemMatch) break;
        arr.push(parseScalar(itemMatch[1]));
        i++;
      }
      out[key] = arr;
      continue;
    }

    out[key] = parseScalar(rest);
  }
  return out;
}

export function splitFrontmatter(markdownText) {
  const norm = String(markdownText).replace(/\r\n/g, '\n');
  if (!norm.startsWith('---\n')) {
    return { meta: {}, body: norm };
  }
  const endIdx = norm.indexOf('\n---\n', 4);
  if (endIdx < 0) {
    return { meta: {}, body: norm };
  }
  const fmRaw = norm.slice(4, endIdx);
  const body = norm.slice(endIdx + 5);
  return { meta: parseStructuredBlock(fmRaw), body };
}

function formatYamlScalar(v) {
  if (typeof v === 'boolean' || typeof v === 'number') return String(v);
  const s = String(v ?? '');
  if (!s) return '""';
  if (/[:#[\]{}&*!|>'"%@`]/.test(s) || /^\s|\s$/.test(s) || /^(true|false|null|\d+(\.\d+)?)$/i.test(s)) {
    return JSON.stringify(s);
  }
  return s;
}

export function serializeFrontmatter(meta) {
  const lines = ['---'];
  for (const [k, v] of Object.entries(meta)) {
    if (v === undefined || v === null) continue;
    if (Array.isArray(v)) {
      if (v.length === 0) continue;
      if (v.every((x) => typeof x === 'string' && x.length < 28 && !x.includes('|') && !x.includes(',')) && v.length <= 8) {
        lines.push(`${k}: [${v.map(formatYamlScalar).join(', ')}]`);
      } else {
        lines.push(`${k}:`);
        for (const item of v) {
          if (typeof item === 'object' && item !== null) {
            lines.push(`  - ${JSON.stringify(item)}`);
          } else {
            lines.push(`  - ${formatYamlScalar(item)}`);
          }
        }
      }
    } else if (typeof v === 'object') {
      lines.push(`${k}: ${JSON.stringify(v)}`);
    } else if (typeof v === 'string' && v.includes('\n')) {
      lines.push(`${k}: |`);
      for (const ln of v.split('\n')) lines.push(`  ${ln}`);
    } else {
      lines.push(`${k}: ${formatYamlScalar(v)}`);
    }
  }
  lines.push('---');
  return lines.join('\n');
}

// ============================================================================
// Helpers: Timecodes, Pipe Lists, Inline [[tool ...]] & [[checkpoint ...]]
// ============================================================================

export function parseTimecodeSeconds(val) {
  if (typeof val === 'number') return val;
  const s = String(val).trim();
  if (/^\d+(\.\d+)?$/.test(s)) return Number(s);
  const m = /^(\d+):(\d{2})$/.exec(s);
  if (m) return Number(m[1]) * 60 + Number(m[2]);
  throw new Error(`Invalid timecode "${val}" (use seconds like 19 or mm:ss like 0:19)`);
}

export function formatTimecode(sec) {
  const n = Math.max(0, Math.floor(Number(sec) || 0));
  const m = Math.floor(n / 60);
  const s = n % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function parseKvPairs(attrStr) {
  const out = {};
  for (const m of String(attrStr).matchAll(/(\w+)=(?:"((?:[^"\\]|\\.)*)"|(\S+))/g)) {
    const k = m[1];
    const raw = m[2] !== undefined ? m[2].replace(/\\"/g, '"') : m[3];
    out[k] = raw;
  }
  return out;
}

const VALID_TOOLS = new Set(['tuner', 'chords', 'play', 'practice', 'changes', 'circle', 'scene', 'whatchord', 'routine', 'sliderule']);
const NUMERIC_TOOL_ATTRS = new Set(['tempo', 'level', 'practice', 'every', 'scene']);
const BOOL_TOOL_ATTRS = new Set(['lockKeyhole', 'lockPin', 'drone']);

function normalizeToolBlock(kind, rawAttrs) {
  if (!VALID_TOOLS.has(kind)) {
    throw new Error(`Unknown reading tool "${kind}" (expected one of: ${[...VALID_TOOLS].join(', ')})`);
  }
  const b = { t: 'tool', tool: kind };
  for (const [k, rawV] of Object.entries(rawAttrs)) {
    if (k === 't' || k === 'tool') continue;
    let v = rawV;
    if (k === 'lead' || k === 'prompt') {
      v = typeof v === 'string' && !/<[a-z]/i.test(v) ? inlineMarkdownToHtml(v) : v;
    } else if (k === 'title' || k === 'name' || k === 'hear') {
      v = typeof v === 'string' ? typoHtml(escapeHtml(v)) : v;
    } else if (NUMERIC_TOOL_ATTRS.has(k) && typeof v === 'string' && /^\d+$/.test(v)) {
      v = Number(v);
    } else if (BOOL_TOOL_ATTRS.has(k) && typeof v === 'string') {
      v = v === 'true';
    }
    b[k] = v;
  }
  return b;
}

function normalizeVideoBlock(obj) {
  const b = { t: 'video' };
  if (obj.id) b.id = String(obj.id);
  b.youtube = String(obj.youtube || '').trim();
  if (!b.youtube) throw new Error('iv-video block requires `youtube: <11-char video id>`');
  if (obj.title) b.title = typoHtml(escapeHtml(obj.title));
  if (obj.lead) b.lead = /<[a-z]/i.test(obj.lead) ? obj.lead : inlineMarkdownToHtml(obj.lead);
  if (obj.credit) b.credit = typoHtml(escapeHtml(obj.credit));
  if (Array.isArray(obj.checkpoints)) {
    b.checkpoints = obj.checkpoints.map((cp) => {
      if (typeof cp === 'string') {
        const parts = cp.split('|').map((p) => p.trim());
        if (parts.length < 2) throw new Error(`Invalid video checkpoint "${cp}" (expected "mm:ss | Label | Note")`);
        return {
          sec: parseTimecodeSeconds(parts[0]),
          label: typoHtml(parts[1]),
          note: typoHtml(parts.slice(2).join(' | ') || parts[1]),
        };
      }
      return {
        sec: parseTimecodeSeconds(cp.sec ?? cp.at ?? 0),
        label: typoHtml(cp.label || ''),
        note: typoHtml(cp.note || ''),
      };
    });
  }
  return b;
}

function normalizeCheckpointBlock(obj) {
  const b = { t: 'checkpoint' };
  if (obj.id) b.id = String(obj.id);
  b.youtube = String(obj.youtube || '').trim();
  b.sec = parseTimecodeSeconds(obj.sec ?? obj.at ?? 0);
  if (obj.title) b.title = typoHtml(obj.title);
  if (obj.cta) b.cta = typoHtml(obj.cta);
  if (obj.listen) b.listen = typoHtml(obj.listen);
  return b;
}

function parsePipeObjects(list, kind) {
  if (!Array.isArray(list)) return undefined;
  return list.map((item) => {
    if (typeof item === 'object' && item !== null) return item;
    const parts = String(item).split('|').map((p) => p.trim());
    if (kind === 'tools') {
      const o = { label: smartTermQuotes(parts[0]), href: parts[1] || '' };
      if (parts[2]) o.icon = parts[2];
      return o;
    }
    if (kind === 'sources') {
      return { label: smartTermQuotes(parts[0]), href: parts[1] || '' };
    }
    if (kind === 'sections') {
      return { id: parts[0], title: smartTermQuotes(parts[1] || parts[0]) };
    }
    return item;
  });
}

// ============================================================================
// 1. READING & BEHIND THE SONG COMPILER / DECOMPILER
// ============================================================================

export function parseReadingMarkdown(markdownText, { root = ROOT } = {}) {
  const { meta, body } = splitFrontmatter(markdownText);
  const inlineExamples = [];

  const blocks = [];
  let para = [];
  let listBlock = null;
  let tableBlock = null;

  const flush = () => {
    if (para.length) {
      const joined = para.join(' ');
      blocks.push({ t: 'p', html: inlineMarkdownToHtml(joined) });
      para = [];
    }
    if (listBlock) {
      blocks.push(listBlock);
      listBlock = null;
    }
    if (tableBlock) {
      const dataRows = tableBlock.rows
        .filter((r) => !/^\|[\s\-:|]+\|$/.test(r.trim()))
        .map((r) =>
          r
            .trim()
            .replace(/^\||\|$/g, '')
            .split('|')
            .map((c) => inlineMarkdownToHtml(c.trim())),
        );
      if (dataRows.length) {
        const tbl = { t: 'table', head: dataRows[0], rows: dataRows.slice(1) };
        if (tableBlock.caption) tbl.caption = tableBlock.caption;
        blocks.push(tbl);
      }
      tableBlock = null;
    }
  };

  const lines = body.split('\n');
  let i = 0;
  while (i < lines.length) {
    const raw = lines[i];
    const s = raw.replace(/\s+$/, '');

    // Fenced directives: ```iv-tool, ```iv-lab, ```iv-video, ```iv-checkpoint, ```iv-lens, ```iv-example, ```iv-block
    const fenceMatch = /^```(iv-[a-z-]+)\s*$/.exec(s.trim());
    if (fenceMatch) {
      flush();
      const fenceKind = fenceMatch[1];
      i++;
      const buf = [];
      while (i < lines.length && !/^```\s*$/.test(lines[i].trim())) {
        buf.push(lines[i]);
        i++;
      }
      if (i < lines.length) i++; // skip closing ```
      const inner = buf.join('\n');

      if (fenceKind === 'iv-example') {
        const ex = parseExampleMarkdown(inner.startsWith('---') ? inner : `---\n${inner}\n---`, { root });
        inlineExamples.push(ex);
        if (ex.embedFigure !== false) {
          blocks.push({ t: 'figure', example: ex.example.id, title: typoHtml(ex.figureTitle || ex.example.title) });
        }
        continue;
      }

      const obj = parseStructuredBlock(inner);
      if (fenceKind === 'iv-tool') {
        const toolKind = obj.tool || obj.kind;
        blocks.push(normalizeToolBlock(toolKind, obj));
      } else if (fenceKind === 'iv-lab') {
        blocks.push({ t: 'lab', ...obj });
      } else if (fenceKind === 'iv-video') {
        blocks.push(normalizeVideoBlock(obj));
      } else if (fenceKind === 'iv-checkpoint') {
        blocks.push(normalizeCheckpointBlock(obj));
      } else if (fenceKind === 'iv-lens') {
        blocks.push({ t: 'lens', ...obj });
      } else if (fenceKind === 'iv-block') {
        blocks.push(obj);
      } else {
        throw new Error(`Unknown fenced directive \`\`\`${fenceKind}`);
      }
      continue;
    }

    if (!s.trim()) {
      flush();
      i++;
      continue;
    }

    if (tableBlock !== null && s.startsWith('caption:')) {
      tableBlock.caption = inlineMarkdownToHtml(s.slice(8).trim());
      flush();
      i++;
      continue;
    }

    if (s.startsWith('|')) {
      if (tableBlock === null) {
        flush();
        tableBlock = { rows: [] };
      }
      tableBlock.rows.push(s);
      i++;
      continue;
    }

    // Headings: ## Title {#id} or ### Title {#id}
    const hMatch = /^(#{2,3})\s+(.*?)\s*(?:\{#([\w-]+)\})?$/.exec(s);
    if (hMatch) {
      flush();
      const t = hMatch[1].length === 2 ? 'h2' : 'h3';
      const text = typoHtml(escapeHtml(hMatch[2]));
      const id = hMatch[3] || slugify(hMatch[2]);
      blocks.push({ t, id, text });
      i++;
      continue;
    }

    // [[fig example-id | Title]]
    const figMatch = /^\[\[fig\s+([\w.-]+)(?:\s*\|\s*(.*?))?\]\]$/.exec(s);
    if (figMatch) {
      flush();
      const fig = { t: 'figure', example: figMatch[1] };
      if (figMatch[2]) fig.title = typoHtml(figMatch[2]);
      blocks.push(fig);
      i++;
      continue;
    }

    // [[tool kind k=v k="two words"]]
    const toolMatch = /^\[\[tool\s+(\w+)(.*)\]\]$/.exec(s);
    if (toolMatch) {
      flush();
      blocks.push(normalizeToolBlock(toolMatch[1], parseKvPairs(toolMatch[2])));
      i++;
      continue;
    }

    // [[checkpoint k=v ...]]
    const cpMatch = /^\[\[checkpoint\s+(.*)\]\]$/.exec(s);
    if (cpMatch) {
      flush();
      blocks.push(normalizeCheckpointBlock(parseKvPairs(cpMatch[1])));
      i++;
      continue;
    }

    // [[json {...}]]
    const jsonMatch = /^\[\[json\s+(.*)\]\]$/.exec(s);
    if (jsonMatch) {
      flush();
      blocks.push(JSON.parse(jsonMatch[1]));
      i++;
      continue;
    }

    // Takeaway box: > ... (absorb lazy wrapped continuation lines so a line-wrapped "1. Choose" never splits into an <ol>)
    if (s.startsWith('> ')) {
      flush();
      const isQuoteStop = (line) => {
        const t = String(line || '').trim();
        return !t || /^#{1,6}\s/.test(t) || /^-\s/.test(t) || /^\|/.test(t) || /^```/.test(t) || /^\[\[/.test(t) || /^\?\?\s/.test(t) || /^<!--/.test(t) || /^---$/.test(t);
      };
      const quoteLines = [s.slice(2)];
      while (i + 1 < lines.length) {
        const nxt = lines[i + 1];
        if (nxt.startsWith('> ')) {
          i++;
          quoteLines.push(nxt.replace(/\s+$/, '').slice(2));
        } else if (!isQuoteStop(nxt)) {
          i++;
          quoteLines.push(nxt.trim());
        } else break;
      }
      blocks.push({ t: 'quote', html: inlineMarkdownToHtml(quoteLines.join(' ')) });
      i++;
      continue;
    }

    // Check answer: ?? ...
    if (s.startsWith('?? ')) {
      flush();
      blocks.push({ t: 'check', html: inlineMarkdownToHtml(s.slice(3)) });
      i++;
      continue;
    }

    // Bullet list: - ...
    if (s.startsWith('- ')) {
      if (!listBlock || listBlock.t !== 'ul') {
        flush();
        listBlock = { t: 'ul', items: [] };
      }
      listBlock.items.push(inlineMarkdownToHtml(s.slice(2)));
      i++;
      continue;
    }

    // Ordered list: 1. ... (only at block boundary, never mid-paragraph wrap)
    const olMatch = /^\d+\.\s+(.*)$/.exec(s);
    if (olMatch && para.length === 0) {
      if (!listBlock || listBlock.t !== 'ol') {
        flush();
        listBlock = { t: 'ol', items: [] };
      }
      listBlock.items.push(inlineMarkdownToHtml(olMatch[1]));
      i++;
      continue;
    }

    if (listBlock || tableBlock) flush();
    para.push(s.trim());
    i++;
  }
  flush();

  const id = String(meta.id || '').trim();
  if (!id) throw new Error('Reading frontmatter requires `id:`');

  const title = meta.title ? smartTermQuotes(String(meta.title)) : id;
  const reading = {
    id,
    slug: meta.slug || slugify(title),
    title,
    kind: meta.kind || 'lesson',
    topic: meta.topic || 'Chords & Harmony',
    instrument: meta.instrument ? String(meta.instrument).trim() : null,
  };

  if (meta.kicker) reading.kicker = smartTermQuotes(String(meta.kicker));
  if (meta.minutes !== undefined) reading.minutes = Number(meta.minutes);
  if (meta.chapters !== undefined) reading.chapters = Number(meta.chapters);
  if (meta.edition) reading.edition = String(meta.edition);
  if (meta.originalEdition) reading.originalEdition = String(meta.originalEdition);
  reading.edited = meta.edited !== undefined ? Boolean(meta.edited) : true;
  if (meta.fresh !== undefined) reading.fresh = Boolean(meta.fresh);
  if (meta.summary) reading.summary = smartTermQuotes(String(meta.summary));
  if (meta.objective) reading.objective = smartTermQuotes(String(meta.objective));

  const splitList = (v) => {
    if (!v) return undefined;
    if (Array.isArray(v)) return v.map((x) => String(x).trim()).filter(Boolean);
    return String(v).split(/[;,]/).map((x) => x.trim()).filter(Boolean);
  };

  const kw = splitList(meta.keywords);
  if (kw && kw.length) reading.keywords = kw;
  const asks = Array.isArray(meta.asks) ? meta.asks.map(String) : splitList(meta.asks);
  if (asks && asks.length) reading.asks = asks;
  const rel = splitList(meta.related);
  if (rel && rel.length) reading.related = rel;

  // Sections: explicit in frontmatter or auto-derived from h2 blocks
  if (meta.sections) {
    reading.sections = parsePipeObjects(meta.sections, 'sections');
  } else {
    const h2s = blocks.filter((b) => b.t === 'h2' && b.id && b.text);
    if (h2s.length) {
      reading.sections = h2s.map((h) => ({ id: h.id, title: h.text }));
      if (reading.kind === 'song' && reading.chapters === undefined) {
        reading.chapters = h2s.length;
      }
    }
  }

  if (meta.tools) reading.tools = parsePipeObjects(meta.tools, 'tools');
  if (meta.sources) reading.sources = parsePipeObjects(meta.sources, 'sources');

  reading.blocks = blocks;

  // Optional collection placement right from reading frontmatter!
  // e.g. collection: "songs after:BTS-CREEP" or collection: "guitar-path"
  let collectionOp = null;
  if (meta.collection) {
    const cm = /^(\S+)(?:\s+after:(\S+))?$/.exec(String(meta.collection).trim());
    if (cm) {
      collectionOp = { collectionId: cm[1], readingId: id, after: cm[2] || null };
    }
  }

  return {
    domain: 'reading',
    reading,
    inlineExamples: inlineExamples.map((e) => e.example),
    collectionOp,
  };
}

/**
 * Convert any compiled reading object (from content.json + content-text.json) back into clean editable Markdown/DSL.
 */
export function readingToMarkdown(reading) {
  const meta = {
    domain: 'reading',
    id: reading.id,
    title: reading.title,
    slug: reading.slug,
    kind: reading.kind,
    topic: reading.topic,
    instrument: reading.instrument,
    kicker: reading.kicker,
    minutes: reading.minutes,
    chapters: reading.chapters,
    edition: reading.edition,
    originalEdition: reading.originalEdition,
    fresh: reading.fresh,
    summary: reading.summary,
    objective: reading.objective,
    related: reading.related,
    keywords: reading.keywords,
    asks: reading.asks,
    tools: Array.isArray(reading.tools)
      ? reading.tools.map((t) => [t.label, t.href, t.icon].filter(Boolean).join(' | '))
      : undefined,
    sources: Array.isArray(reading.sources)
      ? reading.sources.map((s) => `${s.label} | ${s.href}`)
      : undefined,
  };

  const out = [serializeFrontmatter(meta), ''];

  for (const b of reading.blocks || []) {
    if (b.t === 'p') {
      out.push(htmlToInlineMarkdown(b.html), '');
    } else if (b.t === 'h2' || b.t === 'h3') {
      const hashes = b.t === 'h2' ? '##' : '###';
      const autoId = slugify(b.text || '');
      const idSuffix = b.id && b.id !== autoId ? ` {#${b.id}}` : b.id ? ` {#${b.id}}` : '';
      out.push(`${hashes} ${htmlToInlineMarkdown(b.text)}${idSuffix}`, '');
    } else if (b.t === 'quote') {
      out.push(`> ${htmlToInlineMarkdown(b.html)}`, '');
    } else if (b.t === 'check') {
      out.push(`?? ${htmlToInlineMarkdown(b.html)}`, '');
    } else if (b.t === 'ul') {
      for (const item of b.items || []) out.push(`- ${htmlToInlineMarkdown(item)}`);
      out.push('');
    } else if (b.t === 'ol') {
      (b.items || []).forEach((item, idx) => out.push(`${idx + 1}. ${htmlToInlineMarkdown(item)}`));
      out.push('');
    } else if (b.t === 'table') {
      const head = (b.head || []).map(htmlToInlineMarkdown);
      out.push(`| ${head.join(' | ')} |`);
      out.push(`| ${head.map(() => '---').join(' | ')} |`);
      for (const row of b.rows || []) {
        out.push(`| ${row.map(htmlToInlineMarkdown).join(' | ')} |`);
      }
      if (b.caption) out.push(`caption: ${htmlToInlineMarkdown(b.caption)}`);
      out.push('');
    } else if (b.t === 'figure') {
      out.push(b.title ? `[[fig ${b.example} | ${b.title}]]` : `[[fig ${b.example}]]`, '');
    } else if (b.t === 'tool') {
      const complex = Object.values(b).some((v) => typeof v === 'object' && v !== null);
      if (!complex) {
        const kv = [];
        for (const [k, v] of Object.entries(b)) {
          if (k === 't' || k === 'tool') continue;
          const valStr = k === 'lead' || k === 'prompt' ? htmlToInlineMarkdown(String(v)) : String(v);
          if (/[\s"|]/.test(valStr) || valStr === '') {
            kv.push(`${k}="${valStr.replace(/"/g, '\\"')}"`);
          } else {
            kv.push(`${k}=${valStr}`);
          }
        }
        out.push(`[[tool ${b.tool}${kv.length ? ' ' + kv.join(' ') : ''}]]`, '');
      } else {
        const copy = { ...b };
        delete copy.t;
        if (copy.lead) copy.lead = htmlToInlineMarkdown(copy.lead);
        out.push('```iv-tool', JSON.stringify(copy, null, 2), '```', '');
      }
    } else if (b.t === 'video') {
      const lines = ['```iv-video'];
      if (b.id) lines.push(`id: ${b.id}`);
      lines.push(`youtube: ${b.youtube}`);
      if (b.title) lines.push(`title: ${formatYamlScalar(htmlToInlineMarkdown(b.title))}`);
      if (b.lead) lines.push(`lead: ${formatYamlScalar(htmlToInlineMarkdown(b.lead))}`);
      if (b.credit) lines.push(`credit: ${formatYamlScalar(htmlToInlineMarkdown(b.credit))}`);
      if (Array.isArray(b.checkpoints) && b.checkpoints.length) {
        lines.push('checkpoints:');
        for (const cp of b.checkpoints) {
          lines.push(`  - ${formatTimecode(cp.sec)} | ${cp.label} | ${cp.note}`);
        }
      }
      lines.push('```', '');
      out.push(...lines);
    } else if (b.t === 'checkpoint') {
      const attrs = [];
      if (b.id) attrs.push(`id=${b.id}`);
      if (b.youtube) attrs.push(`youtube=${b.youtube}`);
      attrs.push(`at=${formatTimecode(b.sec)}`);
      if (b.title) attrs.push(`title="${String(b.title).replace(/"/g, '\\"')}"`);
      if (b.cta) attrs.push(`cta="${String(b.cta).replace(/"/g, '\\"')}"`);
      if (b.listen) attrs.push(`listen="${String(b.listen).replace(/"/g, '\\"')}"`);
      out.push(`[[checkpoint ${attrs.join(' ')}]]`, '');
    } else if (b.t === 'lab') {
      const copy = { ...b };
      delete copy.t;
      out.push('```iv-lab', JSON.stringify(copy, null, 2), '```', '');
    } else if (b.t === 'lens') {
      const copy = { ...b };
      delete copy.t;
      out.push('```iv-lens', JSON.stringify(copy, null, 2), '```', '');
    } else {
      out.push('```iv-block', JSON.stringify(b, null, 2), '```', '');
    }
  }

  return out.join('\n').replace(/\n{3,}/g, '\n\n').trim() + '\n';
}

// ============================================================================
// 2. INTERACTIVE MUSIC EXAMPLES COMPILER / DECOMPILER
// ============================================================================

const UKE_TUNINGS = {
  high: [69, 64, 60, 67],
  low: [69, 64, 60, 55],
  d: [71, 66, 62, 69],
};

function transposeNoteWholeStepUp(noteName) {
  const letters = 'CDEFGAB';
  const base = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const accMap = { '#': 1, '♯': 1, b: -1, '♭': -1, '': 0 };
  const letter = noteName[0];
  const acc = accMap[noteName.slice(1)] ?? 0;
  const pc = (base[letter] + acc + 2) % 12;
  const nextLetter = letters[(letters.indexOf(letter) + 1) % 7];
  const diff = ((pc - base[nextLetter] + 6) % 12 + 12) % 12 - 6;
  const suffix = { 0: '', 1: '#', 2: '##', '-1': 'b', '-2': 'bb' }[String(diff)] ?? '';
  return nextLetter + suffix;
}

function parseToneSpec(spec) {
  if (!spec) return undefined;
  if (Array.isArray(spec)) return spec;
  return String(spec)
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((tok) => {
      const [n, degree] = tok.split(':');
      const pc = parsePitchClass(n);
      if (pc === null || !degree) {
        throw new Error(`Invalid tone spec token "${tok}" (expected Note:degree like "G:1 B:3 D:5")`);
      }
      return { name: n.replace(/♯/g, '#').replace(/♭/g, 'b'), pc, degree };
    });
}

function buildScoreFromEvents(eventLines, { tuningId, capo = 0, bpm = 72, trim = 0.65, strum = 0.012, lowG = false, root = ROOT }) {
  const resolved = resolveTuning(tuningId, root);
  if (!resolved) throw new Error(`Unknown tuning "${tuningId}" in example`);
  const { tun } = resolved;
  // UDF open-string array (string 1 first .. string N last)
  const udfOpen = [...tun.open].reverse();
  const sec = 60.0 / bpm;
  const score = [];
  const contacts = [];
  const seenContacts = new Set();

  for (const rawEv of eventLines) {
    const parts = String(rawEv).split('|').map((p) => p.trim());
    if (parts.length < 3) {
      throw new Error(`Invalid event "${rawEv}" (expected "beat | length | string:fret=Pitch [string:fret=Pitch...] [| up]")`);
    }
    const at = Number(parts[0]);
    const ln = Number(parts[1]);
    if (Number.isNaN(at) || Number.isNaN(ln)) {
      throw new Error(`Invalid beat/length numbers in event "${rawEv}"`);
    }
    const up = parts[3] && parts[3].toLowerCase() === 'up';
    const noteTokens = parts[2].split(/\s+/).filter(Boolean);
    const parsedNotes = noteTokens.map((nt) => {
      const m = /^(\d+):(\d+)(?:=([A-G][#♯b♭♮]?-?\d))?$/.exec(nt);
      if (!m) throw new Error(`Invalid contact token "${nt}" in "${rawEv}" (expected string:fret=Note, e.g. 2:3=D4)`);
      return { string: Number(m[1]), fret: Number(m[2]), expectedNote: m[3] || null };
    });

    const ordered = parsedNotes.length > 1
      ? [...parsedNotes].sort((a, b) => (up ? a.string - b.string : b.string - a.string))
      : parsedNotes;

    ordered.forEach((item, k) => {
      const chk = checkContact(item.string, item.fret, { tuning: lowG ? 'ukuleleLowG' : tun.id, capo }, root);
      if (!chk.ok) throw new Error(`Event @${at}: ${chk.error}`);
      if (item.expectedNote) {
        let wantMidi = parseNoteMidi(item.expectedNote);
        if (wantMidi === null) throw new Error(`Bad expected pitch "${item.expectedNote}"`);
        if (lowG && item.string === 4) wantMidi -= 12;
        if (chk.midi !== wantMidi) {
          throw new Error(
            `Pitch mismatch @beat ${at}: string ${item.string} fret ${item.fret} on ${lowG ? 'ukuleleLowG' : tun.id} sounds ${chk.note} (MIDI ${chk.midi}), not ${item.expectedNote} (MIDI ${wantMidi})`,
          );
        }
      }
      score.push({
        contact: { string: item.string, fret: item.fret },
        midi: chk.midi,
        at: Number((at * sec + k * strum).toFixed(4)),
        length: Number((ln * sec).toFixed(4)),
        trim,
      });
      const cKey = `${item.string}:${item.fret}`;
      if (!seenContacts.has(cKey)) {
        seenContacts.add(cKey);
        contacts.push({ string: item.string, fret: item.fret });
      }
    });
  }

  const duration = score.length ? Number(Math.max(...score.map((x) => x.at + x.length)).toFixed(4)) : 0;
  return { udfOpen, score, contacts, duration };
}

export function parseExampleMarkdown(markdownText, { root = ROOT } = {}) {
  const { meta, body } = splitFrontmatter(markdownText);
  const id = String(meta.id || '').trim();
  if (!id) throw new Error('Example frontmatter requires `id:`');
  const instrument = meta.instrument || 'guitar';
  const defaultTuning = meta.tuning || (instrument === 'ukulele' ? 'ukuleleHighG' : instrument === 'bass' ? 'bassStandard' : instrument === 'banjo' ? 'banjoOpenG' : 'standard');
  const defaultBpm = Number(meta.bpm || 72);
  const defaultCapo = Number(meta.capo || 0);

  // If raw JSON variants provided in meta.variants, keep directly
  if (Array.isArray(meta.variants)) {
    for (const v of meta.variants) {
      // Previously staged duration+tempo scores were written in seconds.
      const unit = v.timeUnit ?? meta.timeUnit ?? (v.duration != null && (v.bpm || v.tempo) ? 'seconds' : null);
      if (!['beats','seconds'].includes(unit)) throw Error(id + '/' + v.id + ' needs timeUnit beats or seconds');
      v.timeUnit = unit;
    }
    return {
      domain: 'example',
      embedFigure: meta.embedFigure,
      figureTitle: meta.figureTitle,
      example: {
        id,
        title: smartTermQuotes(meta.title || id),
        description: smartTermQuotes(meta.description || ''),
        instrument: instrument === 'baritone' ? 'ukulele' : instrument,
        source: meta.source || '',
        ...(meta.bpm != null ? { bpm:defaultBpm } : {}),
        variants: meta.variants,
      },
    };
  }

  // Split body into top description (before first `## Variant:`) and variant blocks
  const sections = body.split(/^##\s+Variant:\s*/m);
  const topDesc = sections[0].trim() || String(meta.description || '');
  const rawVariants = sections.slice(1);
  if (!rawVariants.length) {
    throw new Error(`Example "${id}" must define at least one "## Variant: <id> | <Label>" section (or variants array)`);
  }

  const parsedSpecs = rawVariants.map((sec) => {
    const nl = sec.indexOf('\n');
    const header = (nl >= 0 ? sec.slice(0, nl) : sec).trim();
    const rest = nl >= 0 ? sec.slice(nl + 1) : '';
    const [vidRaw, labelRaw] = header.split('|').map((x) => x.trim());
    const vMeta = parseStructuredBlock(rest);
    return {
      id: vidRaw,
      label: smartTermQuotes(labelRaw || vidRaw),
      description: smartTermQuotes(vMeta.description || ''),
      bpm: Number(vMeta.bpm || defaultBpm),
      tuning: vMeta.tuning || defaultTuning,
      capo: Number(vMeta.capo ?? defaultCapo),
      root: vMeta.root || null,
      scale: vMeta.scale || 'major',
      tones: parseToneSpec(vMeta.tones),
      changed: vMeta.changed ? smartTermQuotes(vMeta.changed) : undefined,
      stayed: vMeta.stayed ? smartTermQuotes(vMeta.stayed) : undefined,
      trim: Number(vMeta.trim ?? 0.65),
      strum: Number(vMeta.strum ?? 0.012),
      events: Array.isArray(vMeta.events) ? vMeta.events : [],
    };
  });

  const compileOne = (v, { tuningOverride = null, lowG = false, register = null } = {}) => {
    const tId = tuningOverride || v.tuning;
    const { udfOpen, score, contacts, duration } = buildScoreFromEvents(v.events, {
      tuningId: tId,
      capo: v.capo,
      bpm: v.bpm,
      trim: v.trim,
      strum: v.strum,
      lowG,
      root,
    });
    const out = {
      id: register ? `${v.id}-${register}` : v.id,
      label: v.label,
      description: v.description,
      setup: { tuning: lowG ? UKE_TUNINGS.low : udfOpen, capo: v.capo },
      score,
      contacts,
      duration,
      timeUnit: 'seconds',
      bpm: v.bpm,
      tempo: v.bpm,
    };
    if (register) out.register = register;
    if (v.root) {
      out.root = v.root;
      if (v.scale === 'major' || v.scale === 'minor') {
        out.collection = { root: v.root, scale: v.scale };
      }
    }
    if (v.tones) out.tones = v.tones;
    if (v.changed) out.changed = v.changed;
    if (v.stayed) out.stayed = v.stayed;
    return out;
  };

  let variants = [];
  const autoRegisters = meta.autoRegisters !== false;
  if (instrument === 'ukulele' && autoRegisters && defaultTuning === 'ukuleleHighG') {
    const highs = parsedSpecs.map((v) => compileOne(v, { tuningOverride: 'ukuleleHighG', lowG: false, register: 'high' }));
    const lows = parsedSpecs.map((v) => compileOne(v, { tuningOverride: 'ukuleleHighG', lowG: true, register: 'low' }));
    const ds = parsedSpecs.map((v) => {
      const d = compileOne(v, { tuningOverride: 'ukuleleHighG', lowG: false, register: 'd' });
      d.setup = { tuning: UKE_TUNINGS.d, capo: v.capo };
      d.score = d.score.map((ev) => ({ ...ev, midi: ev.midi + 2 }));
      if (d.root) d.root = transposeNoteWholeStepUp(d.root);
      if (d.collection) d.collection = { ...d.collection, root: transposeNoteWholeStepUp(d.collection.root) };
      if (d.tones) {
        d.tones = d.tones.map((t) => ({
          ...t,
          name: transposeNoteWholeStepUp(t.name),
          pc: (t.pc + 2) % 12,
        }));
      }
      d.description = `${d.description} (D tuning: every note a tone higher than named.)`.trim();
      return d;
    });
    const baris = meta.baritone === false ? [] : parsedSpecs.map((v) => {
      const b = compileOne(v, { tuningOverride: 'ukuleleHighG', lowG: true, register: 'baritone' });
      const BARI_UDF = [64, 59, 55, 50];
      const pcN = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
      const dn4 = (name) => {
        const m = String(name || '').match(/^([A-Ga-g])([#b♯♭]?)(.*)$/);
        if (!m) return name;
        const base = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1].toUpperCase()];
        const acc = m[2] === '#' || m[2] === '♯' ? 1 : m[2] === 'b' || m[2] === '♭' ? -1 : 0;
        return pcN[((base + acc - 5) % 12 + 12) % 12] + m[3];
      };
      b.setup = { tuning: BARI_UDF, capo: v.capo };
      b.score = b.score.map((ev) => (ev.contact && ev.contact.string >= 1 && ev.contact.string <= 4
        ? { ...ev, midi: BARI_UDF[ev.contact.string - 1] + ev.contact.fret }
        : { ...ev, midi: ev.midi - 5 }));
      if (b.root) b.root = dn4(b.root);
      if (b.collection) b.collection = { ...b.collection, root: dn4(b.collection.root) };
      if (b.tones) {
        b.tones = b.tones.map((t) => ({
          ...t,
          name: dn4(t.name),
          pc: ((t.pc - 5) % 12 + 12) % 12,
        }));
      }
      b.description = `${b.description} (Baritone D–G–B–E: same shape, sounding a fourth lower.)`.trim();
      return b;
    });
    variants = [...highs, ...lows, ...baris, ...ds];
  } else if (instrument === 'baritone') {
    variants = parsedSpecs.map((v) => compileOne(v, { tuningOverride: 'ukuleleBaritone', register: 'baritone' }));
  } else {
    variants = parsedSpecs.map((v) => compileOne(v));
  }

  const resolvedBase = resolveTuning(defaultTuning, root);
  const baseOpen = resolvedBase ? [...resolvedBase.tun.open].reverse() : [64, 59, 55, 50, 45, 40];

  const example = {
    id,
    title: smartTermQuotes(meta.title || id),
    description: smartTermQuotes(topDesc),
    instrument: instrument === 'baritone' ? 'ukulele' : instrument,
    source: meta.source || '',
    variants,
  };
  if (instrument !== 'ukulele' && instrument !== 'baritone') {
    example.setup = { tuning: baseOpen, capo: defaultCapo };
  }

  return {
    domain: 'example',
    embedFigure: meta.embedFigure,
    figureTitle: meta.figureTitle,
    example,
  };
}

export function exampleToMarkdown(ex) {
  const meta = {
    domain: 'example',
    id: ex.id,
    title: ex.title,
    instrument: ex.instrument || 'guitar',
    bpm: ex.bpm || ex.variants?.[0]?.bpm || 72,
    source: ex.source || undefined,
    description: ex.description || undefined,
    // Preserve the player's legacy interpretation when checking out existing material.
    variants: ex.variants?.map(v => ({
      ...v,
      timeUnit: v.timeUnit ?? ex.timeUnit ??
        (v.duration != null && (v.tempo || v.bpm) ? 'seconds' : 'beats'),
    })),
  };
  return `${serializeFrontmatter(meta)}\n`;
}

// ============================================================================
// 3. TERMS, FACTS, PROGRESSIONS, LICKS & COLLECTIONS COMPILERS / DECOMPILERS
// ============================================================================

export function parseTermMarkdown(markdownText) {
  const { meta, body } = splitFrontmatter(markdownText);
  const id = String(meta.id || '').trim();
  const title = String(meta.title || '').trim();
  const topic = String(meta.topic || '').trim();
  if (!id || !title || !topic) {
    throw new Error('Term frontmatter requires `id:`, `title:`, and `topic:`');
  }
  const extraBody = body.trim() ? parseStructuredBlock(body) : {};
  const merged = { ...extraBody, ...meta };

  // Build canonical dev/content/terms/*.txt block lines
  const lines = [`@ ${id} | ${title}`];
  const listToSemi = (v) => (Array.isArray(v) ? v.join('; ') : String(v));

  const fieldOrder = ['aka', 'only', 'onlyin', 'skipin', 'needs', 'rel', 'hear', 'read', 'see', 'practice', 'jam', 's', 'x'];
  for (const baseKey of fieldOrder) {
    if (merged[baseKey] !== undefined && merged[baseKey] !== null && merged[baseKey] !== '') {
      const val = ['aka', 'only', 'onlyin', 'skipin', 'needs', 'rel'].includes(baseKey)
        ? listToSemi(merged[baseKey])
        : String(merged[baseKey]).replace(/\s*\n\s*/g, ' ').trim();
      lines.push(`${baseKey}: ${val}`);
    }
    // Check instrument-specific keys like `s[ukulele]` or `s_ukulele`
    for (const fam of ['guitar', 'bass', 'ukulele', 'banjo']) {
      const bracketKey = `${baseKey}[${fam}]`;
      const underKey = `${baseKey}_${fam}`;
      const fv = merged[bracketKey] ?? merged[underKey];
      if (fv !== undefined && fv !== null && fv !== '') {
        lines.push(`${baseKey}[${fam}]: ${String(fv).replace(/\s*\n\s*/g, ' ').trim()}`);
      }
    }
  }
  if (merged.noauto) lines.push('noauto');

  return {
    domain: 'term',
    id,
    title,
    topic,
    topicTitle: merged.topicTitle || null,
    txtBlock: lines.join('\n'),
    meta: merged,
  };
}

export function termToMarkdown(termEntry, topicName = '') {
  const meta = {
    domain: 'term',
    id: termEntry.id,
    title: termEntry.rawTitle || termEntry.title,
    topic: termEntry.topic,
    topicTitle: topicName || undefined,
  };
  for (const entry of termEntry.f.values()) {
    const key = entry.fam ? `${entry.key}[${entry.fam}]` : entry.key;
    meta[key] = entry.val;
  }
  if (termEntry.noauto) meta.noauto = true;
  return `${serializeFrontmatter(meta)}\n`;
}

export function parseFactMarkdown(markdownText) {
  const { meta, body } = splitFrontmatter(markdownText);
  const id = String(meta.id || '').trim();
  const kind = String(meta.kind || 'fact').trim();
  if (!id) throw new Error('Fact card frontmatter requires `id:`');
  const rawText = (body.trim() || String(meta.text || '')).replace(/\s*\n\s*/g, ' ').trim();
  const text = smartTermQuotes(rawText);
  const tags = Array.isArray(meta.tags)
    ? meta.tags.map(String)
    : String(meta.tags || '').split(/[\s,;]+/).filter(Boolean);
  let go = null;
  if (meta.go) {
    if (Array.isArray(meta.go) && meta.go.length === 2) {
      go = [smartTermQuotes(meta.go[0]), String(meta.go[1]).trim()];
    } else {
      const parts = String(meta.go).split('|').map((p) => p.trim());
      if (parts.length >= 2) go = [smartTermQuotes(parts[0]), parts[1]];
    }
  }
  const card = { id, k: kind, t: text, tags };
  if (go) card.go = go;
  return { domain: 'fact', card };
}

export function factToMarkdown(card) {
  const meta = {
    domain: 'fact',
    id: card.id,
    kind: card.k,
    tags: card.tags,
    go: card.go ? `${card.go[0]} | ${card.go[1]}` : undefined,
  };
  return `${serializeFrontmatter(meta)}\n\n${card.t}\n`;
}

export function parseProgressionMarkdown(markdownText) {
  const { meta, body } = splitFrontmatter(markdownText);
  const id = String(meta.id || '').trim();
  if (!id) throw new Error('Progression frontmatter requires `id:`');
  const whyRaw = (body.trim() || String(meta.why || '')).replace(/\s*\n\s*/g, ' ').trim();
  const prog = {
    id,
    roman: String(meta.roman || '').trim(),
    mode: String(meta.mode || 'major').trim(),
    rarity: String(meta.rarity || 'common').trim(),
    genres: Array.isArray(meta.genres) ? meta.genres.map(String) : String(meta.genres || 'Pop').split(',').map((s) => s.trim()).filter(Boolean),
    mood: String(meta.mood || 'Grounded').trim(),
    why: smartTermQuotes(whyRaw),
    style: String(meta.style || 'pop').trim(),
    tempo: Number(meta.tempo || 100),
    aka: Array.isArray(meta.aka) ? meta.aka.map(String) : meta.aka ? String(meta.aka).split(',').map((s) => s.trim()).filter(Boolean) : [],
  };
  for (const extraKey of ['name', 'meter', 'groove', 'tags', 'bars', 'voicing', 'era', 'countVariant']) {
    if (meta[extraKey] !== undefined) prog[extraKey] = meta[extraKey];
  }
  return { domain: 'progression', progression: prog };
}

export function progressionToMarkdown(prog) {
  const { why, ...rest } = prog;
  return `${serializeFrontmatter({ domain: 'progression', ...rest })}\n\n${why || ''}\n`;
}

export function parseLickMarkdown(markdownText) {
  const { meta, body } = splitFrontmatter(markdownText);
  // Also accept raw lickbook.md entry (`## id · Name` ...)
  if (!meta.id && /^##\s+\S+\s+·\s+/m.test(markdownText)) {
    const lines = markdownText.replace(/\r\n/g, '\n').trim().split('\n');
    const hm = /^##\s+(\S+)\s+·\s+(.+)$/.exec(lines[0]);
    const entry = { id: hm[1], name: smartTermQuotes(hm[2].trim()), line: [], about: '', try: '', quip: [] };
    for (const ln of lines.slice(1)) {
      const fm = /^(line|about|try|quip):\s+(.+)$/.exec(ln.trim());
      if (!fm) continue;
      if (fm[1] === 'line' || fm[1] === 'quip') entry[fm[1]].push(smartTermQuotes(fm[2]));
      else entry[fm[1]] = smartTermQuotes(fm[2]);
    }
    return { domain: 'lick', entry };
  }
  const id = String(meta.id || '').trim();
  const name = smartTermQuotes(String(meta.name || '').trim());
  if (!id || !name) throw new Error('Lick frontmatter requires `id:` and `name:`');
  const bodyFields = body.trim() ? parseStructuredBlock(body) : {};
  const merged = { ...bodyFields, ...meta };
  const toArr = (v) => (!v ? [] : Array.isArray(v) ? v.map((x) => smartTermQuotes(String(x))) : [smartTermQuotes(String(v))]);
  return {
    domain: 'lick',
    entry: {
      id,
      name,
      line: toArr(merged.line),
      about: smartTermQuotes(String(merged.about || '').replace(/\s*\n\s*/g, ' ').trim()),
      try: smartTermQuotes(String(merged.try || '').replace(/\s*\n\s*/g, ' ').trim()),
      quip: toArr(merged.quip),
    },
  };
}

export function lickToMarkdown(id, entry) {
  const meta = {
    domain: 'lick',
    id,
    name: entry.name,
    line: entry.line,
    about: entry.about,
    try: entry.try || undefined,
    quip: entry.quip && entry.quip.length ? entry.quip : undefined,
  };
  return `${serializeFrontmatter(meta)}\n`;
}

export function formatLickbookSection(entry) {
  const lines = [`## ${entry.id} · ${entry.name}`];
  for (const l of entry.line || []) lines.push(`line: ${l}`);
  if (entry.about) lines.push(`about: ${entry.about}`);
  if (entry.try) lines.push(`try: ${entry.try}`);
  for (const q of entry.quip || []) lines.push(`quip: ${q}`);
  return lines.join('\n');
}

export function parseCollectionMarkdown(markdownText) {
  const { meta } = splitFrontmatter(markdownText);
  if (!meta.id) throw new Error('Collection frontmatter requires `id:`');
  const col = { id: String(meta.id).trim() };
  if (meta.title) col.title = smartTermQuotes(String(meta.title));
  if (meta.kind) col.kind = String(meta.kind);
  if (meta.instrument) col.instrument = String(meta.instrument);
  if (Array.isArray(meta.items)) col.items = meta.items.map(String);
  if (Array.isArray(meta.add)) {
    col.add = meta.add.map((a) => {
      if (typeof a === 'object' && a !== null) return a;
      const m = /^(\S+)(?:\s+after:(\S+))?$/.exec(String(a).trim());
      return m[2] ? { id: m[1], after: m[2] } : { id: m[1] };
    });
  }
  return { domain: 'collection', collection: col };
}

/**
 * Auto-detect domain from frontmatter (`domain:`) or path and parse any corpus Markdown document.
 */
export function parseCorpusMarkdown(markdownText, { hintDomain = null, filePath = '', root = ROOT } = {}) {
  const { meta } = splitFrontmatter(markdownText);
  let domain = meta.domain || hintDomain;
  if (!domain && filePath) {
    const norm = filePath.replace(/\\/g, '/');
    if (norm.includes('/readings/') || norm.includes('/songs/')) domain = 'reading';
    else if (norm.includes('/examples/')) domain = 'example';
    else if (norm.includes('/terms/')) domain = 'term';
    else if (norm.includes('/facts/')) domain = 'fact';
    else if (norm.includes('/progressions/')) domain = 'progression';
    else if (norm.includes('/licks/')) domain = 'lick';
    else if (norm.includes('/collections/')) domain = 'collection';
  }
  if (!domain) {
    if (meta.roman && meta.why !== undefined) domain = 'progression';
    else if (meta.aka || meta.topicTitle) domain = 'term';
    else if (['fact', 'history', 'quip'].includes(meta.kind) && meta.tags) domain = 'fact';
    else if (/^##\s+Variant:/m.test(markdownText) || Array.isArray(meta.variants)) domain = 'example';
    else if (meta.line && meta.about) domain = 'lick';
    else domain = 'reading';
  }

  switch (domain) {
    case 'reading':
    case 'song':
    case 'lesson':
    case 'reference':
      return parseReadingMarkdown(markdownText, { root });
    case 'example':
      return parseExampleMarkdown(markdownText, { root });
    case 'term':
      return parseTermMarkdown(markdownText);
    case 'fact':
      return parseFactMarkdown(markdownText);
    case 'progression':
      return parseProgressionMarkdown(markdownText);
    case 'lick':
      return parseLickMarkdown(markdownText);
    case 'collection':
      return parseCollectionMarkdown(markdownText);
    default:
      throw new Error(`Unknown corpus domain "${domain}"`);
  }
}
