/**
 * Interval Corpus · Unified Store, Deep Validator, Scaffolder & Build Pipeline.
 * Coordinates all 7 corpus domains across live Interval data and staged Markdown sources in dev/corpus/src/.
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import {
  ROOT,
  loadInstruments,
  analyzeVoicing,
  checkContact,
  resolveTuning,
  parseNoteMidi,
  parsePitchClass,
  loadRouteRegistry,
  loadDrawable,
  LAB_PLAY_MODES,
  validateHref,
  loadScaleIds,
  loadRoutines,
  routineLinkError,
  REMOVED_EXERCISES,
  LAB_SPELL,
  normSpell,
} from './theory.mjs';
import { lintTessVoice } from './voice.mjs';
import {
  readTermSources,
  compileTerms,
  readFactSources,
  upsertFactInPySource,
  compileFacts,
  ALL_FACT_TAGS,
  loadPartnerLex,
  compileLickbook,
} from './builders.mjs';
import {
  parseCorpusMarkdown,
  readingToMarkdown,
  exampleToMarkdown,
  termToMarkdown,
  factToMarkdown,
  progressionToMarkdown,
  lickToMarkdown,
  formatLickbookSection,
} from './markdown.mjs';

export const CORPUS_SRC_DIR = path.join(ROOT, 'dev', 'corpus', 'src');
export const CORPUS_LAYER_PATH = path.join(ROOT, 'dev', 'content', 'layers', 'corpus.json');

const DOMAIN_SUBDIRS = {
  reading: 'readings',
  example: 'examples',
  term: 'terms',
  fact: 'facts',
  progression: 'progressions',
  lick: 'licks',
  collection: 'collections',
};

// ============================================================================
// 1. LIVE CORPUS LOADER & SEARCH
// ============================================================================

export function loadLiveCorpus(root = ROOT) {
  const contentIdx = JSON.parse(fs.readFileSync(path.join(root, 'content.json'), 'utf8'));
  const contentTxt = JSON.parse(fs.readFileSync(path.join(root, 'content-text.json'), 'utf8'));

  const readings = new Map();
  for (const idxRow of contentIdx.readings || []) {
    const body = contentTxt.bodies?.[idxRow.id] || {};
    readings.set(idxRow.id, { ...idxRow, ...body });
  }

  const examples = new Map(Object.entries(contentTxt.examples || {}));
  const collections = new Map((contentIdx.collections || []).map((c) => [c.id, c]));

  const termSrc = readTermSources(root);
  const topicMap = new Map(termSrc.topics.map(([id, name]) => [id, name]));
  const terms = new Map(Object.entries(termSrc.terms));

  const factSrc = readFactSources(root);
  const facts = new Map(factSrc.cards.map((c) => [c.id, c]));

  const progCatPath = path.join(root, 'dev', 'src', 'band', 'progressions.json');
  const progCat = fs.existsSync(progCatPath)
    ? JSON.parse(fs.readFileSync(progCatPath, 'utf8'))
    : { version: 1, genres: [], rarity: {}, aliases: {}, progressions: [] };
  const progressions = new Map((progCat.progressions || []).map((p) => [p.id, p]));

  const lickRes = compileLickbook({ root, write: false });
  const licks = lickRes.entries;

  return {
    readings,
    examples,
    collections,
    terms,
    termTopics: topicMap,
    facts,
    progressions,
    progressionCatalogue: progCat,
    licks,
  };
}

export function getCorpusOverview(root = ROOT) {
  const c = loadLiveCorpus(root);
  const inst = loadInstruments(root);
  const reg = loadRouteRegistry(root);
  const byKind = {};
  const byInst = {};
  for (const r of c.readings.values()) {
    byKind[r.kind || 'lesson'] = (byKind[r.kind || 'lesson'] || 0) + 1;
    byInst[r.instrument || 'guitar'] = (byInst[r.instrument || 'guitar'] || 0) + 1;
  }
  const staged = listStagedFiles(root);
  return {
    counts: {
      readings: c.readings.size,
      readingsByKind: byKind,
      readingsByInstrument: byInst,
      examples: c.examples.size,
      collections: c.collections.size,
      terms: c.terms.size,
      termTopics: c.termTopics.size,
      facts: c.facts.size,
      progressions: c.progressions.size,
      licks: c.licks.size,
      stagedMarkdownFiles: staged.length,
    },
    collections: [...c.collections.values()].map((col) => ({
      id: col.id,
      title: col.title || col.id,
      instrument: col.instrument || null,
      itemCount: (col.items || []).length,
      items: col.items || [],
    })),
    termTopics: [...c.termTopics.entries()].map(([id, title]) => ({ id, title })),
    instruments: inst.instruments.map((i) => ({ id: i.id, name: i.name, frets: i.frets, tunings: i.tunings })),
    drills: [...reg.drills].sort(),
    stagedFiles: staged.map((f) => path.relative(root, f).replace(/\\/g, '/')),
  };
}

export function searchCorpus(query, { domain = 'all', limit = 25, instrument = null, root = ROOT } = {}) {
  const c = loadLiveCorpus(root);
  const q = String(query || '').trim().toLowerCase();
  const tokens = q.split(/\s+/).filter(Boolean);
  const results = [];

  const scoreMatch = (id, title, text) => {
    if (!tokens.length) return 1;
    const idLow = String(id).toLowerCase();
    const titleLow = String(title || '').toLowerCase();
    const textLow = String(text || '').toLowerCase();
    let score = 0;
    if (idLow === q) score += 100;
    else if (idLow.includes(q)) score += 45;
    if (titleLow.includes(q)) score += 35;
    for (const tok of tokens) {
      if (idLow.includes(tok)) score += 18;
      else if (titleLow.includes(tok)) score += 12;
      else if (textLow.includes(tok)) score += 5;
      else return 0;
    }
    return score;
  };

  if (domain === 'all' || domain === 'reading') {
    for (const r of c.readings.values()) {
      if (instrument && r.instrument && r.instrument !== instrument) continue;
      const hay = [
        r.summary,
        r.kicker,
        r.topic,
        ...(r.keywords || []),
        ...(r.asks || []),
        ...(r.blocks || []).map((b) => b.html || b.text || b.title || '').slice(0, 20),
      ].join(' ');
      const sc = scoreMatch(r.id, r.title, hay);
      if (sc > 0) {
        results.push({
          domain: 'reading',
          id: r.id,
          kind: r.kind,
          instrument: r.instrument,
          title: r.title,
          summary: r.summary || r.kicker || '',
          score: sc,
        });
      }
    }
  }

  if (domain === 'all' || domain === 'example') {
    for (const ex of c.examples.values()) {
      if (instrument && ex.instrument && ex.instrument !== instrument) continue;
      const sc = scoreMatch(ex.id, ex.title, `${ex.description || ''} ${(ex.variants || []).map((v) => v.label).join(' ')}`);
      if (sc > 0) {
        results.push({
          domain: 'example',
          id: ex.id,
          instrument: ex.instrument,
          title: ex.title,
          summary: `${(ex.variants || []).length} variant(s) · ${ex.description || ''}`.trim(),
          score: sc,
        });
      }
    }
  }

  if (domain === 'all' || domain === 'term') {
    for (const t of c.terms.values()) {
      const sVal = t.f.get('s::')?.val || '';
      const akaVal = t.f.get('aka::')?.val || '';
      const sc = scoreMatch(t.id, t.title, `${t.topic} ${akaVal} ${sVal}`);
      if (sc > 0) {
        results.push({
          domain: 'term',
          id: t.id,
          topic: t.topic,
          title: t.title,
          summary: sVal,
          score: sc,
        });
      }
    }
  }

  if (domain === 'all' || domain === 'fact') {
    for (const f of c.facts.values()) {
      if (instrument && !f.tags.includes(instrument)) continue;
      const sc = scoreMatch(f.id, f.k, `${f.tags.join(' ')} ${f.t}`);
      if (sc > 0) {
        results.push({
          domain: 'fact',
          id: f.id,
          kind: f.k,
          title: `${f.id} (${f.k})`,
          summary: f.t,
          score: sc,
        });
      }
    }
  }

  if (domain === 'all' || domain === 'progression') {
    for (const p of c.progressions.values()) {
      const sc = scoreMatch(p.id, p.roman, `${(p.genres || []).join(' ')} ${(p.aka || []).join(' ')} ${p.mood} ${p.why}`);
      if (sc > 0) {
        results.push({
          domain: 'progression',
          id: p.id,
          title: `${p.id} · ${p.roman} (${p.mode})`,
          summary: p.why,
          score: sc,
        });
      }
    }
  }

  if (domain === 'all' || domain === 'lick') {
    for (const [id, lk] of c.licks.entries()) {
      const sc = scoreMatch(id, lk.name, `${lk.about} ${lk.try} ${(lk.line || []).join(' ')}`);
      if (sc > 0) {
        results.push({
          domain: 'lick',
          id,
          title: `${id} · ${lk.name}`,
          summary: lk.about,
          score: sc,
        });
      }
    }
  }

  results.sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));
  return results.slice(0, limit);
}

export function getItemAsMarkdown(domain, id, root = ROOT) {
  // Check staged file first so in-progress edits appear immediately
  const subdir = DOMAIN_SUBDIRS[domain];
  if (subdir) {
    const stagedPath = path.join(root, 'dev', 'corpus', 'src', subdir, `${id}.md`);
    if (fs.existsSync(stagedPath)) {
      return { source: 'staged', path: stagedPath, markdown: fs.readFileSync(stagedPath, 'utf8') };
    }
  }

  const c = loadLiveCorpus(root);
  if (domain === 'reading') {
    const r = c.readings.get(id);
    if (!r) return null;
    return { source: 'live', id, markdown: readingToMarkdown(r) };
  }
  if (domain === 'example') {
    const ex = c.examples.get(id);
    if (!ex) return null;
    return { source: 'live', id, markdown: exampleToMarkdown(ex) };
  }
  if (domain === 'term') {
    const t = c.terms.get(id);
    if (!t) return null;
    return { source: 'live', id, markdown: termToMarkdown(t, c.termTopics.get(t.topic) || '') };
  }
  if (domain === 'fact') {
    const f = c.facts.get(id);
    if (!f) return null;
    return { source: 'live', id, markdown: factToMarkdown(f) };
  }
  if (domain === 'progression') {
    const p = c.progressions.get(id);
    if (!p) return null;
    return { source: 'live', id, markdown: progressionToMarkdown(p) };
  }
  if (domain === 'lick') {
    const lk = c.licks.get(id);
    if (!lk) return null;
    return { source: 'live', id, markdown: lickToMarkdown(id, lk) };
  }
  return null;
}

// ============================================================================
// 2. DEEP VALIDATOR (Tess Voice + Music Theory + Route Resolution)
// ============================================================================

// Read nested lab versions and table cells without treating IDs and route names as copy.
function collectCopy(value, parts, field = '') {
  if (Array.isArray(value)) {
    for (const item of value) collectCopy(item, parts, field);
  } else if (value && typeof value === 'object') {
    for (const [key, item] of Object.entries(value)) collectCopy(item, parts, key);
  } else if (typeof value === 'string' &&
      /^(title|summary|objective|html|text|listen|lead|items|head|rows|label|caption|alt|prompt|question|answer|kicker|playLabel|hint|reveal|q|a|throughLabel|metric|cta|changed|stayed|ghosts|receipt|stateLabel|tempoWord|refs|name|degreeWord|role)$/.test(field)) {
    parts.push(value);
  }
}

// Only infer contacts when the table explicitly gives the string order and a note column.
function validateFretTable(b, tuning, root, errors, loc) {
  const frets = b.head?.findIndex(h => /^Frets(?:, strings| on(?: strings)?) \d/i.test(h)) ?? -1;
  const notes = b.head?.findIndex(h => /^(Sounding|Guitar notes|Notes(, low to high)?)$/i.test(h)) ?? -1;
  if (frets < 0 || notes < 0) return;
  let strings = b.head[frets].match(/\d+/g).map(Number);
  if (strings.length === 2 && b.head[frets].includes('→') && strings[0] > strings[1])
    strings = Array.from({length:strings[0]-strings[1]+1}, (_,i) => strings[0]-i);
  const tokens = s => String(s).replace(/<[^>]+>/g,'').trim().split(/[\s,–-]+/);
  for (const [i,row] of b.rows.entries()) {
    const positions = tokens(row[frets]), pitches = tokens(row[notes]);
    const where = loc + ' row ' + (i+1);
    const sounding = positions.flatMap((fret, j) => /^[xX×]$/.test(fret) ? [] : [j]);
    if (positions.length !== strings.length || pitches.length !== sounding.length) {
      errors.push(where + ': string, fret and note counts differ');
      continue;
    }
    sounding.forEach((index,j) => {
      const string = strings[index];
      const contact = checkContact(string, Number(positions[index]), { tuning }, root);
      const midi = parseNoteMidi(pitches[j]);
      if (!contact.ok) errors.push(where + ': ' + contact.error);
      else if (midi === null ? parsePitchClass(pitches[j]) !== contact.pc : midi !== contact.midi)
        errors.push(where + ': string ' + string + ' sounds ' + contact.note + ', printed ' + pitches[j]);
    });
  }
}

export function validateLiveLibrary({root = ROOT, corpus = loadLiveCorpus(root)} = {}) {
  const registry = loadRouteRegistry(root);
  const errors = [], warnings = [];
  for (const [domain, items] of [['reading',corpus.readings], ['example',corpus.examples]]) {
    if (!items.size) errors.push('No live ' + domain + 's');
    for (const [id,item] of items) {
      if (!id || id !== item.id) errors.push(domain + ' ' + id + ': missing or inconsistent id');
      if (domain === 'reading' && !item.blocks?.length) errors.push(id + ': missing body');
      const result = validateParsedItem({domain, [domain]:item}, {root, corpus, registry});
      errors.push(...result.errors.map(msg => id + ': ' + msg));
      warnings.push(...result.warnings.map(msg => id + ': ' + msg));
    }
  }
  return {ok: !errors.length, errors, warnings, readings:corpus.readings.size, examples:corpus.examples.size};
}

export function reportLiveLibrary(root = ROOT) {
  const result = validateLiveLibrary({root});
  console.log('Live library: ' + result.readings + ' readings, ' + result.examples + ' examples, ' +
    result.warnings.length + ' advisories, ' + (result.ok ? 'PASS' : 'FAIL'));
  console.log('Staged files: ' + listStagedFiles(root).length);
  for (const error of result.errors) console.error('  ERROR ' + error);
  return result.ok;
}

export function validateParsedItem(parsed, { root = ROOT, extraReadings = [], extraExamples = [], extraTerms = [],
  corpus, registry = loadRouteRegistry(root, extraReadings, extraTerms) } = {}) {
  const errors = [];
  const warnings = [];
  const c = corpus ?? loadLiveCorpus(root);
  const knownExamples = new Set([...c.examples.keys(), ...extraExamples]);

  if (parsed.domain === 'reading') {
    const drawable = loadDrawable(root);
    const r = parsed.reading;
    for (const ex of parsed.inlineExamples || []) knownExamples.add(ex.id);

    // 1. Metadata checks
    if (!r.title) errors.push(`Reading ${r.id}: missing title`);
    if (!r.summary) warnings.push(`Reading ${r.id}: missing summary (shown on Library cards and search)`);

    // 2. Gather prose for Tess voice lint
    const proseParts = [];
    collectCopy(r, proseParts);
    const voice = lintTessVoice(proseParts.join('\n'), { domain: 'reading', kind: r.kind });
    for (const e of voice.errors) errors.push(`Voice (${e.rule}): ${e.message}`);
    for (const w of voice.warnings) warnings.push(`Voice (${w.rule}): ${w.message}`);

    // 3. Validate related readings & handoff tools
    for (const relId of r.related || []) {
      if (!registry.readings.has(relId)) {
        errors.push(`Reading ${r.id}: related reading "${relId}" does not exist`);
      }
    }
    for (const tl of r.tools || []) {
      const hr = validateHref(tl.href, registry);
      if (!hr.ok) errors.push(`Reading ${r.id} tool "${tl.label}": ${hr.error}`);
    }

    // 4. Validate blocks: inline links, figures, tools, labs, checkpoints
    for (const [idx, b] of (r.blocks || []).entries()) {
      const loc = `block #${idx + 1} (${b.t})`;
      // Check inline <a href="...">
      const htmlStr = [b.html, ...(b.items || []), ...((b.rows || []).flat())].filter(Boolean).join(' ');
      for (const m of htmlStr.matchAll(/href="([^"]+)"/g)) {
        const hr = validateHref(m[1], registry);
        if (!hr.ok) errors.push(`Reading ${r.id} ${loc}: ${hr.error}`);
      }
      // The graded Practice room is gone. These three checks ran only after a build (dev/tests/lesson_tools.mjs)
      // until 19 December 2026; here they stop the reading before it is built.
      const blockJson = JSON.stringify(b);
      for (const m of blockJson.matchAll(/href=\\?"(#\/practice\/[^"\\]*)/g)) {
        if (!/^#\/practice\/compare\b/.test(m[1])) errors.push(`Reading ${r.id} ${loc}: links to ${m[1]} in its text; only Compare is left of those routes`);
      }
      for (const name of REMOVED_EXERCISES) {
        if (blockJson.includes(`<strong>${name}</strong>`)) errors.push(`Reading ${r.id} ${loc}: tells the reader to use “${name}”, which was removed`);
      }
      // Older labs show their note as a reference on purpose. A lesson on the FS path asks first, so it may not use it.
      if (/^FS\d+$/.test(r.id) && /"predict"\s*:/.test(blockJson)) {
        errors.push(`Reading ${r.id} ${loc}: "predict" prints the answer straight away, so ask in the prose and answer behind ??`);
      }

      if (b.t === 'figure') {
        if (!knownExamples.has(b.example)) {
          errors.push(`Reading ${r.id} ${loc}: figure references unknown example "${b.example}"`);
        }
      }

      const defaultTuning = b.tuning || b.inst || r.instrument || 'standard';
      if (b.t === 'table') validateFretTable(b, defaultTuning, root, errors, loc);
      if (b.t === 'tool') {
        if (!drawable.tools.has(b.tool)) {
          errors.push(`Reading ${r.id} ${loc}: [[tool ${b.tool}]] draws nothing in this build (use one of: ${[...drawable.tools].join(', ')})`);
        }
        if (b.tool === 'play') {
          if (b.track || b.section) {
            const catalog = path.join(root, 'dev', 'src', 'band', 'tracks-v2.json');
            const tracks = JSON.parse(fs.readFileSync(catalog, 'utf8')).tracks;
            const target = tracks.find(t => t.id === b.track);
            const sections = target?.sections.filter(s => s.ref && s.ref === b.section);
            const [min,max] = target?.tempoRange || [40,240];
            if (!target || sections.length !== 1 || !sections[0].roman) {
              errors.push(`Reading ${r.id} ${loc}: unknown Jam track or section "${b.track}/${b.section}"`);
            }
            if (b.bars || b.lib || b.vars || b.keys || b.groove || b.gap || b.style || b.meter || b.mode || b.scale) {
              errors.push(`Reading ${r.id} ${loc}: a named track section owns its score, meter and style`);
            }
            if (b.tempo != null && !(+b.tempo >= min && +b.tempo <= max)) {
              errors.push(`Reading ${r.id} ${loc}: tempo outside ${min}–${max} bpm`);
            }
          }
          if (b.lib && !registry.progressions.has(b.lib)) {
            errors.push(`Reading ${r.id} ${loc}: unknown Jam progression lib="${b.lib}"`);
          }
          if (b.groove && registry.grooves.size > 0 && !registry.grooves.has(b.groove)) {
            errors.push(`Reading ${r.id} ${loc}: unknown groove="${b.groove}"`);
          }
          if (b.grips && b.grips !== 'no') {
            for (const gSpec of String(b.grips).split(',')) {
              const colon = gSpec.indexOf(':');
              if (colon > 0) {
                const chordName = gSpec.slice(0, colon).trim();
                const gripFrets = gSpec.slice(colon + 1).trim();
                const v = analyzeVoicing({ grip: gripFrets, tuning: defaultTuning, root: chordName[0] }, root);
                for (const ge of v.errors) errors.push(`Reading ${r.id} ${loc} grip "${gSpec}": ${ge}`);
              }
            }
          }
        }
        if (b.tool === 'chords' && b.chords) {
          for (const gSpec of String(b.chords).split(',')) {
            const colon = gSpec.indexOf(':');
            if (colon > 0) {
              const chordName = gSpec.slice(0, colon).trim();
              const gripFrets = gSpec.slice(colon + 1).trim();
              const v = analyzeVoicing({ grip: gripFrets, tuning: defaultTuning, root: chordName[0] }, root);
              for (const ge of v.errors) errors.push(`Reading ${r.id} ${loc} chord "${gSpec}": ${ge}`);
            }
          }
        }
        if (b.tool === 'routine') {
          // The routines and their links are read from readtools.js, so a routine added or re-pointed there is checked here.
          const routines = loadRoutines(root);
          if (!b.id || !routines.has(b.id)) {
            errors.push(`Reading ${r.id} ${loc}: unknown routine id "${b.id || ''}" (expected one of: ${[...routines.keys()].join(', ')})`);
          } else {
            for (const href of routines.get(b.id)) {
              const why = routineLinkError(href, registry);
              if (why) errors.push(`Reading ${r.id} ${loc}: routine "${b.id}" has a step that opens nothing: ${why}`);
            }
          }
        }
        if (b.tool === 'chords' && b.name != null && b.name !== 'no') {
          errors.push(`Reading ${r.id} ${loc}: [[tool chords name=${b.name}]] is not a setting (leave name out, or write name=no to hide the chord’s name)`);
        }
        if (b.tool === 'chords' && b.name === 'no' && !b.title) {
          errors.push(`Reading ${r.id} ${loc}: [[tool chords name=no]] needs a title that does not name the chord, since the card no longer prints one for it`);
        }
        if (b.tool === 'sliderule') {
          const validModes = new Set(['lydian', 'major', 'ionian', 'mixolydian', 'dorian', 'minor', 'aeolian', 'phrygian', 'locrian']);
          if (b.mode && !validModes.has(String(b.mode).toLowerCase())) {
            errors.push(`Reading ${r.id} ${loc}: unknown sliderule mode "${b.mode}"`);
          }
          if (b.key && !/^[A-G][#b♯♭]?$/.test(String(b.key).trim())) {
            errors.push(`Reading ${r.id} ${loc}: invalid sliderule key "${b.key}"`);
          }
        }
      }

      if (b.t === 'lens' && b.lens && !drawable.lenses.has(b.lens)) {
        errors.push(`Reading ${r.id} ${loc}: unknown figure "${b.lens}" (use one of: ${[...drawable.lenses].join(', ')})`);
      }

      if (b.t === 'lab' && (!b.kind || b.kind === 'neck')) {
        const checkPlay = (mode, where) => {
          if (mode && !LAB_PLAY_MODES.has(mode)) errors.push(`Reading ${r.id} ${loc}${where}: play "${mode}" is silent (use one of: ${[...LAB_PLAY_MODES].join(', ')})`);
        };
        checkPlay(b.play, '');
        for (const st of [...(b.states || []), ...(b.versions || []).flatMap((v) => v.states || [])]) checkPlay(st.play, ` state "${st.id || st.label}"`);
        const scaleIds = loadScaleIds(root);
        const checkSpell = (list, where) => {
          for (const s of [].concat(list || [])) {
            if (!LAB_SPELL.test(String(s).trim())) errors.push(`Reading ${r.id} ${loc}${where}: spell "${s}" is not a scale degree (write "♯5", "♭5" or "♯4")`);
          }
        };
        checkSpell(b.spell, '');
        const checkState = (st, labelPrefix) => {
          const stTuning = st.tuning || defaultTuning;
          checkSpell(st.spell, ` ${labelPrefix}`);
          if (st.frameScale && !scaleIds.has(st.frameScale)) {
            errors.push(`Reading ${r.id} ${loc} ${labelPrefix}: frameScale "${st.frameScale}" is not a scale the lab can spell from, so the lab would not draw (use one of: ${[...scaleIds].join(', ')})`);
          }
          if (Array.isArray(st.contacts)) {
            const v = analyzeVoicing({ contacts: st.contacts, tuning: stTuning, root: st.root || b.tonic || null }, root);
            for (const ge of v.errors) errors.push(`Reading ${r.id} ${loc} ${labelPrefix}: ${ge}`);
            for (const gw of v.warnings) warnings.push(`Reading ${r.id} ${loc} ${labelPrefix}: ${gw}`);
            // A root on a state spells every note from that root's major scale. The lowered fifth of a diminished chord
            // then prints as ♯11 and the raised fifth of an augmented chord as ♭6, each on the wrong letter.
            const rootPc = st.root ? parsePitchClass(String(st.root)) : null;
            if (rootPc != null && v.notes.length) {
              const iv = new Set(v.notes.map((n) => (((n.pc - rootPc) % 12) + 12) % 12));
              const spelled = new Set([].concat(st.spell || b.spell || []).map(normSpell));
              if (iv.has(3) && iv.has(6) && !iv.has(7) && st.frameScale !== 'locrian' && !spelled.has('♭5')) {
                errors.push(`Reading ${r.id} ${loc} ${labelPrefix}: a diminished chord on a root needs "frameScale": "locrian" on the state, or its ♭5 is drawn as ♯11 with the wrong letter`);
              }
              if (iv.has(4) && iv.has(8) && !iv.has(7) && !spelled.has('♯5')) {
                errors.push(`Reading ${r.id} ${loc} ${labelPrefix}: an augmented chord on a root needs "spell": ["♯5"] on the state, or its ♯5 is drawn as ♭6 with the wrong letter`);
              }
            }
          }
        };
        for (const st of b.states || []) checkState(st, `state "${st.id || st.label}"`);
        for (const ver of b.versions || []) {
          for (const st of ver.states || []) {
            checkState({ ...st, tuning: st.tuning || ver.tuning || defaultTuning }, `version "${ver.id}" state "${st.id || st.label}"`);
          }
        }
      }
    }

    return { ok: errors.length === 0, domain: 'reading', id: r.id, errors, warnings, wordCount: voice.wordCount };
  }

  if (parsed.domain === 'example') {
    const ex = parsed.example;
    if (!ex.variants || !ex.variants.length) {
      errors.push(`Example ${ex.id}: has no variants`);
    }
    for (const v of ex.variants || []) {
      const setup = {...ex.setup, ...v.setup};
      // Scores store string 1 first, the reverse of the instrument registry.
      const tuning = Array.isArray(setup.tuning) ? [...setup.tuning].reverse() : setup.tuning || ex.instrument;
      const resolved = resolveTuning(tuning, root);
      const loc = 'Example ' + ex.id + ' / ' + v.id;
      if (!resolved) { errors.push(loc + ': Unknown tuning ' + tuning); continue; }
      for (const [i,event] of (v.score || []).entries()) {
        if (!event.contact) continue;
        const {string, fret} = event.contact;
        const pitch = checkContact(string, fret, {tuning:resolved.tun.id, capo:setup.capo}, root);
        if (!pitch.ok || pitch.midi !== event.midi)
          errors.push(loc + ' event ' + (i+1) + ': ' + (pitch.error || 'expected MIDI ' + pitch.midi + ', got ' + event.midi));
      }
    }
    const voice = lintTessVoice(
      [ex.title, ex.description, ...(ex.variants || []).map((v) => `${v.label} ${v.description || ''}`)].join('\n'),
      { domain: 'example', kind: 'reference' },
    );
    for (const e of voice.errors) errors.push(`Voice (${e.rule}): ${e.message}`);
    return { ok: errors.length === 0, domain: 'example', id: ex.id, errors, warnings };
  }

  if (parsed.domain === 'term') {
    const m = parsed.meta;
    if (!m.s) errors.push(`Term ${parsed.id}: missing required short explanation "s:"`);
    if (!c.termTopics.has(parsed.topic) && !parsed.topicTitle) {
      errors.push(`Term ${parsed.id}: topic "${parsed.topic}" is not one of [${[...c.termTopics.keys()].join(', ')}] (or supply topicTitle: to add a new topic)`);
    }
    for (const [k, v] of Object.entries(m)) {
      if (k === 's' || k.startsWith('s[') || k === 'x' || k.startsWith('x[')) {
        const isS = k === 's' || k.startsWith('s[');
        const voice = lintTessVoice(String(v), { domain: 'term', kind: 'reference', checkAccidentals: true });
        for (const e of voice.errors) errors.push(`Term ${parsed.id} ${k}: ${e.message}`);
        const wc = String(v).trim().split(/\s+/).length;
        const cap = isS ? 52 : 26;
        if (wc > cap) warnings.push(`Term ${parsed.id} ${k}: ${wc} words (aim for ${cap} or fewer)`);
      }
      if (k === 'read' || k.startsWith('read[')) {
        if (!registry.readings.has(String(v).trim())) {
          errors.push(`Term ${parsed.id} ${k}: unknown reading "${v}"`);
        }
      }
      if (/^(see|practice|jam)(\[|$)/.test(k)) {
        const parts = String(v).split('|').map((p) => p.trim());
        if (parts.length < 2) {
          errors.push(`Term ${parsed.id} ${k}: expected "Label | #/route"`);
        } else {
          const hr = validateHref(parts[1], registry);
          if (!hr.ok) errors.push(`Term ${parsed.id} ${k}: ${hr.error}`);
        }
      }
      if (k === 'needs' || k === 'rel') {
        const list = Array.isArray(v) ? v : String(v).split(';').map((x) => x.trim()).filter(Boolean);
        for (const refId of list) {
          if (refId === parsed.id) errors.push(`Term ${parsed.id}: lists itself in ${k}`);
          else if (!registry.terms.has(refId)) errors.push(`Term ${parsed.id} ${k}: unknown term "${refId}"`);
        }
      }
    }
    return { ok: errors.length === 0, domain: 'term', id: parsed.id, errors, warnings };
  }

  if (parsed.domain === 'fact') {
    const card = parsed.card;
    if (!['fact', 'history', 'quip'].includes(card.k)) {
      errors.push(`Fact ${card.id}: kind "${card.k}" must be fact, history, or quip`);
    }
    if (!card.t) errors.push(`Fact ${card.id}: missing card text`);
    if (card.t.length > 240) {
      errors.push(`Fact ${card.id}: ${card.t.length} characters exceeds 240-character cap`);
    }
    if (!card.tags.length) errors.push(`Fact ${card.id}: requires at least one tag`);
    const badTags = card.tags.filter((t) => !ALL_FACT_TAGS.has(t));
    if (badTags.length) {
      errors.push(`Fact ${card.id}: unknown tag(s) [${badTags.join(', ')}]. Valid tags: ${[...ALL_FACT_TAGS].sort().join(', ')}`);
    }
    if (card.go) {
      const hr = validateHref(card.go[1], registry);
      if (!hr.ok) errors.push(`Fact ${card.id} go link: ${hr.error}`);
    }
    const voice = lintTessVoice(card.t, { domain: 'fact', kind: 'reference' });
    for (const e of voice.errors) errors.push(`Fact ${card.id}: ${e.message}`);
    return { ok: errors.length === 0, domain: 'fact', id: card.id, errors, warnings };
  }

  if (parsed.domain === 'progression') {
    const p = parsed.progression;
    if (!p.roman) errors.push(`Progression ${p.id}: missing roman numerals (e.g. "I V vi IV")`);
    if (!p.why) errors.push(`Progression ${p.id}: missing "why" explanation prose`);
    if (!['common', 'interesting', 'exotic'].includes(p.rarity)) {
      errors.push(`Progression ${p.id}: rarity "${p.rarity}" must be common, interesting, or exotic`);
    }
    const validGenres = new Set(c.progressionCatalogue.genres || []);
    for (const g of p.genres || []) {
      if (validGenres.size && !validGenres.has(g)) {
        errors.push(`Progression ${p.id}: unknown genre "${g}" (valid: ${[...validGenres].join(', ')})`);
      }
    }
    const voice = lintTessVoice(p.why, { domain: 'progression', kind: 'reference' });
    for (const e of voice.errors) errors.push(`Progression ${p.id}: ${e.message}`);
    return { ok: errors.length === 0, domain: 'progression', id: p.id, errors, warnings };
  }

  if (parsed.domain === 'lick') {
    const e = parsed.entry;
    const LEX = loadPartnerLex(root);
    const L = LEX.get(e.id);
    const special = /^(dev|note):/.test(e.id) || e.id === 'tihai';
    if (!L && !special) {
      warnings.push(`Lick ${e.id}: not currently in partner.js Brain.LEX (remember to add its degree note entry to partner.js before building licks.json)`);
    }
    const CAP = { line: 190, about: 430, try: 280, quip: 170, name: 40 };
    if (e.name.length > CAP.name) errors.push(`Lick ${e.id}: name exceeds ${CAP.name} chars`);
    if (!e.about) errors.push(`Lick ${e.id}: missing "about"`);
    if (L && !e.line.length) errors.push(`Lick ${e.id}: missing "line"`);
    if (L && !e.try) errors.push(`Lick ${e.id}: missing "try"`);
    for (const k of ['about', 'try']) {
      if (e[k]) {
        if (e[k].length > CAP[k]) errors.push(`Lick ${e.id} ${k}: ${e[k].length} chars exceeds cap ${CAP[k]}`);
        if (/\{/.test(e[k])) errors.push(`Lick ${e.id} ${k}: degree tokens {…} belong in "line" only`);
        if (!/[.?!:)”’]$/.test(e[k])) errors.push(`Lick ${e.id} ${k}: must end with sentence punctuation`);
      }
    }
    const SEMI = { 1: 0, b2: 1, 2: 2, '#2': 3, b3: 3, 3: 4, 4: 5, '#4': 6, b5: 6, 5: 7, '#5': 8, b6: 8, 6: 9, b7: 10, 7: 11 };
    const played = L
      ? new Set(
          L.notes
            .flatMap((n) => [n.semi, ...(n.art.bend ? [n.semi - n.art.bend] : [])])
            .map((x) => ((x % 12) + 12) % 12),
        )
      : null;
    for (const ln of e.line || []) {
      if (ln.length > CAP.line) errors.push(`Lick ${e.id} line: ${ln.length} chars exceeds cap ${CAP.line}`);
      for (const m of ln.matchAll(/\{([^}]*)\}/g)) {
        const tok = m[1];
        if (tok === 'key' || tok === 'chord' || tok === 'from') continue;
        const dm = /^[+-]*([b#]?[1-7])$/.exec(tok);
        if (!dm) errors.push(`Lick ${e.id}: unknown degree token {${tok}}`);
        else if (played && !played.has(SEMI[dm[1]])) {
          errors.push(`Lick ${e.id}: line names {${tok}}, a degree the lick never plays in partner.js`);
        }
      }
    }
    const voice = lintTessVoice([e.about, e.try, ...(e.line || []), ...(e.quip || [])].join('\n'), {
      domain: 'lick',
      kind: 'reference',
    });
    for (const ve of voice.errors) errors.push(`Lick ${e.id}: ${ve.message}`);
    return { ok: errors.length === 0, domain: 'lick', id: e.id, errors, warnings };
  }

  if (parsed.domain === 'collection') {
    return { ok: true, domain: 'collection', id: parsed.collection.id, errors, warnings };
  }

  return { ok: false, domain: parsed.domain, id: 'unknown', errors: [`Unsupported domain ${parsed.domain}`], warnings };
}

export function validateMarkdownText(markdownText, { hintDomain = null, filePath = '', root = ROOT } = {}) {
  try {
    const parsed = parseCorpusMarkdown(markdownText, { hintDomain, filePath, root });
    const res = validateParsedItem(parsed, { root });
    return { ...res, parsed };
  } catch (err) {
    return {
      ok: false,
      domain: hintDomain || 'unknown',
      id: 'parse-error',
      errors: [err.message || String(err)],
      warnings: [],
      parsed: null,
    };
  }
}

// ============================================================================
// 3. STAGING, APPLYING & DETERMINISTIC REBUILD
// ============================================================================

export function listStagedFiles(root = ROOT) {
  const base = path.join(root, 'dev', 'corpus', 'src');
  if (!fs.existsSync(base)) return [];
  const out = [];
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.isFile() && entry.name.endsWith('.md')) out.push(full);
    }
  };
  walk(base);
  return out.sort();
}

export function stageMarkdownItem(markdownText, { hintDomain = null, root = ROOT } = {}) {
  const parsed = parseCorpusMarkdown(markdownText, { hintDomain, root });
  const id =
    parsed.reading?.id ||
    parsed.example?.id ||
    parsed.id ||
    parsed.card?.id ||
    parsed.progression?.id ||
    parsed.entry?.id ||
    parsed.collection?.id;
  const subdir = DOMAIN_SUBDIRS[parsed.domain];
  if (!subdir || !id) throw new Error('Cannot determine domain/id for staging');
  const dir = path.join(root, 'dev', 'corpus', 'src', subdir);
  fs.mkdirSync(dir, { recursive: true });
  const safeName = id.replace(/:/g, '__');
  const dst = path.join(dir, `${safeName}.md`);
  fs.writeFileSync(dst, markdownText.replace(/\r\n/g, '\n').trim() + '\n', 'utf8');
  return { domain: parsed.domain, id, path: dst, parsed };
}

function upsertTermInTxtSources(parsedTerm, root = ROOT) {
  const termsDir = path.join(root, 'dev', 'content', 'terms');
  const files = fs.readdirSync(termsDir).filter((f) => f.endsWith('.txt')).sort();
  const headerRe = new RegExp(`^@ ${parsedTerm.id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} \\| `, 'm');

  // 1. If the term already exists in one of 01..06-*.txt, update that block in place.
  for (const f of files) {
    const full = path.join(termsDir, f);
    const raw = fs.readFileSync(full, 'utf8');
    const eol = raw.includes('\r\n') ? '\r\n' : '\n';
    const norm = raw.replace(/\r\n/g, '\n');
    if (!headerRe.test(norm)) continue;

    const lines = norm.split('\n');
    const startIdx = lines.findIndex((l) => l.startsWith(`@ ${parsedTerm.id} | `));
    if (startIdx >= 0) {
      let endIdx = startIdx + 1;
      while (endIdx < lines.length && lines[endIdx].trim() !== '' && !lines[endIdx].startsWith('@ ') && !lines[endIdx].startsWith('# topic ')) {
        endIdx++;
      }
      lines.splice(startIdx, endIdx - startIdx, ...parsedTerm.txtBlock.split('\n'));
      fs.writeFileSync(full, lines.join(eol), 'utf8');
      return full;
    }
  }

  // 2. Otherwise append under matching `# topic <id> | ...` in an existing file, or create 06-corpus.txt.
  const topicRe = new RegExp(`^# topic ${parsedTerm.topic.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} \\| `, 'm');
  for (const f of files) {
    const full = path.join(termsDir, f);
    const raw = fs.readFileSync(full, 'utf8');
    const eol = raw.includes('\r\n') ? '\r\n' : '\n';
    const norm = raw.replace(/\r\n/g, '\n');
    if (!topicRe.test(norm)) continue;

    const lines = norm.split('\n');
    const tIdx = lines.findIndex((l) => l.startsWith(`# topic ${parsedTerm.topic} | `));
    // Find end of this topic section
    let insertAt = lines.length;
    for (let k = tIdx + 1; k < lines.length; k++) {
      if (lines[k].startsWith('# topic ')) {
        insertAt = k;
        break;
      }
    }
    while (insertAt > tIdx + 1 && lines[insertAt - 1].trim() === '') insertAt--;
    lines.splice(insertAt, 0, '', ...parsedTerm.txtBlock.split('\n'));
    fs.writeFileSync(full, lines.join(eol).replace(/\n{3,}/g, '\n\n').trim() + eol, 'utf8');
    return full;
  }

  // New topic -> dev/content/terms/06-corpus.txt
  const corpusTxt = path.join(termsDir, '06-corpus.txt');
  const existing = fs.existsSync(corpusTxt) ? fs.readFileSync(corpusTxt, 'utf8').replace(/\r\n/g, '\n').trim() + '\n\n' : '# Interval terms · corpus additions.\n\n';
  const topicLine = `# topic ${parsedTerm.topic} | ${parsedTerm.topicTitle || parsedTerm.topic}`;
  fs.writeFileSync(corpusTxt, `${existing}${topicLine}\n\n${parsedTerm.txtBlock}\n`, 'utf8');
  return corpusTxt;
}

function upsertProgressionInCatalogue(prog, root = ROOT) {
  const catPath = path.join(root, 'dev', 'src', 'band', 'progressions.json');
  const cat = JSON.parse(fs.readFileSync(catPath, 'utf8'));
  const idx = (cat.progressions || []).findIndex((p) => p.id === prog.id);
  if (idx >= 0) {
    cat.progressions[idx] = { ...cat.progressions[idx], ...prog };
  } else {
    cat.progressions.push(prog);
  }
  fs.writeFileSync(catPath, JSON.stringify(cat, null, 2) + '\n', 'utf8');
  return catPath;
}

function upsertLickInLickbook(entry, root = ROOT) {
  const lbPath = path.join(root, 'dev', 'src', 'partner', 'lickbook.md');
  const raw = fs.readFileSync(lbPath, 'utf8');
  const eol = raw.includes('\r\n') ? '\r\n' : '\n';
  const lines = raw.replace(/\r\n/g, '\n').split('\n');
  const startIdx = lines.findIndex((l) => l.startsWith(`## ${entry.id} · `));
  const blockLines = formatLickbookSection(entry).split('\n');

  if (startIdx >= 0) {
    let endIdx = startIdx + 1;
    while (endIdx < lines.length && !/^#{1,2} /.test(lines[endIdx])) {
      endIdx++;
    }
    while (endIdx > startIdx + 1 && lines[endIdx - 1].trim() === '') endIdx--;
    lines.splice(startIdx, endIdx - startIdx, ...blockLines);
  } else {
    while (lines.length && lines[lines.length - 1].trim() === '') lines.pop();
    lines.push('', ...blockLines, '');
  }
  fs.writeFileSync(lbPath, lines.join(eol).replace(/(\r?\n){3,}/g, `${eol}${eol}`).trim() + eol, 'utf8');
  return lbPath;
}

/**
 * Compile all staged items in dev/corpus/src/, validate everything across cross-references,
 * write layer/source updates, and optionally run build_node.mjs build + check.
 */
