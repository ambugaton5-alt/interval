/* Interval store v1 (3 Dec 2026): one owner for what a player's saved progress is, and how it leaves and returns.

   Player data uses "interval.*" keys and the older "iv.userRigs.v1" preset bank.
   What was missing is a second copy: a browser can clear a site's storage (Safari does after weeks unused), and each
   address (the Claude artifact, the site) has its own. This block adds, before any module reads its key:

     IntervalStore.exportText()     the whole store as one JSON text (a "backup"), device settings included
     IntervalStore.read(text)       parse and check a backup: { ok, backup, summary } or { ok:false, error }
     IntervalStore.stage(backup)    queue a restore; the caller reloads, and the restore is applied at the top of the
                                    next page load, before anything has read a key (so no module can write stale state back)
     IntervalStore.result()         what the last restore did, once (the shell shows it as a receipt)
     IntervalStore.undoInfo() / undo() / keep()   the state from before the last restore is kept until the player says so
     IntervalStore.lastBackup()  most recent file verified by reopening it
     IntervalStore.persisted() / requestPersist() ask the browser not to clear this site's storage
     IntervalStore.save(text, name) / copy(text)  hand a backup to the person: a file, or the clipboard

   A restore replaces the player's keys with the backup's. Keys that describe this DEVICE (quality dials, lighting,
   haptics, diagnostics) are written to the file but never restored: a phone must not inherit a desktop's Studio tier.
   The backup's "format" is this file's contract. A newer format than this build knows is refused, not guessed at;
   older ones go through UPGRADE one step at a time (format 1 is the first, so the chain is empty today).
   tests/store.py seeds every key, exports, clears, restores and compares, and feeds it bad files. */
