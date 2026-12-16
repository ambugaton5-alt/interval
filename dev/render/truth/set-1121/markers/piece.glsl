// One face. p and all screen distances below use the radius of the piece.
// The mask contains the actual letterforms in green and a blurred copy in red.
precision highp float;
uniform sampler2D u_mask;
uniform float kind, u_night, power, black, custom, pale, splitFace, aa;
uniform vec3 dye, second, lamp;
varying vec2 uv;
/*@@EDGE@@*/
/*@@NOISE@@*/
/*@@OPTICS@@*/
float glyph(vec2 d) { return texture2D(u_mask, uv+d/4.).g; }
void main(){
  vec2 p = (uv-.5)*4.;
  float sd = clayEdge(p,kind);
  float bottom = clayEdge(p-vec2(.077,-.101),kind);
  float shell = min(sd,bottom);
  float coverage = 1.-smoothstep(-aa,aa,shell);
  // Shadow on the stock. Contact and the shadow cast from the top have
  // different widths. Both stay put between the two lighting samples.
  float shade = clayEdge(p-vec2(.173,-.245),kind);
  float occlusion = .42*exp(-max(bottom,0.)*13.)+.39*(1.-smoothstep(-.42,.49,shade));
  float halo = exp(-4.2*max(shell,0.))*(.84-.14*p.y);
  float pool = power*halo*mix(.54,.76,u_night);
  vec3 shadow = mix(vec3(.074,.044,.018),vec3(.006,.008,.012),u_night);
  vec3 spill = pow(lamp,vec3(.53));
  float shadowAlpha = min(1.,occlusion+pool*(1.-occlusion));
  vec3 under = mix(shadow,spill,pool/max(shadowAlpha,.001));
  if(coverage<=0.){gl_FragColor=vec4(under,shadowAlpha);return;}
  float wall = smoothstep(-aa,aa,sd);
  float dist = max(-sd,0.);
  float shoulder = 1.-smoothstep(.0,.27,dist);
  vec2 h = vec2(.004,0.);
  vec2 g = normalize(vec2(clayEdge(p+h,kind)-clayEdge(p-h,kind),
                          clayEdge(p+h.yx,kind)-clayEdge(p-h.yx,kind))+vec2(.000001));
  float k = shoulder*(1.08-.29*shoulder)+.14*(1.-smoothstep(.0,.4,dist))*(1.-shoulder);
  vec3 N = normalize(vec3(g*k+p*.3,sqrt(max(.04,1.-k*k))));
  N = normalize(mix(N,vec3(g*.95,.28),wall));
  vec3 L = normalize(vec3(-.565,.673,1.));
  vec3 V = normalize(vec3(.057,-.153,1.));
  float side = dot(N.xy,L.xy);
  float key = clamp(.41+.59*N.z+.61*side,.32,1.28);
  float fresnel = .041+.959*pow(1.-clamp(dot(N,V),0.,1.),5.);
  vec3 r = reflect(-V,N);
  // Window by day and a smaller lamp by night.
  vec2 w = (r.xy/max(.13,r.z)-L.xy/L.z)/mix(vec2(.418,.279),vec2(.46,.353),u_night);
  float pane = 1.-smoothstep(.67,1.13,max(abs(w.x),abs(w.y)));
  float seam = smoothstep(.018,.22,abs(w.x+.42))*smoothstep(.025,.25,abs(w.y+.32));
  float gloss = pane*mix(.51,1.,seam)*(.8+.28*w.y+1.04*exp(-dot(w,w)*3.2));
  if(u_night>.5) gloss=(1.-smoothstep(.37,1.18,dot(w,w)))*(.48+.84*exp(-2.5*dot(w,w))+1.52*exp(-18.*dot(w,w)));
  gloss *= fresnel*15.*smoothstep(.07,.43,r.z)*(1.-wall)*smoothstep(.20,.61,length(p));
  float grit=mnoise(p*74.+kind)-.5;
  float patina=mnoise(p*24.+kind)-.5;
  vec3 base = mix(dye,second,splitFace*smoothstep(-aa,aa,p.x));
  vec3 film = mix(vec3(1.,.98,.96),vec3(1.,.78,.54),u_night);
  vec3 face = base*key*(1.-.52*shoulder)*(1.+.036*grit+.09*patina);
  face *= mix(1.,.46+.15*side,wall)*mix(.81,.54,u_night);
  face += mix(1.04,.46,black)*gloss*film*(1.-.96*glyph(vec2(0.)));
  face += vec3(.74,.91,1.2)*fresnel*(.094+.38*smoothstep(.6,.96,r.x))*(1.-wall);
  face += .008*wall;
  // A small controlled reflection under the lip helps black read against night stock.
  face += black*vec3(.025,.029,.036)*smoothstep(.43,.98,r.x)*(1.-wall);
  float body = noteGain(power,noteStops());
  float glyphMask=glyph(vec2(0.));
  float left=glyph(vec2(-.026,0.)), right=glyph(vec2(.026,0.));
  float up=glyph(vec2(.0,.026)), down=glyph(vec2(.0,-.026));
  float lip=smoothstep(.035,.71,max(max(left,right),max(up,down)));
  vec3 ink=mix(vec3(.006,.004,.003),mix(vec3(.91,.82,.7),vec3(.72,.67,.60),u_night),pale);
  if(black>.5){
    // Only the two openings transmit. The rim follows signed distance *inside*
    // the face, never a detached outline on the paper. Zero power closes both.
    float cut = (1.-smoothstep(.016,.051+aa*.26,abs(dist-.063)))*(1.-wall);
    float frost = exp(-abs(dist-.065)*20.)*(1.-wall);
    float warm = texture2D(u_mask,uv).r;
    vec3 gold=vec3(1.,.52,.167);
    face += body*gold*(.44*cut+.079*frost+.098*warm+.013*wall);
    ink = vec3(.425,.418,.391)+body*inlayLight(p)*vec3(1.08,.86,.57);
  }else if(custom>.5){
    face+=body*(.23*base+.034*lamp)*(.41+.59*shoulder)*(1.-wall)*(1.-.94*lip);
    if(pale>.5)ink+=body*inlayLight(p);
  }else if(power>0.){
    vec3 internalRay=refract(-V,N,1./1.51);
    float facing=clamp(dot(V,N),0.,1.);
    float thick=max(.08,.315+.159*(1.-dot(p,p))-.11*shoulder);
    vec3 flux=throughClay(kind,p,internalRay,thick,1.+.11*patina,facing,shoulder,grit);
    if(pale>.5){
      flux*=(1.-.98*lip)*mix(.40,1.,smoothstep(.28,.70,length(p)));
      ink+=body*inlayLight(p);
    }
    face+=body*flux*(1.-.74*wall);
  }
  float inner = clamp(glyphMask-up,0.,1.);
  float etch = max(up-down,0.)*(1.-glyphMask);
  face = face*(1.-.44*max(down-up,0.))+vec3(.078,.067,.049)*etch;
  vec3 top = develop(mix(face,ink*(1.-.24*inner),glyphMask),0.);
  float alpha = coverage+shadowAlpha*(1.-coverage);
  gl_FragColor=vec4(mix(under,top,coverage/max(alpha,.001)),alpha);
}
