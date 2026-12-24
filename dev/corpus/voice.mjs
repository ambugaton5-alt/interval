/**
 * Interval Corpus · Tess Calder Voice, Typography & Inline Markdown Engine.
 * Canon: dev/design/TESS_VOICE.md, dev/content/tools/build.py.txt, dev/content/tools/lint.py.txt,
 * dev/tools/terms.py.txt, and dev/tools/lickbook.mjs.txt.
 */

export function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function unescapeHtml(s) {
  return String(s)
    .replace(/&ldquo;/g, '“')
    .replace(/&rdquo;/g, '”')
    .replace(/&lsquo;/g, '‘')
    .replace(/&rsquo;/g, '’')
    .replace(/&ndash;/g, '–')
    .replace(/&mdash;/g, '—')
    .replace(/&hellip;/g, '…')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

/**
 * Matches terms.py.txt `smart(t)` byte for byte.
 */
export function smartTermQuotes(t) {
  let s = String(t).replace(/(?<=[A-Za-z0-9♯♭])'/g, '’');
  const out = [];
  let dq = true;
  for (const ch of s) {
    if (ch === '"') {
      out.push(dq ? '“' : '”');
      dq = !dq;
    } else {
      out.push(ch);
    }
  }
  s = out.join('');
  s = s.replace(/'(?=\S)/g, '‘');
  return s.replace(/'/g, '’');
}

/**
 * Matches build.py.txt `typo(s)` while preserving `<code>...</code>` inner text untouched except HTML escaping.
 */
export function typoHtml(htmlStr) {
  const out = [];
  let inCode = 0;
  for (const part of String(htmlStr).split(/(<[^>]+>)/)) {
    if (part.startsWith('<')) {
      if (/^<code\b/i.test(part)) inCode++;
      else if (/^<\/code>/i.test(part)) inCode = Math.max(0, inCode - 1);
      out.append ? out.append(part) : out.push(part);
      continue;
    }
    if (inCode > 0) {
      out.push(part);
      continue;
    }
    let p = part;
    p = p.replace(/(\w)'(\w)/g, '$1’$2');
    p = p.replace(/(^|[\s(\[“])'/g, '$1‘').replace(/'/g, '’');
    p = p.replace(/(^|[\s(\[])"/g, '$1“').replace(/"/g, '”');
    p = p.replace(/ -- /g, ' – ').replace(/\.\.\./g, '…');
    p = p.replace(/\b([Pp])ractis(e|es|ed|ing)\b/g, '$1ractic$2');
    out.push(p);
  }
  return out.join('');
}

/**
 * Convert inline Markdown (`code`, [link](href), **bold**, *italic*) to Interval's HTML with curly typography.
 */
export function inlineMarkdownToHtml(text) {
  // Split out inline code spans first so markdown characters inside `...` are preserved literally.
  const segments = String(text).split(/(`[^`]+`)/g);
  const rendered = segments.map((seg) => {
    if (seg.startsWith('`') && seg.endsWith('`') && seg.length >= 2) {
      return `<code>${escapeHtml(seg.slice(1, -1))}</code>`;
    }
    let s = escapeHtml(seg);
    s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, href) => `<a href="${href}">${label}</a>`);
    s = s.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/(?<![\w*])\*(?!\s)(.+?)(?<!\s)\*(?![\w*])/g, '<em>$1</em>');
    return s;
  });
  return typoHtml(rendered.join(''));
}

/**
 * Reverse Interval's inline HTML back into clean authoring Markdown for round-trip inspection & editing.
 */
export function htmlToInlineMarkdown(html) {
  if (!html) return '';
  // If the paragraph contains complex raw HTML like nested <ul><li>, preserve inner items or return readable form.
  if (/<(ul|ol|div|br)\b/i.test(html)) {
    // Keep clean HTML tags if structural, or convert basic inline tags around them
    let s = String(html);
    s = s.replace(/<code>([\s\S]*?)<\/code>/gi, (_, c) => `\`${unescapeHtml(c)}\``);
    s = s.replace(/<strong>([\s\S]*?)<\/strong>/gi, '**$1**');
    s = s.replace(/<em>([\s\S]*?)<\/em>/gi, '*$1*');
    s = s.replace(/<a\s+href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi, '[$2]($1)');
    return unescapeHtml(s);
  }
  let s = String(html);
  s = s.replace(/<code>([\s\S]*?)<\/code>/gi, (_, c) => `\`${unescapeHtml(c)}\``);
  s = s.replace(/<a\s+href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi, '[$2]($1)');
  s = s.replace(/<strong>([\s\S]*?)<\/strong>/gi, '**$1**');
  s = s.replace(/<b>([\s\S]*?)<\/b>/gi, '**$1**');
  s = s.replace(/<em>([\s\S]*?)<\/em>/gi, '*$1*');
  s = s.replace(/<i>([\s\S]*?)<\/i>/gi, '*$1*');
  return unescapeHtml(s);
}

export function slugify(s) {
  return unescapeHtml(String(s).replace(/<[^>]+>/g, ''))
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

// Hard-banned phrases from TESS_VOICE.md ("Never" section), terms.py.txt, and lickbook.mjs.txt
const HARD_BANNED = [
  { id: 'lets', re: /\blet['’]s\b/i, hint: 'Remove "Let’s" — start directly with the action or sound ("Play string 6…").' },
  { id: 'great-job', re: /\bgreat job\b/i, hint: 'Remove praise clichés ("Great job").' },
  { id: 'magic', re: /\bmagic(al)?\b/i, hint: 'Remove "magic/magical" — explain the concrete musical mechanism.' },
  { id: 'journey', re: /\bjourney\b/i, hint: 'Remove "journey".' },
  { id: 'unlock', re: /\bunlock(s|ed|ing)?\b/i, hint: 'Remove "unlock" — state plainly what the shape or concept lets you play.' },
  { id: 'dive', re: /\b(deep[- ]dive|dive in|dive into)\b/i, hint: 'Remove "dive in / deep dive".' },
  { id: 'secret', re: /\bsecret(s)?\b/i, hint: 'Remove "secret".' },
  { id: 'superpower', re: /\bsuperpower(s)?\b/i, hint: 'Remove "superpower".' },
  { id: 'game-changer', re: /\bgame[- ]changer\b/i, hint: 'Remove "game-changer".' },
  { id: 'heres-the-thing', re: /\bhere['’]s (the thing|where|what|why|how)\b/i, hint: 'Cut throat-clearing ("Here’s the thing…"); state the point straight away.' },
  { id: 'real-trick', re: /\bthe real trick\b/i, hint: 'Avoid "the real trick".' },
  { id: 'turns-out', re: /\bit turns out\b/i, hint: 'Avoid "it turns out".' },
  { id: 'practise-uk', re: /\bpractis(e|es|ed|ing)\b/i, hint: 'House spelling: always "practice/practicing/practiced" (noun and verb).' },
  { id: 'not-just-x', re: /\b(isn['’]t|aren['’]t|not)\s+just\b[^.?!]{1,65}\b(it['’]s|they['’]re|but)\b/i, hint: 'Avoid the Claude antithesis cliché ("It’s not just X — it’s Y"). State the concrete musical fact directly.' },
  { id: 'meta-click', re: /\b(where everything clicks|changes how you see|you['’]ll immediately (understand|see)|what makes this so effective|that['’]s the (beauty|power) of)\b/i, hint: 'Show the musical contrast directly instead of announcing that it is insightful.' },
  { id: 'slop-vocab', re: /\b(effortless(ly)?|transformative|paradigm|tapestry|demystify|demystifying|powerhouse|arsenal|blueprint|elevate|holistic|nuanced)\b/i, hint: 'Cut generic AI filler vocabulary; use plain musician language.' },
];

// Advisory style checks from dev/content/tools/lint.py.txt & TESS_VOICE.md
const ADVISORY_PATTERNS = [
  { id: 'most-famous', re: /\b(the most famous|more songs than anyone could count)\b/gi, maxPerReading: 0, hint: 'Avoid unverifiable hype ("the most famous").' },
  { id: 'not-X-but-Y', re: /\b(isn['’]t|aren['’]t|not|wasn['’]t)\b[^.?!]{1,60}[,;:.]\s*(it['’]s|they['’]re|but|it is)\b/gi, maxPerReading: 1, hint: 'Reversal formula ("It isn’t X. It’s Y.") appears more than once in this reading.' },
  { id: 'personified-music', re: /\b(chord|note|scale|interval|fret|string)s?\s+(wants?|says?|talks?|dances?|insists?|begs?)\b/gi, maxPerReading: 0, hint: 'Do not personify notes, scales, or instruments ("wants", "says", "dances").' },
  { id: 'personified-adverb', re: /\b(cheerfully|happily|politely|stubbornly|lovingly|smugly)\b/gi, maxPerReading: 0, hint: 'Avoid cute personified adverbs.' },
  { id: 'feel-claims', re: /\byou(['’]ll)? (feel|felt)\b/gi, maxPerReading: 0, hint: 'Tess never claims to know what the student felt — phrase conditionally ("If it feels tight…").' },
  { id: 'rhetorical-did-you-notice', re: /\bdid you notice\b/gi, maxPerReading: 0, hint: 'Avoid rhetorical "Did you notice?".' },
  { id: 'recap-label', re: /^(Previously|Last time|Last lesson|Quick recap)\s*:/gim, maxPerReading: 0, hint: 'Never start a recap with a label like "Last time:" or "Quick recap:".' },
  { id: 'hype-words', re: /\b(delve|seamless|crucial|supercharge|awesome)\b/gi, maxPerReading: 0, hint: 'Avoid generic AI/marketing adjectives ("delve", "seamless", "crucial", "awesome").' },
  { id: 'stop-start-formula', re: /\bstop\s+[a-z]+ing\b[^.?!]{1,40}\bstart\s+[a-z]+ing\b/gi, maxPerReading: 0, hint: 'Avoid formulaic "Stop X-ing, start Y-ing" framing.' },
  { id: 'emdash-density', re: /—/g, maxPerReading: 6, hint: 'Too many em-dashes in one reading; break into spoken sentences.' },
];

/**
 * Strip inline code spans and HTML tags so prose rules don't false-positive on code/chord tokens like `F#m7` or `#/jam`.
 */
function stripCodeAndTags(s) {
  return String(s)
    .replace(/<code>[\s\S]*?<\/code>/gi, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/<[^>]+>/g, ' ');
}

/**
 * Lint a piece of prose or an entire reading/item against Tess Calder's voice rules.
 * @param {string} prose
 * @param {{ domain?: string, kind?: string, strictExclaim?: boolean, checkAccidentals?: boolean }} opts
 */
export function lintTessVoice(prose, opts = {}) {
  const { domain = 'reading', kind = 'lesson', checkAccidentals = false } = opts;
  const clean = stripCodeAndTags(prose);
  const errors = [];
  const warnings = [];

  for (const rule of HARD_BANNED) {
    const m = rule.re.exec(clean);
    if (m) {
      errors.push({
        rule: rule.id,
        match: m[0],
        message: `${rule.hint} (matched "${m[0]}")`,
      });
    }
  }

  if (checkAccidentals) {
    const accMatch = /\b([A-G](#|b(?=[\s,.;:)]|$|\d)))/.exec(clean);
    if (accMatch) {
      errors.push({
        rule: 'ascii-accidental',
        match: accMatch[0],
        message: `Write accidentals in prose using ♯ and ♭ glyphs (found "${accMatch[0]}").`,
      });
    }
  }

  for (const rule of ADVISORY_PATTERNS) {
    const matches = [...clean.matchAll(rule.re)];
    if (matches.length > rule.maxPerReading) {
      warnings.push({
        rule: rule.id,
        count: matches.length,
        match: matches[0][0],
        message: `${rule.hint} (${matches.length} occurrence${matches.length === 1 ? '' : 's'}, e.g. "${matches[0][0]}")`,
      });
    }
  }

  const words = clean.trim() ? clean.trim().split(/\s+/).length : 0;
  if (domain === 'reading' && kind === 'lesson') {
    if (words > 0 && (words < 280 || words > 850)) {
      warnings.push({
        rule: 'lesson-length',
        count: words,
        message: `Lesson prose is ${words} words (Tess path lessons aim for 400–650 words; songs/reference can be longer).`,
      });
    }
  }

  return {
    ok: errors.length === 0,
    errors,
    warnings,
    wordCount: words,
  };
}
