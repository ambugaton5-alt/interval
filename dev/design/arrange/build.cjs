// node dev/design/arrange/build.cjs → a self-contained, file:// playable prototype.
const fs = require('node:fs'), path = require('node:path');
const read = file => fs.readFileSync(path.resolve(__dirname,file),'utf8');
// Keep the preview’s wordmark and favicon in sync with the app shell.
const shell = read('../../src/page/blocks/19-fw-script.js');
const mark = JSON.parse(shell.match(/const MARK = (".*");/)[1]);
const favicon = JSON.parse(shell.match(/const FAVICON = (".*");/)[1]);
// Use the shipping voicing logic and SVG generator, without booting the rest of Interval.
// Resolve a private, standard-guitar context so no app storage is touched by the preview.
const block=name=>read('../../src/page/blocks/'+name+'.js');
const before=(s,marker)=>{
  const end=s.indexOf(marker);
  if(end<0)throw Error('Missing Interval module boundary '+marker);
  return s.slice(0,end);
};
const scales = block('05-iv-instruments');
const book = before(read('../../src/fretboard/chords.js'),'root.IntervalChords = API;')+'root.IntervalChords=API;\n})(window);';
const chart = before(shell,'/* Interval · Fieldwork chrome:');
const common = ['(()=>{const IntervalStore={get:()=>null};',scales,block('15-fw-icons'),block('56-iv-marks'),book,chart,block('13-iv-dockmeter'), '})();'].join('\n');
const app = common+'\n'+ ['score.js','sound.js','icons.js','chart.js','editor.js','sheets.js','menus.js','steps.js','actions.js'].map(f=>read(f)).join('\n');
new Function(app);
const bundle = read('frame.html')
  .replace('/* MARK */',()=>JSON.stringify(mark))
  .replace('@@FAVICON@@',()=>favicon)
  .replace('/* STYLES */',()=>read('folio.css')+'\n'+read('controls.css'))
  .replace(/@@([\w./-]+)@@/g,(_,f)=>{
    const type= f.endsWith('woff2')?'font/woff2':f.endsWith('webp')?'image/webp':'image/svg+xml';
    return 'data:'+type+';base64,'+fs.readFileSync(path.resolve(__dirname,'../../..',f)).toString('base64');
  })
  .replace('/* BANK */',()=>read('samples.json').trim())
  .replace('/* SOURCES */',()=>app)
  .replace('<!-- FONT LICENSES -->',()=>'<!--\n'+read('../../../fonts/FOLIO-LICENSES.txt').replaceAll('--','—')+'\n-->');
fs.writeFileSync(path.join(__dirname,'index.html'),bundle);
fs.writeFileSync(path.join(__dirname,'mark.svg'),mark.replace('</svg>',
  '<style>svg{color:#1c1a18}@media(prefers-color-scheme:dark){svg{color:#ebe5d8;--mark-root:#ff6245;--mark-home:#90b9fc}}</style></svg>'));
console.log('Offline preview',bundle.length,'bytes');
