#!/usr/bin/env node
/**
 * Interval Corpus · Local Model Context Protocol (MCP) Server over stdio.
 * Zero external npm dependencies — runs directly with Node.js (`node dev/corpus/mcp-server.mjs`).
 * Compatible with Claude Code (`.mcp.json`), Claude Desktop (`claude_desktop_config.json`), and any MCP client.
 */
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, analyzeVoicing } from './theory.mjs';
import {
  getCorpusOverview,
  searchCorpus,
  getItemAsMarkdown,
  validateMarkdownText,
  stageMarkdownItem,
  buildStagedCorpus,
  scaffoldTemplate,
} from './store.mjs';
import { exportPacket } from './packets.mjs';

const SERVER_INFO = {
  name: 'interval-corpus',
  version: '1.0.0',
};

const TOOLS = [
  {
    name: 'interval_corpus_overview',
    description:
      'Return counts, collections, term topics, supported instruments/tunings, valid Practice exercise IDs, and staged edits across the Interval content corpus.',
    inputSchema: {
      type: 'object',
      properties: {},
      additionalProperties: false,
    },
  },
  {
    name: 'interval_corpus_search',
    description:
      'Search Interval readings, Behind the Song studies, music examples, terms, Stand fact cards, Jam band progressions, and Partner licks.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Keywords, reading/term ID, song title, or concept.' },
        domain: {
          type: 'string',
          enum: ['all', 'reading', 'example', 'term', 'fact', 'progression', 'lick'],
          default: 'all',
        },
        instrument: {
          type: 'string',
          enum: ['guitar', 'ukulele', 'bass', 'banjo'],
          description: 'Optional instrument filter.',
        },
        limit: { type: 'integer', default: 20 },
      },
      required: ['query'],
      additionalProperties: false,
    },
  },
  {
    name: 'interval_corpus_get',
    description:
      'Fetch any existing or staged Interval corpus item as clean, editable Interval Markdown/DSL.',
    inputSchema: {
      type: 'object',
      properties: {
        domain: {
          type: 'string',
          enum: ['reading', 'example', 'term', 'fact', 'progression', 'lick'],
        },
        id: { type: 'string', description: 'Item ID, e.g. "BTS-CREEP", "B00", "E07", "borrowed-chord", "axis", "bl-box".' },
      },
      required: ['domain', 'id'],
      additionalProperties: false,
    },
  },
  {
    name: 'interval_corpus_scaffold',
    description:
      'Generate a valid Interval Markdown/DSL starter template for creating a new reading, Behind the Song study, music example, term, fact card, progression, or lick.',
    inputSchema: {
      type: 'object',
      properties: {
        domain: {
          type: 'string',
          enum: ['reading', 'example', 'term', 'fact', 'progression', 'lick'],
        },
        id: { type: 'string', description: 'New item ID (e.g. "BTS-WONDERWALL", "N19", "pedal-tone").' },
        kind: {
          type: 'string',
          enum: ['lesson', 'reference', 'howto', 'song'],
          default: 'lesson',
          description: 'For domain="reading": use "song" for Behind the Song studies.',
        },
        instrument: {
          type: 'string',
          enum: ['guitar', 'ukulele', 'bass', 'banjo'],
          default: 'guitar',
        },
      },
      required: ['domain', 'id'],
      additionalProperties: false,
    },
  },
  {
    name: 'interval_theory_voicing',
    description:
      'Verify exact sounding pitches, MIDI numbers, intervals from root, hand span, and fret/string playability for any chord grip or UDF [string, fret] contacts on any Interval tuning. Always call this before writing fret coordinates or chord grips.',
    inputSchema: {
      type: 'object',
      properties: {
        tuning: {
          type: 'string',
          default: 'standard',
          description: 'Tuning ID from 05-iv-instruments.js, e.g. standard, dropD, dadgad, ukuleleHighG, ukuleleLowG, ukuleleBaritone, bassStandard, banjoOpenG.',
        },
        grip: {
          type: 'string',
          description: 'Optional Chord Book grip written low-string to high-string (e.g. "355433", "x35543", "0232").',
        },
        contacts: {
          type: 'array',
          description: 'Optional UDF contacts [[string, fret], ...] where string 1 = thinnest/highest string.',
          items: {
            type: 'array',
            items: { type: 'integer' },
            minItems: 2,
            maxItems: 2,
          },
        },
        root: { type: 'string', description: 'Optional chord root (e.g. "G", "Cm", "F#") to label intervals.' },
        capo: { type: 'integer', default: 0 },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'interval_corpus_validate',
    description:
      'Dry-run validate an Interval Markdown/DSL item for Tess Calder editorial voice rules, banned phrases, fret/pitch accuracy, and internal #/... route resolution without modifying files.',
    inputSchema: {
      type: 'object',
      properties: {
        markdown: { type: 'string', description: 'Full Interval Markdown/DSL document including --- frontmatter ---.' },
        domain: {
          type: 'string',
          enum: ['reading', 'example', 'term', 'fact', 'progression', 'lick', 'collection'],
          description: 'Optional domain hint if omitted in frontmatter.',
        },
      },
      required: ['markdown'],
      additionalProperties: false,
    },
  },
  {
    name: 'interval_corpus_upsert',
    description:
      'Validate and save a created or edited Interval Markdown/DSL item into dev/corpus/src/, and optionally compile & rebuild Interval bundles.',
    inputSchema: {
      type: 'object',
      properties: {
        markdown: { type: 'string', description: 'Full Interval Markdown/DSL document including --- frontmatter ---.' },
        domain: {
          type: 'string',
          enum: ['reading', 'example', 'term', 'fact', 'progression', 'lick', 'collection'],
        },
        build: {
          type: 'boolean',
          default: false,
          description: 'Set true to immediately compile staged items and run build_node.mjs build + check.',
        },
      },
      required: ['markdown'],
      additionalProperties: false,
    },
  },
  {
    name: 'interval_corpus_build',
    description:
      'Compile all staged Markdown corpus files in dev/corpus/src/ into Interval layers/JSONs and run deterministic bundle rebuild + parity check.',
    inputSchema: {
      type: 'object',
      properties: {
        dryRun: { type: 'boolean', default: false },
        runAppBuild: { type: 'boolean', default: true },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'interval_packet_export',
    description:
      'Export a self-contained claude.ai collaboration packet (.md) for browser handoffs.',
    inputSchema: {
      type: 'object',
      properties: {
        title: { type: 'string' },
        brief: { type: 'string' },
        items: {
          type: 'array',
          items: { type: 'string' },
          description: 'Reference item specs like ["reading:BTS-CREEP", "term:borrowed-chord"].',
        },
        search: { type: 'string', description: 'Optional keyword query to include related corpus index entries.' },
      },
      additionalProperties: false,
    },
  },
];

const RESOURCES = [
  {
    uri: 'interval://design/tess-voice',
    name: 'Tess Calder Editorial Voice Canon',
    description: 'House voice, banned phrases, lesson shapes, and accuracy rules (dev/design/TESS_VOICE.md).',
    mimeType: 'text/markdown',
  },
  {
    uri: 'interval://design/reading-tools',
    name: 'The Tool in the Lesson Canon',
    description: 'Inline interactive tools (tuner, chords, play, practice, changes, circle) inside readings.',
    mimeType: 'text/markdown',
  },
  {
    uri: 'interval://design/terms',
    name: 'Interconnected Terms Canon',
    description: 'Rules for term cards, alias guards, per-instrument variants, and Hear it specs.',
    mimeType: 'text/markdown',
  },
  {
    uri: 'interval://corpus/overview',
    name: 'Live Interval Corpus Inventory',
    description: 'Counts, collections, topics, instruments, tunings, and drills.',
    mimeType: 'application/json',
  },
];

const PROMPTS = [
  {
    name: 'author-behind-the-song',
    description: 'Co-author an interactive Behind the Song harmonic study (kind: song) in Tess Calder’s voice.',
    arguments: [
      { name: 'song', description: 'Song title and artist', required: true },
      { name: 'id', description: 'Target reading ID (e.g. BTS-WONDERWALL)', required: true },
    ],
  },
  {
    name: 'author-lesson',
    description: 'Create or revise an Interval path lesson or reference reading with embedded tools and figures.',
    arguments: [
      { name: 'topic', description: 'Musical concept or lesson objective', required: true },
      { name: 'instrument', description: 'guitar, ukulele, bass, or banjo', required: false },
    ],
  },
  {
    name: 'expand-terms-and-facts',
    description: 'Draft interconnected Term Cards and Stand Fact Cards around a musical topic.',
    arguments: [
      { name: 'topic', description: 'Topic area (e.g. modes, ukulele strumming, rhythm)', required: true },
    ],
  },
];

function formatToolResult(obj, isError = false) {
  return {
    isError,
    content: [
      {
        type: 'text',
        text: typeof obj === 'string' ? obj : JSON.stringify(obj, null, 2),
      },
    ],
  };
}

function handleToolCall(name, args = {}) {
  switch (name) {
    case 'interval_corpus_overview':
      return formatToolResult(getCorpusOverview(ROOT));

    case 'interval_corpus_search':
      return formatToolResult(
        searchCorpus(args.query || '', {
          domain: args.domain || 'all',
          instrument: args.instrument || null,
          limit: Number(args.limit || 20),
          root: ROOT,
        }),
      );

    case 'interval_corpus_get': {
      const res = getItemAsMarkdown(args.domain, args.id, ROOT);
      if (!res) return formatToolResult(`Item not found: ${args.domain}:${args.id}`, true);
      return formatToolResult(res.markdown);
    }

    case 'interval_corpus_scaffold': {
      const tpl = scaffoldTemplate(args.domain, args.id, {
        kind: args.kind || 'lesson',
        instrument: args.instrument || 'guitar',
      });
      return formatToolResult(tpl);
    }

    case 'interval_theory_voicing': {
      const v = analyzeVoicing(
        {
          tuning: args.tuning || 'standard',
          grip: args.grip || null,
          contacts: args.contacts || null,
          root: args.root || null,
          capo: Number(args.capo || 0),
        },
        ROOT,
      );
      return formatToolResult(v, !v.ok);
    }

    case 'interval_corpus_validate': {
      const res = validateMarkdownText(args.markdown, {
        hintDomain: args.domain || null,
        root: ROOT,
      });
      return formatToolResult(
        {
          ok: res.ok,
          domain: res.domain,
          id: res.id,
          wordCount: res.wordCount,
          errors: res.errors,
          warnings: res.warnings,
        },
        !res.ok,
      );
    }

    case 'interval_corpus_upsert': {
      const val = validateMarkdownText(args.markdown, {
        hintDomain: args.domain || null,
        root: ROOT,
      });
      if (!val.ok) {
        return formatToolResult(
          {
            ok: false,
            stage: 'validation',
            domain: val.domain,
            id: val.id,
            errors: val.errors,
            warnings: val.warnings,
          },
          true,
        );
      }
      const staged = stageMarkdownItem(args.markdown, {
        hintDomain: args.domain || val.domain,
        root: ROOT,
      });
      const relPath = path.relative(ROOT, staged.path).replace(/\\/g, '/');
      if (!args.build) {
        return formatToolResult({
          ok: true,
          staged: relPath,
          domain: staged.domain,
          id: staged.id,
          warnings: val.warnings,
          note: 'Staged cleanly. Call interval_corpus_build when ready to compile into content.json/index.html.',
        });
      }
      const buildRes = buildStagedCorpus({ root: ROOT, runAppBuild: true, dryRun: false });
      return formatToolResult(
        {
          ok: buildRes.ok,
          staged: relPath,
          domain: staged.domain,
          id: staged.id,
          build: buildRes,
        },
        !buildRes.ok,
      );
    }

    case 'interval_corpus_build': {
      const res = buildStagedCorpus({
        root: ROOT,
        dryRun: Boolean(args.dryRun),
        runAppBuild: args.runAppBuild !== false,
      });
      return formatToolResult(res, !res.ok);
    }

    case 'interval_packet_export': {
      const res = exportPacket({
        title: args.title || 'Interval Content Corpus Collaboration Packet',
        brief: args.brief || undefined,
        items: args.items || [],
        search: args.search || '',
        root: ROOT,
      });
      return formatToolResult({
        ok: true,
        path: path.relative(ROOT, res.path).replace(/\\/g, '/'),
        bytes: res.bytes,
        approxTokens: res.approxTokens,
      });
    }

    default:
      throw Object.assign(new Error(`Unknown tool: ${name}`), { code: -32601 });
  }
}

function handleResourceRead(uri) {
  const fileMap = {
    'interval://design/tess-voice': path.join(ROOT, 'dev', 'design', 'TESS_VOICE.md'),
    'interval://design/reading-tools': path.join(ROOT, 'dev', 'design', 'READING_TOOLS.md'),
    'interval://design/terms': path.join(ROOT, 'dev', 'design', 'TERMS.md'),
  };
  if (fileMap[uri]) {
    return {
      contents: [
        {
          uri,
          mimeType: 'text/markdown',
          text: fs.readFileSync(fileMap[uri], 'utf8'),
        },
      ],
    };
  }
  if (uri === 'interval://corpus/overview') {
    return {
      contents: [
        {
          uri,
          mimeType: 'application/json',
          text: JSON.stringify(getCorpusOverview(ROOT), null, 2),
        },
      ],
    };
  }
  throw Object.assign(new Error(`Unknown resource URI: ${uri}`), { code: -32602 });
}

function handlePromptGet(name, args = {}) {
  if (name === 'author-behind-the-song') {
    return {
      description: `Behind the Song authoring workflow for ${args.song || 'target song'}`,
      messages: [
        {
          role: 'user',
          content: {
            type: 'text',
            text: `Let's create an interactive Interval *Behind the Song* study (id: \`${args.id || 'BTS-NEW'}\`) for **${args.song || 'the song'}**.
1. First read \`interval://design/tess-voice\` and call \`interval_corpus_get\` on \`reading:BTS-CREEP\` to study the 8-chapter analytical teaching-reduction structure.
2. Call \`interval_theory_voicing\` to verify every compact triad, barre grip, transposition, and ukulele transfer voicing before writing any \`contacts\` or \`grips\`.
3. Include a \`[[tool play ...]]\` study arrangement, \`iv-video\` official YouTube reference with listening checkpoints, the teaching reduction notice quote, progressive \`iv-lab\` chapters, and Practice tool handoffs.
4. Validate with \`interval_corpus_validate\`, fix any voice or route warnings, and stage with \`interval_corpus_upsert\`.`,
          },
        },
      ],
    };
  }
  if (name === 'author-lesson') {
    return {
      description: `Tess Calder lesson workflow for ${args.topic || 'topic'}`,
      messages: [
        {
          role: 'user',
          content: {
            type: 'text',
            text: `Author an Interval reading on **${args.topic || 'this concept'}** for **${args.instrument || 'guitar'}**.
1. Read \`interval://design/tess-voice\` and \`interval://design/reading-tools\`.
2. Search related readings and terms with \`interval_corpus_search\` so links and terminology stay consistent.
3. Verify any chord grips or figure pitches with \`interval_theory_voicing\`.
4. Validate with \`interval_corpus_validate\` and save with \`interval_corpus_upsert\`.`,
          },
        },
      ],
    };
  }
  if (name === 'expand-terms-and-facts') {
    return {
      description: `Expand terms and Stand fact cards for ${args.topic || 'topic'}`,
      messages: [
        {
          role: 'user',
          content: {
            type: 'text',
            text: `Search existing terms and Stand fact cards around **${args.topic || 'this topic'}** using \`interval_corpus_search\`, identify gaps or missing per-instrument (\`ukulele\`, \`bass\`, \`banjo\`) variants, validate every draft with \`interval_corpus_validate\`, and stage them with \`interval_corpus_upsert\`.`,
          },
        },
      ],
    };
  }
  throw Object.assign(new Error(`Unknown prompt: ${name}`), { code: -32602 });
}

// ============================================================================
// JSON-RPC 2.0 Dispatcher & Dual-Mode Framing (Newline JSON + Content-Length)
// ============================================================================

let useContentLengthFraming = false;

function sendMessage(msg) {
  const payload = JSON.stringify(msg);
  if (useContentLengthFraming) {
    const byteLen = Buffer.byteLength(payload, 'utf8');
    process.stdout.write(`Content-Length: ${byteLen}\r\n\r\n${payload}`);
  } else {
    process.stdout.write(`${payload}\n`);
  }
}

function handleRpcMessage(msg) {
  if (!msg || typeof msg !== 'object') return;
  const { id, method, params } = msg;

  // Notifications have no `id` and expect no response
  if (id === undefined || id === null) return;

  try {
    let result;
    switch (method) {
      case 'initialize':
        result = {
          protocolVersion: params?.protocolVersion || '2024-11-05',
          capabilities: {
            tools: {},
            resources: {},
            prompts: {},
          },
          serverInfo: SERVER_INFO,
        };
        break;
      case 'ping':
        result = {};
        break;
      case 'tools/list':
        result = { tools: TOOLS };
        break;
      case 'tools/call':
        result = handleToolCall(params?.name, params?.arguments || {});
        break;
      case 'resources/list':
        result = { resources: RESOURCES };
        break;
      case 'resources/read':
        result = handleResourceRead(params?.uri);
        break;
      case 'prompts/list':
        result = { prompts: PROMPTS };
        break;
      case 'prompts/get':
        result = handlePromptGet(params?.name, params?.arguments || {});
        break;
      default:
        throw Object.assign(new Error(`Method not found: ${method}`), { code: -32601 });
    }
    sendMessage({ jsonrpc: '2.0', id, result });
  } catch (err) {
    sendMessage({
      jsonrpc: '2.0',
      id,
      error: {
        code: err.code || -32603,
        message: err.message || String(err),
      },
    });
  }
}

// Keep stdout pure for JSON-RPC even if imported helpers log diagnostics
console.log = (...args) => process.stderr.write(args.join(' ') + '\n');

let rxBuf = Buffer.alloc(0);

function drainBuffer() {
  while (rxBuf.length > 0) {
    const headStr = rxBuf.subarray(0, Math.min(rxBuf.length, 64)).toString('utf8');
    if (/^Content-Length:/i.test(headStr)) {
      useContentLengthFraming = true;
      const sepIdx = rxBuf.indexOf('\r\n\r\n');
      if (sepIdx < 0) return;
      const header = rxBuf.subarray(0, sepIdx).toString('utf8');
      const m = /Content-Length:\s*(\d+)/i.exec(header);
      if (!m) {
        rxBuf = rxBuf.subarray(sepIdx + 4);
        continue;
      }
      const bodyLen = Number(m[1]);
      if (rxBuf.length < sepIdx + 4 + bodyLen) return;
      const bodyStr = rxBuf.subarray(sepIdx + 4, sepIdx + 4 + bodyLen).toString('utf8');
      rxBuf = rxBuf.subarray(sepIdx + 4 + bodyLen);
      try {
        handleRpcMessage(JSON.parse(bodyStr));
      } catch (err) {
        process.stderr.write(`MCP parse error: ${err.message}\n`);
      }
    } else {
      const nlIdx = rxBuf.indexOf(0x0a); // '\n'
      if (nlIdx < 0) return;
      const lineStr = rxBuf.subarray(0, nlIdx).toString('utf8').trim();
      rxBuf = rxBuf.subarray(nlIdx + 1);
      if (!lineStr) continue;
      try {
        handleRpcMessage(JSON.parse(lineStr));
      } catch (err) {
        process.stderr.write(`MCP line parse error: ${err.message}\n`);
      }
    }
  }
}

process.stdin.on('data', (chunk) => {
  rxBuf = Buffer.concat([rxBuf, chunk]);
  drainBuffer();
});
