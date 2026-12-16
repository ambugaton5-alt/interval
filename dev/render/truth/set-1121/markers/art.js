// A single shared surface for the specimen viewer. Render on request only.
function surface(n) {
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=n;
  return canvas;
}
const tile=surface(448), mask=surface(tile.width), label=surface(tile.width);
const gl=tile.getContext('webgl',{premultipliedAlpha:false,antialias:false});
function shaderProgram(){
  const linked=gl.createProgram();
  function part(type,code){
    const s=gl.createShader(type);
    gl.shaderSource(s,code);gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
    gl.attachShader(linked,s);
  }
  part(gl.VERTEX_SHADER,'attribute vec2 pos; varying vec2 uv; void main(){uv=.5*pos+.5;gl_Position=vec4(pos,0.,1.);}');
  part(gl.FRAGMENT_SHADER,source.fragment);
  gl.linkProgram(linked);
  if(!gl.getProgramParameter(linked,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(linked));
  gl.useProgram(linked);
  const buf=gl.createBuffer(), at=gl.getAttribLocation(linked,'pos');
  gl.bindBuffer(gl.ARRAY_BUFFER,buf);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  gl.vertexAttribPointer(at,2,gl.FLOAT,false,0,0);gl.enableVertexAttribArray(at);
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
  for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR);
  for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
  const uniforms={};
  return (name,v)=>{
    const loc=uniforms[name]??=gl.getUniformLocation(linked,name);
    if(typeof v==='number')gl.uniform1f(loc,v);
    else gl.uniform3fv(loc,v);
  };
}
const setUniform=gl&&shaderProgram();
const ink=(night)=>night?'#e4daca':'#453f38';
const accent=(night)=>night?'#ff9784':'#aa351e';
function linear(hex){
  return [1,3,5].map(i=>(parseInt(hex.slice(i,i+2),16)/255)**2.2);
}
function normalize(ctx,n){
  ctx.setTransform(n/4,0,0,n/4,n/2,n/2);
}
function lettering(ctx,text,colour,diamond=false){
  if(!text)return;
  ctx.save();
  // Centre on the visible strokes, including a raised accidental.
  ctx.fillStyle=colour;
  function line(value,sz,y){
    const acc=/[♭♯♮]/;
    const size=sz*(value.length<2?1:value.length===2?.86:.70);
    const run=[...value].map(ch=>{
      const isAcc=acc.test(ch);
      const font='680 '+(size*112*(isAcc?.93:1))+'px "Folio Accidentals","Instrument Sans",sans-serif';
      ctx.font=font;
      const m=ctx.measureText(ch);
      return {ch,font,m,w:m.width/112,shift:isAcc?-.095*size:0};
    });
    const gap=.065*size;
    const width=g=>(g.m.actualBoundingBoxLeft+g.m.actualBoundingBoxRight)/112;
    const advance=run.reduce((sum,ch)=>sum+width(ch),0)+gap*(run.length-1);
    const cap=run.find(g=>!acc.test(g.ch))||run[0];
    const base=y+(cap.m.actualBoundingBoxAscent-cap.m.actualBoundingBoxDescent)/224;
    let x=-advance/2;
    ctx.save();ctx.scale(1/112,1/112);
    for(const g of run){
      ctx.font=g.font;
      ctx.fillText(g.ch,x*112+g.m.actualBoundingBoxLeft,(base+g.shift)*112);
      x+=width(g)+gap;
    }
    ctx.restore();
  }
  const [top,sub]=text.split('/');
  if(sub){line(top,diamond?.58:.653,-.205);line(sub,diamond?.415:.465,.318);}
  else line(text,diamond?.98:1.06,0);
  ctx.restore();
}
function makeMask(text,diamond){
  const m=mask.getContext('2d'), c=label.getContext('2d'), n=mask.width;
  c.resetTransform();c.clearRect(0,0,n,n);
  normalize(c,n);lettering(c,text,'white',diamond);
  m.fillStyle='black';m.fillRect(0,0,n,n);
  m.globalCompositeOperation='lighter';
  m.filter='blur(6px)';m.drawImage(label,0,0);m.filter='none';
  m.globalCompositeOperation='multiply';m.fillStyle='#f00';m.fillRect(0,0,n,n);
  m.globalCompositeOperation='source-over';
  c.globalCompositeOperation='source-in';c.fillStyle='#0f0';c.fillRect(-2,-2,4,4);c.globalCompositeOperation='source-over';
  m.globalCompositeOperation='lighter';m.drawImage(label,0,0);m.globalCompositeOperation='source-over';
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,mask);
}
function solid(c,n,item,night,on){
  const {role,text,finish,paint,pair}=item, info=source.material.roles[role];
  const dark=finish==='black', alt=!!paint;
  makeMask(text,role==='root');
  const values={
    kind:info.type, u_night:+night, power:on?.91:0, black:+dark,
    custom:+alt,splitFace:+!!pair,aa:2/tile.width,
    dye:dark?[.009,.011,.016]:alt?linear(paint):info.pigment,
    second:pair?linear(pair):[0,0,0],
    lamp:dark?[1,.535,.165]:alt?linear(paint):info.lamp,
    pale:+(alt?item.pale:role!=='tone')
  };
  for(const [name,value] of Object.entries(values))setUniform(name,value);
  gl.drawArrays(gl.TRIANGLES,0,3);
  c.drawImage(tile,-2,-2,4,4);
}
function rings(c,item,night){
  const ring=item.ring;
  if(!ring)return;
  const offsets=ring==='unison'?[3,6]:[3.5];
  c.save();c.scale(.01,.01);
  c.strokeStyle=item.ringInk||ink(night);
  c.lineWidth=({unison:1.38,octave:1.75,selected:2.48,added:1.18,shared:1.62,held:1.85,wrong:1.8}[ring]||2.04)*100/13.5;
  if(ring==='octave')c.setLineDash([26.67,22.22]);
  for(const off of offsets){
    const shape=source.material.roles[item.role].shape;
    const d=IntervalMarks.ringPath(shape,100,off*100/13.5);
    c.stroke(new Path2D(d));
  }
  c.restore();
}
function paper(c,item,night,on){
  const {role,text,form,paint}=item;
  const shape=source.material.roles[role].shape;
  const mini=form==='passing',dot=form==='dot'||form==='small',target=form==='target';
  const sc=mini?.64:form==='dot'?.25:form==='small'?.40:target?.86:1;
  const hue=paint||(role==='home'?accent(night):role==='colour'?(night?'#92baff':'#234c97'):role==='root'?(night?'#7edbb6':'#006349'):ink(night));
  const dim=night?'#b5ad9f':'#716960';
  const line=form==='scale'&&!paint?dim:hue;
  c.save();c.scale(sc/100,sc/100);
  const path=new Path2D(IntervalMarks.path(shape,100));
  if(on){
    const glow=c.createRadialGradient(0,0,83,0,0,176);
    glow.addColorStop(0,'rgba(255,174,69,.73)');glow.addColorStop(.52,'rgba(255,157,49,.18)');glow.addColorStop(1,'rgba(255,152,40,0)');
    c.fillStyle=glow;c.fillRect(-180,-180,360,360);
  }
  if(dot){
    c.globalAlpha=on?1:role==='home'?.72:.56;
    c.fillStyle=on?'#ffbd5b':role==='home'?hue:dim;
    c.fill(path);c.restore();return;
  }
  const paper=c.createLinearGradient(-40,-90,40,110);
  paper.addColorStop(0,on?'#fffcd9':night?'#3a3836':'#fffdf8');
  paper.addColorStop(1,on?'#ffce7e':night?'#252424':'#ece5d8');
  c.fillStyle=paper;c.shadowColor=night?'#0009':'#40281844';
  c.shadowBlur=3;c.shadowOffsetY=2;c.fill(path);c.shadowColor='transparent';
  c.strokeStyle=on&&night?'#68451f':line;
  c.lineWidth=({mini:10,scale:9,passing:10,target:12,chromatic:11,visit:11}[form]||14);
  if(target){c.setLineDash([19,20]);c.lineCap='round';}
  if(form==='chromatic')c.setLineDash([17,15]);
  if(mini)c.globalAlpha=.75;
  c.stroke(path);c.globalAlpha=1;
  c.scale(100,100);
  lettering(c,text,on&&night?'#392815':line);
  c.restore();
}
function render(canvas,item,night,on){
  const c=canvas.getContext('2d'),n=canvas.width;
  c.resetTransform();c.clearRect(0,0,n,n);normalize(c,n);
  if(item.form)paper(c,item,night,on);else solid(c,n,item,night,on);
  rings(c,item,night);
}
