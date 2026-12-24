// node dev/design/marker-concepts/mixed/build.cjs
const fs = require('node:fs');
const path = require('node:path');
const read = file => fs.readFileSync(path.resolve(__dirname, file));
const image = name => 'data:image/png;base64,' + read(name + '.png').toString('base64');
const roles = ['Home', 'Chord root', 'Selected note', 'Colour note'];
const notes = ['C', 'G', 'E', 'B♭'];
// Day E width, centres of four pieces, index of sounding note in the night exposure.
const sets = [
 ['ink', 'Ebony & lacquer', 293, [219,577,941,1320], 2,
  ['Satin ceramic','Red lacquer','Ebony','Cobalt enamel'],
  'A matte square, a glossy diamond and a satin black circle give the white lettering a quiet ground. Only the E inlay lights up.'],
 ['quiet', 'Warm porcelain', 280, [207,579,950,1322], 2,
  ['Red lacquer','Dyed hardwood','Porcelain','Blue stone'],
  'The cream disc diffuses light through its face. Check whether its silhouette separates from pale stock before it sounds.'],
 ['luthier', 'Luthier', 290, [215,579,940,1310], 0,
  ['Red lacquer','Bloodwood','Mother of pearl','Blue glaze'],
  'Window light catches the red shoulder. The shell, wood and glaze recall an instrument. Does the wood grain distract from G?'],
 ['press', 'Letterpress', 306, [210,587,954,1324], 1,
  ['Book leather','Enamel on copper','Carbon','Cotton board'],
  'Large, level letters tie four textures together. At night the diamond casts light below its lower point.'],
 ['mineral', 'Honed stone', 305, [215,580,952,1322], 2,
  ['Jasper','Carnelian','Basalt','Lapis lazuli'],
  'The stone surfaces range from translucent to opaque. Watch how the dark G loses contrast as the light drops.'],
 ['ivories', 'Piano keys', 278, [218,587,939,1309], 3,
  ['Porcelain','Figured maple','Milk glass','Frosted acrylic'],
  'The four letters share one ink colour. Moving colour to the shoulders tests how much the outlines alone can tell you.'],
 ['studio', 'Studio keys', 309, [208,576,950,1333], 2,
  ['Aluminium','Bakelite','Porcelain','Silicone'],
  'A metal bevel, a glossy dome, a thumb dish and a fluted side take the shapes further. Compare how much remains at 20 px.'],
 ['lacquer','Lacquer & pearl',286,[238,588,936,1292],2,
  ['Lacquer','Lacquer','Lacquer','Lacquer'],'First study. Inlaid pearl carries the letter across all four polished faces.'],
 ['porcelain','Fired porcelain',312,[213,586,939,1313],2,
  ['Porcelain','Porcelain','Porcelain','Porcelain'],'First study. The glaze and exposed clay foot give all four pieces the same construction.']
].map(([id,name,width,x,lit,materials,caption],i)=>({id,name,width,x,lit,materials,caption,number:String(i+1).padStart(2,'0')}));
const css = sets.map(({id,width},i) =>
  '.' + id + '{background-image:url("' + image((i<7?'':'../') + id) + '");--w:' + (1536/width).toFixed(5) + '}').join('\n');
const index = sets.map(s=>`
  <a href="#set-${s.id}"><span class="sample ${s.id}"></span><span><b>${s.number}</b> ${s.name}</span></a>`).join('');
const gallery = sets.map(s=>`
  <article id="set-${s.id}">
    <header><h3><b>${s.number}</b> ${s.name}</h3><a href="#top">Top ↑</a></header>
    <div role="img" aria-label="${s.name}. ${s.materials.join(', ')}. ${notes[s.lit]} sounds at night." class="sample ${s.id}"></div>
    <div class="key">${s.materials.map((m,i)=>`<div><strong>${notes[i]}</strong> ${m}</div>`).join('')}</div>
    <p>${s.caption}</p>
    <div class="line"><small>${notes[s.lit]} sounds at night</small><a class="load" href="#mix" data-id="${s.id}">Try this set ↑</a></div>
  </article>`).join('');
const controls=roles.map((role,i)=>`<label>${role}
  <select id="pick${i}">${sets.map(s=>`<option value="${s.id}">${s.number} · ${s.materials[i]}</option>`).join('')}</select>
</label>`).join('');
const parts = {css,index,gallery,controls, data:JSON.stringify(sets), board:image('board'),
  control:image('../../../render/truth/controls-dec12/matched/write-light')};
const html=read('template.html').toString().replace(/<!--(\w+)-->/g,(_,key)=>parts[key]);
fs.writeFileSync(path.join(__dirname,'compare.html'),html);
