// One measured pose is shared by the card, both cast passes and all six lights.
// Keep float positions until the canvas samples them, including during travel.
const Studio = (() => {
  const {switches}=afterlightStats;
  const {day,night}=AfterlightLight;
  const angle=day.angleDeg*Math.PI/180;
  const key=[-Math.sin(angle),-Math.cos(angle)];
  const css=document.documentElement.style;
  function prefix(gl){
    const derivative=!!gl.getExtension('OES_standard_derivatives');
    afterlightStats.derivatives=derivative;
    return (derivative?'#extension GL_OES_standard_derivatives : enable\n#define AFTERLIGHT_DERIV 1\n':'')+'#define PORCELAIN 1\n';
  }
  function pose(s,out){
    const positions=s.clay.positions=new Map();
    let i=0;
    for(const k of s.marks){
      if(k.type>2)continue;
      positions.set(k,{x:out[i],y:out[i+1]});
      i+=10;
    }
  }
  const point=(s,k)=>s.clay?.positions?.get(k) || k;
  function light(s,a,j,T,C,G,L){
    const p=point(s,a.k);
    L[j*4]=p.x*s.unit;
    L[j*4+1]=(s.H-p.y)*s.unit;
    Porcelain.light(s,a,j,T,C,G);
  }
  function room(gl,program,s){
    const u=program.u;
    s.host.toggleAttribute('data-room',!!s.clay && switches.directional);
    u.u_room??=gl.getUniformLocation(program.p,'u_room');
    gl.uniform3f(u.u_room,+(!!s.clay && switches.linear),+(!!s.clay && switches.directional),
      +(!!s.clay && switches.linear && switches.inkLight));
  }
  function cast(gl,L,s,unit,dark){
    const [ox,oy,w,h]=s.sheet && s.vp || [0,0,s.W,s.H];
    let z=Math.max(245,3.1*Math.max(w,h)), spread=dark?.28:.39;
    let x=w*.5-(dark?.95:.74)*z,y=h*.5-(dark?.71:.83)*z;
    if(switches.directional){
      // The day window is distant. The finite night source projects from
      // the same registered page coordinate as the paper normal field.
      if(dark){
        x=w*night.center[0]; y=h*night.center[1]; z=night.lampZ;
        spread=70/z;
      }else{
        z=1e5; x=w*.5+key[0]*1.10*z; y=h*.5-key[1]*1.10*z;
      }
      const dx=dark ? w*.5-x : -key[0]*240,dy=dark ? h*.5-y : key[1]*240;
      const length=Math.max(1,Math.hypot(dx,dy));
      const direction=Math.atan2(dx,-dy)*180/Math.PI;
      const sig=[direction.toFixed(2),dark,w,h].join(':');
      if(s.jam && s.roomKey!==sig){
        s.roomKey=sig;
        css.setProperty('--room-angle',direction.toFixed(2)+'deg');
        css.setProperty('--cast-x',(1.7*dx/length).toFixed(3)+'px');
        css.setProperty('--cast-y',(1.7*dy/length).toFixed(3)+'px');
      }
    }
    L.u.u_panel??=gl.getUniformLocation(L.p,'u_panel');
    gl.uniform4f(L.u.u_panel,(x-ox)*unit,(s.H-y+oy)*unit,z*unit,spread);
  }
  return {prefix,pose,point,light,room,cast};
})();
