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

  function writeStore(data) {
    try {
      const S = window.IntervalStore;
      if (S && typeof S.setJSON === 'function') return S.setJSON(STORE_KEY, data) !== false;
      return false;
    } catch {
      return false;
    }
  }

  function downloadDraftJson(ver) {
    try {
      const blob = new Blob([JSON.stringify({ app: 'interval', kind: 'jam-version-draft', version: 1, savedAt: new Date().toISOString(), draft: ver }, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${String(ver.name || 'interval-draft').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'interval-draft'}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      return true;
    } catch {
      return false;
    }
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

  function inferTplMeta(r) {
    const f = (r.desc || '').split('.')[0];
    const m = /(\d+)\s*bpm/i.exec(r.desc || '');
    const tempo = m ? Number(m[1]) : 110;
    const k = f.split(',')[0].trim();
    const mt = /\b(\d{1,2}\/\d{1,2})\b/.exec(r.desc || '')?.[1] || '4/4';
    const feels = [];
    const low = `${r.name} ${r.desc} ${r.genre}`.toLowerCase();
    if (/swung|shuffle|jazz|blues|swing|bop/.test(low)) feels.push('Swung');
    else feels.push('Straight');
    if (/acoustic|folk|country|nylon|fingerpick|bluegrass/.test(low)) feels.push('Acoustic');
    if (/metal|djent|doom|thrash|heavy|punk|hardcore|stoner/.test(low)) feels.push('Heavy');
    if (/ambient|pad|ballad|lofi|shimmer|drift|post-rock/.test(low)) feels.push('Ambient');
    if (/synth|house|trance|trap|disco|acid|chip|electro|italo|techno|808|909/.test(low)) feels.push('Electronic');
    if (mt !== '4/4' && mt !== '3/4' && mt !== '6/8' && mt !== '12/8') feels.push('Odd-Meter');
    return {
      tempo,
      metre: mt,
      keyLabel: k.length < 18 ? k : null,
      feels,
      meta: [k.length < 18 ? k : null, tempo ? `${tempo} bpm` : null, mt !== '4/4' ? mt : null].filter(Boolean).join(' \u00B7 '),
    };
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
      showFilters: false,
      quickTab: 'start',  // 'start' | 'recents' | 'favs' | 'versions'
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
        meta: `${snap.song.key?.tonic || 'C'} ${snap.song.key?.mode || 'major'} \u00B7 ${snap.tempo || snap.song.tempo} bpm \u00B7 ${snap.song.meter || '4/4'}`,
        snap,
      };
    }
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
    if (!st.unsub && typeof B.subscribe === 'function') {
      st.unsub = B.subscribe(() => {
        if (jam.sheetOpen && jam.sheetOpen('track')) jam.render();
      });
    }
    const store = readStore();
    const v2 = B.tracksV2 ? B.tracksV2() : null;
    const v2Tracks = (v2 && Array.isArray(v2.tracks)) ? v2.tracks : [];
    const replacedTpls = new Set(v2Tracks.map((tr) => tr.replacesTemplate).filter(Boolean));
    const curSong = jam.song();
    const retention = store.versions.length >= MAX_VERSIONS
      ? `Next save replaces “${store.versions.at(-1).name}”, the oldest of ${MAX_VERSIONS} snapshots`
      : `${store.versions.length}/${MAX_VERSIONS} snapshots · oldest replaced when full`;
    function saveVersion(label, retry = false) {
      st.quickTab = 'versions';
      // Never replace the only recoverable copy with a different draft.
      if (!st.failedDraft || retry) {
        const res = saveVersionSnapshot(jam, label, st.failedDraft);
        st.failedDraft = res.ok ? null : res.ver;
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
    const g = jam.st.pgenre === 'Rock & Metal' ? (jam.st.pgenre = 'Rock, Punk & Prog') : jam.st.pgenre || '';
    const previewingId = st.pendingPreview || B.previewing || null;
    function stopPreview() {
      if (st.pendingPreview || B.previewing) {
        st.pendingPreview = null;
        B.stop();
      }
    }

    // 1. Build your own top bar (preserves .ivj-tl-build contract for jamhead.py)
    const buildTop = el(
      'div',
      { class: 'ivj-tl-build' },
      el('p', { class: 'ivj-tl-bh' }, 'Build your own'),
      el(
        'div',
        { class: 'ivj-tl-brow' },
        el('button', { type: 'button', class: 'ivj-tl-b', 'data-k': 'ivs-new-loop', onclick: () => jam.buildNew('loop') },
          el('span', { class: 'ivj-tl-bn' }, 'A loop'), el('span', { class: 'ivj-tl-bm' }, 'One section to play over')),
        el('button', { type: 'button', class: 'ivj-tl-b', 'data-k': 'ivs-new-blank', onclick: () => jam.buildNew('blank') },
          el('span', { class: 'ivj-tl-bn' }, 'A song'), el('span', { class: 'ivj-tl-bm' }, 'Verse and chorus to build on')),
        el('button', { type: 'button', class: 'ivj-tl-b', 'data-k': 'ivs-edit', onclick: () => { jam.closeSheet('track'); jam.revealTray(); } },
          el('span', { class: 'ivj-tl-bn' }, 'Edit this one'), el('span', { class: 'ivj-tl-bm' }, 'Parts, sound and form')),
      ),
    );

    // Unified catalog of Whole Tracks: Saved songs + Full Curated Schema v2 Library (legacy templates/loops retired from browser; fallback only if v2 offline)
    const mine = Object.entries(B.songs || {}).sort((x, y) => (x[0] < y[0] ? 1 : -1));
    const hasFullV2 = v2Tracks.length >= 20;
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
        hay: normText(`${S.title} yours saved ${S.style || ''} ${S.meter || ''}`),
      })),
      ...v2Tracks.map((tr) => {
        const keyTxt = `${tr.key.tonic} ${tr.key.mode}`;
        const mood = trackMoods.get(tr.id) || '';
        const invite = B.formatInvitation ? B.formatInvitation(tr, st.keepKey ? ctx.tonic : tr.key.tonic, st.keepKey ? ctx.scale : tr.key.mode) : '';
        return {
          id: tr.id,
          v2: tr,
          kind: 'v2',
          name: tr.title,
          subtitle: tr.subtitle,
          invite,
          genre: tr.genreGroup || tr.family,
          genres: [tr.genreGroup || tr.family, tr.family, ...(tr.secondaryGenres || [])],
          family: tr.family,
          metre: tr.metre || '4/4',
          groupingLabel: tr.groupingLabel || '',
          tempo: tr.tempo || 100,
          feels: tr.feel || [],
          drumless: tr.parts && tr.parts.drums && tr.parts.drums.on === false,
          oddMeter: tr.metre && !['4/4', '3/4', '6/8', '12/8'].includes(tr.metre),
          meta: `${tr.family} \u00B7 ${keyTxt} \u00B7 ${tr.tempo} bpm${tr.metre && tr.metre !== '4/4' ? ` \u00B7 ${tr.metre}` : ''}`,
          title: `${tr.title} — ${tr.subtitle}`,
          hay: normText(`${mood} ${tr.title} ${tr.subtitle} ${tr.family} ${tr.genreGroup} ${(tr.secondaryGenres || []).join(' ')} ${(tr.tags || []).join(' ')} ${(tr.aliases || []).join(' ')} ${tr.metre} ${tr.groupingLabel} ${keyTxt} ${(tr.feel || []).join(' ')}`),
        };
      }),
      ...(hasFullV2 ? [] : B.TEMPLATES.filter((r) => !replacedTpls.has(r.id)).map((r) => {
        const m = inferTplMeta(r);
        return {
          id: `tpl:${r.id}`,
          tpl: r,
          kind: 'tpl',
          name: r.name,
          genre: r.genre,
          genres: [r.genre],
          metre: m.metre,
          tempo: m.tempo,
          feels: m.feels,
          title: r.desc,
          meta: m.meta,
          hay: normText(`${r.name} ${r.genre} ${r.desc} ${m.metre} ${m.feels.join(' ')}`),
        };
      })),
    ];

    const applyWhole = (it) => {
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

    const hearWhole = (it, ev) => {
      ev.stopPropagation();
      const alt = !!st.altSec[it.id];
      const pid = alt ? `${it.id}#alt` : it.id;
      if (B.previewing === pid || B.previewing === it.id) {
        B.stop();
        jam.render();
        return;
      }
      if (it.v2) {
        const secIdx = alt && it.v2.altPreviewSection != null ? it.v2.altPreviewSection : it.v2.previewSection;
        const roleId = st.selectedRole[it.id] || it.v2.playerRole?.default || null;
        B.previewTrack(it.v2, { sectionIndex: secIdx, keepKey: st.keepKey, tonic: ctx.tonic, scale: ctx.scale, roleId });
      } else if (it.tpl) {
        B.previewTrack({ kind: 'tpl', template: it.tpl, id: it.id });
      } else if (it.prog) {
        B.preview(it.prog, ctx.tonic);
      } else if (it.song && B.songs[it.song]) {
        B.previewTrack({ song: B.songs[it.song], id: it.id });
      }
      jam.render();
    };

    // Quick Return Shelf (Quick Start 1-tap, Recents, Favourites, Saved Versions)
    const quickStartTrack = v2Tracks.find((t) => t.quickStart) || v2Tracks[0];
    const quickShelf = el(
      'div',
      { class: 'ivtb-quick', 'data-k': 'ivtb-quick' },
      el(
        'div',
        { class: 'ivtb-quick-head' },
        el('p', { class: 'ivtb-quick-h' }, 'Quick return'),
        el(
          'div',
          { class: 'ivtb-subtabs', role: 'tablist', 'aria-label': 'Quick return views' },
          [
            ['start', 'Quick start'],
            ['recents', `Recents${store.recents.length ? ` (${store.recents.length})` : ''}`],
            ['favs', `Favourites${store.favs.length ? ` (${store.favs.length})` : ''}`],
            ['versions', `Saved versions${store.versions.length ? ` (${store.versions.length})` : ''}`],
          ].map(([k, lbl]) =>
            el('button', {
              type: 'button',
              role: 'tab',
              'aria-selected': String(st.quickTab === k),
              'data-k': `ivtb-qtab-${k}`,
              class: `ivtb-fchip${st.quickTab === k ? ' is-on' : ''}`,
              onclick: () => { st.quickTab = k; jam.render(); },
            }, lbl),
          ),
        ),
      ),
      st.quickTab === 'start'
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
                }, 'Four Chords in G', el('small', null, 'Em\u2013C\u2013G\u2013D \u00B7 92 bpm \u00B7 1-tap start'))
              : null,
            curSong
              ? el('button', {
                  type: 'button',
                  class: 'ivtb-qbtn',
                  'data-k': 'ivtb-save-ver',
                  onclick: () => saveVersion(`${curSong.title} (${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})`),
                }, st.failedDraft ? 'Recover draft' : 'Save version snapshot', el('small', null, retention))
              : null,
          )
        : st.quickTab === 'recents'
          ? (store.recents.length
              ? el('div', { class: 'ivtb-quick-row' }, store.recents.map((rc) => {
                  const found = wholeItems.find((x) => x.id === rc.id);
                  return found
                    ? el('button', { type: 'button', class: 'ivtb-qbtn', 'data-k': `ivtb-recent-${rc.id}`, onclick: () => applyWhole(found) }, rc.name)
                    : null;
                }))
              : el('p', { class: 'ivtb-note' }, 'Tracks you load appear here for one-tap return.'))
          : st.quickTab === 'favs'
            ? (store.favs.length
                ? el('div', { class: 'ivtb-quick-row' }, store.favs.map((fid) => {
                    const found = wholeItems.find((x) => x.id === fid);
                    return found
                      ? el('button', { type: 'button', class: 'ivtb-qbtn', 'data-k': `ivtb-fav-${fid}`, onclick: () => applyWhole(found) }, `\u2605 ${found.name}`)
                      : null;
                  }))
                : el('p', { class: 'ivtb-note' }, 'Star any track below to pin it to Favourites.'))
            : el(
                'div',
                { class: 'ivtb-quick-row' },
                st.failedDraft
                  ? el('div', { class: 'ivtb-note', 'data-k': 'ivtb-save-error', role: 'alert', style: 'width:100%;padding:8px 10px;border:1px solid var(--iv-accent);border-radius:8px;background:color-mix(in srgb,var(--iv-accent) 8%,var(--iv-surface))' },
                      el('strong', null, 'Save failed: '),
                      'Your draft is in this tab. Retry or export it before reloading. ' + retention + '.',
                      ' ',
                      el('span', { class: 'ivtb-actrow', style: 'margin-top:6px;display:inline-flex;gap:6px;flex-wrap:wrap' },
                        el('button', {
                          type: 'button',
                          class: 'ivtb-qbtn is-primary',
                          'data-k': 'ivtb-retry-save',
                          onclick: () => saveVersion(st.failedDraft.name, true),
                        }, 'Retry save'),
                        el('button', {
                          type: 'button',
                          class: 'ivtb-qbtn',
                          'data-k': 'ivtb-export-draft',
                          onclick: () => {
                            const ok = downloadDraftJson(st.failedDraft);
                            jam.api.announce(ok ? `Exported ${st.failedDraft.name} as JSON` : 'Could not export draft file');
                          },
                        }, 'Export draft (.json)'),
                        el('button', {
                          type: 'button',
                          class: 'ivtb-qbtn',
                          onclick: () => { st.failedDraft = null; jam.render(); },
                        }, 'Discard draft'),
                      ),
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
                store.versions.length
                  ? store.versions.map((ver) =>
                      el('span', { class: 'ivtb-actrow' },
                        el('button', {
                          type: 'button',
                          class: 'ivtb-qbtn',
                          'data-k': `ivtb-ver-${ver.id}`,
                          onclick: () => {
                            if (B.previewing) B.stop();
                            if (jam.pushBrowserUndo) jam.pushBrowserUndo(`Restored ${ver.name}`);
                            jam.restoreSnapshot(ver.snap);
                            jam.closeSheet('track');
                            jam.api.announce(`Restored ${ver.name}`);
                          },
                        }, ver.name, el('small', null, ver.meta)),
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
                      ),
                    )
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
        enterkeyhint: 'search',
        autocomplete: 'off',
        oninput: (ev) => { jam.trkTerm = ev.target.value; jam.render(); },
      });
    }
    if (jam.trkQ.value !== (jam.trkTerm || '')) jam.trkQ.value = jam.trkTerm || '';
    const chordJob = st.job === 'swap' && st.swapKind === 'chords';
    jam.trkQ.placeholder = chordJob ? 'Try “two chords”, “wistful” or “ii V I”' : 'Search by name, style, mood or metre';
    jam.trkQ.setAttribute('aria-label', chordJob ? 'Search chord loops' : 'Search the backing tracks');
    const moodRow = el('div', {class:'ivtb-frow', role:'group', 'aria-label':'Search suggestions'},
      [...(chordJob ? ['Two chords'] : []), ...Object.keys(moods)].map(label => {
        const on = normText(jam.trkTerm) === normText(label);
        return el('button', {type:'button', class:`ivtb-fchip${on ? ' is-on' : ''}`,
          'data-k':'ivtb-mood-'+normText(label).replace(' ','-'), 'aria-pressed':String(on),
          onclick:()=>{ jam.trkTerm = on ? '' : label; st.pendingSwap = null; jam.render(); }
        },label);
      }));

    // Job-first mode bar: Whole Tracks vs Swap One Part + Keep My Key toggle
    const jobBar = el(
      'div',
      { class: 'ivtb-jobbar' },
      el(
        'div',
        { class: 'ivtb-subtabs', role: 'tablist', 'aria-label': 'Choose a job' },
        el('button', {
          type: 'button',
          role: 'tab',
          'aria-selected': String(st.job === 'whole'),
          'data-k': 'ivtb-job-whole',
          class: `ivtb-tab${st.job === 'whole' ? ' is-on' : ''}`,
          onclick: () => { stopPreview(); st.job = 'whole'; st.pendingSwap = null; jam.render(); },
        }, 'Whole tracks', el('span', { class: 'ivtb-cnt' }, String(wholeItems.length))),
        el('button', {
          type: 'button',
          role: 'tab',
          'aria-selected': String(st.job === 'swap'),
          'data-k': 'ivtb-job-swap',
          class: `ivtb-tab${st.job === 'swap' ? ' is-on' : ''}`,
          onclick: () => { st.job = 'swap'; st.pendingSwap = null; jam.render(); },
        }, 'Swap one part', el('span', { class: 'ivtb-cnt' }, 'Beat \u00B7 Band \u00B7 Strum \u00B7 Chords')),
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
              onclick: () => { st.keepKey = !st.keepKey; jam.render(); },
            }, st.keepKey ? `Keep my key (${B.tonicName(ctx.tonic)})` : 'Keep my key'),
            el('button', {
              type: 'button',
              'aria-pressed': String(st.showFilters || !!(st.metre || st.feel || st.tempo)),
              'data-k': 'ivtb-more-filters',
              class: `ivtb-fchip${st.showFilters || st.metre || st.feel || st.tempo ? ' is-on' : ''}`,
              onclick: () => { st.showFilters = !st.showFilters; jam.render(); },
            }, `Filters${[st.metre, st.feel, st.tempo].filter(Boolean).length ? ` (${[st.metre, st.feel, st.tempo].filter(Boolean).length})` : ''}`),
          )
        : null,
    );

    // Genre/Family chips (preserves .ivj-tl-chip & [data-k=ivj-tl-g-metal] contract!)
    const matchesGenreOf = (it, gx) => !gx || it.genre === gx || (it.genres && it.genres.includes(gx) && gx !== 'Metal');
    const countGenre = (x) => wholeItems.filter((it) => matchesGenreOf(it, x)).length;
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
          jam.render();
          document.querySelector('dialog[data-sheet=ivj-track] .iv-sheet-body')?.scrollTo({ top: 0 });
        },
      },
      label,
      el('span', { class: 'ivj-tl-c' }, String(x ? countGenre(x) : wholeItems.length)),
    );

    // Composable Metre / Feel / Tempo filters
    const extraFilters = (st.showFilters || st.metre || st.feel || st.tempo)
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
              onclick: () => { st.metre = st.metre === m ? '' : m; jam.render(); },
            }, m)),
          ),
          el('div', { class: 'ivtb-frow', role: 'group', 'aria-label': 'Feel filter' },
            el('span', { class: 'ivtb-flbl' }, 'Feel'),
            FEEL_FILTERS.map((fl) => el('button', {
              type: 'button',
              'aria-pressed': String(st.feel === fl),
              'data-k': `ivtb-f-feel-${fl.toLowerCase()}`,
              class: `ivtb-fchip${st.feel === fl ? ' is-on' : ''}`,
              onclick: () => { st.feel = st.feel === fl ? '' : fl; jam.render(); },
            }, fl)),
          ),
          el('div', { class: 'ivtb-frow', role: 'group', 'aria-label': 'Tempo filter' },
            el('span', { class: 'ivtb-flbl' }, 'Tempo'),
            TEMPO_FILTERS.map((tf) => el('button', {
              type: 'button',
              'aria-pressed': String(st.tempo === tf.id),
              'data-k': `ivtb-f-tempo-${tf.id}`,
              class: `ivtb-fchip${st.tempo === tf.id ? ' is-on' : ''}`,
              onclick: () => { st.tempo = st.tempo === tf.id ? '' : tf.id; jam.render(); },
            }, tf.label)),
          ),
        )
      : null;

    const hasActiveFilter = !!(g || st.metre || st.feel || st.tempo || (jam.trkTerm || '').trim());
    const clearAllFilters = () => {
      jam.st.pgenre = '';
      jam.trkTerm = '';
      st.metre = '';
      st.feel = '';
      st.tempo = '';
      jam.save();
      jam.render();
    };

    const activeBar = hasActiveFilter
      ? el(
          'div',
          { class: 'ivtb-activebar', 'data-k': 'ivtb-activebar' },
          el('span', null, 'Active:'),
          g ? el('button', { type: 'button', class: 'ivtb-fchip is-on', onclick: () => { jam.st.pgenre = ''; jam.save(); jam.render(); } }, `${SHORT_GENRE[g] || g} \u00D7`) : null,
          st.metre ? el('button', { type: 'button', class: 'ivtb-fchip is-on', onclick: () => { st.metre = ''; jam.render(); } }, `${st.metre} \u00D7`) : null,
          st.feel ? el('button', { type: 'button', class: 'ivtb-fchip is-on', onclick: () => { st.feel = ''; jam.render(); } }, `${st.feel} \u00D7`) : null,
          st.tempo ? el('button', { type: 'button', class: 'ivtb-fchip is-on', onclick: () => { st.tempo = ''; jam.render(); } }, `${TEMPO_FILTERS.find((x) => x.id === st.tempo)?.label || st.tempo} \u00D7`) : null,
          el('button', { type: 'button', class: 'ivtb-clear', 'data-k': 'ivtb-clear-all', onclick: clearAllFilters }, 'Clear all'),
        )
      : null;

    // 2. Find & Filter Block (preserves .ivj-tl-find contract; Quick Return sits above so sticky header stays compact!)
    const findBlock = el(
      'div',
      { class: 'ivj-tl-find' },
      jobBar,
      el('label', { class: 'ivj-tl-qwrap' }, el('span', { class: 'iv-sr' }, 'Search'), jam.trkQ),
      st.job === 'whole'
        ? el(
            'div',
            { class: 'ivj-tl-chips', role: 'group', 'aria-label': 'Genres' },
            genreChip('', 'All'),
            mine.length ? genreChip('Yours', 'Yours') : null,
            GENRES.map((x) => genreChip(x, SHORT_GENRE[x] || x)),
          )
        : null,
      st.job === 'whole' ? extraFilters : null,
      activeBar,
    );

    // 3. Main Results Section (.ivj-presets.ivj-tl)
    let resultsSection;
    if (st.job === 'whole') {
      const qGroups = expandQueryGroups(jam.trkTerm || '', v2 && v2.searchSynonyms);
      const tempoSpec = TEMPO_FILTERS.find((x) => x.id === st.tempo) || null;
      const matchesQuery = (it) => !qGroups.length || qGroups.every((alts) => alts.some((w) => it.hay.includes(w)));
      const matchesGenre = (it) => !g || it.genre === g || (it.genres && it.genres.includes(g) && g !== 'Metal');
      const matchesMetre = (it) => !st.metre || it.metre === st.metre;
      const matchesFeel = (it) => !st.feel || (it.feels && it.feels.includes(st.feel));
      const matchesTempo = (it) => !tempoSpec || (it.tempo >= tempoSpec.min && it.tempo <= tempoSpec.max);

      const shown = wholeItems.filter((it) => matchesGenre(it) && matchesMetre(it) && matchesFeel(it) && matchesTempo(it) && matchesQuery(it));
      const isCur = (it) => (it.song ? it.song === B.songId : curSong && (curSong.preset === it.id || curSong.trackV2Id === it.id));

      const renderCard = (it) => {
        const on = !!isCur(it);
        const fav = store.favs.includes(it.id);
        const isPrev = previewingId === it.id || previewingId === `${it.id}#alt`;
        const alt = !!st.altSec[it.id];
        const roleOpts = it.v2 && it.v2.playerRole && Array.isArray(it.v2.playerRole.options) ? it.v2.playerRole.options : null;
        const activeRole = roleOpts ? (st.selectedRole[it.id] || it.v2.playerRole.default) : null;

        const hearAndStar = el(
          'div',
          { class: 'ivtb-actrow' },
          el('button', {
            type: 'button',
            class: `ivtb-act${isPrev ? ' is-playing' : ''}`,
            'data-k': `ivtb-hear-${it.id.replace(/:/g, '-')}`,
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
          }, fav ? '\u2605' : '\u2606'),
        );

        const rowBtn = el(
          'button',
          {
            type: 'button',
            class: `ivj-tl-row${on ? ' is-on' : ''}`,
            'data-k': `ivj-pre-${it.id.replace(/:/g, '-')}`,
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
          el('span', { class: 'ivj-tl-m' }, it.meta),
          it.subtitle ? el('span', { class: 'ivtb-subline' }, it.subtitle) : null,
          it.invite ? el('span', { class: 'ivtb-invite' }, it.invite) : null,
        );

        if (it.v2) {
          const secToggle = it.v2.altPreviewSection != null
            ? el('button', {
                type: 'button',
                class: 'ivtb-role',
                'data-k': `ivtb-sec-${it.id.replace(/:/g, '-')}`,
                title: 'Switch audition between contrasting sections',
                onclick: (ev) => {
                  ev.stopPropagation();
                  st.altSec[it.id] = !st.altSec[it.id];
                  if (isPrev) hearWhole(it, ev);
                  else jam.render();
                },
              }, alt ? `Hear: ${it.v2.sections[it.v2.altPreviewSection]?.name || 'Alt'}` : `Hear: ${it.v2.sections[it.v2.previewSection]?.name || 'Main'}`)
            : null;
          const rolesNode = roleOpts
            ? el('div', { class: 'ivtb-roles', role: 'group', 'aria-label': `Player role for ${it.name}` },
                roleOpts.slice(0, 2).map((ro) => el('button', {
                  type: 'button',
                  class: `ivtb-role${activeRole === ro.id ? ' is-on' : ''}`,
                  'aria-pressed': String(activeRole === ro.id),
                  'data-k': `ivtb-role-${it.id.replace(/:/g, '-')}-${ro.id}`,
                  title: ro.desc,
                  onclick: (ev) => { ev.stopPropagation(); st.selectedRole[it.id] = ro.id; jam.render(); },
                }, ro.label.split('(')[0].trim())),
              )
            : null;
          return el(
            'div',
            { class: `ivtb-cardwrap is-v2${on ? ' is-on' : ''}`, role: 'listitem', 'data-track-id': it.id },
            el('div', { class: 'ivtb-v2-head' }, rowBtn, hearAndStar),
            (secToggle || rolesNode) ? el('div', { class: 'ivtb-v2-foot' }, secToggle, rolesNode) : null,
          );
        }

        return el(
          'div',
          { class: `ivtb-cardwrap${on ? ' is-on' : ''}`, role: 'listitem', 'data-track-id': it.id },
          rowBtn,
          el('div', { class: 'ivtb-actions' }, hearAndStar),
        );
      };

      const filteredMode = !!(g || st.metre || st.feel || st.tempo || (jam.trkTerm || '').trim());
      const groups = filteredMode
        ? [[g || null, shown]]
        : ['Yours', ...GENRES].map((x) => [x, shown.filter((it) => it.genre === x)]);

      const reasons = [];
      if ((jam.trkTerm || '').trim()) reasons.push(`\u201C${jam.trkTerm.trim()}\u201D`);
      if (g) reasons.push(SHORT_GENRE[g] || g);
      if (st.metre) reasons.push(st.metre);
      if (st.feel) reasons.push(st.feel);
      if (tempoSpec) reasons.push(tempoSpec.label);

      resultsSection = el(
        'section',
        { class: 'ivj-presets ivj-tl', 'aria-label': g || 'All backing tracks' },
        shown.length
          ? groups.filter(([, xs]) => xs.length).map(([heading, xs]) => [
              heading && !g ? el('h3', { class: 'ivj-tl-h' }, heading === 'Yours' ? 'Your tracks' : heading) : null,
              el('div', { class: 'ivj-tl-list ivtb-listgrid', role: 'list', 'aria-label': heading || 'Results' }, xs.map(renderCard)),
            ])
          : el(
              'p',
              { class: 'ivj-tl-none' },
              `No track matches ${reasons.join(' + ') || 'your filters'}. `,
              (g || st.metre || st.feel || st.tempo)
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
        { class: 'ivtb-swapbar', role: 'tablist', 'aria-label': 'Part to swap' },
        [
          ['beat', 'Just the beat (Groove)'],
          ['band', 'Just the band (Style & Mix)'],
          ['strum', 'Just the strum / comp'],
          ['chords', 'Just the chords'],
        ].map(([k, lbl]) => el('button', {
          type: 'button',
          role: 'tab',
          'aria-selected': String(st.swapKind === k),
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
        swapItems = (B.library || []).map(p => {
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

      const filteredSwap = swapItems.filter(it => (!twoChords || it.count === 2) && qGroups.every(alts => alts.some(w => it.hay.includes(w))));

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
                onclick: () => { if (B.previewing) B.stop(); st.pendingSwap = null; jam.render(); },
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
        chordJob ? moodRow : null,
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
                      jam.render();
                      requestAnimationFrame(() => document.querySelector('[data-k=ivtb-diff]')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }));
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
                      onclick: async (ev) => {
                        ev.stopPropagation();
                        stopPreview();
                        if (isPrev) { jam.render(); return; }
                        if (it.prog && curSong) {
                          const song = B.buildSong(curSong, ctx);
                          const sectionIndex = jam.secIdx();
                          Object.assign(song.sections[sectionIndex], jam.sectionChanges(song, B.ivForm(it.prog), true));
                          st.pendingPreview = it.id;
                          try {
                            const playing = B.previewTrack({song,id:it.id}, {sectionIndex});
                            jam.render();
                            await playing;
                          } catch {
                            if (st.pendingPreview === it.id) jam.api.announce('Couldn’t play the loop. Your song is unchanged.');
                          } finally {
                            if (st.pendingPreview === it.id) st.pendingPreview = null;
                          }
                        } else if (curSong) {
                          B.previewTrack(
                            { song: curSong, id: it.id },
                            {
                              sectionIndex: jam.secIdx ? jam.secIdx() : 0,
                              overrideStyle: it.styleId || null,
                              swapBand: st.swapKind === 'band',
                              overrideStrum: it.partId || null,
                              overrideBeat: it.rhythm || null,
                            },
                          );
                        }
                        jam.render();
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

    host.replaceChildren(buildTop, quickShelf, findBlock, resultsSection, ...(songMenuNode ? [songMenuNode] : []));
  }

  window.IntervalTrackBrowser = {
    version: 'v1',
    render,
    readStore,
    saveVersionSnapshot,
    expandQueryGroups,
  };
})();
