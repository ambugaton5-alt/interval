/* Interval terms v1 (30 Nov 2026; canon dev/design/TERMS.md). Built by dev/tools/page.py.txt into terms.js, minified,
   with terms.css inlined at @@CSS@@. Loaded on demand by blocks/63-iv-terms-hook.js; the data is terms.json, built from
   dev/content/terms by dev/tools/terms.py.txt.

   Three jobs:
     scan(root, opts)   link the first use of each term in a stretch of prose (a reading, a tool's help, a card)
     open(id, anchor)   the card: a sentence or two, Hear it, Built on / Related, and See · Read · Practice · Jam
     index(place, id)   Library › Terms: every term, by topic, with a filter
   The card is a sheet that floats beside the word, with no scrim: a tap anywhere else, Esc, the close key, a swipe
   down or scrolling the word away puts it back. Light means sound, so nothing here glows; Hear it plays the
   instrument in your hands through the band's recorded voices. */
(function () {
  'use strict';
  if (window.IVTerms) return;
  const H = window.IVHost;
  const el = H.el;
  const STYLE = `/*@@CSS@@*/`;
  let D = null, IDX = null, BY = null, TOPIC = null;

  // ------------------------------------------------------------------ context
  const api = () => (window.interval && window.interval.api) || null;
  function family() { try { return window.IntervalInstruments.current().family || 'guitar'; } catch (e) { return 'guitar'; } }
  function reading(id) {
    const a = api(); const list = (a && a.content && a.content.readings) || [];
    return list.find((r) => r.id === id) || null;
  }
  const FAM = { guitar: 'guitar', ukulele: 'ukulele', bass: 'bass', banjo: 'banjo' };

  // ------------------------------------------------------------------ words: one tokenizer for text and aliases
  // a word: letters, digits, sharps and flats, with ' / . inside it; hyphens and dashes separate words (pull-off = pull off)
  const WORD = /[0-9A-Za-zÀ-ɏ♭♯#]+(?:['’\/.][0-9A-Za-zÀ-ɏ♭♯#]+)*/g;
  const GAP = /^[\s \-‐‑–—+]+$/;
  const norm = (s) => s.replace(/’/g, "'");
  function words(text) {
    const out = []; let m; WORD.lastIndex = 0;
    while ((m = WORD.exec(text))) out.push({ s: norm(m[0]), l: norm(m[0]).toLowerCase(), a: m.index, b: m.index + m[0].length });
    return out;
  }

  function compile(data) {
    D = data; BY = data.t; TOPIC = Object.fromEntries(data.topics);
    IDX = new Map();
    for (const row of data.a) {
      const [text, id, g] = row;
      if (!BY[id]) continue;
      const w = words(text); if (!w.length) continue;
      const cs = !!(g && g.cs);
      const e = { t: w.map((x) => (cs ? x.s : x.l)), id, cs, lc: !!(g && g.lc), g: g || null };
      const k = w[0].l;
      (IDX.get(k) || IDX.set(k, []).get(k)).push(e);
    }
    for (const list of IDX.values()) list.sort((a, b) => b.t.length - a.t.length);
  }

  function guardOk(g, prev, next) {
    if (!g) return true;
    if (g.np && prev && g.np.includes(prev)) return false;
    if (g.nx && next && g.nx.includes(next)) return false;
    if (g.p && !(prev && g.p.includes(prev))) return false;
    if (g.x && !(next && g.x.includes(next))) return false;
    return true;
  }

  // every alias match in one string: [{a, b, id}], longest first at each word, never overlapping
  function matches(text, opts) {
    const w = words(text), out = [];
    for (let i = 0; i < w.length; i++) {
      const cands = IDX.get(w[i].l); if (!cands) continue;
      let hit = null;
      for (const c of cands) {
        const n = c.t.length; if (i + n > w.length) continue;
        let ok = true;
        for (let j = 0; j < n && ok; j++) {
          const x = w[i + j];
          if ((c.cs ? x.s : x.l) !== c.t[j] || (c.lc && x.s !== x.l)) ok = false;
          else if (j > 0 && !GAP.test(text.slice(w[i + j - 1].b, x.a))) ok = false;
        }
        if (!ok) continue;
        const prev = i > 0 ? w[i - 1].l : (opts && opts.prev) || '', next = i + n < w.length ? w[i + n].l : '';
        if (!guardOk(c.g, prev, next)) continue;
        hit = { a: w[i].a, b: w[i + n - 1].b, id: c.id, n };
        break;
      }
      if (hit) { out.push(hit); i += hit.n - 1; }
    }
    return out;
  }

  function usable(id, ctx) {
    const t = BY[id]; if (!t) return false;
    if (t.na) return false;
    if (t.o && !t.o.includes(ctx.fam)) return false;
    if (t.k && ctx.reading && t.k.includes(ctx.reading)) return false;
    if (t.oi && !(ctx.reading && t.oi.includes(ctx.reading))) return false;
    if (ctx.exclude && ctx.exclude.has(id)) return false;
    return true;
  }

  // ------------------------------------------------------------------ the linker
  const SKIP = 'a,button,h1,h2,h3,h4,h5,h6,code,pre,kbd,input,textarea,select,label,summary,svg,th,caption,figure,' +
    '.iv-term,.iv-varlink,.iv-fig,[class*="iv-lab"],.iv-ln-fig,.iv-handoff,.iv-term-top,.iv-term-title,[data-noterms]';
  const BLOCK = 'p,li,td,dd,blockquote,.iv-prose-note';

  function scan(root, o = {}) {
    if (!root || !IDX) return 0;
    const fam = FAM[o.inst] || o.fam || family();
    const rd = o.reading ? reading(o.reading) : null;
    // the reading that explains a term in depth doesn't link it to itself
    const exclude = new Set(o.exclude || []);
    if (o.reading) for (const id in BY) { const g = BY[id].g; if (g && g.read === o.reading) exclude.add(id); }
    const ctx = { fam: rd && FAM[rd.instrument] ? FAM[rd.instrument] : fam, reading: o.reading || null, exclude };
    const used = o.used || root.__ivUsed || (root.__ivUsed = new Set());
    const max = o.max || 30, perBlock = o.perBlock || 2;
    let made = 0;
    const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => (!n.data.trim() || (n.parentElement && n.parentElement.closest(SKIP)) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
    });
    const nodes = []; for (let n = tw.nextNode(); n; n = tw.nextNode()) nodes.push(n);
    const perB = new Map();
    for (const node of nodes) {
      if (made >= max) break;
      const ms = matches(node.data);
      if (!ms.length) continue;
      const bold = !!node.parentElement.closest('strong,b');
      const blk = node.parentElement.closest(BLOCK) || root;
      const keep = [];
      for (const m of ms) {
        if (used.has(m.id) || !usable(m.id, ctx)) continue;
        used.add(m.id);
        if (bold) continue; // the reading defines it right here, in bold
        const nb = perB.get(blk) || 0;
        if (nb >= perBlock || made >= max) { used.delete(m.id); continue; }
        perB.set(blk, nb + 1); made++;
        keep.push(m);
      }
      if (!keep.length) continue;
      const frag = document.createDocumentFragment(); let at = 0;
      for (const m of keep) {
        if (m.a > at) frag.append(node.data.slice(at, m.a));
        frag.append(link(m.id, node.data.slice(m.a, m.b), ctx.fam));
        at = m.b;
      }
      if (at < node.data.length) frag.append(node.data.slice(at));
      node.replaceWith(frag);
    }
    return made;
  }

  function link(id, text, fam) {
    const a = document.createElement('a');
    a.className = 'iv-term';
    a.href = '#/library/terms/' + id;
    a.dataset.term = id;
    if (fam) a.dataset.fam = fam;
    a.setAttribute('aria-haspopup', 'dialog');
    a.setAttribute('aria-expanded', 'false');
    a.textContent = text;
    return a;
  }

  // ------------------------------------------------------------------ sound: the band's recorded voice, else nothing
  const LET = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const DRUM = { k: 'kick', s: 'snare', h: 'hat', c: 'click', C: 'accent' };
  function events(spec, shift) {
    let toks = spec.trim().split(/\s+/), bpm = 132;
    if (toks[0] && toks[0][0] === '@') { bpm = +toks[0].slice(1) || 132; toks = toks.slice(1); }
    const beat = 60 / bpm, ev = []; let t = 0;
    for (const tok of toks) {
      if (tok === '|') { t += beat * 0.75; continue; }
      const [body, len] = tok.split(':'), d = (len ? +len : 1) * beat;
      const e = { t, d, notes: [], drums: [] };
      for (const p of body.split('+')) {
        if (p === '.') continue;
        if (DRUM[p]) { e.drums.push(DRUM[p]); continue; }
        const m = /^([A-G])([#b]?)(-?\d)$/.exec(p); if (!m) continue;
        e.notes.push(12 * (+m[3] + 1) + LET[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + shift);
      }
      ev.push(e); t += d;
    }
    return ev;
  }
  let playGen = 0;
  function hear(t, fam, btn) {
    const B = window.IntervalBand;
    let prefs = {}; try { prefs = JSON.parse(IntervalStore.get('interval.prefs.v1') || '{}'); } catch (e) {}
    if (prefs.sound === false || prefs.volume === 0 || !B || !B.note) return;
    const spec = (t.H && t.H[fam]) || t.h; if (!spec) return;
    const ev = events(spec, fam === 'bass' && !(t.H && t.H.bass) ? -12 : 0);
    const gen = ++playGen;
    try { B.unlock && B.unlock(); } catch (e) {}
    const go = () => {
      const first = ev.find((e) => e.notes.length || e.drums.length); if (!first) return true;
      // the first sound primes the voice: it answers false until the engine can take it
      const dur = (e) => Math.max(0.4, e.d * 1.1);
      const ok = first.notes.length ? B.note(first.notes[0], first.t, { vel: 0.72, dur: dur(first) }) : B.drum ? B.drum(first.drums[0], first.t, 0.8) : true;
      if (!ok) return false;
      for (const e of ev) {
        e.notes.forEach((m, i) => { if (e === first && i === 0) return; B.note(m, e.t + i * 0.022, { vel: 0.7 - i * 0.03, dur: dur(e) }); });
        e.drums.forEach((d, i) => { if (e === first && !first.notes.length && i === 0) return; B.drum && B.drum(d, e.t, d === 'accent' ? 0.9 : 0.75); });
      }
      return true;
    };
    if (btn) { btn.setAttribute('aria-busy', 'true'); }
    const done = () => btn && btn.removeAttribute('aria-busy');
    if (go()) return done();
    let n = 0;
    const iv = setInterval(() => { if (gen !== playGen || ++n > 40) { clearInterval(iv); return done(); } let ok = false; try { ok = go(); } catch (e) {} if (ok) { clearInterval(iv); done(); } }, 60);
  }

  // ------------------------------------------------------------------ links out of a card
  function goTo(x) {
    const a = api();
    const [label, href, ctx] = x;
    const item = { label, href: /^#\//.test(href) ? href : '#' };
    if (/^action:/.test(href)) {
      item.href = null;
      item.onClick = (e) => {
        e && e.preventDefault();
        // The modal becomes the top layer. Its Back must not race a pending
        // history.back() from the card underneath it.
        if (!state?.point) close();
        if (href === 'action:tuner') window.IntervalTunerOpen && window.IntervalTunerOpen();
        else if (href === 'action:pulse') window.IntervalRhythm && window.IntervalRhythm.open();
        else if (a) a.openContext(href === 'action:inst' ? { expand: 'inst' } : undefined);
      };
    } else if (ctx && href === '#/fretboard/shapes') {
      // A definition is an example. Changing shared context here would also
      // transpose the player's open song, even while Jam is hidden.
      const tonic = ctx[0] + (ctx[1] > 0 ? '#' : ctx[1] < 0 ? 'b' : '');
      item.href += '?' + new URLSearchParams({example:tonic,exampleScale:ctx[2]});
    }
    return item;
  }
  function links(t, fam) {
    const g = Object.assign({}, t.g || {}, (t.G && t.G[fam]) || {});
    const out = {};
    if (g.see) out.see = goTo(g.see);
    // Read: the reading that explains it, unless that's the page under the card
    if (g.read && !location.hash.startsWith('#/library/' + g.read)) { const r = reading(g.read); if (r) out.read = { label: r.title, href: '#/library/' + r.id }; }
    if (g.practice) out.practice = goTo(g.practice);
    if (g.jam) out.jam = goTo(g.jam);
    return out;
  }

  // ------------------------------------------------------------------ the card
  let card = null, state = null, closing = 0;
  const stack = [];
  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.querySelector('.iv[data-motion="reduce"]');
  const host = () => document.querySelector('#app .iv') || document.querySelector('.iv') || document.body;

  function textOf(t, fam) { return (t.S && t.S[fam]) || t.s || ''; }
  function tryOf(t, fam) { return (t.X && t.X[fam]) || t.x || ''; }

  function chipRow(label, ids, fam) {
    const ok = (ids || []).filter((x) => BY[x] && !(BY[x].o && !BY[x].o.includes(fam)));
    if (!ok.length) return null;
    const p = el('p', { class: 'iv-term-rel' }, el('span', { class: 'iv-term-rel-h' }, label));
    ok.forEach((x, i) => {
      if (i) p.append(el('span', { class: 'iv-term-dot', 'aria-hidden': 'true' }, ' · '));
      const a = link(x, BY[x].n, fam); a.classList.add('iv-term-chip'); a.dataset.in = 'card';
      p.append(a);
    });
    return p;
  }

  function render(id, fam) {
    const t = BY[id];
    const hearable = !!((t.H && t.H[fam]) || t.h) && !!(window.IntervalBand && window.IntervalBand.note);
    const top = el('div', { class: 'iv-term-top' },
      stack.length > 1 ? H.button({ k: 'term-back', title: `Back to ${BY[stack[stack.length - 2].id].n}`, icon: 'back', kind: 'is-quiet is-small iv-term-back', onClick: back }) : null,
      el('span', { class: 'iv-kicker iv-term-topic' }, TOPIC[t.c] || ''),
      hearable ? H.button({ k: 'term-hear', label: 'Hear it', icon: 'play', kind: 'is-small iv-term-hear', onClick: (e) => hear(t, fam, e.currentTarget) }) : null,
      H.button({ k: 'term-x', title: 'Close', icon: 'close', kind: 'is-quiet is-small iv-term-close', onClick: () => close(true) }));
    const body = el('p', { class: 'iv-term-s' }, textOf(t, fam));
    const tr = tryOf(t, fam);
    const lk = links(t, fam);
    const nodes = [
      top,
      el('h2', { class: 'iv-term-title', id: 'iv-term-title', tabindex: '-1' }, t.n),
      body,
      tr ? el('p', { class: 'iv-term-try' }, el('span', { class: 'iv-term-try-h' }, 'Try it '), tr) : null,
      chipRow('Built on', t.b, fam),
      chipRow('Related', (t.r || []).filter((x) => !(t.b || []).includes(x)), fam),
      H.handoff({ k: 'term-ho', ...lk }),
    ].filter(Boolean);
    H.setChildren(card, ...nodes);
    card.dataset.cardTerm = id;
    // the explanation may itself use other terms: link a few of them, never the card's own
    const own = new Set([id, ...(t.b || []), ...(t.r || [])]);
    scan(body, { fam, exclude: [...own], max: 3, perBlock: 3, used: new Set() });
    card.setAttribute('aria-label', t.n);
  }

  function anchorOf(a) { return a && a.isConnected ? a : null; }

  // the card never covers the header or the bottom bar (or Jam's transport dock): it fits between them
  function safe() {
    let top = 0, bot = innerHeight;
    const bar = document.querySelector('.iv-bar');
    if (bar) { const r = bar.getBoundingClientRect(); if (r.height && r.top < 4) top = Math.max(top, r.bottom); }
    for (const sel of ['.iv-rail', '.iv-dock']) {
      const e = document.querySelector(sel); if (!e) continue;
      const r = e.getBoundingClientRect();
      if (r.height && r.width > innerWidth * 0.6 && r.top > innerHeight * 0.5) bot = Math.min(bot, r.top);
    }
    return { top, bot };
  }

  function place() {
    if (!card) return;
    // Looked up in the Library, a term takes the room's side panel. Met in a sentence, it stays beside its word.
    const room = window.IVRoom;
    if (room?.on && /^#\/library\/terms/.test(location.hash)) {
      card.removeAttribute('style');
      card.dataset.dock = 'room';
      return room.aside(card);
    }
    const vw = innerWidth, gap = 8, pad = 10, S = safe(), vh = S.bot;
    const w = Math.min(380, vw - pad * 2);
    card.style.width = w + 'px';
    const a = anchorOf(state && state.anchor);
    // scrollHeight includes clipped content. Clearing maxHeight here would
    // reset the card's own scroll position when the reader scrolls on Back.
    const ch = Math.min(card.scrollHeight, vh * 0.72);
    let top, left;
    if (!a) {
      // no word to sit beside (Find, a deep link): dock near the bottom, centred
      left = (vw - w) / 2; top = Math.max(S.top + pad, vh - ch - pad - 8);
      card.style.maxHeight = Math.max(160, vh - S.top - pad * 2) + 'px';
      card.dataset.dock = 'bottom';
    } else {
      const r = a.getClientRects()[0] || a.getBoundingClientRect();
      left = Math.max(pad, Math.min(r.left - 18, vw - w - pad));
      const below = vh - r.bottom - gap - pad, above = r.top - gap - pad - S.top;
      if (below >= ch || below >= above) { top = r.bottom + gap; card.dataset.dock = 'below'; card.style.maxHeight = Math.max(140, below) + 'px'; }
      else { top = Math.max(S.top + pad, r.top - gap - Math.min(ch, above)); card.dataset.dock = 'above'; card.style.maxHeight = Math.max(140, above) + 'px'; }
      state.top0 = state.top0 == null ? r.top : state.top0;
    }
    card.style.left = Math.round(left) + 'px';
    card.style.top = Math.round(top) + 'px';
  }

  function mark(a, on) { if (a && a.setAttribute) a.setAttribute('aria-expanded', on ? 'true' : 'false'); }

  // One explicit definition is one history layer. Related definitions have
  // their own Back within the card. Hover and cold deep links add no entries.
  function track() {
    const visit = api()?.visit;
    if (!visit || !state?.anchor?.closest('.iv-place-library') || state.peek) return;
    const ids = stack.map(x=>x.id);
    const title = BY[ids.at(-1)].n;
    const point = visit.here();
    if (point?.term && point === state.point) {
      point.term = ids;
      point.title = title;
      point.control = null;
      state.point = point;
    } else {
      state.point = visit.remember(state.anchor,null,'Term',title,{term:ids});
    }
  }
  function leaveCard(e) {
    const a = e.target.closest('a[href^="#/"]');
    if (!a || a.hasAttribute('data-term') || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || a.hash === location.hash) return;
    if (!state?.point && state?.peek) { state.peek = false; track(); }
    const point = state?.point;
    if (!point) return;
    point.control = a.dataset.k;
    point.scroll = card.scrollTop;
    api().visit.depart(point,a.hash);
  }
  function restore(point,anchor) {
    if (!point.term.every(id=>BY[id])) return;
    open(point.term[0],anchor,{keyboard:true});
    for (const id of point.term.slice(1)) open(id,anchor,{push:true});
    state.point = point;
    const a = point.control && card.querySelector('[data-k="'+CSS.escape(point.control)+'"]');
    if (!a) return;
    card.scrollTop = point.scroll;
    a.dataset.ivReturn = '';
    a.addEventListener('blur',()=>delete a.dataset.ivReturn,{once:true});
    a.focus({preventScroll:true});
    a.scrollIntoView({block:'nearest',behavior:'instant'});
  }
  addEventListener('popstate',()=>{
    const visit=api()?.visit;
    if (!visit) return;
    if (state?.point && state.point.href === location.hash && !history.state?.ivSheet && state.point !== visit.here()) close(true);
    // Same-hash Forward has no router event. Cross-place returns wait for
    // the reading or shelf to rebuild, then use the normal restore callback.
    const view=document.querySelector('.iv-place-library:not([hidden])');
    if (view && !state && visit.here()?.term) visit.restore(view);
  });

  function open(id, anchor, o = {}) {
    if (!BY[id]) return false;
    const fam = family() || (anchor && anchor.dataset && FAM[anchor.dataset.fam]) || 'guitar';
    if (!card) {
      card = el('div', { class: 'iv-term-card', role: 'dialog', 'aria-modal': 'false', 'aria-labelledby': 'iv-term-title', 'data-k': 'term-card' });
      card.addEventListener('pointerdown', swipeStart);
      card.addEventListener('click', leaveCard, true);
    }
    const inCard = anchor && card.contains(anchor);
    if (inCard || o.push) stack.push({ id, anchor: state ? state.anchor : null });
    else { stack.length = 0; stack.push({ id, anchor }); if (state && state.anchor && state.anchor !== anchor) mark(state.anchor, false); }
    if (!inCard && !o.push) state = { anchor: anchor || null, fam, keyboard: !!o.keyboard, top0: null, peek: !!o.peek };
    else state.fam = fam;
    render(id, state.fam);
    // a card on its way out (closed a moment ago) comes straight back instead of finishing its exit
    if (closing) { clearTimeout(closing); closing = 0; card.classList.add('is-in'); listen(true); }
    if (!card.isConnected) {
      host().appendChild(card);
      card.classList.remove('is-in');
      if (!reduce()) requestAnimationFrame(() => requestAnimationFrame(() => card && card.isConnected && card.classList.add('is-in')));
      else card.classList.add('is-in');
      listen(true);
    }
    mark(state.anchor, true);
    place();
    if (state.keyboard || inCard) card.querySelector('#iv-term-title').focus({ preventScroll: true });
    return true;
  }

  function back() {
    if (stack.length < 2) return;
    stack.pop();
    const cur = stack[stack.length - 1];
    if (state.point) track();
    render(cur.id, state.fam); place();
    card.querySelector('#iv-term-title').focus({ preventScroll: true });
  }

  function close(byKey) {
    if (!card || !card.isConnected || !state) return;
    const a = state && state.anchor;
    const pop = state.point && state.point === api()?.visit?.here();
    mark(a, false);
    listen(false);
    const c = card;
    window.IVRoom?.aside(null);
    c.classList.remove('is-in');
    const gone = () => { closing = 0; c.isConnected && !c.classList.contains('is-in') && c.remove(); };
    reduce() ? gone() : (closing = setTimeout(gone, 130));
    if ((byKey || (state && state.keyboard)) && a && a.isConnected) a.focus({ preventScroll: true });
    state = null; stack.length = 0;
    if (pop) history.back();
  }

  function toggle(id, anchor, o = {}) {
    if (state && state.peek && state.anchor === anchor && card && card.dataset.cardTerm === id) { state.peek = false; track(); return; }
    if (card && card.isConnected && state && state.anchor === anchor && card.dataset.cardTerm === id && !card.contains(anchor)) return close(o.keyboard);
    if (open(id, anchor, o)) track();
  }

  // dismissal: outside press, Esc, scrolling the word away, leaving the place, a swipe down on the card
  function onDown(e) {
    if (!card || !card.isConnected) return;
    const t = e.target;
    if (card.contains(t)) return;
    if (t.closest?.('[data-term], dialog[open]')) return;
    if (state?.point && t.closest?.('a[href^="#/"]')) return; // close on route, not before navigation
    close();
  }
  function onKey(e) {
    if (e.key !== 'Escape' || !state || document.querySelector('dialog[open]:modal')) return;
    e.preventDefault(); e.stopPropagation(); close(true);
  }
  let raf = 0;
  function onScroll(e) {
    if (!card || (e.target instanceof Node && card.contains(e.target))) return;
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      const a = anchorOf(state && state.anchor);
      if (!a) return;
      const r = a.getBoundingClientRect();
      if (Math.abs(r.top - state.top0) > 56 || r.bottom < 0 || r.top > innerHeight) close();
      else place();
    });
  }
  function onResize() { place(); }
  function onHash() { close(); }
  function listen(on) {
    const f = on ? addEventListener : removeEventListener;
    f('pointerdown', onDown, true); f('keydown', onKey, true); f('scroll', onScroll, true); f('resize', onResize); f('hashchange', onHash);
  }
  let sw = null;
  function swipeStart(e) {
    if (e.pointerType === 'mouse' || card.scrollTop > 0 || e.target.closest('a,button')) return;
    sw = { y: e.clientY, x: e.clientX, id: e.pointerId };
    const move = (ev) => {
      if (!sw || ev.pointerId !== sw.id) return;
      const dy = ev.clientY - sw.y;
      if (Math.abs(ev.clientX - sw.x) > Math.abs(dy) + 8) return end();
      card.style.transform = dy > 0 ? `translateY(${Math.min(dy, 80)}px)` : '';
      card.style.opacity = dy > 0 ? String(1 - Math.min(dy, 80) / 160) : '';
      if (dy > 54) { end(); close(); }
    };
    const end = () => {
      removeEventListener('pointermove', move, true); removeEventListener('pointerup', end, true); removeEventListener('pointercancel', end, true);
      if (card) { card.style.transform = ''; card.style.opacity = ''; }
      sw = null;
    };
    addEventListener('pointermove', move, true); addEventListener('pointerup', end, true); addEventListener('pointercancel', end, true);
  }

  // a mouse resting on a term previews it; a click keeps it
  let hoverT = 0, leaveT = 0;
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.addEventListener('pointerover', (e) => {
      if (e.pointerType !== 'mouse') return;
      const a = e.target.closest && e.target.closest('a.iv-term');
      if (card && (card.contains(e.target))) { clearTimeout(leaveT); return; }
      if (!a || a.closest('.iv-term-card') || document.documentElement.dataset.terms === 'off') return;
      clearTimeout(leaveT); clearTimeout(hoverT);
      hoverT = setTimeout(() => { if (a.matches(':hover') && !(state && state.anchor === a)) open(a.dataset.term, a, { peek: true }); }, 520);
    });
    document.addEventListener('pointerout', (e) => {
      if (e.pointerType !== 'mouse') return;
      clearTimeout(hoverT);
      if (!state || !state.peek) return;
      leaveT = setTimeout(() => { if (state && state.peek && !card.matches(':hover') && !(state.anchor && state.anchor.matches(':hover'))) close(); }, 320);
    });
  }

  // ------------------------------------------------------------------ Library › Terms
  function first(s) { const m = /^(.+?[.!?])(\s|$)/.exec(s); return m ? m[1] : s; }
  function index(place, id, q) {
    const fam = family();
    const filter = el('input', { type: 'search', placeholder: 'Filter: cadence, swing, capo…', 'aria-label': 'Filter the terms', autocomplete: 'off', spellcheck: 'false', 'data-k': 'terms-q', enterkeyhint: 'search' });
    const status = el('p', { class: 'iv-terms-status', role: 'status', 'aria-live': 'polite' });
    const list = el('div', { class: 'iv-terms-list' });
    const groups = D.topics.map(([tid, name]) => {
      const ids = Object.keys(BY).filter((k) => BY[k].c === tid).sort((a, b) => BY[a].n.localeCompare(BY[b].n));
      const rows = ids.map((k) => {
        const t = BY[k], a = link(k, t.n, fam);
        a.classList.add('iv-terms-name');
        const row = el('div', { class: 'iv-terms-row', 'data-id': k }, el('dt', null, a), el('dd', null, first(textOf(t, fam))));
        row.__hay = (t.n + ' ' + k.replace(/-/g, ' ') + ' ' + D.a.filter((x) => x[1] === k).map((x) => x[0]).join(' ') + ' ' + textOf(t, fam)).toLowerCase();
        return row;
      });
      return { sec: el('section', { class: 'iv-terms-topic', id: 'terms-' + tid, 'aria-labelledby': 'terms-h-' + tid }, el('h2', { class: 'iv-h', id: 'terms-h-' + tid }, name, el('span', { class: 'iv-terms-n' }, String(rows.length))), el('dl', null, rows)), rows };
    });
    list.append(...groups.map((g) => g.sec));
    const run = () => {
      const v = filter.value.trim().toLowerCase();
      let shown = 0;
      for (const g of groups) {
        let n = 0;
        for (const r of g.rows) { const on = !v || r.__hay.includes(v); r.hidden = !on; n += on; }
        g.sec.hidden = !n; shown += n;
      }
      status.textContent = v ? (shown ? `${shown} term${shown === 1 ? '' : 's'} for “${filter.value.trim()}”` : `No term matches “${filter.value.trim()}”.`) : '';
    };
    filter.addEventListener('input', run);
    filter.addEventListener('keydown', (e) => { if (e.key === 'Escape' && filter.value) { e.preventDefault(); filter.value = ''; run(); } });
    const total = Object.keys(BY).length;
    H.setChildren(place.view, el('div', { class: 'iv-reader iv-terms-index' },
      el('div', { class: 'iv-reader-back' }, H.button({ k: 'terms-back', label: 'Library', icon: 'back', kind: 'is-quiet is-small', href: '#/library' })),
      el('article', { class: 'iv-article', 'aria-labelledby': 'iv-terms-h1' },
        el('header', { class: 'iv-article-head' },
          el('div', { class: 'iv-article-meta' }, el('span', { class: 'iv-kicker' }, `Reference · ${total} terms`)),
          el('h1', { class: 'iv-h iv-article-title', id: 'iv-terms-h1' }, 'Terms'),
          el('p', { class: 'iv-article-lede' }, 'Tap a dotted word anywhere in Interval to open its definition. Cards with a sound example have a Hear it button.')),
        el('div', { class: 'iv-terms-filter', role: 'search' }, filter),
        status,
        el('nav', { class: 'iv-lx-chips iv-lx-jumpbar iv-terms-jump', 'aria-label': 'Jump to a topic' }, D.topics.map(([tid, name]) => el('a', { class: 'iv-lx-chip', href: '#/library/terms?topic=' + tid, 'data-k': 'terms-t-' + tid, onclick: (e) => { e.preventDefault(); const s = place.view.querySelector('#terms-' + tid); s && s.scrollIntoView({ block: 'start', behavior: reduce() ? 'auto' : 'smooth' }); } }, name))),
        list)));
    if (q && q.q) { filter.value = q.q; run(); }
    requestAnimationFrame(() => {
      if (q && q.topic) { const s = place.view.querySelector('#terms-' + q.topic); s && s.scrollIntoView({ block: 'start' }); }
      if (id && BY[id]) {
        const a = place.view.querySelector(`.iv-terms-row[data-id="${id}"] a`);
        if (a) { a.scrollIntoView({ block: 'center' }); setTimeout(() => open(id, a, {}), 60); }
      }
    });
  }

  // ------------------------------------------------------------------ Find and Library search
  function findEntries() {
    const fam = family();
    return Object.keys(BY).filter((k) => !(BY[k].o && !BY[k].o.includes(fam))).map((k) => {
      const t = BY[k];
      return { group: 'Terms', title: t.n, sub: `Term · ${first(textOf(t, fam))}`, icon: 'read', kw: D.a.filter((x) => x[1] === k).map((x) => x[0]).join(' '), run: () => setTimeout(() => open(k, null, {}), 30) };
    });
  }
  function libSearch(input) {
    const place = input.closest('.iv-lx'); if (!place) return;
    const res = place.querySelector('.iv-lx-results'); if (!res) return;
    res.querySelectorAll('.iv-term-hit').forEach((x) => x.remove());
    const q = input.value.trim().toLowerCase().replace(/^(what|whats|what's|what is|what are)\s+(an?\s+|the\s+)?/, '').replace(/[?!.]+$/, '');
    if (q.length < 3) return;
    const fam = family(), hits = [];
    for (const k in BY) {
      const t = BY[k]; if (t.o && !t.o.includes(fam)) continue;
      const names = [t.n.toLowerCase(), ...D.a.filter((x) => x[1] === k).map((x) => x[0].toLowerCase())];
      const score = names.some((n) => n === q) ? 3 : names.some((n) => n.startsWith(q)) ? 2 : names.some((n) => n.includes(' ' + q) || n.includes(q)) && q.length > 3 ? 1 : 0;
      if (score) hits.push([score, k]);
    }
    hits.sort((a, b) => b[0] - a[0] || BY[a[1]].n.length - BY[b[1]].n.length);
    const top = hits.slice(0, 2); if (!top.length) return;
    let ul = res.querySelector('ul.iv-lx-list');
    if (!ul) { ul = el('ul', { class: 'iv-lx-list is-results' }); res.insertBefore(ul, res.firstChild); }
    top.reverse().forEach(([, k]) => {
      const t = BY[k];
      const a = el('a', { class: 'iv-lx-card', href: '#/library/terms/' + k, 'data-term': k, 'data-k': 'lib-term-hit' }, el('span', { class: 'iv-lx-kind' }, 'Term'), el('strong', { class: 'iv-lx-title' }, t.n), el('span', { class: 'iv-lx-sum' }, textOf(t, fam)));
      ul.insertBefore(el('li', { class: 'iv-lx-item iv-term-hit' }, a), ul.firstChild);
    });
  }

  // ------------------------------------------------------------------ boot
  const style = document.createElement('style'); style.id = 'iv-terms-css'; style.textContent = STYLE; document.head.appendChild(style);
  // A failed fetch is forgotten, so the next ask (a tap, a reading, Library search) tries again instead of reusing the rejection.
  let readyP = null;
  const fetchData = () => (readyP = fetch(window.__ivTermsData || 'terms.json').then((r) => { if (!r.ok) throw new Error('terms.json ' + r.status); return r.json(); }).then((d) => { compile(d); return window.IVTerms; }, (e) => { readyP = null; throw e; }));
  fetchData();
  window.IVTerms = {
    get ready() { return readyP || fetchData(); }, scan, open, close, toggle, restore, index, findEntries, libSearch,
    get data() { return D; },
    matchText: (s) => (IDX ? matches(s) : []),
  };
})();
