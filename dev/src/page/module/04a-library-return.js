// Each visit remembers its own link. Only an opaque ID goes into
// browser history. Copied addresses and cold loads keep their normal links.
function ivLibraryReturn(main, readings) {
  const points = new Map();
  let outgoing, restoring = 0;
  function tag(fields, push = false) {
    try {
      history[push ? "pushState" : "replaceState"]({ ...history.state, ...fields }, "");
      return true;
    } catch { return false; }
  }
  function origin() {
    return points.get(history.state?.ivFrom);
  }
  // The studies link to each other. Their way out is the page before the first one.
  function outside(path) {
    let p = origin();
    while (p?.href.startsWith(path)) p = points.get(p.from);
    return p;
  }
  function here() {
    const p = points.get(history.state?.ivPoint);
    return p?.href === location.hash ? p : null;
  }
  function remember(el, target, label, title, extra = {}) {
    const group = el.closest(".iv-place");
    if (!group || group.hidden || !main.contains(group) || el.closest("dialog")) return;
    const key = Date.now().toString(36) + Math.random().toString(36).slice(2);
    const attr = ["data-pin","data-term","data-k","href"].find(a=>el.getAttribute(a));
    if (!attr) return;
    const selector = '[' + attr + '="' + CSS.escape(el.getAttribute(attr)) + '"]';
    const point = {
      key, from:history.state?.ivFrom, href:location.hash, target, label, title:title || label, selector,
      index:[...group.querySelectorAll(selector)].indexOf(el),
      offset:el.getBoundingClientRect().top-main.getBoundingClientRect().top,
      left:el.closest(".iv-table-wrap")?.scrollLeft || 0, ...extra
    };
    if (!tag({ivPoint:key, ivTerm:extra.term ? key : null}, !!extra.term && !history.state?.ivTerm)) return;
    points.set(key,point);
    if (points.size > 64) points.delete(points.keys().next().value);
    if (target) depart(point,target);
    return point;
  }
  function depart(point, target) {
    point.target = target;
    outgoing = point;
    // Default navigation updates location after click dispatch. A prevented
    // click must not attach its return target to a later, unrelated visit.
    setTimeout(()=>{if (outgoing === point && location.hash !== target) outgoing = null;},0);
  }
  const shell = main.closest(".iv");
  shell.addEventListener("click", ev => {
    if (ev.defaultPrevented || ev.button || ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.altKey) return;
    const el = ev.target.closest('a[href^="#/"]');
    if (!el || el.target || el.download || el.hash === location.hash) return;
    // Only retrace a link known to have opened this entry, never a guessed
    // predecessor from a URL parameter or an external deep link.
    const from = origin();
    if (["pr-back","ch-origin","jam-return","jam-origin","fb-back","lib-back"].includes(el.dataset.k)) {
      if (from && el.hash === from.href) {
        ev.preventDefault();
        history.back();
        return;
      }
      const out = el.closest(".iv-study") && outside(ivPractice);
      if (out && el.hash === out.href) {
        // Arrive as Back would, at the link that led to Practice.
        depart({href:location.hash, state:{ivPoint:out.key, ivFrom:out.from}}, el.hash);
        return;
      }
    }
    if (el.closest(".iv-term-card")) return; // the card owns its parent sentence
    if (el.dataset.k === "cmp-practice" && el.closest(".iv-cmp")) {
      remember(el,el.hash,"Compare chords");
      return;
    }
    if (el.dataset.k === "sr-parallel" && location.hash.startsWith("#/fretboard")) {
      remember(el,el.hash,"Mode ruler");
      return;
    }
    if (location.hash.startsWith("#/jam") && (el.matches(".iv-navitem") || el.dataset.k?.startsWith("jg-to-"))) {
      const jam = main.querySelector(".iv-jam")?.__jam;
      if (!jam || jam.pending || jam.playing) return;
      const bar = jam.view.querySelector('[data-k="jam-bar-'+jam.pos.chord+'"]');
      // A top-level place switch needs a return point but no new Back chip.
      if (bar) remember(bar, el.matches(".iv-navitem") ? null : el.hash, "Jam", jam.song()?.title,
        {selection:jam.selection(),section:jam.secIdx()});
      return;
    }
    const parent = el.closest(".iv-reader,.ivc-page,.iv-s3,.iv-study");
    if (!parent || !location.hash.startsWith("#/library") || el.closest("dialog")) return;
    const id = location.hash.split("?")[0].split("/")[2];
    const reading = readings.find(x => x.id === id);
    const chord = parent.classList.contains("ivc-page");
    const label = chord ? "Chord" : parent.matches(".iv-study") ? "Practice" : reading?.kind === "reference" ? "Reference" : reading ? "Lesson" : "Library";
    const title = chord ? parent.querySelector("h1")?.textContent : reading?.title;
    remember(el,el.hash,label,title);
  });
  function arrive(event) {
    restoring++;
    const point = outgoing;
    outgoing = null;
    if (!point || !event?.oldURL || new URL(event.oldURL).hash !== point.href ||
        new URL(event.newURL).hash !== point.target || location.hash !== point.target) return;
    tag(point.state || {ivFrom:point.key});
  }
  function restore(view) {
    const point = here();
    if (!point) return false;
    if (point.selection) {
      const jam = view.querySelector(".iv-jam")?.__jam;
      if (!jam || jam.playing || jam.pending || point.selection.id !== window.IntervalBand?.songId ||
          point.section !== jam.secIdx() || point.selection.chord !== jam.pos.chord) return false;
    }
    const generation = ++restoring;
    requestAnimationFrame(() => {
      if (generation !== restoring || here() !== point || !view.getClientRects().length ||
          document.querySelector("dialog[open]:modal")) return;
      const link = view.querySelectorAll(point.selector)[point.index];
      if (!link || !link.getClientRects().length) return;
      const wrap = link.closest(".iv-table-wrap");
      if (wrap) wrap.scrollLeft = point.left;
      const frame = main.getBoundingClientRect(), box = link.getBoundingClientRect();
      main.scrollTop += box.top - frame.top - Math.max(0, Math.min(point.offset, frame.height-box.height));
      link.dataset.ivReturn = "";
      link.addEventListener("blur", () => delete link.dataset.ivReturn, {once:true});
      link.focus({preventScroll:true});
      const r = link.getBoundingClientRect();
      if (!link.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))
        link.scrollIntoView({block:"center", inline:"center",behavior:"instant"});
      if (point.term) window.IVTerms?.restore(point,link);
    });
    return true;
  }
  return {arrive,restore,origin,outside,here,remember,depart};
}