function planLayer(root, items) {
  const file = path.join(root, 'dev', 'content', 'layers', 'corpus.json');
  const saved = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
  const layer = JSON.parse(saved ?? '{}');
  const readings = new Set(), examples = new Set(), collections = new Set();
  const claim = (ids, id) => {
    if (!id || ids.has(id)) throw new Error('Missing or duplicate staged ID: ' + id);
    ids.add(id);
  };
  const addExample = ex => {
    claim(examples, ex.id);
    layer.examples = { ...layer.examples, [ex.id]: ex };
  };
  function collection(id) {
    const list = layer.collections ??= [];
    let col = list.find(c => c.id === id);
    if (!col) list.push(col = { id });
    return col;
  }
  function addTo(col, entry) {
    if (col.items?.includes(entry.id)) return;
    const entries = col.add ??= [];
    const index = entries.findIndex(e => e.id === entry.id);
    if (index < 0) entries.push(entry);
    else entries[index] = entry;
  }

  // Staging is a partial overlay. Preserve unstaged IDs, patch order and unknown fields.
  const live = JSON.parse(fs.readFileSync(path.join(root, 'content.json'), 'utf8'));
  for (const { parsed } of items) {
    if (parsed.domain === 'collection') {
      const { id, add = [], ...fields } = parsed.collection;
      claim(collections, id);
      const col = collection(id);
      if (fields.items) {
        const existing = live.collections.find(c => c.id === id)?.items ?? [];
        const missing = [...new Set([...existing, ...(col.items || [])])]
          .filter(item => !fields.items.includes(item) && !col.add?.some(a => a.id === item) && !add.some(a => a.id === item));
        if (missing.length) throw new Error('Refusing to remove items from ' + id + ': ' + missing.join(', '));
      }
      Object.assign(col, fields);
      for (const entry of add) addTo(col, entry);
    } else if (parsed.domain === 'reading') {
      const r = parsed.reading;
      claim(readings, r.id);
      if (!r.blocks?.length) throw new Error('Refusing empty reading: ' + r.id);
      if (layer.patches?.some(p => p.reading === r.id && (p.replaceBlocks || p.blocks?.length)))
        throw new Error('Resolve existing body patches before staging ' + r.id);
      const list = layer.readings ??= [];
      const index = list.findIndex(x => x.id === r.id);
      if (index < 0) list.push(r);
      else list[index] = r;
      for (const ex of parsed.inlineExamples || []) addExample(ex);
    } else if (parsed.domain === 'example') addExample(parsed.example);
  }
  // Apply reading placements after explicit path definitions, regardless of file order.
  for (const { parsed } of items) {
    if (!parsed.collectionOp) continue;
    const { collectionId, readingId: id, after } = parsed.collectionOp;
    collections.add(collectionId);
    addTo(collection(collectionId), after ? { id, after } : { id });
  }
  const text = JSON.stringify(layer, null, 2) + '\n';
  return { file, text, changed: text !== saved,
    touched: { readings: readings.size, examples: examples.size, collections: collections.size } };
}

