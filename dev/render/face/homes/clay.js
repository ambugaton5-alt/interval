// Preview only. Orthographic impressions of four rounded solids in the same
// broad window light. Optical falloff and mixing are evaluated in linear RGB.
// Distance is measured from the edge, in units of one half width.
const pigments = {home:[40,93,162],root:[203,95,31],change:[30,130,87],tone:[235,220,190]}
const ease = a => Math.min(1,Math.max(0,a))
function edge(role,x,y) {
  if(role==='tone') return Math.hypot(x,y)-1
  const a=Math.abs(x), b=Math.abs(y)
  if(role==='change') {
    const u=Math.max(b,.8660254*a+.5*b), v=b>1.73205*a?a:-.5*a+.8660254*b
    return Math.hypot(Math.max(0,u-.80),Math.max(0,Math.abs(v)-.462)) +
      Math.min(0,Math.max(u-.80,Math.abs(v)-.462))-.135
  }
  const diamond=role==='root'
  const p=(diamond?Math.abs(x+y)*.7071:a)-(diamond?.757:.818)
  const q=(diamond?Math.abs(x-y)*.7071:b)-(diamond?.757:.818)
  return Math.min(Math.max(p,q),0)+Math.hypot(Math.max(p,0),Math.max(q,0))-.15
}
const cache=new Map()
function impression(role,night){
  const canvas=document.createElement('canvas')
  const size=canvas.width=canvas.height=320, g=canvas.getContext('2d'), map=g.createImageData(size,size)
  let seed=2007
  const grain=()=> ((seed=Math.imul(seed,16807)>>>0)/4294967296-.5)
  const color=pigments[role].map(n=>(n/255)**2.2)
  for(let j=0;j<size;j++) for(let i=0;i<size;i++){
    const k=(j*size+i)*4,x=i/100-1.6,y=j/100-1.6
    const noise=grain()+grain()+grain()
    const d=edge(role,x,y)+.003*Math.sin(13*x+7*y)+.0015*noise
    if(d>0) {
      // Contact, foot and shoulder. Penumbra widens with distance from paper.
      const foot=Math.max(0,1-edge(role,x-.044,y-.07)/.11)*.5
      const cast=ease(.42-edge(role,x-.102,y-.14)*2.6)
      map.data[k+3]=255*Math.min(.88,(.22*Math.exp(-13*d)+.33*ease(foot)+.33*cast)*(night?1.38:1))
      continue
    }
    const a=Math.asin(ease(1+d/.148))
    let u=(edge(role,x+.003,y)-edge(role,x-.003,y))/.006*Math.sin(a)+x*.115+noise*.024
    let v=(edge(role,x,y+.003)-edge(role,x,y-.003))/.006*Math.sin(a)+y*.115+grain()*.04
    let w=Math.cos(a)
    const length=Math.hypot(u,v,w)
    u/=length;v/=length;w/=length
    const diffuse=Math.max(0,-.39*u-.54*v+.746*w)
    const spec=Math.max(0,-.21*u-.29*v+.933*w)**34
    const rim=Math.max(0,1-w)**3
    const illum=(.135+.14*w+.994*diffuse)*(night?.85:1)
    for(let q=0;q<3;q++){
      const light=color[q]*illum+.082*spec+.056*rim
      map.data[k+q]=255*light**(1/2.2)+noise*5
    }
    map.data[k+3]=255
  }
  g.putImageData(map,0,0)
  return 'url('+canvas.toDataURL()+')'
}
export function light(night) {
  for (const role of Object.keys(pigments)){
    const id=role+night
    if(!cache.has(id)) cache.set(id,impression(role,night))
    document.documentElement.style.setProperty('--'+role+'-clay',cache.get(id))
  }
}
