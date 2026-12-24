// Run with node dev/design/marker-concepts/build.cjs. No packages or web server needed.
const fs = require('node:fs');
const path = require('node:path');
const controls = '../../render/truth/controls-dec12/matched/';

// Estimated outside diameter of the daylight E in each 1536 px study.
const plates = [
  ['crystal', 'Optical crystal', 290, 'The printed lines show through the clear face. Cut edges throw colour onto the stock. Could a flash of reflected red be mistaken for a sounding note?'],
  ['jewels', 'Amplifier jewels', 290, 'Faceted glass sits in turned brass. The amber lamp lights from the centre. Watch the silent blue lens and the fine brass rims at playing size.'],
  ['lacquer', 'Lacquer & pearl', 286, 'A window bends across the polished shoulders. Light comes through the pearl letter and escapes at the foot while the black face stays dark.'],
  ['porcelain', 'Fired porcelain', 312, 'Glaze pools near the edges. The pale clay diffuses the light behind a dark letter. Look for the unglazed foot where the piece meets the paper.'],
  ['metal', 'Machined metal', 289, 'A polished bevel catches a narrow highlight around a brushed face. The opaque key casts light from beneath. Is that enough to follow the note?'],
  ['resin', 'Layered resin', 291, 'A frosted cap softens the light above a coloured core and clear base. Check the dark C against the red face in low light.']
];
function data(file) {
  const bytes = fs.readFileSync(path.join(__dirname, file + '.png'));
  return 'data:image/png;base64,' + bytes.toString('base64');
}
const n = i => String(i + 1).padStart(2, '0');
const rules = plates.map(([id,,diameter]) =>
  '.' + id + ' .plate{background-image:url("' + data(id) + '");--ratio:' + (1536 / diameter).toFixed(5) + '}'
).join('\n');
const index = plates.map(([id, name], i) => `
<a href="#${id}" class="${id}"><span class="plate"></span><span><b>${n(i)}</b> ${name}</span></a>`).join('');
const gallery = plates.map(([id, name,, description], i) => `
<article id="${id}" class="${id}">
  <header><h3><b>${n(i)}</b> ${name}</h3><a href="#scale">Scale ↑</a></header>
  <input type="checkbox" id="zoom-${id}" aria-label="Enlarge ${name}">
  <label for="zoom-${id}" class="plate" role="img" aria-label="${name} pieces, C, G, E and B flat in daylight and at night. ${description}"></label>
  <p>${description}</p>
</article>`).join('');
function reference(set, width) {
  return ['light','dark'].map(theme =>
    `<img alt="${set} · ${theme} · Interval capture" width="${width}" src="${data(controls + set + '-' + theme)}">`
  ).join('');
}
const template = fs.readFileSync(path.join(__dirname, 'review.template.html'), 'utf8');
const parts = { rules, index, gallery, phone: reference('write',384), desk: reference('desk',1224) };
fs.writeFileSync(path.join(__dirname, 'compare.html'), template.replace(/<!--(\w+)-->/g, (_,key) => parts[key]));