export function buildStagedCorpus({ root = ROOT, runAppBuild = true, dryRun = false, only = null } = {}) {
  const files = listStagedFiles(root).filter(f => !only || path.resolve(f) === path.resolve(root,only));
  if (only && files.length !== 1) throw new Error('Expected one staged source: ' + only);
  const parsedItems = [];
  const errors = [];
  const warnings = [];

  for (const f of files) {
    try {
      const text = fs.readFileSync(f, 'utf8');
      const parsed = parseCorpusMarkdown(text, { filePath: f, root });
      parsedItems.push({ file: f, parsed });
    } catch (err) {
      errors.push(`${path.relative(root, f)}: ${err.message}`);
    }
  }

  // Collect newly staged IDs so cross-references within the same batch validate cleanly!
  const extraReadings = parsedItems.filter((x) => x.parsed.domain === 'reading').map((x) => x.parsed.reading.id);
  const extraExamples = [
    ...parsedItems.filter((x) => x.parsed.domain === 'example').map((x) => x.parsed.example.id),
    ...parsedItems.filter((x) => x.parsed.domain === 'reading').flatMap((x) => (x.parsed.inlineExamples || []).map((e) => e.id)),
  ];
  const extraTerms = parsedItems.filter((x) => x.parsed.domain === 'term').map((x) => x.parsed.id);

  for (const item of parsedItems) {
    const res = validateParsedItem(item.parsed, { root, extraReadings, extraExamples, extraTerms });
    for (const e of res.errors) errors.push(`${path.relative(root, item.file)}: ${e}`);
    for (const w of res.warnings) warnings.push(`${path.relative(root, item.file)}: ${w}`);
  }

  let plan;
  if (!errors.length && parsedItems.some(({ parsed }) => ['reading', 'example', 'collection'].includes(parsed.domain))) {
    try { plan = planLayer(root, parsedItems); }
    catch (err) { errors.push(err.message); }
  }
  if (errors.length > 0 || dryRun) {
    return {
      ok: errors.length === 0,
      dryRun,
      stagedCount: files.length,
      errors,
      warnings,
    };
  }

  let touchedTerms = false;
  let touchedFacts = false;
  let touchedProgressions = false;
  let touchedLicks = false;

  for (const { parsed } of parsedItems) {
    if (parsed.domain === 'term') {
      upsertTermInTxtSources(parsed, root);
      touchedTerms = true;
    } else if (parsed.domain === 'fact') {
      upsertFactInPySource(parsed.card, root);
      touchedFacts = true;
    } else if (parsed.domain === 'progression') {
      upsertProgressionInCatalogue(parsed.progression, root);
      touchedProgressions = true;
    } else if (parsed.domain === 'lick') {
      upsertLickInLickbook(parsed.entry, root);
      touchedLicks = true;
    }
  }

  if (touchedTerms) {
    const tRes = compileTerms({ root, write: true, extraReadings });
    if (!tRes.ok) return { ok: false, stagedCount: files.length, errors: tRes.errors, warnings };
  }
  if (touchedFacts) {
    const fRes = compileFacts({ root, write: true });
    if (!fRes.ok) return { ok: false, stagedCount: files.length, errors: fRes.errors, warnings };
  }
  if (touchedLicks) {
    const lRes = compileLickbook({ root, write: true });
    if (!lRes.ok) return { ok: false, stagedCount: files.length, errors: lRes.errors, warnings };
  }

  if (plan?.changed) {
    const temp = plan.file + '.' + process.pid + '.tmp';
    fs.writeFileSync(temp, plan.text, { flag: 'wx' });
    try { fs.renameSync(temp, plan.file); }
    finally { fs.rmSync(temp, { force: true }); }
  }
  let buildOutput = '';
  if (runAppBuild && files.length) {
    const buildScript = path.join(root, 'dev', 'tools', 'build_node.mjs');
    buildOutput = execFileSync(process.execPath, [buildScript, 'build'], { cwd: root, encoding: 'utf8' });
    execFileSync(process.execPath, [buildScript, 'check'], { cwd: root, encoding: 'utf8' });
  }

  return {
    ok: true,
    stagedCount: files.length,
    layerWritten: !!plan?.changed,
    touched: {
      ...(plan?.touched ?? { readings: 0, examples: 0, collections: 0 }),
      terms: touchedTerms,
      facts: touchedFacts,
      progressions: touchedProgressions,
      licks: touchedLicks,
    },
    buildOutput: buildOutput.trim(),
    errors: [],
    warnings,
  };
}

