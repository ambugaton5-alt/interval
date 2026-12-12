/* Interval · Brain v2.8 24-Rig 6-Bank Selector & Progressive Tweak Rack (Layer 3)
 * Lazy-loaded on demand when Jam > Build > Band opens (0 bytes on first load, ADR-029 / ADR-053).
 */
(() => {
  'use strict';
  if (typeof window !== 'undefined' && window.IVRigUI) return;

  const BANK_SHORT = {
    'Clean & Sparkle': 'Clean',
    'Blues & Classic Rock': 'Blues & Rock',
    '70s Prog & Shoegaze': 'Prog & Gaze',
    'Modern Rock & Fusion': 'Modern',
    'Extreme & Extended-Range Metal': 'Metal',
    'Bass Rigs': 'Bass',
    'User Presets': 'User',
  };

  function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (v == null || v === false) continue;
        if (k === 'class') el.className = v;
        else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
        else el.setAttribute(k, v === true ? '' : String(v));
      }
    }
    const add = (c) => {
      if (c == null || c === false) return;
      if (Array.isArray(c)) c.forEach(add);
      else el.appendChild(typeof c === 'string' || typeof c === 'number' ? document.createTextNode(String(c)) : c);
    };
    kids.forEach(add);
    return el;
  }

  function getPath(obj, pathStr) {
    if (!obj) return undefined;
    return String(pathStr).split('.').reduce((acc, k) => (acc == null ? undefined : acc[Array.isArray(acc) ? Number(k) : k]), obj);
  }

  function fmtVal(val, unit) {
    if (typeof val !== 'number' || !Number.isFinite(val)) return String(val ?? '');
    const s = Math.abs(val) >= 100 ? String(Math.round(val)) : Math.abs(val) >= 10 ? val.toFixed(1) : val.toFixed(2).replace(/0$/, '');
    return unit ? `${s} ${unit}` : s;
  }

  function rackTitle() {
    const svg = window.IntervalIcons && window.IntervalIcons.all && window.IntervalIcons.all['tone-rack'];
    const ico = svg ? h('span', { class: 'iv-ico ivj-brand-ico', 'aria-hidden': 'true' }) : null;
    if (ico) ico.innerHTML = svg;
    return h('h3', { class: 'ivj-brand-h' }, ico, 'Tone Rack');
  }

  const rigUi = { bank: null, rackOpen: false, draft: null, loading: false };

  function mount(host, jam) {
    const b0 = window.IntervalBand;
    if (!b0 || !b0.getRigs || !host) return;

    const syncSongVoiceForRig = (r) => {
      if (!r) return;
      const gtrVoices = ['clean', 'crunch', 'heavy'];
      if (r.voice && gtrVoices.includes(r.voice)) {
        try {
          if (jam && jam.song && jam.song() && jam.editSong) {
            const song = jam.song();
            const curV = song && song.band && song.band.gtr ? song.band.gtr.voice : null;
            if (curV !== r.voice) {
              jam.editSong((s) => {
                if (s.band && s.band.gtr) {
                  s.band.gtr.voice = r.voice;
                }
              }, `Guitar: ${r.name}`);
            }
          } else {
            b0.setPlayer && b0.setPlayer('gtr', { voice: r.voice });
          }
          if (window.IntervalAmp && window.IntervalAmp.voice) window.IntervalAmp.voice(r.voice);
          if (jam && jam.bandOn && jam.bandOn() && b0.updateLoop) b0.updateLoop({});
        } catch (e) {}
      }
    };

    const hearRig = (r) => {
      try {
        b0.unlock && b0.unlock();
        if (r && r.voice && ['clean', 'crunch', 'heavy'].includes(r.voice)) {
          window.IntervalAmp && window.IntervalAmp.voice && window.IntervalAmp.voice(r.voice);
        }
        const ctx = jam && jam.api && jam.api.context ? jam.api.context.get() : null;
        const rootPc = ctx && ctx.tonic ? (([0, 2, 4, 5, 7, 9, 11][ctx.tonic.letter] || 0) + (ctx.tonic.acc || 0) + 12) % 12 : 4;
        const isBassRig = !!(r && (r.family === 'bass' || r.bank === 'Bass Rigs' || /bass|motown_flatwound|prog_rick/i.test(r.id || '')));
        if (isBassRig) {
          const base = 36 + rootPc;
          [0, 0.28, 0.56, 0.84].forEach((d, i) => b0.note && b0.note(base + [0, 7, 10, 12][i], d, { vel: 0.82, dur: 0.45 }));
        } else {
          const base = 48 + rootPc;
          const midis = r && r.voice === 'heavy' ? [base - 12, base - 5, base] : [base, base + 4, base + 7, base + 12];
          if (b0.strum) b0.strum(midis, 0, { vel: 0.82, dur: 1.5 });
          else if (jam && jam.api && jam.api.audio && jam.api.audio.audition) jam.api.audio.audition(midis, { src: 'chord' });
        }
      } catch (e) {}
    };

    const paint = () => {
      const rigs = b0.getRigs() || [];
      if (!rigs.length) {
        if (!rigUi.loading && b0.ensureRigs) {
          rigUi.loading = true;
          b0.ensureRigs().then(() => { rigUi.loading = false; if (host.isConnected) paint(); }, () => { rigUi.loading = false; });
        }
        host.replaceChildren(
          h('div', { class: 'ivj-righead' }, rackTitle(), h('span', { class: 'iv-note' }, 'Loading 24 tone rigs…')),
        );
        return;
      }
      const schemaObj = (b0.getRigSchema && b0.getRigSchema()) || { banks: [], schema: [] };
      const st = (window.IntervalAmp && window.IntervalAmp.status ? window.IntervalAmp.status() : {}) || {};
      const activeId = (b0.prefs && b0.prefs.rig) || st.rig || rigs[0].id;
      const activeMeta = rigs.find((r) => r.id === activeId) || rigs[0];
      const bankList = [];
      for (const bk of (schemaObj.banks || [])) {
        if (rigs.some((r) => r.bank === bk) && !bankList.includes(bk)) bankList.push(bk);
      }
      for (const r of rigs) {
        if (r.bank && !bankList.includes(r.bank)) bankList.push(r.bank);
      }
      const curInst = window.IntervalInstruments && window.IntervalInstruments.current ? window.IntervalInstruments.current() : null;
      const wantBassBank = curInst && curInst.family === 'bass' && bankList.includes('Bass Rigs') ? 'Bass Rigs' : null;
      if (!rigUi.bank || !bankList.includes(rigUi.bank)) rigUi.bank = wantBassBank || (activeMeta && activeMeta.bank) || bankList[0];
      const bankRigs = rigs.filter((r) => r.bank === rigUi.bank);
      const rigState = (b0.getRigState && b0.getRigState()) || null;

      const MACROS = [
        { path: 'namIn', label: 'Gain', title: 'Gain / Drive', min: 0.1, max: 2.0, step: 0.02, unit: 'x' },
        { path: 'post.cab.presenceDb', label: 'Tone', title: 'Tone / Presence', min: -3.0, max: 5.0, step: 0.1, unit: 'dB' },
        { path: 'post.reverb.mix', label: 'Ambience', title: 'Ambience / Reverb', min: 0, max: 0.65, step: 0.02, unit: '' },
        { path: 'makeupDb', label: 'Level', title: 'Output level', min: -6.0, max: 6.0, step: 0.2, unit: 'dB' },
      ];
      const applyTweak = (pathStr, val, outEl, unit) => {
        if (pathStr === 'post.reverb.mix') b0.tweakRig && b0.tweakRig('post.reverb.on', val > 0.005);
        b0.tweakRig && b0.tweakRig(pathStr, val);
        if (outEl) outEl.textContent = fmtVal(val, unit);
      };
      const macroRow = h('div', { class: 'ivj-macros', role: 'group', 'aria-label': 'Tone Rack macros' },
        MACROS.map((m) => {
          const curVal = Number(getPath(rigState, m.path) ?? (m.min + m.max) / 2);
          const out = h('output', null, fmtVal(curVal, m.unit));
          return h('label', { class: 'ivj-macro', title: m.title },
            h('span', { class: 'ivj-macro-top' }, h('b', null, m.label), out),
            h('input', {
              type: 'range', min: m.min, max: m.max, step: m.step, value: curVal,
              'data-k': `rig-macro-${m.label.toLowerCase()}`,
              'aria-label': m.title || m.label,
              oninput: (e) => applyTweak(m.path, Number(e.target.value), out, m.unit),
            }));
        }));

      // The rack and the surrounding Jam tray can both repaint while a save is pending.
      const draft = rigUi.draft;
      const saveBar = draft ? (() => {
        const error = h('span', { role: 'alert', 'data-k': 'rig-save-error', hidden: !draft.error }, draft.error);
        const inp = h('input', { type: 'text', placeholder: 'Name this user rig…', maxlength: 40, 'data-k': 'rig-save-name', 'aria-label': 'User rig name',
          value: draft.name, oninput: e => { draft.name = e.target.value; } });
        const closeSave = () => { rigUi.draft = null; paint(); };
        const commitSave = () => {
          const nm = inp.value.trim();
          if (!nm || !b0.saveUserRig) return;
          const saved = b0.saveUserRig(nm);
          if (!saved?.id) {
            error.hidden = false;
            draft.error = error.textContent = 'Rig not saved. Your edits are still here. Free up space and try Save again.';
            inp.focus();
            return;
          }
          b0.setRig && b0.setRig(saved.id);
          rigUi.bank = 'User Presets';
          jam && jam.api && jam.api.announce && jam.api.announce(`Saved rig ${nm}`);
          closeSave();
        };
        inp.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') { ev.preventDefault(); commitSave(); } else if (ev.key === 'Escape') closeSave(); });
        return h('div', { class: 'ivj-rigsave' },
          inp,
          h('button', { type: 'button', class: 'iv-btn is-small is-primary', 'data-k': 'rig-save-confirm', onclick: commitSave }, 'Save'),
          h('button', { type: 'button', class: 'iv-btn is-small is-quiet', onclick: closeSave }, 'Cancel'), error);
      })() : null;

      const rackBody = rigUi.rackOpen && Array.isArray(schemaObj.schema) && schemaObj.schema.length
        ? h('div', { class: 'ivj-rack', 'data-k': 'rig-tweak-rack' },
            schemaObj.schema.map((grp) => h('div', { class: 'ivj-rack-grp' },
              h('h4', null, grp.group),
              h('div', { class: 'ivj-rack-ctls' }, (grp.controls || []).map((ctl) => {
                const curV = getPath(rigState, ctl.path);
                if (ctl.type === 'bool') {
                  const on = !!curV;
                  return h('button', {
                    type: 'button', class: 'iv-btn is-small', 'aria-pressed': on ? 'true' : 'false',
                    'data-k': `rig-ctl-${ctl.path}`,
                    onclick: () => { b0.tweakRig && b0.tweakRig(ctl.path, !on); paint(); },
                  }, `${ctl.label}: ${on ? 'On' : 'Off'}`);
                }
                if (ctl.type === 'select' && Array.isArray(ctl.options)) {
                  return h('div', { class: 'ivj-macro is-full' },
                    h('span', { class: 'ivj-macro-top' }, h('b', null, ctl.label)),
                    h('div', { class: 'iv-seg is-small', role: 'radiogroup', 'aria-label': ctl.label },
                      ctl.options.map((opt) => h('button', {
                        type: 'button', role: 'radio', class: curV === opt ? 'is-on' : '',
                        'aria-checked': String(curV === opt),
                        onclick: () => { b0.tweakRig && b0.tweakRig(ctl.path, opt); paint(); },
                      }, String(opt)))));
                }
                const numV = Number(curV ?? ctl.min ?? 0);
                const out = h('output', null, fmtVal(numV, ctl.unit || ''));
                return h('label', { class: 'ivj-macro' },
                  h('span', { class: 'ivj-macro-top' }, h('b', null, ctl.label), out),
                  h('input', {
                    type: 'range', min: ctl.min, max: ctl.max, step: ctl.step || 0.1, value: numV,
                    'data-k': `rig-ctl-${ctl.path}`, 'aria-label': `${grp.group} ${ctl.label}`,
                    oninput: (e) => applyTweak(ctl.path, Number(e.target.value), out, ctl.unit || ''),
                  }));
              })))))
        : null;

      const kids = [
        h('div', { class: 'ivj-righead' },
          rackTitle(),
          h('span', { class: 'iv-note' }, `${activeMeta ? activeMeta.name : 'Default'} · ${rigs.length} rigs`)),
        h('div', { class: 'ivj-rigbanks', role: 'tablist', 'aria-label': 'Rig banks' },
          bankList.map((bk) => h('button', {
            type: 'button', role: 'tab', class: `ivb-genre${bk === rigUi.bank ? ' is-on' : ''}`,
            'aria-selected': String(bk === rigUi.bank),
            'data-k': `rig-bank-${bk.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
            title: bk,
            onclick: () => { rigUi.bank = bk; paint(); },
          }, BANK_SHORT[bk] || bk))),
        h('div', { class: 'ivj-riggrid', role: 'radiogroup', 'aria-label': `${rigUi.bank} rigs` },
          bankRigs.map((r) => h('button', {
            type: 'button', role: 'radio', class: `ivj-rigcard${r.id === activeId ? ' is-on' : ''}`,
            'aria-checked': String(r.id === activeId),
            'data-k': `rig-preset-${r.id}`,
            onclick: () => {
              if (r.id !== activeId) rigUi.draft = null;
              b0.setRig && b0.setRig(r.id);
              syncSongVoiceForRig(r);
              jam && jam.api && jam.api.announce && jam.api.announce(`Rig: ${r.name}`);
              paint();
            },
          }, h('strong', null, r.name), h('small', null, [r.era, r.family].filter(Boolean).join(' · ') || 'Custom')))),
        macroRow,
        h('div', { class: 'ivj-rigacts' },
          h('button', {
            type: 'button', class: 'iv-btn is-small is-ink', 'data-k': 'rig-hear',
            title: 'Audition a quick chord through the active rig',
            onclick: () => hearRig(activeMeta),
          }, 'Hear rig'),
          h('button', {
            type: 'button', class: 'iv-btn is-small is-quiet', 'data-k': 'rig-reset',
            onclick: () => { b0.resetRig && b0.resetRig(); jam && jam.api && jam.api.announce && jam.api.announce('Rig reset'); paint(); },
          }, 'Reset'),
          h('button', {
            type: 'button', class: 'iv-btn is-small is-quiet', 'data-k': 'rig-save',
            onclick: () => { rigUi.draft = draft ? null : { name: '', error: '' }; paint(); const inp = host.querySelector('[data-k=rig-save-name]'); inp && inp.focus(); },
          }, 'Save User Rig'),
          activeMeta && activeMeta.userPreset
            ? h('button', {
                type: 'button', class: 'iv-btn is-small is-quiet', 'data-k': 'rig-delete',
                onclick: () => {
                  if (!b0.deleteUserRig?.(activeMeta.id)) {
                    jam?.api?.announce?.('Rig could not be deleted. Try again.');
                    return;
                  }
                  rigUi.bank = null;
                  paint();
                },
              }, 'Delete Rig')
            : null,
          h('button', {
            type: 'button', class: 'iv-btn is-small', 'data-k': 'rig-tweak-toggle',
            'aria-expanded': rigUi.rackOpen ? 'true' : 'false',
            'aria-pressed': rigUi.rackOpen ? 'true' : 'false',
            onclick: () => { rigUi.rackOpen = !rigUi.rackOpen; paint(); },
          }, rigUi.rackOpen ? 'Hide Tweak Rack' : 'Tweak Rack…')),
        saveBar,
        rackBody,
      ].filter(Boolean);

      host.replaceChildren(...kids);
    };

    paint();
  }

  window.IVRigUI = { mount, BANK_SHORT };
})();