(() => {
  "use strict";
  const PREFIX = "interval.";
  const RIGS = "iv.userRigs.v1";
  const FORMAT = 1;
  const PENDING = "interval.restore.pending",
    UNDO = "interval.restore.undo",
    RESULT = "interval.restore.result",
    META = "interval.backup.v1";
  const OWN = new Set([PENDING, UNDO, RESULT, META]);
  const DEVICE = [/^interval\.quality\./, /^interval\.lit$/, /^interval\.lit\./, /^interval\.folio$/, /^interval\.standhome$/, /^interval\.rhythm$/, /^interval\.scale\.v1$/, /^interval\.haptics\./, /^interval\.diag$/, /^interval\.feel\.v1$/];
  const MAX_BYTES = 8 * 1024 * 1024;
  // UPGRADE[n] turns a format-n backup into format n+1. Empty while format 1 is the only one.
  const UPGRADE = {};
  // what a key holds, in the words Settings uses, so a person can see what a backup contains before restoring it
  const WHAT = [
    [/^interval\.practice\./, "practice history"],
    [/^interval\.(lenses|play|chords|srs)\.v1$/, "practice history"],
    [/^interval\.(band|jam|trackBrowser)\.v1$/, "Jam songs"],
    [/^iv\.userRigs\.v1$/, "user rigs"],
    [/^interval\.stand\.v1$/, "pins"],
    [/^interval\.playalong\.v1$/, "play-along songs"],
    [/^interval\.library\.v1$/, "reading places"],
    [/^interval\.(context|prefs|fbnav|fb|tuner|modes|pulse|hints)\.v1$/, "settings"],
    [/^interval\.amp$/, "settings"],
  ];

  const ls = () => {
    try {
      return window.localStorage;
    } catch (e) {
      return null;
    }
  };
  const isDevice = (k) => DEVICE.some((re) => re.test(k));
  const isUser = (k) => k === RIGS || (typeof k === "string" && k.startsWith(PREFIX) && !OWN.has(k));
  function keys() {
    const s = ls(),
      out = [];
    if (!s) return out;
    for (let i = 0; i < s.length; i++) {
      const k = s.key(i);
      if (isUser(k)) out.push(k);
    }
    return out.sort();
  }
  function snapshot(withDevice) {
    const s = ls(),
      out = {};
    for (const k of keys()) if (withDevice || !isDevice(k)) out[k] = s.getItem(k);
    return out;
  }
  const readJSON = (k) => {
    try {
      const v = ls().getItem(k);
      return v ? JSON.parse(v) : null;
    } catch (e) {
      return null;
    }
  };

  function exportAll(withDevice = true) {
    const all = snapshot(withDevice);
    return {
      app: "interval",
      format: FORMAT,
      exportedAt: new Date().toISOString(),
      from: location.host || "file",
      device: Object.keys(all).filter(isDevice),
      keys: all,
    };
  }
  const exportText = (withDevice = true) => JSON.stringify(exportAll(withDevice));

  function summary(b) {
    const ks = Object.keys(b.keys).filter((k) => !isDevice(k));
    const holds = [];
    for (const k of ks) {
      const w = WHAT.find(([re]) => re.test(k));
      if (w && !holds.includes(w[1])) holds.push(w[1]);
    }
    return { exportedAt: b.exportedAt || null, from: typeof b.from === "string" ? b.from.slice(0, 80) : null, count: ks.length, holds };
  }
  // Runs before the arranger loads. Keep both encodings in step with barIssue.
  function checkChart(song) {
    if (!Array.isArray(song?.sections)) return true;
    for (const [i, sec] of song.sections.entries()) {
      const j = Array.isArray(sec?.chords)
        ? sec.chords.findIndex(cell => Array.isArray(cell) && cell.length > 4)
        : typeof sec?.roman === "string" ? sec.roman.trim().split(/\s+/).findIndex(bar => bar.split(",").length > 4) : -1;
      if (j >= 0) return `bar:${i + 1}:${j + 1}`;
    }
    return true;
  }
  function checkKnown(k, v, undo = false) {
    const isObj = (x) => !!x && typeof x === "object" && !Array.isArray(x);
    if (k !== RIGS && !/^interval\.(stand|band|jam|trackBrowser|practice|lenses|library|context|prefs|fb|srs|pulse|hints)\.v\d+$/.test(k)) return true;
    let d;
    try { d = JSON.parse(v); } catch (e) { return false; }
    if (!isObj(d)) return false;
    if (k === RIGS) return Object.entries(d).every(([id,r]) =>
      /^user_[a-z0-9_]*$/.test(id) && isObj(r) && r.userPreset === true &&
      typeof r.name === "string" && isObj(r.pre) && isObj(r.post));
    if (k === "interval.stand.v1") {
      if (d.pins !== undefined && !Array.isArray(d.pins)) return false;
      if (d.recent !== undefined && !Array.isArray(d.recent)) return false;
      if (d.lately !== undefined && !Array.isArray(d.lately)) return false;
      if (d.checkpoint !== undefined && d.checkpoint !== null && !isObj(d.checkpoint)) return false;
    }
    if (k === "interval.band.v1") {
      if (d.songs !== undefined && !isObj(d.songs)) return false;
      if (d.beats !== undefined && !isObj(d.beats)) return false;
      if (d.players !== undefined && !isObj(d.players)) return false;
    }
    if (!undo && k === "interval.practice.v3" && d.x !== undefined) {
      if (!isObj(d.x) || Object.values(d.x).some(r => !isObj(r?.L) || !Object.values(r.L).every(isObj))) return false;
    }
    if (!undo && k === "interval.trackBrowser.v1" && d.versions !== undefined && !Array.isArray(d.versions)) return false;
    // Undo must recover the original verbatim, even for legacy chart formats.
    if (!undo) {
      const charts = k === "interval.band.v1" ? Object.values(d.songs || {}) :
        k === "interval.trackBrowser.v1" ? (d.versions || []).map(v => v?.snap?.song) :
        k === "interval.stand.v1" ? [...(d.pins || []), ...(d.recent || []), ...(d.lately || []), d.checkpoint].map(p => p?.jam?.song) :
        k === "interval.jam.v1" ? [d.keptFrom?.snap?.song, d.song, d.draft?.song] : [];
      for (const song of charts) {
        const valid = checkChart(song);
        if (valid !== true) return valid;
      }
    }
    if (k === "interval.lenses.v1") {
      if (d.studies !== undefined && !Array.isArray(d.studies)) return false;
      if (d.attempts !== undefined && !Array.isArray(d.attempts)) return false;
      if (d.review !== undefined && !Array.isArray(d.review)) return false;
    }
    return true;
  }
  /** Parse and check a backup. Never throws; never changes anything. */
  function read(text) {
    const bad = (error) => ({ ok: false, error });
    if (typeof text !== "string" || !text.trim()) return bad("empty");
    if (text.length > MAX_BYTES) return bad("too-big");
    let b;
    try {
      b = JSON.parse(text);
    } catch (e) {
      return bad("not-json");
    }
    if (!b || typeof b !== "object" || Array.isArray(b) || b.app !== "interval") return bad("not-interval");
    if (!Number.isInteger(b.format) || b.format < 1) return bad("no-format");
    if (b.format > FORMAT) return bad("newer");
    if (!b.keys || typeof b.keys !== "object" || Array.isArray(b.keys)) return bad("no-keys");
    for (const [k, v] of Object.entries(b.keys)) {
      if (!isUser(k) || typeof v !== "string") return bad("bad-key");
      const valid = checkKnown(k, v);
      if (valid !== true) return { ...bad(valid || "bad-record"), record: k };
    }
    for (let f = b.format; f < FORMAT; f++) {
      if (typeof UPGRADE[f] !== "function") return bad("no-upgrade");
      b = UPGRADE[f](b);
    }
    if (!Object.keys(b.keys).some((k) => !isDevice(k))) return bad("nothing");
    return { ok: true, backup: b, summary: summary(b) };
  }
  const WHY = {
    empty: "There is nothing there yet.",
    "too-big": "That is too large to be an Interval backup.",
    "not-json": "That is not an Interval backup: it may have been cut short when it was copied.",
    "not-interval": "That is not an Interval backup.",
    "no-format": "That is not an Interval backup.",
    newer: "That backup was made by a newer Interval than this one. Reload this page to update, then try again.",
    "no-keys": "That backup is damaged.",
    "bad-key": "That backup is damaged.",
    "bad-record": "That backup contains a malformed record and was not restored.",
    "no-upgrade": "That backup is too old for this Interval to read.",
    nothing: "That backup holds only device settings, which are not restored.",
  };

  /** Queue a restore. Returns true when queued: reload the page to apply it. Changes no player key by itself. */
  function stage(backup) {
    const s = ls();
    if (!s || !backup || !backup.keys) return false;
    const mine = {};
    for (const [k, v] of Object.entries(backup.keys)) {
      if (!isUser(k) || typeof v !== "string" || checkKnown(k, v) !== true) return false;
      if (!isDevice(k)) mine[k] = v;
    }
    try {
      s.setItem(PENDING, JSON.stringify({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8), exportedAt: backup.exportedAt || null, keys: mine }));
      return true;
    } catch (e) {
      try {
        s.removeItem(PENDING);
      } catch (e2) {}
      return false;
    }
  }
  // Runs once, now, before any other script of the page: nothing has read a key yet, so nothing holds stale state.
  function applyPending() {
    const s = ls();
    if (!s) return;
    let raw = null;
    try {
      raw = s.getItem(PENDING);
    } catch (e) {}
    if (!raw) return;
    let p = null;
    try {
      p = JSON.parse(raw);
    } catch (e) {}
    const fail = (why) => {
      try {
        s.removeItem(PENDING);
        s.setItem(RESULT, JSON.stringify({ ok: false, why, at: Date.now() }));
      } catch (e) {}
    };
    if (!p || !p.keys || typeof p.keys !== "object" || Array.isArray(p.keys)) return fail("damaged");
    for (const [k, v] of Object.entries(p.keys)) {
      if (!isUser(k) || typeof v !== "string" || checkKnown(k, v, p.undo) !== true) return fail("bad-record");
    }
    // the state from before, kept for undo; a load that died half-way keeps the snapshot it already took
    const prev = readJSON(UNDO);
    const before = !p.undo && prev && prev.for === p.id ? prev.keys : snapshot(false);
    const wroteUndo = !p.undo && !(prev && prev.for === p.id);
    if (wroteUndo) {
      try { s.setItem(UNDO, JSON.stringify({ for: p.id, at: Date.now(), keys: before, includesRigs: true })); }
      catch { return fail("storage"); }
    }
    try {
      // Older backups never captured rigs. Replace the bank atomically only if supplied.
      for (const k of keys()) if (!isDevice(k) && k !== RIGS) s.removeItem(k);
      if (p.undo && p.includesRigs && !(RIGS in p.keys)) s.removeItem(RIGS);
      for (const [k, v] of Object.entries(p.keys)) if (isUser(k) && !isDevice(k) && typeof v === "string") s.setItem(k, v);
      s.removeItem(PENDING);
      s.setItem(RESULT, JSON.stringify({ ok: true, at: Date.now(), exportedAt: p.exportedAt || null, count: Object.keys(p.keys).length, undone: !!p.undo }));
      // QC:K2: keep UNDO until the pending undo has applied AND written its result
      if (p.undo) s.removeItem(UNDO);
    } catch (e) {
      // out of room or storage refused: put everything back as it was (preserve UNDO on failed undo)
      try {
        for (const k of keys()) if (!isDevice(k) && k !== RIGS) s.removeItem(k);
        // A refused preset write leaves the old bank intact. Do not retry that
        // same refused write before the other player keys have been recovered.
        if (!(RIGS in before)) s.removeItem(RIGS);
        for (const [k, v] of Object.entries(before)) if (k !== RIGS) s.setItem(k, v);
        if (RIGS in before && s.getItem(RIGS) !== before[RIGS]) s.setItem(RIGS, before[RIGS]);
        if (wroteUndo) s.removeItem(UNDO);
      } catch (e2) {}
      fail("storage");
    }
  }
  function result() {
    const r = readJSON(RESULT);
    try {
      ls().removeItem(RESULT);
    } catch (e) {}
    return r;
  }
  function undoInfo() {
    const u = readJSON(UNDO);
    return u && u.keys ? { at: u.at || null, count: Object.keys(u.keys).length } : null;
  }
  /** Queue the state from before the last restore. Returns true when queued: reload to apply. */
  function undo() {
    const u = readJSON(UNDO),
      s = ls();
    if (!u || !u.keys || !s) return false;
    try {
      // QC:K2: do not delete UNDO here; applyPending() removes it only after confirmed success
      s.setItem(PENDING, JSON.stringify({ id: "undo-" + Date.now().toString(36), exportedAt: null, undo: true, includesRigs: u.includesRigs, keys: u.keys }));
      return true;
    } catch (e) {
      return false;
    }
  }
  function keep() {
    try {
      ls().removeItem(UNDO);
    } catch (e) {}
  }
  const lastBackup = () => {
    const last = readJSON(META);
    return last?.how === "verified" ? last : null;
  };
  // Compare with this session's latest export, never an arbitrary valid import.
  let pendingBackup = null, backupSequence = 0;
  async function saveBackup(text) {
    const sequence = ++backupSequence;
    pendingBackup = null;
    const state = await save(text, fileName());
    if (sequence === backupSequence && ["requested","confirmed"].includes(state)) pendingBackup = text;
    return state;
  }
  function verifyBackup(text) {
    if (!pendingBackup || pendingBackup !== text || !read(text).ok) return "mismatch";
    if (!setJSON(META, { at: Date.now(), how: "verified" })) return "unrecorded";
    pendingBackup = null;
    return "verified";
  }
  async function persisted() {
    try {
      return navigator.storage && navigator.storage.persisted ? await navigator.storage.persisted() : null;
    } catch (e) {
      return null;
    }
  }
  async function requestPersist() {
    try {
      return navigator.storage && navigator.storage.persist ? await navigator.storage.persist() : null;
    } catch (e) {
      return null;
    }
  }
  const framed = () => {
    try {
      return window.top !== window;
    } catch (e) {
      return true;
    }
  };
  let saveSequence = 0;
  async function saveBlob(blob, name, host) {
    const id = Date.now().toString(36) + "-" + ++saveSequence;
    const report = state => {
      if (typeof CustomEvent === "function") window.dispatchEvent(new CustomEvent("interval-save-state", {detail:{id,state}}));
      return state;
    };
    report("requested");
    try {
      if (host) {
        report("writing");
        const r = await host.save({ filename:name, data:blob });
        return report(["saved","ok"].includes(r?.status) ? "confirmed" :
          ["declined","cancelled","canceled"].includes(r?.status) ? "cancelled" :
          r?.status === "delivered" ? "requested" : "failed");
      }
      if (window.IntervalNativeSave) return report(await window.IntervalNativeSave({id,blob,name,report}));
      if (framed()) return report("unavailable");
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = name;
      document.body.appendChild(a);
      try { a.click(); } finally {
        setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
      }
      return "requested";
    } catch { return report("failed"); }
  }
  async function save(text, name) {
    let host;
    try {
      if (framed() && window.claude?.use)
        host = await Promise.race([window.claude.use("downloads"),new Promise(r=>setTimeout(r,1500))]);
    } catch {}
    return saveBlob(new Blob([text], {type:"application/json"}), name, host);
  }
  async function copy(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (e) {
      return false;
    }
  }
  const fileName = () => {
    const d = new Date(),
      p = (n) => String(n).padStart(2, "0");
    return `interval-backup-${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}.json`;
  };

  // C2 (F-075): single runtime storage gateway so every module reads/writes through IntervalStore safely
  function get(k, fallback = null) {
    try { const s = ls(); const v = s ? s.getItem(k) : null; return v === null ? fallback : v; } catch (e) { return fallback; }
  }
  function set(k, v) {
    try { const s = ls(); if (!s) return false; s.setItem(k, String(v)); return true; } catch (e) { return false; }
  }
  function remove(k) {
    try { const s = ls(); if (!s) return false; s.removeItem(k); return true; } catch (e) { return false; }
  }
  function getJSON(k, fallback = null) {
    try { const v = get(k); return v ? JSON.parse(v) : fallback; } catch (e) { return fallback; }
  }
  function setJSON(k, obj) {
    try { return set(k, JSON.stringify(obj)); } catch (e) { return false; }
  }

  // Crash recovery has its own namespace. A restore must never import or erase it.
  function recoveryKeys() {
    const s = ls(), keys = [];
    try {
      for (let i = 0; i < s.length; i++) {
        const k = s.key(i);
        if (k?.startsWith("iv.songDraft.v1.")) keys.push(k);
      }
    } catch {}
    return keys;
  }

  applyPending();
  window.IntervalStore = Object.freeze({
    FORMAT, keys, isDevice, get, set, remove, getJSON, setJSON, recoveryKeys,
    exportAll, exportText, read, why(e) {
      const bar = /^bar:(\d+):(\d+)$/.exec(e);
      return bar ? `Section ${bar[1]}, bar ${bar[2]} has more than four chords. Keep this backup. Nothing was restored.` : WHY[e] || WHY["not-interval"];
    }, stage, result, undoInfo, undo, keep,
    lastBackup, saveBackup, verifyBackup, saveBlob, persisted, requestPersist, save, copy, fileName, framed,
  });
})();