// ============================================================================
// 4. TEMPLATES / SCAFFOLDING FOR ALL 7 DOMAINS
// ============================================================================

export function scaffoldTemplate(domain, id, { kind = 'lesson', instrument = 'guitar' } = {}) {
  if (domain === 'reading' && kind === 'song') {
    return `---
domain: reading
id: ${id}
title: "Song Title: Inside the harmonic move"
kicker: "Behind the Song · Artist · 16 min"
kind: song
topic: Chords & Harmony
instrument: ${instrument}
minutes: 16
fresh: true
collection: songs after:BTS-CREEP
summary: "Trace the voice-leading thread across the progression, hear how one altered note reshapes the key, and build a study variation of your own."
related: [BTS-CREEP, E07, E19]
keywords:
  - behind the song
  - voice leading
  - borrowed chord
asks:
  - how do the chords of this song work
  - what key is this song in
tools:
  - Inspect in Chord X-Ray | #/fretboard/chords?key=G&scale=major&from=library | chord-xray
  - Jam study progression | #/jam?key=G&mode=major&bars=I%20V%20vi%20IV&tempo=92&style=rock&from=library | jam
sources:
  - Open Music Theory — Mode mixture & voice leading | https://viva.pressbooks.pub/openmusictheory/
---

**You already know how the chords sound from across the room. Now listen inside them.**

Play the four-chord study reduction below first so the sound is in your ears before we name a single interval.

[[tool play id="${id.toLowerCase()}-jam" name="Study arrangement" key=G mode=major bars="I V vi IV" tempo=92 meter="4/4" style=indie grips="G:355433,D:x57775,Em:x79987,C:x35553" lead="Press **Play along** to hear the harmonic cycle, or tap any chord chart to hear its strings."]]

\`\`\`iv-video
id: ${id.toLowerCase()}-video
youtube: XFkzRNyygfk
title: "Official recording · Artist — Song Title (Year)"
lead: "Keep the original recording close as a reference point. Checkpoints below return to specific moments."
credit: "Official artist upload via YouTube privacy-enhanced player (youtube-nocookie.com)."
checkpoints:
  - 0:00 | Verse opening | 0:00 — Clean guitar states the harmonic cycle.
  - 0:45 | Chorus arrival | 0:45 — Listen for the upper voice holding steady while the bass drops.
\`\`\`

> **Teaching reduction notice:** This cycle isolates the song’s harmonic core for study. All interactive figures and variations below are original Interval study arrangements — never a full tablature, score, or lyric transcription.

## 1. Open the shape {#ch1-open-the-shape}

Start with a compact three-string triad on strings 4, 3, and 2: frets \`5–4–3\` give \`G3 – B3 – D4\`.

\`\`\`iv-lab
{
  "kind": "neck",
  "id": "${id.toLowerCase()}-ch1-seed",
  "kicker": "Chapter 1 · Compact seed",
  "title": "Three adjacent strings carry the full triad",
  "tonic": "G",
  "scale": "major",
  "tuning": "standard",
  "neck": { "from": 1, "to": 8 },
  "exact": true,
  "bpm": 84,
  "play": "chord",
  "states": [
    {
      "id": "g-triad",
      "label": "G triad (5-4-3)",
      "root": "G",
      "contacts": [[4, 5, "mid1"], [3, 4, "mid2"], [2, 3, "thread"]],
      "refs": [["Strings 4–3–2", "5–4–3"], ["Pitches", "G3 · B3 · D4"]],
      "listen": "One root, one third, one fifth — light enough to hear every moving voice."
    }
  ]
}
\`\`\`

## 2. Follow the moving voice {#ch2-moving-voice}

Move two frets higher to A major (\`7–6–5\`) and check whether the upper voice still sits on string 2. If a string buzzes, roll onto the fingertip just behind the fret wire.

> Compact three-string triads let you hear which note stays still and which note moves by a single fret.
`;
  }

  if (domain === 'reading') {
    return `---
domain: reading
id: ${id}
title: "Clear, direct lesson title"
kind: ${kind}
topic: Chords & Harmony
instrument: ${instrument}
minutes: 6
summary: "One or two plain sentences naming what you will play, hear, and carry away."
related: [B00, E07]
keywords:
  - chords
  - voice leading
---

Pick up where your fingers already feel at home on open \`Em\` and \`Am\`, and listen to what connects them. Today is about moving between two chords without lifting every finger at once.

[[tool chords chords=Em,Am practice=1 lead="Tap each box to hear the target sound before putting your fingers down."]]

## Keep the shared finger down {#shared-finger}

1. Fret \`Em\` and pluck strings 5 and 4 one at a time so both ring clearly.
2. Keep your index or middle finger anchored while the other fingers step across to \`Am\`, because an anchored finger gives the hand a fixed reference point.
3. If string 2 sounds muted on \`Am\`, arch your ring finger slightly so its pad clears the string below.

[[tool changes set=Em,Am mode=prep lead="Check **What stays** before trying the change in time."]]

> A clean chord change starts by leaving down any finger the two grips share.

## Try it in another pair {#transfer}

Compare \`Am\` and \`C\` on the same strings. Name which fingers stay put when you switch between them.

?? Your index finger on string 2 fret 1 and middle finger on string 4 fret 2 both stay in place; only your ring finger moves to string 5 fret 3.

Next time we put the change against a steady four-beat count so your strumming hand never waits for your fretting hand.
`;
  }

  if (domain === 'example') {
    return `---
domain: example
id: ${id}
title: "Compact triad voice-leading figure"
instrument: ${instrument}
tuning: ${instrument === 'ukulele' ? 'ukuleleHighG' : instrument === 'bass' ? 'bassStandard' : instrument === 'banjo' ? 'banjoOpenG' : 'standard'}
capo: 0
bpm: 76
source: "Original Interval study figure"
---
Play each three-string grip cleanly and follow the top note on string 2.

## Variant: g-to-c | G major to C/G on strings 4–3–2
root: G
scale: major
tones: G:1 B:3 D:5
description: String 4 stays on G3 while strings 3 and 2 rise into C and E.
events:
  - 0.0 | 1.5 | 4:5=G3 3:4=B3 2:3=D4
  - 2.0 | 1.5 | 4:5=G3 3:5=C4 2:5=E4
`;
  }

  if (domain === 'term') {
    return `---
domain: term
id: ${id}
title: "Concept Title"
topic: harmony
aka: concept title; concept titles
needs: chord; triad
rel: voice-leading; inversion
hear: G3+B3+D4 | G3+C4+E4
read: E07
see: Chord X-Ray | #/fretboard/chords
practice: Triads | #/practice/triads?level=1
s: "One or two crisp sentences (15–45 words): answer first, then one concrete rule of thumb."
x: "Fret 5–4–3 on strings 4, 3, and 2, then keep fret 5 and bar frets 5–5 on strings 3 and 2."
x[ukulele]: "Fret 0–0–0–3 for C, then drop to 2–0–1–0 for F and listen to the shared C4 and A4/G4."
---
`;
  }

  if (domain === 'fact') {
    return `---
domain: fact
id: ${id}
kind: fact
tags: [guitar, harmony, chords]
go: "Triads | #/practice/triads"
---

A major triad and its relative minor share two of their three notes. Change one note by a whole step — in C major, move G up to A — and the whole mood shifts from bright to minor without moving your hand.
`;
  }

  if (domain === 'progression') {
    return `---
domain: progression
id: ${id}
roman: "I III IV iv"
mode: major
rarity: interesting
genres: [Rock, Punk & Indie, Pop]
mood: Bittersweet
style: indie
tempo: 92
aka: [Puff change, Chromatic inner-line loop]
---

Home opens bright, III lifts a chromatic half step toward IV, and the borrowed minor iv settles back into the fifth of home. One rising-and-falling inner voice holds all four bars together.
`;
  }

  if (domain === 'lick') {
    return `---
domain: lick
id: ${id}
name: "The half-step sigh"
line:
  - "Over {chord}: {5} up to {6}, then {b6} falling cleanly back to {5}."
about: "Borrowing the minor sixth for a single beat puts a quiet pull right above the fifth of the key. Because the fifth stands still underneath it, the ear follows the half-step fall effortlessly."
try: "Play the fifth on string 2, slide up two frets, then drop to one fret above the fifth before landing back where you started."
quip: "One fret up, one fret down: half of romantic harmony fits inside two centimetres."
---
`;
  }

  throw new Error(`Unknown scaffold domain "${domain}"`);
}
