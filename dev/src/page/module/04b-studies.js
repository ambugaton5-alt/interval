// The practice studies, in the order every page lists them. The studies,
// Home, recents, pins, the Library and Find all take a study's name, address
// and search words from here.
const ivPractice = "#/library/practice";
const ivStudies = [
  { step:"", name:"Major to minor", hint:"Lower one note and F becomes Fm.",
    kw:"F Fm minor iv borrowed chord major minor third" },
  { step:"shuffle", name:"Quick change", hint:"Keep C going as A7 changes to D7.",
    kw:"blues shuffle A7 D7 swing texas twelve bar" },
  { step:"position", name:"Five frets", hint:"Play six chords from one spot on the neck.",
    kw:"triads position pentatonic scale box" },
  { step:"modes", name:"Parallel modes", hint:"Keep the home note and move one other.",
    kw:"dorian lydian mixolydian phrygian aeolian locrian ionian brighter darker drone" },
  { step:"one", name:"One note", hint:"Hold one note while the chords change under it.",
    kw:"chord tones common tone changes guide tone hold" },
  { step:"caged", name:"Follow the light", hint:"One line through the five CAGED shapes, up the neck and back.",
    kw:"caged shapes connect positions whole neck C A G E D chord shapes pentatonic line follow the light spotlight" }
].map(s => ({ ...s, href:ivPractice + (s.step && "?step=" + s.step) }));

// Read the name from the address, so a pin saved under another name is still
// drawn with the right one.
function ivStudyAt(href) {
  const [path, query] = String(href || "").split("?");
  if (path !== ivPractice) return null;
  const q = Object.fromEntries(new URLSearchParams(query));
  const study = ivStudies.find(s => s.step && s.step === q.step) || ivStudies[0];
  const title = s => s ? s.split("-").map(w => w[0].toUpperCase() + w.slice(1)).join(" ") : "";
  const note = s => s ? s[0] + s.slice(1).replace("b", "♭").replace("#", "♯") : "";
  if (q.step === "modes" && q.song) return { name:title(q.song), detail:study.name };
  const part = s => ({ repeat:"With the band", improvise:"With the band", transfer:"Another song" })[s] || title(s);
  const detail = {
    "":part(q.step),
    shuffle:part(q.part),
    position:q.lo ? "Frets " + q.lo + "–" + (+q.lo + 4) : "",
    modes:q.home ? "Home note " + note(q.home) : "",
    one:q.note && q.key ? note(q.note) + " in " + note(q.key) : ""
  }[study.step];
  return { name:study.name, detail };
}
