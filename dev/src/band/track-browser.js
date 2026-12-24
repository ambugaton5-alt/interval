/**
 * Interval · Unified Job-First Jam Track Browser (L3, strictly lazy-loaded).
 * Loaded on demand when the player opens Jam's Track sheet (zero first-load bytes).
 */
(() => {
  const CSS = `/*@@CSS@@*/`;
  const STORE_KEY = 'interval.trackBrowser.v1';

  const SYNONYMS = {
    'shoe gaze': ['shoegaze', 'post-rock', 'ambient', 'dreamwave', 'wash', 'indie'],
    'shoegaze': ['shoegaze', 'post-rock', 'ambient', 'dreamwave', 'wash', 'indie'],
    '90s alt': ['altrock', 'alt rock', 'grunge', 'indie', 'poppunk', 'rock'],
    '90s alternative': ['altrock', 'alt rock', 'grunge', 'indie', 'rock'],
    'whalecore': ['whalecore', 'heavy', 'djent', 'doom', 'stoner', 'metal'],
    'british prog': ['prog', 'symphprog', 'prog70s', 'prog78', 'odd', 'organ'],
    '70s prog': ['prog', 'symphprog', 'prog70s', 'prog78'],
    'two chords': ['two-chord', '2-chord', 'vamp', 'dorianvamp', 'aeolianvamp', 'lushpair', 'funk'],
    '2 chords': ['two-chord', '2-chord', 'vamp', 'dorianvamp', 'aeolianvamp', 'lushpair', 'funk'],
    'slow': ['slow', 'ballad', 'ambient', 'dreamwave', 'doom', 'lofi', 'slowblues', 'post-rock'],
    'drumless': ['drumless', 'bluegrass', 'acoustic', 'no drums', 'unplugged'],
    'darksynth': ['darksynth', 'synthwave', 'outrun', 'trance', 'acid', 'electronic'],
    'dreamwave': ['dreamwave', 'synthwave', 'ambient', 'pads', 'electronic'],
    'outrun': ['outrun', 'synthwave', '80s', 'driving', 'electronic'],
    'math rock': ['math', '5/8', '7/8', '3+2', 'interlocking', 'odd'],
  };

  const TWO_CHORD_IDS = new Set(['dorianvamp', 'aeolianvamp', 'lushpair', 'lydianvamp', 'onechord', 'funk']);

  const GENRES = [
    'Pop & Indie', 'Rock, Punk & Prog', 'Metal', 'Folk & Country', 'Jazz & Blues',
    'Soul, Funk & Gospel', 'Electronic & Dance', 'Latin & Brazilian', 'Reggae & Caribbean', 'Regional Traditions', 'Odd time',
  ];
  const SHORT_GENRE = {
    'Pop & Indie': 'Pop & indie', 'Rock, Punk & Prog': 'Rock & prog', 'Folk & Country': 'Folk & country',
    'Jazz & Blues': 'Jazz & blues', 'Soul, Funk & Gospel': 'Soul & funk', 'Electronic & Dance': 'Electronic',
    'Latin & Brazilian': 'Latin & Brazil', 'Reggae & Caribbean': 'Dub & reggae', 'Regional Traditions': 'Regional',
  };
  const METRE_FILTERS = ['4/4', '3/4', '5/4', '5/8', '6/8', '7/4', '7/8', '9/8', '11/8', '12/8'];
  const FEEL_FILTERS = ['Straight', 'Swung', 'Acoustic', 'Drumless', 'Heavy', 'Ambient', 'Electronic', 'Odd-Meter'];
  const TEMPO_FILTERS = [
    { id: 'slow', label: 'Slow (<85)', min: 0, max: 85 },
    { id: 'mid', label: 'Mid (85–120)', min: 85, max: 120 },
    { id: 'upbeat', label: 'Upbeat (120–150)', min: 120, max: 150 },
    { id: 'fast', label: 'Fast (150+)', min: 150, max: 300 },
  ];

  function ensureCss() {
    if (typeof document === 'undefined' || document.getElementById('ivtb-css')) return;
    const st = document.createElement('style');
    st.id = 'ivtb-css';
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  function glyph(name, size = 18) {
    const span = el('span', {class:'ivtb-icon','aria-hidden':'true'});
    span.innerHTML = window.IntervalIcons.render(name, size);
    return span;
  }
  function el(tag, attrs, ...kids) {
    const node = document.createElement(tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (v == null || v === false) continue;
        if (k === 'class') node.className = v;
        else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2), v);
        else node.setAttribute(k, v === true ? '' : String(v));
      }
    }
    const append = (x) => {
      if (x == null || x === false) return;
      if (Array.isArray(x)) x.forEach(append);
      else if (x instanceof Node) node.appendChild(x);
      else node.appendChild(document.createTextNode(String(x)));
    };
    kids.forEach(append);
    return node;
  }

  function readStore() {
    const def = { recents: [], favs: [], versions: [] };
    try {
      const S = window.IntervalStore;
      if (S && typeof S.getJSON === 'function') {
        const d = S.getJSON(STORE_KEY, null);
        if (d && typeof d === 'object') {
          return {
            recents: Array.isArray(d.recents) ? d.recents : [],
            favs: Array.isArray(d.favs) ? d.favs : [],
            versions: Array.isArray(d.versions) ? d.versions : [],
          };
        }
      }
    } catch {}
    return def;
  }

  const MAX_VERSIONS = 16;
  const PAGE_SIZE = 8;
  // A short mix of practice, song and odd-time choices before browsing by genre.
  const STARTERS = ['two-chord-warmup', 'four-chords-g', 'bluegrass-break', 'heavy-riff-pocket',
    'synthwave-dreamwave', 'prog-78'].map(id => 'v2:' + id);

  // One tab stop per group. Arrow keys move within it, Enter or Space picks.
  function groupKeys(group) {
    const choices = [...group.querySelectorAll('button:not(:disabled)')];
    const current = choices.find(b=>b.getAttribute('aria-pressed') === 'true') || choices[0];
    const select = target => choices.forEach(b => b.tabIndex = b === target ? 0 : -1);
    select(current);
    group.addEventListener('focusin',e=>select(e.target));
    group.addEventListener('keydown',e=>{
      const i = choices.indexOf(e.target);
      if (i < 0 || e.altKey || e.ctrlKey || e.metaKey) return;
      const next = {ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:choices.length-1}[e.key];
      if (next == null) return;
      e.preventDefault();
      choices[(next+choices.length)%choices.length].focus();
    });
  }

  // Tab visits the actions on one result. Move to another row without
  // loading it, keeping the same action (especially Hear) where available.
  function resultKeys(list, st, search) {
    const rows = [...list.children].map(card=>[...card.querySelectorAll('button:enabled')]).filter(row=>row.length);
    if (!rows.length) return;
    const select = row => {
      st.resultKey = row[0].dataset.k;
      for (const r of rows) for (const b of r) b.tabIndex = r === row ? 0 : -1;
    };
    select(rows.find(r=>r[0].dataset.k === st.resultKey) || rows[0]);
    list.addEventListener('focusin',e=>{
      const row = rows.find(r=>r.includes(e.target));
      if (row && row[0].dataset.k !== st.resultKey) select(row);
    });
    list.addEventListener('keydown',e=>{
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.isComposing) return;
      const i = rows.findIndex(r=>r.includes(e.target));
      const next = {ArrowDown:i+1,ArrowUp:i-1,Home:0,End:rows.length-1}[e.key];
      if (i < 0 || next == null) return;
      e.preventDefault();
      if (next < 0) return search.focus();
      const row = rows[Math.min(next,rows.length-1)];
      const target = row.find(b=>b.classList.contains(e.target.classList[0])) || row[0];
      target.focus();
    });
  }

  function writeStore(data) {
    try {
      const S = window.IntervalStore;
      if (S && typeof S.setJSON === 'function') return S.setJSON(STORE_KEY, data) !== false;
      return false;
    } catch {
      return false;
    }
  }

  async function downloadDraftJson(ver) {
    try {
      const json = JSON.stringify({ app: 'interval', kind: 'jam-version-draft', version: 1, savedAt: new Date().toISOString(), draft: ver }, null, 2);
      const name = String(ver.name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'interval-draft';
      return await window.IntervalStore.save(json, name + '.json');
    } catch {
      return 'failed';
    }
  }

  // A draft is one snapshot. It never enters Settings' whole-library restore.
  async function importDraft(file, B) {
    if (file.size > 4 * 1024 * 1024) throw Error('This file is too large for a single draft.');
    let data;
    try { data = JSON.parse(await file.text()); } catch {}
    const snap = data?.draft?.snap, song = snap?.song;
    const invalid = () => { throw Error('Choose an Interval Jam version draft (.json).'); };
    if (data?.app !== 'interval' || data.kind !== 'jam-version-draft' || data.version !== 1 ||
        !song || typeof song.title !== 'string' || !song.title.trim() || typeof song.key?.tonic !== 'string' ||
        typeof song.key.mode !== 'string' || !Number.isFinite(song.tempo) || !Object.hasOwn(B.METERS, song.meter) ||
        !Array.isArray(song.sections) || !song.sections.length || !snap.mix?.players || !snap.ctx?.tonic) invalid();
    const issue = B.barIssue(song);
    if (issue) throw Error(issue);
    for (const sec of song.sections) {
      if (!Number.isInteger(sec?.bars) || sec.bars < 1 || sec.bars > 32 || !Array.isArray(sec.chords) ||
          !sec.chords.every(cell => Array.isArray(cell) && cell.length &&
            cell.every(c => c === null || (Number.isFinite(c?.root) && Object.hasOwn(B.mods.theory.QUALITIES, c.q))))) invalid();
    }
    for (const part of Object.keys(B.prefs.players)) if (typeof snap.mix.players[part] !== 'object' || !snap.mix.players[part]) invalid();
    if (readStore().versions.length >= MAX_VERSIONS) throw Error('Versions is full. Make room before importing. Your draft file is safe.');
    // Never trust identifiers from a different library, even for an exact match.
    snap.songId = null;
    const result = saveVersionSnapshot({ snapshot: () => snap }, song.title.trim() + ' (imported)');
    if (!result.ok) throw Error('Couldn’t save this draft. Keep the file and try again.');
    return result.ver;
  }

  function normText(s) {
    return String(s || '').toLowerCase().replace(/[\u2018\u2019'`]/g, '').replace(/\s+/g, ' ').trim();
  }

  function expandQueryGroups(rawQuery, extraSyns) {
    const q = normText(rawQuery);
    if (!q) return [];
    const syns = Object.assign({}, SYNONYMS, extraSyns || {});
    // Direct phrase synonym match
    if (syns[q]) return [syns[q]];
    // Check if query contains a multi-word synonym phrase
    let rem = q;
    const groups = [];
    for (const [phrase, alts] of Object.entries(syns)) {
      if (phrase.includes(' ') && rem.includes(phrase)) {
        groups.push([phrase, ...alts]);
        rem = rem.replace(phrase, ' ').replace(/\s+/g, ' ').trim();
      }
    }
    for (const w of rem.split(' ').filter(Boolean)) {
      if (syns[w]) groups.push([w, ...syns[w]]);
      else groups.push([w]);
    }
    return groups;
  }

  // Editorial routes into the existing library. The same mood can cross genres.
  const moods = {
    Tender:   ['piano-ballad indie-folk bluegrass-waltz soul-68 blues-slow-128 neo-soul regional-bossa', /tender|sweet|wistful|aching|heart-tugging|yearning|warm|slow dance/i],
    Dreamy:   ['synthwave-dreamwave shoegaze-drift shoegaze-mediant lofi-boombap regional-dub post-rock-68', /dream|float|hazy|weightless|wonder|velvet|lush/i],
    Joyful:   ['bluegrass-break country-twostep city-pop motown-soul gospel-128 funk-pocket regional-highlife regional-salsa regional-choro regional-celtic-jig', /joyful|sunny|upbeat|festive|dancing|bouncy|euphoric/i],
    Restless: ['math-rock-58 math-rock-78 math-rock-44 alt-indie-angular prog-78 odd-five-four odd-seven-four odd-eleven-eight jazz-bebop-blues regional-balkan-98', /restless|lopsided|spiralling|tense|angular|unstable|dizzying/i],
    Brooding: ['post-metal-drop post-metal-68 whalecore-stoner alt-grunge synthwave-darksynth bluegrass-modal regional-desert-blues thall-cataclysm', /brooding|bleak|menacing|noir|sinister|ominous|haunted|grieving/i],
    Triumphant: ['post-rock-build prog-symphonic nwobhm-gallop whalecore-surge synthwave-outrun classic-rock', /triumphant|uplifting|victorious|heroic|anthemic|light breaking/i],
  };
  const trackMoods = new Map(Object.entries(moods).flatMap(([label,[ids]]) =>
    ids.split(' ').map(id => ['v2:' + id, label])));

  function createState() {
    return {
      job: 'whole',       // 'whole' | 'swap'
      swapKind: 'beat',   // 'beat' | 'band' | 'strum' | 'chords'
      metre: '',
      feel: '',
      tempo: '',
      keepKey: false,
      exchange: false,
      showFilters: false,
      showArchive: false,
      quickTab: null,     // closed | 'start' | 'recents' | 'favs' | 'versions'
      paging: false,
      pendingSwap: null,  // { kind, item, summary, keeps }
      selectedRole: {},   // trackId -> roleId
      altSec: {},         // trackId -> boolean (use altPreviewSection)
      unsub: null,
    };
  }

  function recordRecent(entry) {
    const st = readStore();
    const next = [{ id: entry.id, name: entry.name, kind: entry.kind, at: Date.now() }, ...st.recents.filter((x) => x.id !== entry.id)].slice(0, 8);
    st.recents = next;
    return writeStore(st);
  }

  function toggleFav(id) {
    const st = readStore();
    const has = st.favs.includes(id);
    st.favs = has ? st.favs.filter((x) => x !== id) : [id, ...st.favs].slice(0, 32);
    return writeStore(st);
  }

  function saveVersionSnapshot(jam, label, existingVer) {
    let ver = existingVer || null;
    if (!ver) {
      const snap = jam && jam.snapshot ? jam.snapshot() : null;
      if (!snap || !snap.song) return { ok: false, ver: null, evicted: null, error: 'no-song' };
      ver = {
        id: 'ver-' + crypto.randomUUID(),
        name: (label || snap.song.title || 'Saved version').trim(),
        at: Date.now(),
        meta: `${snap.song.key?.tonic || 'C'} ${snap.song.key?.mode || 'major'} \u00B7 ${snap.tempo || snap.song.tempo} bpm \u00B7 ${snap.song.meter || '4/4'}` + responseSuffix(snap.response),
        snap,
      };
    }
    const issue = window.IntervalBand?.barIssue(ver.snap?.song);
    if (issue) return { ok: false, ver, evicted: null, error: issue };
    const st = readStore();
    const withoutDup = st.versions.filter((v) => v.id !== ver.id);
    const evicted = withoutDup.length >= MAX_VERSIONS ? withoutDup[withoutDup.length - 1] : null;
    st.versions = [ver, ...withoutDup].slice(0, MAX_VERSIONS);
    const ok = writeStore(st);
    return { ok, ver, evicted: ok ? evicted : null, count: st.versions.length, limit: MAX_VERSIONS, error: ok ? null : 'write-failed' };
  }

  function deleteVersionSnapshot(verId) {
    const st = readStore();
    st.versions = st.versions.filter((v) => v.id !== verId);
    return writeStore(st);
  }

  function render(jam, host, songMenuNode) {
    ensureCss();
    const B = window.IntervalBand;
    if (!B) return;
    const st = (jam._tb = jam._tb || createState());
    // A preview can repaint this sheet several times while its samples arrive.
    // Capture focus before moving the persistent search input into its new row.
    const active = host.contains(document.activeElement) ? document.activeElement : null;
    const focusKey = active?.dataset.k;
    const selection = active && active === jam.trkQ ? [active.selectionStart, active.selectionEnd] : null;
    const scrolled = [...host.querySelectorAll('.ivtb-frow, .ivj-tl-chips')].map(row=>row.scrollLeft);
    if (st.restoring) return;
    if (!st.unsub && typeof B.subscribe === 'function') {
      st.unsub = B.subscribe(() => {
        if (!st.restoring && jam.sheetOpen && jam.sheetOpen('track')) jam.render();
      });
    }
    const store = readStore();
    const v2 = B.tracksV2 ? B.tracksV2() : null;
    const catalogue = (v2 && Array.isArray(v2.tracks)) ? v2.tracks : [];
    // Filter before search, archive, favourites and recent rows are built.
    // Never rewrite the user's stored lists when a factory track retires.
    const sessions = B.sessionRows;
    // The piano is played live by the sampler. It belongs in the picker
    // without entering the prepared guitar-session loader.
    const v2Tracks = sessions ? [
      ...sessions.map(p => catalogue.find(t => t.id === p.track && t.sessionProgression === p.id)),
      catalogue.find(t => t.id === 'v2:low-tide'),
    ].filter(Boolean) : catalogue;
    // Keep the prepared desktop shelf intact. A named study can also
    // be opened directly from the same catalogue, with its player roles.
    if (sessions && st.job === 'whole') {
      const query = normText(jam.trkTerm);
      const study = ['low b','twin gallop','dorian funk','slow minor blues'].includes(query) &&
        catalogue.find(t => t.aliases?.includes(query));
      if (study) v2Tracks.push(study);
    }
    const curSong = jam.song();
    const retention = store.versions.length >= MAX_VERSIONS
      ? `Next save replaces “${store.versions.at(-1).name}”, the oldest of ${MAX_VERSIONS} snapshots`
      : `${store.versions.length}/${MAX_VERSIONS} snapshots · oldest replaced when full`;
    function saveVersion(label, retry = false) {
      if (st.savingDraft) return;
      st.quickTab = 'versions';
      st.draftStatus = '';
      // Never replace the only recoverable copy with a different draft.
      if (!st.failedDraft || retry) {
        const res = saveVersionSnapshot(jam, label, st.failedDraft);
        st.failedDraft = res.ok ? null : res.ver;
        st.focus = res.ok ? 'ivtb-ver-' + res.ver.id : 'ivtb-retry-save';
        jam.api.announce(res.ok
          ? `Saved version ${res.ver.name}` + (res.evicted ? `. Replaced “${res.evicted.name}”.` : '')
          : 'Couldn’t save this version. Retry or export the draft before closing this tab.');
      }
      jam.render();
    }
    const remember = entry => {
      if (!recordRecent(entry)) jam.api.announce('Couldn’t update recent tracks.');
    };
    const ctx = jam.api.context.get();
    const g = sessions && !['Yours', ...v2Tracks.map(t=>t.genreGroup)].includes(jam.st.pgenre)
      ? '' : jam.st.pgenre === 'Rock & Metal' ? (jam.st.pgenre = 'Rock, Punk & Prog') : jam.st.pgenre || '';
    const previewingId = st.pendingPreview?.id || B.previewing || null;
    function stopPreview() {
      if (st.pendingPreview || B.previewing) {
        st.pendingPreview = null;
        B.stop();
      }
    }
    function refreshFilter() {
      // Never leave a preview playing behind a filter that hides its Stop.
      stopPreview();
      st.pendingSwap = null;
      jam.render();
    }

    async function togglePreview(id, start, restart = false) {
      const current = st.pendingPreview?.id || B.previewing;
      stopPreview();
      if (current === id && !restart) { jam.render(); return; }
      // An earlier load may settle after Stop and a second tap on the same row.
      const request = st.pendingPreview = { id };
      try {
        const playing = start();
        jam.render();
        await playing;
      } catch {
        if (st.pendingPreview === request) jam.api.announce('Couldn’t play the preview. Your song is unchanged.');
      } finally {
        if (st.pendingPreview === request) {
          st.pendingPreview = null;
          jam.render();
        }
      }
    }

    // Rename replaces the sheet body with an input until Enter or Escape.
    // Return to the open disclosure and the same control when editing ends.
    const finishedRename = !!host.querySelector('[data-k=ivs-title]');
    const previousActions = host.querySelector('.ivtb-song-actions');
    const actionsOpen = finishedRename || (previousActions?.open && previousActions.dataset.songId === B.songId);
    const buildTop = el(
      'div',
      { class: 'ivj-tl-build' },
      el(
        'div',
        { class: 'ivj-tl-brow' },
        el('button', { type: 'button', class: 'ivj-tl-b', 'data-k': 'ivs-new-loop', onclick: () => jam.buildNew('loop') },
          el('span', { class: 'ivj-tl-bn' }, 'New loop')),
        el('button', { type: 'button', class: 'ivj-tl-b', 'data-k': 'ivs-new-blank', onclick: () => jam.buildNew('blank') },
          el('span', { class: 'ivj-tl-bn' }, 'New song')),
        el('button', { type: 'button', class: 'ivj-tl-b', 'data-k': 'ivs-edit', onclick: () => { jam.closeSheet('track'); jam.revealTray(); } },
          el('span', { class: 'ivj-tl-bn' }, 'Edit track')),
      ),
    );

    const songActions = el('details', {
      class:'ivtb-song-actions', open:actionsOpen, 'data-song-id':B.songId,
    },
      el('summary', {'data-k':'ivtb-track-actions'},
        el('strong', null, curSong?.title || 'Current track'),
        el('span', null, 'New, edit & export')),
      songMenuNode, buildTop);

    // Only saved work and the current catalogue. Short lists never revive retired templates.
    const mine = Object.entries(B.songs || {}).filter(([,s]) => !sessions || !s.preset || s.edited)
      .sort((x, y) => (x[0] < y[0] ? 1 : -1));
    const wholeItems = [
      ...mine.map(([id, S]) => ({
        id: `song:${id}`,
        song: id,
        kind: 'song',
        name: S.title,
        genre: 'Yours',
        genres: ['Yours'],
        metre: S.meter || '4/4',
        tempo: S.tempo || 100,
        feels: [],
        meta: `${S.sections.length} section${S.sections.length > 1 ? 's' : ''} \u00B7 ${S.tempo || 100} bpm \u00B7 ${S.meter || '4/4'}`,
        hay: normText(`${S.title} yours saved ${S.style || ''} ${S.meter || ''} ${S.key?.tonic || ''} ${S.key?.mode || ''}`),
      })),
      ...v2Tracks.map((tr) => {
        // Keep key transposes a root, but only compatible modes carry over.
        const key = B.trackKey?.(tr, {keepKey:st.keepKey, tonic:ctx.tonic, scale:ctx.scale}) || tr.key;
        const keyTxt = `${tr.key.tonic} ${tr.key.mode}`;
        const mood = trackMoods.get(tr.id) || '';
        const exchange = tr.tags?.includes('exchange');
        const style = exchange && B.STYLES[tr.style]?.name || tr.family;
        return {
          id: tr.id,
          v2: tr,
          kind: 'v2',
          name: tr.title,
          subtitle: tr.subtitle,
          exchange, key,
          genre: tr.genreGroup || tr.family,
          genres: [tr.genreGroup || tr.family, tr.family, ...(tr.tags?.includes('beginner') && tr.tags.includes('modes') ? ['Beginner'] : []), ...(tr.secondaryGenres || [])],
          family: tr.family,
          metre: tr.metre || '4/4',
          groupingLabel: tr.groupingLabel || '',
          tempo: tr.tempo || 100,
          feels: tr.feel || [],
          drumless: tr.parts && tr.parts.drums && tr.parts.drums.on === false,
          oddMeter: tr.metre && !['4/4', '3/4', '6/8', '12/8'].includes(tr.metre),
          meta: `${style} · ${key.tonic} ${key.mode} · ${tr.tempo}\u00A0bpm${tr.metre && tr.metre !== '4/4' ? ` · ${tr.metre}` : ''}`,
          title: `${tr.title} — ${tr.subtitle}`,
          hay: normText(`${mood} ${tr.title} ${tr.subtitle} ${tr.family} ${tr.genreGroup} ${(tr.secondaryGenres || []).join(' ')} ${(tr.tags || []).join(' ')} ${(tr.aliases || []).join(' ')} ${tr.metre} ${tr.groupingLabel} ${keyTxt} ${(tr.feel || []).join(' ')}`),
        };
      }),
    ];

    const applyWhole = (it) => {
      if (jam.refuseBar(it.song ? B.songs[it.song] : it.v2)) return;
      stopPreview();
      if (it.song) {
        remember({ id: it.id, name: it.name, kind: 'song' });
        jam.closeSheet('track');
        if (it.song !== B.songId) jam.openSong(it.song);
        return;
      }
      if (jam.pushBrowserUndo) jam.pushBrowserUndo(`Changed track to ${it.name}`);
      if (it.v2) {
        const roleId = st.selectedRole[it.id] || it.v2.playerRole?.default || null;
        if (jam.loadTrackV2) {
          jam.loadTrackV2(it.v2, { keepKey: st.keepKey, roleId });
        }
        remember({ id: it.id, name: it.name, kind: 'v2' });
        jam.closeSheet('track');
        return;
      }
      remember({ id: it.id, name: it.name, kind: it.kind });
      const prevTonic = st.keepKey && ctx && ctx.tonic ? structuredClone(ctx.tonic) : null;
      jam.loadPreset(it.id);
      if (prevTonic && jam.api && jam.api.context) {
        try { jam.api.context.set({ tonic: prevTonic }, { silent: true, why: 'Keep my key' }); } catch {}
      }
      jam.closeSheet('track');
    };

    const hearWhole = (it, ev, restart = false) => {
      ev.stopPropagation();
      const alt = !!st.altSec[it.id];
      return togglePreview(it.id, () => {
        if (it.v2) {
          const secIdx = alt && it.v2.altPreviewSection != null ? it.v2.altPreviewSection : it.v2.previewSection;
          const roleId = st.selectedRole[it.id] || it.v2.playerRole?.default || null;
          return B.previewTrack(it.v2, { sectionIndex: secIdx, keepKey: st.keepKey, tonic: ctx.tonic, scale: ctx.scale, roleId });
        }
        if (it.prog) return B.preview(it.prog, ctx.tonic);
        if (it.song && B.songs[it.song]) {
          const song = B.songs[it.song], record = song.jamResponse;
          const responseState = record?.v===1 ? jam.responseRecord(record) : undefined;
          return B.previewTrack({song,id:it.id},{responseState});
        }
      }, restart);
    };

    const current = el('div', {class:'ivtb-current'}, songActions, curSong ?
      el('button', {
        type:'button', class:'ivtb-qbtn', 'data-k':'ivtb-save-ver', title:retention,
        onclick:()=>saveVersion(`${curSong.title} (${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})`),
      }, st.failedDraft ? 'Recover draft' : 'Save version',
      store.versions.length >= MAX_VERSIONS ? el('small', null, retention) : null) : null);

    // Quick Return Shelf (Quick Start, Recents, Favourites, Saved Versions)
    const quickStartTrack = v2Tracks.find((t) => t.quickStart) || v2Tracks[0];
    const recent = store.recents.filter(r=>wholeItems.some(it=>it.id===r.id));
    const favourites = store.favs.filter(id=>wholeItems.some(it=>it.id===id));
    const quickShelf = el(
      'div',
      { class: 'ivtb-quick', 'data-k': 'ivtb-quick' },
      el(
        'div',
        { class: 'ivtb-quick-head' },
        el(
          'div',
          { class: 'ivtb-subtabs', role: 'group', 'aria-label': 'Quick return views' },
          [
            ['start', 'Quick start'], ['recents', 'Recent'], ['favs', 'Favourites'], ['versions', 'Versions'],
          ].map(([k, lbl]) =>
            el('button', {
              type: 'button',
              'aria-pressed': String(st.quickTab === k),
              'data-k': `ivtb-qtab-${k}`,
              class: `ivtb-fchip${st.quickTab === k ? ' is-on' : ''}`,
              onclick: () => {
                st.quickTab = st.quickTab === k && k !== 'versions' ? null : k;
                st.focus = 'ivtb-qtab-' + k;
                jam.render();
              },
            }, lbl),
          ),
        ),
      ),
      !st.quickTab ? null : st.quickTab === 'start'
        ? el(
            'div',
            { class: 'ivtb-quick-row' },
            quickStartTrack
              ? el('button', {
                  type: 'button',
                  class: 'ivtb-qbtn is-primary',
                  'data-k': 'ivtb-quickstart',
                  onclick: () => {
                    const it = wholeItems.find((x) => x.id === quickStartTrack.id);
                    if (it) applyWhole(it);
                  },
                  title: 'Load ' + quickStartTrack.title,
                }, quickStartTrack.title)
              : null,
          )
        : st.quickTab === 'recents'
          ? (recent.length
              ? el('div', { class: 'ivtb-quick-row' }, recent.map((rc) => {
                  const found = wholeItems.find((x) => x.id === rc.id);
                  return found
                    ? el('button', { type: 'button', class: 'ivtb-qbtn', 'data-k': `ivtb-recent-${rc.id}`, onclick: () => applyWhole(found) }, rc.name)
                    : null;
                }))
              : el('p', { class: 'ivtb-note' }, 'Tracks you load appear here for one-tap return.'))
          : st.quickTab === 'favs'
            ? (favourites.length
                ? el('div', { class: 'ivtb-quick-row' }, favourites.map((fid) => {
                    const found = wholeItems.find((x) => x.id === fid);
                    return found
                      ? el('button', { type: 'button', class: 'ivtb-qbtn', 'data-k': `ivtb-fav-${fid}`, onclick: () => applyWhole(found) }, glyph('star',15),found.name)
                      : null;
                  }))
                : el('p', { class: 'ivtb-note' }, 'Star any track below to pin it to Favourites.'))
            : el(
                'div',
                { class: 'ivtb-quick-row' },
                st.failedDraft
                  ? el('div', { class: 'ivtb-note', 'data-k': 'ivtb-save-error', role: 'alert', style: 'width:100%;padding:8px 10px;border:1px solid var(--iv-accent);border-radius:8px;background:color-mix(in srgb,var(--iv-accent) 8%,var(--iv-surface))' },
                      el('strong', null, 'Save failed: '),
                      'Retry or export before reloading. Reopen the file in Track → Versions → Import draft. ' + retention + '.',
                      ' ',
                      el('span', { class: 'ivtb-actrow', style: 'margin-top:6px;display:inline-flex;gap:6px;flex-wrap:wrap' },
                        el('button', {
                          type: 'button',
                          class: 'ivtb-qbtn is-primary',
                          'data-k': 'ivtb-retry-save',
                          disabled: !!st.savingDraft,
                          onclick: () => saveVersion(st.failedDraft.name, true),
                        }, 'Retry save'),
                        el('button', {
                          type: 'button',
                          class: 'ivtb-qbtn',
                          'data-k': 'ivtb-export-draft',
                          disabled: !!st.savingDraft,
                          onclick: async () => {
                            if (st.savingDraft) return;
                            const draft = st.failedDraft;
                            st.savingDraft = true;
                            st.draftStatus = 'Waiting for download…';
                            const pending = downloadDraftJson(draft);
                            jam.render();
                            const result = await pending;
                            st.savingDraft = false;
                            st.draftStatus = st.failedDraft === draft ? ({
                              requested: 'Download started. Check the JSON file before closing this tab.',
                              confirmed: 'Draft file saved.',
                              cancelled: 'Save cancelled. The draft is still here.',
                              unavailable: 'Downloads are unavailable here. Keep this tab open.',
                            }[result] || 'Save failed. Keep this tab open and try again.') : '';
                            jam.render();
                          },
                        }, 'Export draft (.json)'),
                        el('button', {
                          type: 'button',
                          class: 'ivtb-qbtn',
                          disabled: !!st.savingDraft,
                          onclick: () => { st.failedDraft = null; st.draftStatus = ''; jam.render(); },
                        }, 'Discard draft'),
                      ),
                      el('p', {role:'status', 'data-k':'ivtb-export-status'}, st.draftStatus || ''),
                    )
                  : null,
                curSong && !st.failedDraft
                  ? el('button', {
                      type: 'button',
                      class: 'ivtb-qbtn is-primary',
                      'data-k': 'ivtb-save-ver-now',
                      onclick: () => saveVersion(`${curSong.title} snapshot`),
                    }, '+ Snapshot current song', el('small', null, retention))
                  : null,
                el('label', { class: 'ivtb-qbtn' }, 'Import draft (.json)',
                  el('input', { type: 'file', accept: '.json,application/json', 'data-k': 'ivtb-import',
                    style: 'display:block;max-width:13em;font-size:inherit',
                    onchange: async e => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      try {
                        const ver = await importDraft(file, B);
                        st.focus = 'ivtb-ver-' + ver.id;
                        st.importStatus = 'Imported ' + ver.name + '. Open it to save a new song.';
                      } catch (err) { st.importStatus = err.message; st.focus = 'ivtb-import'; }
                      jam.api.announce(st.importStatus);
                      jam.render();
                    } })),
                st.importStatus && el('p', { role: 'status', 'data-k': 'ivtb-import-status' }, st.importStatus),
                store.versions.length
                  ? store.versions.map((ver) => {
                      const issue = B.barIssue(ver.snap?.song) || B.barIssue(B.songs[ver.snap?.songId]);
                      return el('span', { class: 'ivtb-actrow' },
                        el('button', {
                          type: 'button',
                          disabled: !!issue,
                          class: 'ivtb-qbtn',
                          'data-k': `ivtb-ver-${ver.id}`,
                          onclick: async () => {
                            if (st.restoring) return;
                            stopPreview();
                            // Applying a version emits several band and mix changes.
                            // Keep this sheet intact until the whole snapshot lands.
                            st.restoring = true;
                            try {
                              if (!await jam.openVersion(ver.snap, { current: () => jam.sheetOpen('track') })) return;
                            } finally { st.restoring = false; }
                            jam.closeSheet('track');
                            jam.api.announce(`Restored ${ver.name}`);
                          },
                        }, ver.name, el('small', null, issue || ver.meta + ' · Opens a copy if changed')),
                        el('button', {
                          type: 'button',
                          class: 'ivtb-star',
                          'aria-label': `Delete saved version ${ver.name}`,
                          onclick: () => {
                            if (!deleteVersionSnapshot(ver.id)) {
                              jam.api.announce('Could not update saved versions in storage.');
                            }
                            jam.render();
                          },
                        }, '\u00D7'),
                      );
                    })
                  : el('p', { class: 'ivtb-note' }, `No saved versions yet. Up to ${MAX_VERSIONS} named snapshots are kept locally so you can return to an exact mix and edit later.`),
              ),
    );

    // Search input (keep persistent input node so typing never loses focus!)
    if (!jam.trkQ) {
      jam.trkQ = el('input', {
        type: 'search',
        class: 'ivj-tl-q',
        'data-k': 'ivj-tl-q',
        placeholder: 'Search: style, feel, metre, chords (e.g. "math rock", "shoe gaze", "Em C G D")',
        'aria-label': 'Search the backing tracks',
        'aria-description': 'Enter goes to Hear it. Use the up and down arrows to move through the results.',
        'aria-keyshortcuts': 'Enter ArrowDown ArrowUp',
        enterkeyhint: 'search',
        autocomplete: 'off',
        oninput: (ev) => {
          jam.trkTerm = ev.target.value;
          refreshFilter();
        },
        onkeydown: (ev) => {
          if (ev.altKey || ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.isComposing) return;
          if (!['ArrowDown','ArrowUp','Enter'].includes(ev.key)) return;
          ev.preventDefault();
          const buttons = host.querySelectorAll('.ivtb-cardwrap .ivtb-act:enabled');
          const target = buttons[ev.key === 'ArrowUp' ? buttons.length-1 : 0];
          // A search submission must never replace the current song.
          (target || host.querySelector('.ivtb-clear'))?.focus();
        },
      });
    }
    if (jam.trkQ.value !== (jam.trkTerm || '')) jam.trkQ.value = jam.trkTerm || '';
    const chordJob = st.job === 'swap' && st.swapKind === 'chords';
    const exchangeCount = st.job === 'whole' && wholeItems.filter(it=>it.exchange).length;
    const exchange = !!exchangeCount && st.exchange;
    jam.trkQ.placeholder = chordJob ? (sessions ? 'Search progressions' : 'Try “two chords” or “ii V I”')
      : sessions && st.job === 'whole' ? 'Try Low B or Twin Gallop'
      : exchangeCount ? 'Search tracks' : 'Search name, style or mood';
    jam.trkQ.setAttribute('aria-label', chordJob ? 'Search chord loops' : 'Search the backing tracks');
    const moodRow = el('div', {class:'ivtb-frow', role:'group', 'aria-label':'Search suggestions'},
      [...(chordJob ? ['Two chords'] : []), ...Object.keys(moods)].map(label => {
        const on = normText(jam.trkTerm) === normText(label);
        return el('button', {type:'button', class:`ivtb-fchip${on ? ' is-on' : ''}`,
          'data-k':'ivtb-mood-'+normText(label).replace(' ','-'), 'aria-pressed':String(on),
          onclick:()=>{ jam.trkTerm = on ? '' : label; refreshFilter(); }
        },label);
      }));

    // Job-first mode bar: Whole Tracks vs Swap One Part + Keep My Key toggle
    const jobBar = el(
      'div',
      { class: 'ivtb-jobbar' },
      el(
        'div',
        { class: 'ivtb-subtabs', role: 'group', 'aria-label': 'Choose a job' },
        el('button', {
          type: 'button',
          'aria-pressed': String(st.job === 'whole'),
          'data-k': 'ivtb-job-whole',
          class: `ivtb-tab${st.job === 'whole' ? ' is-on' : ''}`,
          onclick: () => { stopPreview(); st.job = 'whole'; st.pendingSwap = null; jam.render(); },
        }, 'Tracks'),
        el('button', {
          type: 'button',
          'aria-pressed': String(st.job === 'swap'),
          'data-k': 'ivtb-job-swap',
          class: `ivtb-tab${st.job === 'swap' ? ' is-on' : ''}`,
          onclick: () => { stopPreview(); st.job = 'swap'; st.pendingSwap = null; jam.render(); },
        }, 'Swap part'),
      ),
      st.job === 'whole'
        ? el(
            'div',
            { class: 'ivtb-actrow' },
            el('button', {
              type: 'button',
              'aria-pressed': String(st.keepKey),
              'data-k': 'ivtb-keep-key',
              class: `ivtb-fchip${st.keepKey ? ' is-on' : ''}`,
              title: 'Transpose loaded tracks into your current key instead of switching keys',
              onclick: ev => {
                st.keepKey = !st.keepKey;
                const item = wholeItems.find(it=>it.id === previewingId && it.v2);
                if (item) return hearWhole(item, ev, true);
                jam.render();
              },
            }, st.keepKey ? `Keep ${B.tonicName(ctx.tonic)}` : 'Keep key'),
            sessions && v2Tracks.length < 5 ? null : el('button', {
              type: 'button',
              'aria-expanded': String(st.showFilters),
              'data-k': 'ivtb-more-filters',
              class: `ivtb-fchip${st.showFilters || st.metre || st.feel || st.tempo ? ' is-on' : ''}`,
              onclick: () => { st.showFilters = !st.showFilters; jam.render(); },
            }, `Filters${[st.metre, st.feel, st.tempo].filter(Boolean).length ? ` (${[st.metre, st.feel, st.tempo].filter(Boolean).length})` : ''}`),
          )
        : null,
    );

    // Genre/Family chips (preserves .ivj-tl-chip & [data-k=ivj-tl-g-metal] contract!)
    const matchesGenreOf = (it, gx) => !gx || it.genre === gx || (it.genres && it.genres.includes(gx) && gx !== 'Metal');
    const archivedCount = wholeItems.filter(it => it.v2 && it.v2.archive).length;
    // Exchange is an explicit request for these tracks, including older titles.
    const library = exchange ? wholeItems.filter(it => it.exchange)
      : wholeItems.filter(it => st.showArchive || jam.trkTerm?.trim() || !it.v2?.archive);
    const countGenre = (x) => library.filter(it => matchesGenreOf(it, x)).length;
    const genreChip = (x, label) => el(
      'button',
      {
        type: 'button',
        class: `ivj-tl-chip${g === x ? ' is-on' : ''}`,
        'aria-pressed': String(g === x),
        'data-k': `ivj-tl-g-${x ? x.split(/[ ,&]/)[0].toLowerCase() : 'all'}`,
        onclick: () => {
          jam.st.pgenre = g === x ? '' : x;
          jam.save();
          refreshFilter();
        },
      },
      label,
      el('span', { class: 'ivj-tl-c' }, String(countGenre(x))),
    );

    // Composable Metre / Feel / Tempo filters
    const extraFilters = st.showFilters
      ? el(
          'div',
          { class: 'ivtb-filters', 'data-k': 'ivtb-filters' },
          moodRow,
          el('div', { class: 'ivtb-frow', role: 'group', 'aria-label': 'Metre filter' },
            el('span', { class: 'ivtb-flbl' }, 'Metre'),
            METRE_FILTERS.map((m) => el('button', {
              type: 'button',
              'aria-pressed': String(st.metre === m),
              'data-k': `ivtb-f-metre-${m.replace('/', '-')}`,
              class: `ivtb-fchip${st.metre === m ? ' is-on' : ''}`,
              onclick: () => { st.metre = st.metre === m ? '' : m; refreshFilter(); },
            }, m)),
          ),
          el('div', { class: 'ivtb-frow', role: 'group', 'aria-label': 'Feel filter' },
            el('span', { class: 'ivtb-flbl' }, 'Feel'),
            FEEL_FILTERS.map((fl) => el('button', {
              type: 'button',
              'aria-pressed': String(st.feel === fl),
              'data-k': `ivtb-f-feel-${fl.toLowerCase()}`,
              class: `ivtb-fchip${st.feel === fl ? ' is-on' : ''}`,
              onclick: () => { st.feel = st.feel === fl ? '' : fl; refreshFilter(); },
            }, fl)),
          ),
          el('div', { class: 'ivtb-frow', role: 'group', 'aria-label': 'Tempo filter' },
            el('span', { class: 'ivtb-flbl' }, 'Tempo'),
            TEMPO_FILTERS.map((tf) => el('button', {
              type: 'button',
              'aria-pressed': String(st.tempo === tf.id),
              'data-k': `ivtb-f-tempo-${tf.id}`,
              class: `ivtb-fchip${st.tempo === tf.id ? ' is-on' : ''}`,
              onclick: () => { st.tempo = st.tempo === tf.id ? '' : tf.id; refreshFilter(); },
            }, tf.label)),
          ),
        )
      : null;

    const hasWholeFilters = st.job === 'whole' && !!(g || st.metre || st.feel || st.tempo);
    const hasActiveFilter = hasWholeFilters || !!(jam.trkTerm || '').trim();
    const clearAllFilters = () => {
      jam.trkTerm = '';
      if (exchange) st.exchange = false;
      if (hasWholeFilters) {
        jam.st.pgenre = '';
        st.metre = '';
        st.feel = '';
        st.tempo = '';
        jam.save();
      }
      st.focus = 'ivj-tl-q';
      refreshFilter();
    };

    const matches = el('span',{ role:'status', 'data-k':'ivtb-match-count' });
    const showMatches = n => { matches.textContent = n === 1 ? '1 match' : n + ' matches'; };
    const removeFilter = (label, clear) => label ? el('button', {
      type:'button', class:'ivtb-fchip is-on', 'aria-label':'Remove ' + label,
      onclick:()=>{ clear(); st.focus = 'ivj-tl-q'; refreshFilter(); },
    }, label, glyph('close',14)) : null;
    const activeBar = hasActiveFilter
      ? el(
          'div',
          { class: 'ivtb-activebar', 'data-k': 'ivtb-activebar' },
          matches,
          hasWholeFilters ? [
            removeFilter(SHORT_GENRE[g] || g, ()=>{ jam.st.pgenre = ''; jam.save(); }),
            removeFilter(st.metre, ()=>{ st.metre = ''; }),
            removeFilter(st.feel, ()=>{ st.feel = ''; }),
            removeFilter(TEMPO_FILTERS.find(x=>x.id===st.tempo)?.label || st.tempo, ()=>{ st.tempo = ''; }),
          ] : null,
          el('button', { type: 'button', class: 'ivtb-clear', 'data-k': 'ivtb-clear-all', onclick: clearAllFilters }, hasWholeFilters || exchange ? 'Clear all' : 'Clear'),
        )
      : null;

    // 2. Search and filters scroll away with the sheet on short screens.
    const findBlock = el(
      'div',
      { class: 'ivj-tl-find' },
      el('div', { class:'ivtb-search' },
        el('label', { class: 'ivj-tl-qwrap' }, el('span', { class: 'iv-sr' }, 'Search'), jam.trkQ),
        exchangeCount ? el('button', {
          type:'button', 'data-k':'ivtb-exchange', class:'ivtb-fchip' + (exchange ? ' is-on' : ''),
          'aria-pressed':String(exchange), title:'Exchange · tracks with band replies',
          onclick:()=>{ st.exchange = !exchange; refreshFilter(); }
        }, 'Exchange', el('span',null,String(exchangeCount))) : null),
      jobBar,
      st.job === 'whole'
        ? el(
            'div',
            { class: 'ivtb-browse' + (st.showFilters ? ' is-expanded' : '') },
            el('div',{class:'ivj-tl-chips',role:'group','aria-label':'Track collection'},
              genreChip('', 'All'), countGenre('Beginner') ? genreChip('Beginner', 'Beginner') : null,
              mine.length && !exchange ? genreChip('Yours', 'Yours') : null,
              archivedCount && !exchange ? el('button', {
                type:'button', class:`ivj-tl-chip${st.showArchive ? ' is-on' : ''}`,
                'aria-pressed': String(!!st.showArchive), 'data-k': 'ivtb-archive',
                onclick: () => { st.showArchive = !st.showArchive; refreshFilter(); },
              }, 'More grooves', el('span', { class: 'ivj-tl-c' }, String(archivedCount))) : null),
            sessions && new Set(v2Tracks.map(t=>t.genreGroup)).size < 2 ? null : el('button',{type:'button',class:'ivtb-qbtn','data-k':'ivtb-genres',
              'aria-expanded':String(!!st.showGenres),
              onclick:()=>{ st.showGenres = !st.showGenres; jam.render(); }},
              'Genres', glyph(st.showGenres ? 'up' : 'down',15)),
            st.showGenres ? el('div',{class:'ivj-tl-chips ivtb-genres', role:'group','aria-label':'Genres'},
              GENRES.filter(x=>(!sessions && !exchange) || countGenre(x)).map(x=>genreChip(x, SHORT_GENRE[x] || x))) : null,
          )
        : null,
      st.job === 'whole' ? extraFilters : null,
      activeBar,
    );

    // 3. Main Results Section (.ivj-presets.ivj-tl)
    let resultsSection;
    const topic = window.ivTopicMatcher?.(jam.trkTerm || '');
    const matchesQuery = (it, groups) => topic ? topic(it.hay) :
      groups.every(alts=>alts.some(word=>it.hay.includes(word)));
    if (st.job === 'whole') {
      const qGroups = expandQueryGroups(jam.trkTerm || '', v2 && v2.searchSynonyms);
      const tempoSpec = TEMPO_FILTERS.find((x) => x.id === st.tempo) || null;
      const matchesGenre = (it) => matchesGenreOf(it, g);
      const matchesMetre = (it) => !st.metre || it.metre === st.metre;
      const matchesFeel = (it) => !st.feel || (it.feels && it.feels.includes(st.feel));
      const matchesTempo = (it) => !tempoSpec || (it.tempo >= tempoSpec.min && it.tempo <= tempoSpec.max);

      const shown = library.filter((it) => matchesGenre(it) && matchesMetre(it) && matchesFeel(it) && matchesTempo(it) && matchesQuery(it, qGroups));
      showMatches(shown.length);
      const isCur = (it) => (it.song ? it.song === B.songId : curSong && (curSong.preset === it.id || curSong.trackV2Id === it.id));

      const renderCard = (it) => {
        const on = !!isCur(it);
        const issue = B.barIssue(it.song ? B.songs[it.song] : it.v2);
        const fav = store.favs.includes(it.id);
        const isPrev = previewingId === it.id;
        const alt = !!st.altSec[it.id];
        const roleOpts = it.v2 && it.v2.playerRole && Array.isArray(it.v2.playerRole.options) ? it.v2.playerRole.options : null;
        const activeRole = roleOpts ? (st.selectedRole[it.id] || it.v2.playerRole.default) : null;
        const role = roleOpts?.find(r => r.id === activeRole);
        const cue = role && activeRole !== it.v2.playerRole.default && role.desc || (it.v2 && B.formatInvitation?.(it.v2, it.key.tonic, it.key.mode));

        const hearAndStar = el(
          'div',
          { class: 'ivtb-actrow' },
          el('button', {
            type: 'button',
            class: `ivtb-act${isPrev ? ' is-playing' : ''}`,
            'data-k': `ivtb-hear-${it.id.replace(/:/g, '-')}`,
            disabled: !!issue,
            'aria-pressed': String(isPrev),
            'aria-label': `${isPrev ? 'Stop preview of' : 'Hear preview of'} ${it.name}`,
            onclick: (ev) => hearWhole(it, ev),
          }, isPrev ? 'Stop' : 'Hear it'),
          el('button', {
            type: 'button',
            class: `ivtb-star${fav ? ' is-on' : ''}`,
            'data-k': `ivtb-star-${it.id.replace(/:/g, '-')}`,
            'aria-pressed': String(fav),
            'aria-label': `${fav ? 'Remove' : 'Add'} ${it.name} ${fav ? 'from' : 'to'} favourites`,
            onclick: (ev) => {
              ev.stopPropagation();
              if (!toggleFav(it.id)) jam.api.announce('Couldn’t update favourites.');
              jam.render();
            },
          }, glyph('star',20)),
        );

        const rowBtn = el(
          'button',
          {
            type: 'button',
            class: `ivj-tl-row${on ? ' is-on' : ''}`,
            'data-k': `ivj-pre-${it.id.replace(/:/g, '-')}`,
            disabled: !!issue,
            'aria-current': on ? 'true' : null,
            title: it.title || null,
            onclick: () => applyWhole(it),
          },
          el(
            'span',
            { class: 'ivtb-card-top' },
            el('span', { class: 'ivj-tl-n' }, it.name),
            it.v2 && it.v2.quickStart ? el('span', { class: 'ivtb-badge' }, 'Quick start') : null,
            it.drumless ? el('span', { class: 'ivtb-badge is-drumless' }, 'No drums') : null,
            it.oddMeter ? el('span', { class: 'ivtb-badge' }, it.metre) : null,
            on ? el('span', { class: 'ivj-tl-on' }, 'Loaded') : null,
          ),
          el('span', { class: 'ivj-tl-m' }, issue || it.meta),
        );

        if (it.v2) {
          const main = it.v2.sections[it.v2.previewSection]?.name || 'Main';
          const other = it.v2.sections[it.v2.altPreviewSection]?.name || 'Alt';
          const from = alt ? other : main, to = alt ? main : other;
          const secToggle = it.v2.altPreviewSection != null
            ? el('button', {
                type: 'button',
                class: 'ivtb-role',
                'data-k': `ivtb-sec-${it.id.replace(/:/g, '-')}`,
                title: 'Switch preview to ' + to,
                'aria-label': from + ' selected. Switch preview to ' + to,
                onclick: (ev) => {
                  ev.stopPropagation();
                  st.altSec[it.id] = !st.altSec[it.id];
                  if (isPrev) return hearWhole(it, ev, true);
                  else jam.render();
                },
              }, from + ' → ' + to)
            : null;
          const rolesNode = roleOpts
            ? el('div', { class: 'ivtb-roles', role: 'group', 'aria-label': `Player role for ${it.name}` },
                roleOpts.map((ro) => el('button', {
                  type: 'button',
                  class: `ivtb-role${activeRole === ro.id ? ' is-on' : ''}`,
                  'aria-pressed': String(activeRole === ro.id),
                  'data-k': `ivtb-role-${it.id.replace(/:/g, '-')}-${ro.id}`,
                  title: ro.desc,
                  onclick: (ev) => {
                    ev.stopPropagation();
                    if (activeRole === ro.id) return;
                    st.selectedRole[it.id] = ro.id;
                    if (isPrev) return hearWhole(it, ev, true);
                    jam.render();
                  },
                }, ro.label.split('(')[0].trim())),
              )
            : null;
          const info = it.subtitle || cue || secToggle || rolesNode ? el('div',{class:'ivtb-notes'},
            it.subtitle ? el('span', { class: 'ivtb-subline' }, it.subtitle) : null,
            cue ? el('span', { class: 'ivtb-invite' }, cue) : null,
            (secToggle || rolesNode) ? el('div', { class: 'ivtb-v2-foot' }, secToggle, rolesNode) : null) : null;
          if (info) {
            const k = 'ivtb-notes-' + it.id.replace(/:/g,'-');
            const open = st.notes === it.id;
            info.id = k;
            info.hidden = !open;
            hearAndStar.append(el('button', {
              type:'button', class:'ivtb-info', 'data-k':k, 'aria-controls':k,
              'aria-expanded':String(open), 'aria-label':'Notes and options for ' + it.name, title:'Notes and options',
              onclick:()=>{ st.notes = open ? null : it.id; jam.render(); },
            }, glyph(open ? 'up' : 'down')));
          }
          return el(
            'div',
            { class: `ivtb-cardwrap is-v2${on ? ' is-on' : ''}`, role: 'listitem', 'data-track-id': it.id },
            el('div', { class: 'ivtb-v2-head' }, rowBtn, hearAndStar),
            info,
          );
        }

        return el(
          'div',
          { class: `ivtb-cardwrap${on ? ' is-on' : ''}`, role: 'listitem', 'data-track-id': it.id },
          rowBtn,
          el('div', { class: 'ivtb-actions' }, hearAndStar),
        );
      };

      const filterKey = JSON.stringify([st.showArchive,exchange,g,st.metre,st.feel,st.tempo,jam.trkTerm || '']);
      if (st.filterKey !== filterKey) { st.filterKey = filterKey; st.page = 0; st.paging = false; }
      const pages = Math.ceil(shown.length / PAGE_SIZE);
      st.page = Math.max(0,Math.min(st.page, pages - 1));
      const start = st.page * PAGE_SIZE;
      let ordered = shown;
      if (!hasActiveFilter && !exchange) {
        const mine = shown.filter(it=>it.song).sort((a,b)=>Number(!!isCur(b))-Number(!!isCur(a)));
        const starters = STARTERS.map(id=>shown.find(it=>it.id===id)).filter(Boolean);
        const rest = shown.filter(it=>!it.song && !starters.includes(it));
        rest.sort((a,b)=>GENRES.indexOf(a.genre)-GENRES.indexOf(b.genre));
        ordered = [...mine.slice(0,2), ...starters, ...mine.slice(2), ...rest];
      }
      const page = ordered.slice(start,start+PAGE_SIZE);
      const turn = delta => {
        if (st.page + delta < 0 || st.page + delta >= pages) return;
        stopPreview();
        st.page += delta;
        // Once paging, keep the focused counter above the results even on PageUp to page one.
        st.paging = true;
        st.focus = 'ivtb-page';
        jam.render();
      };
      const pager = () => pages <= 1 ? null : el('div',{class:'ivtb-pager'},
        el('button',{type:'button',class:'ivtb-qbtn',disabled:!st.page,onclick:()=>turn(-1),
          'data-k':'ivtb-prev','aria-keyshortcuts':'PageUp'},'Previous'),
        el('span',{role:'status','data-k':'ivtb-page',tabindex:'-1'},`${start+1}–${start+page.length} of ${shown.length}`),
        el('button',{type:'button',class:'ivtb-qbtn',disabled:st.page+1>=pages,onclick:()=>turn(1),
          'data-k':'ivtb-next','aria-keyshortcuts':'PageDown'},'Next'));

      const reasons = [];
      if ((jam.trkTerm || '').trim()) reasons.push(`\u201C${jam.trkTerm.trim()}\u201D`);
      if (exchange) reasons.push('Exchange');
      if (g) reasons.push(SHORT_GENRE[g] || g);
      if (st.metre) reasons.push(st.metre);
      if (st.feel) reasons.push(st.feel);
      if (tempoSpec) reasons.push(tempoSpec.label);

      resultsSection = el(
        'section',
        { class: 'ivj-presets ivj-tl', 'aria-label': g || 'All backing tracks',
          onkeydown: ev=>{
            if (ev.key !== 'PageDown' && ev.key !== 'PageUp' || ev.ctrlKey || ev.metaKey || ev.altKey) return;
            const delta = ev.key==='PageDown' ? 1 : -1;
            if (st.page+delta < 0 || st.page+delta >= pages) return;
            ev.preventDefault();
            turn(delta);
          } },
        shown.length
          ? [st.paging ? pager() : null,
             el('div', { class: 'ivj-tl-list ivtb-listgrid', role: 'list', 'aria-label': g || 'Results' }, page.map(renderCard)),
             !st.paging ? pager() : st.page+1 < pages ? el('div',{class:'ivtb-morewrap'},
               el('button',{type:'button',class:'ivtb-qbtn','data-k':'ivtb-more',onclick:()=>turn(1)},'Next tracks')) : null]
          : el(
              'p',
              { class: 'ivj-tl-none' },
              `No track matches ${reasons.join(' + ') || 'your filters'}. `,
              hasWholeFilters || exchange
                ? el('button', { type: 'button', class: 'ivj-tl-link', 'data-k': 'ivtb-none-clear', onclick: clearAllFilters }, 'Clear filters')
                : null,
              ' ',
              el('button', { type: 'button', class: 'ivj-tl-link', onclick: () => jam.buildNew('loop') }, 'Build your own'),
            ),
      );
    } else {
      // SWAP ONE PART mode: Beat / Band / Strum / Chords (never mutates unrelated song state!)
      const term = jam.trkTerm || '';
      const twoChords = chordJob && /\b(two|2)[ -]chords?\b/i.test(term);
      const qGroups = expandQueryGroups(twoChords ? term.replace(/\b(two|2)[ -]chords?\b/ig,' ') : term, v2 && v2.searchSynonyms);
      const songKeyTxt = `${B.tonicName(ctx.tonic)} ${ctx.scale || 'major'}`;
      const songSummary = curSong ? `${curSong.title} (${songKeyTxt}, ${ctx.tempo} bpm, ${curSong.meter || '4/4'})` : 'your current track';

      const swapTabs = el(
        'div',
        { class: 'ivtb-swapbar', role: 'group', 'aria-label': 'Part to swap' },
        [
          ['beat', 'Just the beat (Groove)'],
          ['band', 'Just the band (Style & Mix)'],
          ['strum', 'Just the strum / comp'],
          ['chords', 'Just the chords'],
        ].map(([k, lbl]) => el('button', {
          type: 'button',
          'aria-pressed': String(st.swapKind === k),
          'data-k': `ivtb-swap-${k}`,
          class: `ivtb-fchip${st.swapKind === k ? ' is-on' : ''}`,
          onclick: () => { stopPreview(); st.swapKind = k; st.pendingSwap = null; jam.render(); },
        }, lbl)),
      );

      let swapItems = [];
      if (st.swapKind === 'beat') {
        const styBeats = Object.entries(B.STYLES || {}).map(([id, s]) => ({
          id: `stylebeat:${id}`,
          styleId: id,
          name: `${s.name} groove`,
          meta: `${(s.meters || ['4/4']).join(', ')} \u00B7 ${s.tempo} bpm${s.swing ? ' \u00B7 swung' : ''}`,
          desc: s.desc || '',
          hay: normText(`${s.name} ${id} ${s.desc || ''} ${s.genre || ''} ${(s.meters || []).join(' ')} ${id === 'synthwave' ? 'outrun darksynth 80s' : ''} ${id === 'dreamwave' ? 'synthwave ambient pads' : ''}`),
        }));
        const rhyBeats = (B.RHYTHMS || []).map((r) => ({
          id: `rhythm:${r.id}`,
          rhythm: r,
          name: r.name,
          meta: `${r.genre} \u00B7 ${r.meter}${r.swing ? ' \u00B7 swung' : ''}`,
          desc: r.note || '',
          hay: normText(`${r.name} ${r.id} ${r.genre} ${r.meter} ${r.note || ''}`),
        }));
        swapItems = [...styBeats, ...rhyBeats];
      } else if (st.swapKind === 'band') {
        swapItems = Object.entries(B.STYLES || {}).map(([id, s]) => ({
          id: `band:${id}`,
          styleId: id,
          name: s.name,
          meta: `${s.genre || 'Band'} \u00B7 ${(s.meters || ['4/4']).join(', ')} \u00B7 ${s.tempo} bpm`,
          desc: s.desc || '',
          hay: normText(`${s.name} ${id} ${s.desc || ''} ${s.genre || ''}`),
        }));
      } else if (st.swapKind === 'strum') {
        swapItems = Object.entries(B.GTR_PARTS || {}).filter(([k]) => k !== 'none').map(([id, label]) => ({
          id: `strum:${id}`,
          partId: id,
          name: label,
          meta: 'Guitar accompaniment pattern',
          desc: `Switches only the guitar part to ${label.toLowerCase()}`,
          hay: normText(`${label} ${id} guitar strum comp`),
        }));
      } else if (st.swapKind === 'chords') {
        const key = curSong ? B.buildSong(curSong, ctx).key : {tonic:B.tonicName(ctx.tonic),mode:'major'};
        swapItems = (B.jamLibrary || B.library || []).map(p => {
          const bars = p.bars.map(bar => bar.map(ch => B.mods.theory.chordName(ch, key)));
          const count = new Set(bars.flat()).size;
          const changes = bars.map(bar => bar.join(' → ')).join(' · ');
          const mood = Object.keys(moods).filter(k => moods[k][1].test(p.mood)).join(' ');
          return {
            id: 'chords:' + p.id, prog: p, count, name: p.name,
            meta: [p.mood, bars.length + (bars.length === 1 ? ' bar' : ' bars'), count + (count === 1 ? ' chord' : ' chords')].filter(Boolean).join(' · '),
            desc: changes,
            hay: normText([p.name,p.id,p.roman,changes,p.mood,mood,...(p.aka || []),...(p.genres || []),p.why].join(' ')),
          };
        });
      }

      const filteredSwap = swapItems.filter(it => (!twoChords || it.count === 2) && matchesQuery(it, qGroups));
      showMatches(filteredSwap.length);

      const commitSwap = (swap) => {
        if (!curSong) return;
        stopPreview();
        const delegatesUndo = (swap.kind === 'beat' && !!swap.item.rhythm) || (swap.kind === 'chords' && !!swap.item.prog);
        if (!delegatesUndo && jam.pushBrowserUndo) jam.pushBrowserUndo(`Swapped ${swap.kind}: ${swap.item.name}`);
        if (swap.kind === 'beat') {
          if (swap.item.rhythm) {
            jam.applyRhythm(swap.item.rhythm);
          } else if (swap.item.styleId) {
            const sCopy = structuredClone(curSong);
            sCopy.style = swap.item.styleId;
            B.applyStyle(swap.item.styleId);
            B.saveSong(B.songId, sCopy);
            if (jam.bandOn && jam.bandOn() && B.updateLoop) B.updateLoop({});
            jam.api.announce(`Groove changed to ${swap.item.name}`);
          }
        } else if (swap.kind === 'band' && swap.item.styleId) {
          const sCopy = structuredClone(curSong);
          sCopy.style = swap.item.styleId;
          sCopy.band = B.defaultBand(swap.item.styleId);
          B.applyStyle(swap.item.styleId);
          B.usePlayers(sCopy.band);
          B.saveSong(B.songId, sCopy);
          if (jam.bandOn && jam.bandOn() && B.updateLoop) B.updateLoop({});
          jam.api.announce(`Band changed to ${swap.item.name}`);
        } else if (swap.kind === 'strum' && swap.item.partId) {
          const sCopy = structuredClone(curSong);
          if (sCopy.band && sCopy.band.gtr) {
            sCopy.band.gtr.on = true;
            sCopy.band.gtr.part = swap.item.partId;
          }
          B.setPlayer('gtr', { on: true, part: swap.item.partId });
          B.saveSong(B.songId, sCopy);
          if (jam.bandOn && jam.bandOn() && B.updateLoop) B.updateLoop({});
          jam.api.announce(`Guitar part changed to ${swap.item.name}`);
        } else if (swap.kind === 'chords' && swap.item.prog) {
          const form = B.ivForm(swap.item.prog);
          jam.fillSection(form, {quiet:true,completeLoops:true});
        }
        st.pendingSwap = null;
        jam.closeSheet('track');
        jam.api.receipt({
          text: `Applied ${swap.item.name}`,
          detail: swap.keeps,
          undo: () => jam.undoAny(),
        });
        jam.render();
      };

      const diffCard = st.pendingSwap
        ? el(
            'div',
            { class: 'ivtb-diff', 'data-k': 'ivtb-diff' },
            el('p', { class: 'ivtb-diff-h' }, `Ready to apply: ${st.pendingSwap.item.name}`),
            el('p', { class: 'ivtb-diff-p' }, `Changes: ${st.pendingSwap.changes} · Keeps: ${st.pendingSwap.keeps}`),
            st.pendingSwap.item.prog?.why ? el('p', {class:'ivtb-diff-p'}, st.pendingSwap.item.prog.why) : null,
            el(
              'div',
              { class: 'ivtb-diff-btns' },
              el('button', { type: 'button', class: 'ivtb-qbtn is-primary', 'data-k': 'ivtb-diff-apply', onclick: () => commitSwap(st.pendingSwap) }, 'Apply change'),
              el('button', {
                type: 'button',
                class: 'ivtb-qbtn',
                'data-k': 'ivtb-diff-cancel',
                onclick: () => {
                  stopPreview();
                  st.focus = 'ivtb-swapitem-' + st.pendingSwap.item.id.replace(/:/g,'-');
                  st.pendingSwap = null;
                  jam.render();
                },
              }, 'Cancel'),
            ),
          )
        : null;

      const swapLimit = st.swapShowAll || qGroups.length ? filteredSwap.length : 64;
      const visibleSwap = filteredSwap.slice(0, swapLimit);

      resultsSection = el(
        'section',
        { class: 'ivj-presets ivj-tl', 'aria-label': `Swap ${st.swapKind}` },
        swapTabs,
        chordJob && !sessions ? moodRow : null,
        el('p', { class: 'ivtb-note' }, chordJob && curSong
          ? `${filteredSwap.length} loops · Hear the chords in ${curSong.sections[jam.secIdx()].name} with your band at ${ctx.tempo} bpm in ${curSong.meter}.`
          : `Swapping one part on ${songSummary} (${filteredSwap.length} options). Unrelated choices stay untouched and Undo restores everything in one tap.`),
        diffCard,
        visibleSwap.length
          ? [
              el('div', { class: 'ivj-tl-list ivtb-listgrid', role: 'list' }, visibleSwap.map((it) => {
                const isPrev = previewingId === it.id;
                return el(
                  'div',
                  { class: 'ivtb-cardwrap' + (it.prog ? ' is-loop' : ''), role: 'listitem' },
                  el('button', {
                    type: 'button',
                    class: 'ivj-tl-row',
                    'data-k': `ivtb-swapitem-${it.id.replace(/:/g, '-')}`,
                    onclick: () => {
                      const changesMap = {
                        beat: `Drum groove \u2192 ${it.name}`,
                        band: `Band instruments & style \u2192 ${it.name}`,
                        strum: `Guitar part \u2192 ${it.name}`,
                        chords: `Current section chords \u2192 ${it.name}`,
                      };
                      if (it.prog && curSong) {
                        const sec = curSong.sections[jam.secIdx()];
                        const plan = jam.sectionChanges(curSong, B.ivForm(it.prog), true);
                        const cycles = plan.bars / it.prog.bars.length;
                        const size = sec.bars === plan.bars ? '' : ` (${sec.bars} → ${plan.bars} bars)`;
                        changesMap.chords = `${sec.name}${size} · ${it.desc} × ${cycles}`;
                      }
                      const keepsMap = {
                        beat: `Your chords, key (${songKeyTxt}), tempo (${ctx.tempo} bpm), and song edits`,
                        band: `Your chords, sections, key (${songKeyTxt}), and tempo (${ctx.tempo} bpm)`,
                        strum: `Your chords, drums, bass, key (${songKeyTxt}), and tempo (${ctx.tempo} bpm)`,
                        chords: `Your band, groove, key (${songKeyTxt}), and tempo (${ctx.tempo} bpm)`,
                      };
                      st.pendingSwap = { kind: st.swapKind, item: it, changes: changesMap[st.swapKind], keeps: keepsMap[st.swapKind] };
                      st.focus = 'ivtb-diff-apply';
                      jam.render();
                    },
                  },
                    el('span', { class: 'ivj-tl-n' }, it.name),
                    el('span', { class: 'ivj-tl-m' }, it.meta),
                    it.desc ? el('span', { class: 'ivtb-subline' }, it.desc) : null,
                  ),
                  el('div', { class: 'ivtb-actions' },
                    el('button', {
                      type: 'button',
                      class: `ivtb-act${isPrev ? ' is-playing' : ''}`,
                      'data-k': `ivtb-hear-${it.id.replace(/:/g, '-')}`,
                      'aria-pressed': String(isPrev),
                      'aria-label': (isPrev ? 'Stop ' : 'Hear ') + it.name,
                      onclick: (ev) => {
                        ev.stopPropagation();
                        return togglePreview(it.id, () => {
                          if (!curSong) return;
                          if (it.prog) {
                            const song = B.buildSong(curSong, ctx);
                            const sectionIndex = jam.secIdx();
                            Object.assign(song.sections[sectionIndex], jam.sectionChanges(song, B.ivForm(it.prog), true));
                            return B.previewTrack({song,id:it.id}, {sectionIndex});
                          }
                          return B.previewTrack(
                            { song: curSong, id: it.id },
                            {
                              sectionIndex: jam.secIdx ? jam.secIdx() : 0,
                              overrideStyle: it.styleId || null,
                              swapBand: st.swapKind === 'band',
                              overrideStrum: it.partId || null,
                              overrideBeat: it.rhythm || null,
                            },
                          );
                        });
                      },
                    }, isPrev ? 'Stop' : 'Hear it'),
                  ),
                );
              })),
              filteredSwap.length > visibleSwap.length
                ? el('div', { class: 'ivtb-morewrap' }, el('button', { type: 'button', class: 'ivtb-qbtn', onclick: () => { st.swapShowAll = true; jam.render(); } }, `Show all ${filteredSwap.length} options`))
                : null,
            ]
          : el('p', { class: 'ivj-tl-none' }, `No ${st.swapKind} matches \u201C${(jam.trkTerm || '').trim()}\u201D. `,
              el('button', { type: 'button', class: 'ivj-tl-link', onclick: clearAllFilters }, 'Clear search')),
      );
    }

    // Keep the two landscape scroll positions when the audio clock repaints.
    let controls = host.querySelector('.ivtb-controls'), results = host.querySelector('.ivtb-results');
    if (!controls || !results) {
      controls = el('div',{class:'ivtb-controls'});
      results = el('div',{class:'ivtb-results'});
      host.replaceChildren(controls,results);
    }
    controls.replaceChildren(findBlock, current, quickShelf);
    results.replaceChildren(resultsSection);
    const view = JSON.stringify([st.job, st.swapKind, st.filterKey, jam.trkTerm, st.page]);
    if (view !== st.resultsView) {
      st.resultsView = view;
      st.resultKey = null;
      results.scrollTop = 0;
    }
    host.querySelectorAll('.ivtb-subtabs, .ivtb-swapbar, .ivj-tl-chips, .ivtb-frow').forEach(groupKeys);
    host.querySelectorAll('.ivtb-listgrid').forEach(list=>resultKeys(list, st, jam.trkQ));
    host.querySelectorAll('.ivtb-frow, .ivj-tl-chips').forEach((row,i)=>row.scrollLeft=scrolled[i] || 0);
    const requested = finishedRename ? 'ivs-rename' : st.focus;
    st.focus = null;
    const key = requested || focusKey;
    if (key && host.closest('dialog[open]')) {
      const target = [...host.querySelectorAll('[data-k]')].find(b=>b.dataset.k===key);
      target?.focus({preventScroll:true});
      if (requested && target) (target.closest('.ivtb-diff') || target).scrollIntoView({
        block:requested.startsWith('ivtb-qtab-') ? 'start' : 'center',behavior:'instant'
      });
      if (selection && target===jam.trkQ) target.setSelectionRange(...selection);
    }
  }

  function responseSuffix(value) {
    const c = value?.v===1 && value.choice;
    if (c?.mode==='trade') return ' · Trade · '+(c.turn===4 ? 4:2)+' bars';
    if (c?.mode==='responsive') return ' · Responsive';
    if (c?.mode==='steady') return c.guide ? ' · Piano guide' : ' · Steady';
    return '';
  }

  // The active chart is still the source of truth. A finite loop export
  // starts at its section boundary, including a complete Trade by default.
  function exportControls(jam,song,W) {
    const B = window.IntervalBand, ctx = jam.api.context.get();
    const section = jam.secIdx(), current = song.sections[section];
    const options = [1,2,4,8];
    const response = jam.responseRecord(jam.responseState());
    const choice = response?.choice, trade = choice?.mode === 'trade';
    const id = B.songId;
    const key = JSON.stringify([id,section,current.bars,choice?.mode,choice?.turn]);
    const min = trade ? 2*choice.turn : 1;
    // Keep the player's explicit count through a preview or sheet repaint.
    if (jam.exportChoice?.key !== key) {
      jam.exportChoice = {key,loop:!!choice && jam.repeat()==='section',
        passes:options.find(n=>n*current.bars >= min) || 8};
    }
    const pick = jam.exportChoice;
    const group = (title,...buttons) => el('div',{class:'ivtb-export-options',role:'group','aria-label':title},buttons);
    const box = el('section',{class:'ivtb-export','aria-label':'Export'});
    const detail = el('p',{'data-k':'ivs-export-info',role:'status'});
    const {players,style} = B.prefs, keys = players.keys;
    const sub = choice && song.meter==='4/4' && B.gridFor(style,song.meter).sub;
    const supported = sub===4 || (style==='jazz' && sub===3);
    const piano = keys.on && keys.vol!==0 && ['ep','piano','moonlight','meta','p_warm'].includes(response?.voice || keys.voice);
    const audible = s => !s.mute?.keys && (s.parts?.keys || keys.part || B.STYLES[style]?.keys?.part)!=='none';
    const mode = trade ? 'Trade · '+choice.turn+' bars each' :
      choice?.guide && jam.guideShape(current) ? 'Piano guide' : choice?.mode==='responsive' ? 'Responsive' :
      choice?.mode==='steady' ? 'Steady' : '';
    const button = (id,label,fn) => W({k:'ivs-export-'+id, label, kind:'is-small is-quiet',
      onClick:()=>{fn();paint();}});
    const all = button('song','Whole song',()=>pick.loop=false);
    const loop = button('loop',jam.vamp() ? 'Current section':'Current loop',()=>pick.loop=true);
    const buttons = options.map(n=>button(n,String(n),()=>pick.passes=n));
    const length = group('Number of passes',buttons);
    const count = el('div',{class:'ivtb-export-count'},el('span',null,'Passes'),length);
    const audio = W({k:'ivs-wav',label:jam.exporting!=null ? 'Rendering '+Math.round(jam.exporting*100)+'%' : 'WAV + MIDI',
      title:'Save the band as WAV and MIDI',kind:'is-small',onClick:()=>save(true)});
    const midi = W({k:'ivs-midi',label:'MIDI only',kind:'is-small',onClick:()=>save(false)});
    const row = group('Save as',audio,midi);
    const lengthWarning = el('p',{class:'ivtb-export-warning'});
    box.append(el('h3',null,'Export'),group('Export range',all,loop),count,detail,lengthWarning,row);

    function paint() {
      all.setAttribute('aria-pressed',String(!pick.loop));
      loop.setAttribute('aria-pressed',String(pick.loop));
      count.hidden = !pick.loop;
      buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(options[i]===pick.passes)));
      const bars = pick.loop ? current.bars*pick.passes : song.sections.reduce((n,s)=>n+s.bars,0);
      const seconds = pick.loop ? B.loopTempos(song,pick.passes,ctx.tempo)
        .reduce((sum,tempo)=>sum+current.bars*B.barSeconds(song.meter,tempo),0) : 0;
      const duration = Math.round(seconds);
      const time = Math.floor(duration/60)+':'+String(duration%60).padStart(2,'0');
      const original = choice && (!supported || !piano || !(pick.loop ? audible(current) : song.sections.some(audible)));
      const short = trade && !original && bars<=choice.turn ? 'No player turn' : '';
      const name = pick.loop && song.sections.length>1 ? current.name : '';
      const part = !pick.loop && song.sections.length>1 && choice?.guide ? 'Steady' : mode;
      detail.textContent = [name,original ? 'Original arrangement' : part,short,bars+(bars===1?' bar':' bars'),pick.loop ? time : 'With ending'].filter(Boolean).join(' · ');
      const tooLong = pick.loop && seconds>B.loopExportLimit+pick.passes/48000;
      audio.disabled = tooLong || jam.exporting!=null;
      lengthWarning.hidden = !tooLong;
      lengthWarning.textContent = tooLong ? 'For audio, choose fewer passes or a shorter section. MIDI is available.' : '';
    }
    function progress(value) {
      jam.exporting = value;
      const live = jam.sheets.track.body.querySelector('[data-k=ivs-wav]');
      if (!live) return;
      // The player may have reopened the sheet or switched tracks.
      if (value==null) {
        if (jam.sheetOpen('track')) jam.render();
      } else {
        live.disabled = true;
        live.querySelector('.iv-btn-t').textContent = 'Rendering '+Math.round(value*100)+'%';
      }
    }
    async function save(wav) {
      if ((wav && audio.disabled) || B.songId!==id) return;
      const spec = {tonic:ctx.tonic,scale:ctx.scale,tempo:ctx.tempo,responseState:{choice,voice:response?.voice}};
      if (pick.loop) spec.loopExport = {section,passes:pick.passes};
      jam.closeSheet('track');
      try {
        if (wav) {
          progress(0);
          jam.api.announce('Rendering '+song.title);
        }
        let last = 0;
        const result = wav ? await B.exportWav(song,spec,value=>{
          if (performance.now()-last>150) { last=performance.now();progress(value); }
        }) : await B.exportMidi(song,spec);
        jam.exportReceipt(result,wav?'WAV and MIDI':'MIDI');
      } catch (error) {
        if (error?.code!=='declined') jam.api.receipt({
          text:wav?'Audio export didn’t finish':'MIDI wasn’t saved',
          detail:error?.code==='unavailable' ? 'Saving files isn’t switched on for this app yet.' : String(error?.message || error)
        });
      } finally {
        if (wav) progress(null);
      }
    }
    paint();
    return box;
  }

  // Loaded with the track browser. The title and Play stay on the cold path.
  async function openVersion(jam, snap, { copy = false, current = () => true } = {}) {
    const B = window.IntervalBand, before = jam.snapshot();
    if (!snap?.song || jam.refuseBar(snap.song)) return false;
    const disk = IntervalStore.getJSON("interval.band.v1"), saved = disk?.songs?.[snap.songId];
    const mix = snap.mix && structuredClone(snap.mix);
    const song = structuredClone(snap.song);
    // A version can have a newer performance than its original song.
    // Persist it on the detached copy so it survives a cold reopen.
    if (snap.response?.v === 1) song.jamResponse = jam.responseRecord(snap.response);
    const priorId = mix?.beatId;
    const newBeat = mix?.beat && JSON.stringify(disk?.beats?.[priorId]) !== JSON.stringify(mix.beat);
    if (priorId && !mix.beat && !disk?.beats?.[priorId] && !song.patterns?.[priorId]) {
      jam.api.receipt({ text: "The beat for this version is missing", detail: "Restore the original beat from a backup first." });
      return false;
    }
    if (newBeat) {
      mix.beatId = "beat-" + crypto.randomUUID();
      if (priorId) {
        for (const sec of song.sections) if (sec.beat === priorId) sec.beat = mix.beatId;
        if (song.patterns?.[priorId]) {
          delete song.patterns[priorId];
          song.patterns[mix.beatId] = structuredClone(mix.beat);
        }
      }
    }
    if (mix && (mix.beatId || song.beatId)) song.beatId = mix.beatId || null;
    let id = snap.songId;
    if (copy || newBeat || JSON.stringify(saved) !== JSON.stringify(song) || JSON.stringify(B.songs[id]) !== JSON.stringify(song)) {
      try { id = await B.commitPreview(song, current, newBeat ? mix.beat : null); } catch { id = null; }
      if (!id) {
        jam.api.receipt({ text: "Couldn’t save a copy", detail: "The original is unchanged. Try again." });
        return false;
      }
    }
    jam.browserUndo.push({ snap: before, selectOnly: true });
    if (jam.browserUndo.length > 20) jam.browserUndo.shift();
    jam.undoLog.push("browser");
    jam.pinCopy = null;
    return jam.restoreSnapshot({ ...snap, song, songId: id, mix,
      selection: snap.selection && { ...snap.selection, id } }, { selectOnly: true });
  }

  function songMenu(t,{l,W}) {
    const e = window.IntervalBand;
    const s = fn => { this.closeSheet('track'); fn(); };
    if (this.renamingSong)
      return l(
        "label",
        { class: "ivj-rename" },
        l("span", { class: "iv-sr" }, "Song title"),
        l("input", {
          type: "text",
          class: "iv-input",
          "data-k": "ivs-title",
          value: t.title,
          maxlength: 60,
          autocomplete: "off",
          onkeydown: (a) => {
            a.key === "Enter"
              ? (a.preventDefault(), a.target.blur())
              : a.key === "Escape" &&
                (a.preventDefault(), a.stopPropagation(), (this.renamingSong = !1), this.render());
          },
          onblur: (a) => {
            if (!this.renamingSong) return;
            this.renamingSong = !1;
            let r = a.target.value.trim() || "Untitled song";
            r !== t.title ? this.editSong((c) => (c.title = r), `Renamed ${r}`) : this.render();
          },
        }),
      );
    return l(
      "div",
      { class: "ivj-trackbody" },
      l("h3", { class: "ivj-tl-h" }, `This track: ${t.title}`),
      l(
        "div",
        { class: "ivj-menu ivj-songmenu" },
        l(
          "div",
          { class: "ivj-menu-row" },
          W({
            k: "ivs-rename",
            label: "Rename",
            kind: "is-small is-quiet",
            onClick: () => {
              this.renamingSong = true;
              this.render();
              const field = this.sheets.track.body.querySelector("[data-k=ivs-title]");
              field?.focus();
              field?.select();
            },
          }),
          W({
            k: "ivs-copy",
            label: "Duplicate",
            kind: "is-small is-quiet",
            onClick: () =>
              s(() => {
                let a = "song" + Date.now().toString(36);
                (e.saveSong(a, { ...structuredClone(t), jamResponse: this.responseRecord(this.responseState()), title: `${t.title} copy` }), this.openSong(a));
              }),
          }),
          W({
            k: "ivs-delete",
            label: "Delete",
            kind: "is-small is-quiet",
            onClick: () =>
              s(async () => {
                let a = e.songId,
                  r = structuredClone(t);
                if (!await e.commitDelete(a).catch(()=>false)) return this.api.receipt({ text: "Song kept", detail: "Couldn’t delete this version. Check for unsaved edits." });
                if (this.playing) this.api.audio.stopAll();
                let c = Object.keys(e.songs).sort().pop();
                (c ? this.openSong(c, { quiet: !0 }) : this.render(),
                  this.api.receipt({
                    text: `Deleted “${r.title}”`,
                    undo: () => (e.saveSong(a, r), this.openSong(a, { quiet: !0 })),
                  }));
              }),
          }),
        ),
      ),
      exportControls(this,t,W),
    );
  }

  window.IntervalTrackBrowser = {
    songMenu,
    openVersion,
    version: 'v1',
    render,
    readStore,
    saveVersionSnapshot,
    expandQueryGroups,
  };
})();
