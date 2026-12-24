const shapeRoles=['home','root','tone','colour'];
const names=['C','G','E','B♭'],degrees=['1','5','3','♭7'];
const titles=['Home','Chord root','Tone','Colour'];
function piece(role,text,caption,options={}){
  return {role,text,caption,...options};
}
function black(text,caption,options={}){
  return piece('tone',text,caption,{finish:'black',...options});
}
function printed(role,text,caption,form='outline',options={}){
  return piece(role,text,caption,{form,...options});
}
function section(title,items,on=false){
  return {title,items:items.map(item=>({on,...item}))};
}
function four(texts,finish,captions=[]){
  return shapeRoles.map((role,i)=>piece(role,texts[i],captions[i],{finish}));
}
function collection(night){
  const theme=+night;
  const box=id=>source.boxes[id][theme];
  const scale=['C','D','E','F','G','A','B'];
  const colours=scale.map((name,i)=>i===0?piece('home','1',name):piece('tone',String(i+1),name,
    {paint:source.degrees[theme][i-1],pale:source.lightInk[theme][i-1]}));
  function shared(caption,ring,on){
    return black('E',caption,on===undefined?{ring}:{ring,on});
  }
  function family(ids,keys,labels){
    return ids.map((id,i)=>piece('tone',keys[i],labels[i],{paint:box(id),pale:!night}));
  }
  const sets=[
    {
      name:'Black',title:'Black porcelain',lead:'When a note sounds, the rim and the engraved letter or number glow together. The face stays black.',
      rows:[
        section('At rest',four(names,'black',titles)),
        section('Sounding  /  Note names',four(names,'black'),true),
        section('Sounding  /  Degrees in C',four(degrees,'black'),true),
        section('Fine detail',[
          black('C♯','Sharp'),black('D♭','Flat'),black('♭3','Minor third'),black('E/3','Both labels')
        ],true),
        section('Black with the other glazes',[
          piece('home','C','Home'),piece('root','G','Root'),black('E','Tone',{on:true}),piece('colour','B♭','Colour')
        ])
      ],strip:[...four(names,'black'),...four(degrees,'black').map(x=>({...x,on:true}))]
    },
    {
      name:'Glazes',title:'Four glazes',lead:'The square marks home. The diamond marks a chord root. The circle and hexagon pick out a tone and a colour note.',
      rows:[
        section('At rest',four(names,'glaze',titles)),
        section('Sounding  /  Note names',four(names,'glaze',['Vermilion','Jade','Ivory','Cobalt']),true),
        section('Sounding  /  Degrees in C',four(degrees,'glaze'),true),
        section('The same tone in two finishes',[
          piece('tone','E','Ivory'),piece('tone','E','Sounding',{on:true}),black('E','Black'),black('E','Sounding',{on:true})
        ])
      ],strip:[...four(names,'glaze'),...four(degrees,'glaze').map(x=>({...x,on:true}))]
    },
    {
      name:'Context',title:'Around the chord',lead:'An outline keeps a note available. Smaller marks let the chord stand out while you follow the scale behind it.',
      rows:[
        section('Available notes',[
          printed('tone','D','In key','scale'),printed('tone','A','Pentatonic'),
          printed('home','C','Home'),printed('root','G','Root')
        ]),
        section('Compare two shapes',[
          piece('colour','F','First only'),printed('colour','F♯','Other only'),black('E','In both'),printed('home','C','Other home')
        ]),
        section('Passing notes  /  64% size',[
          printed('tone','D','Scale','passing'),printed('home','C','Home','passing'),
          printed('tone','D','Sounding','passing',{on:true}),printed('home','C','Sounding','passing',{on:true})
        ]),
        section('Background notes',[
          printed('tone','','Rest of scale','dot'),printed('tone','','Outside box','small'),
          printed('home','','Home','small'),printed('tone','D','Touch','visit',{on:true})
        ])
      ],
      strip:[printed('tone','D',null,'scale'),printed('home','C'),printed('colour','F♯'),piece('colour','F'),
        printed('tone','D',null,'passing'),printed('home','C',null,'passing'),printed('tone','','','dot'),printed('home','','','small')]
    },
    {
      name:'Rings',title:'Printed rings',lead:'Follow the ink outside each piece. One ring marks a connection. A double ring means the same pitch in another place.',
      rows:[
        section('At rest', [shared('Plain'),shared('Next chord','next'),shared('Octave','octave'),shared('Same pitch','unison')]),
        section('Sounding  /  Ink stays still',[shared('Plain'),shared('Next chord','next'),shared('Octave','octave'),shared('Same pitch','unison')],true),
        section('One ring in different views',[
          piece('home','C','Held',{ring:'held',finish:'black',on:true}),piece('root','G','Shared',{ring:'shared'}),
          piece('tone','E','Selected',{ring:'selected'}),piece('colour','B♭','Added',{ring:'added'})
        ]),
        section('Practice',[
          printed('tone','F♯','Chromatic','chromatic'),printed('tone','?','Target','target'),
          black('','Picked',{ring:'picked'}),printed('tone','F','Wrong note','chromatic',{ring:'wrong'})
        ])
      ],
      strip:[...['','next','octave','unison'].map(ring=>shared('',ring)),...['','next','octave','unison'].map(ring=>shared('',ring,true))]
    },
    {
      name:'Palettes',title:'Colour by choice',lead:'Use the first two rows to follow scale degrees in C. The lower rows show the colours of neck positions.',
      rows:[
        section('Degrees  /  C major',colours),
        section('Degrees  /  Sounding',colours.map((x,i)=>({...x,text:scale[i],caption:null})),true),
        section('CAGED  /  Five shapes',family([...'CAGED'],['E','E','E','E','E'],[...'CAGED'].map(k=>k+' shape'))),
        section('Three notes per string',family(scale.map((_,i)=>'n'+i),Array(7).fill('E'),scale.map((_,i)=>'Box '+(i+1)))),
        section('Overlapping positions',[
          piece('tone','E','Split',{paint:box('C'),pair:box('A'),pale:!night}),
          piece('tone','E','Shared',{paint:box('C'),ring:'shared',ringInk:box('A'),pale:!night}),
          printed('tone','D','Scale','outline',{paint:box('A')}),
          printed('tone','D','Dimmed','scale',{paint:box('A'),dim:true})
        ])
      ],
      strip:[...colours,piece('tone','E','',{paint:box('C'),pair:box('A'),pale:!night,on:true})]
    }
  ];
  return sets;
}