// Use the authored spelling (including E sharp). One keyboard stop, with
// ordinary link behavior for each chord and the native table for readers.
function ivKeyChart(wrap) {
  wrap.classList.add("iv-key-chart");
  wrap.removeAttribute("tabindex");
  const table = wrap.querySelector("table");
  const rows = [...table.tBodies[0].rows];
  let entry;
  rows.forEach((row,y) => {
    const key = row.cells[0].textContent.trim();
    [...row.cells].slice(1).forEach((cell,x) => {
      const chord = cell.textContent.trim();
      const degree = table.tHead.rows[0].cells[x+1].textContent;
      const ascii = chord.replaceAll("♯","#").replaceAll("♭","b");
      const link = l("a", {
        "data-k":"key-chord-"+y+"-"+x,
        "aria-label":chord+", "+degree+" in "+key+" major, open Chord book",
        tabindex:entry ? "-1" : "0", href:"#/library/chords/"+encodeURIComponent(ascii)
      }, chord);
      cell.replaceChildren(link);
      if (!entry) entry=link;
    });
  });
  wrap.addEventListener("focusin", ev => {
    const link = ev.target.closest("td a");
    if (!link) return;
    entry.tabIndex = -1;
    entry = link;
    link.tabIndex = 0;
  });
  wrap.addEventListener("keydown", ev => {
    const cell = ev.target.closest("td");
    if (!cell || ev.altKey || ev.ctrlKey || ev.metaKey || ev.shiftKey) return;
    const x = cell.cellIndex, y = cell.parentElement.sectionRowIndex;
    const next = { ArrowLeft:[x-1,y], ArrowRight:[x+1,y], ArrowUp:[x,y-1], ArrowDown:[x,y+1],
      Home:[1,y], End:[rows[y].cells.length-1,y] }[ev.key];
    if (!next) return;
    ev.preventDefault();
    const link = rows[next[1]]?.cells[next[0]]?.querySelector("a");
    if (link) {
      link.focus({preventScroll:true});
      link.scrollIntoView({inline:"nearest",block:"nearest",behavior:"instant"});
    }
  });
  return l("div",null,
    l("p",{class:"iv-note"},"Choose a chord to see its grips. On a keyboard, move with the arrow keys and press Enter."),
    wrap);
}
