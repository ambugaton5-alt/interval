window.IntervalCreateFolioLight=(mt={})=>{const{Afterlight:I,Porcelain:B,Finish:vt,Studio:E,shaders:C={}}=mt;let O=!1;const Q=()=>{if(document.getElementById("fo-defs"))return;if(!document.body){requestAnimationFrame(Q);return}const t=document.createElementNS("http://www.w3.org/2000/svg","svg");t.id="fo-defs",t.setAttribute("aria-hidden","true"),t.setAttribute("style","position:absolute;width:0;height:0;overflow:hidden;pointer-events:none");const o=(e,n)=>'<linearGradient id="'+e+'" x1=".18" y1="0" x2=".82" y2="1">'+n.map(([r,l])=>'<stop offset="'+r+'" stop-color="'+l+'"/>').join("")+"</linearGradient>";t.innerHTML="<defs>"+o("fo-n-face",[[0,"#CEC8BD"],[.5,"#C4BEB3"],[1,"#B8B2A7"]])+o("fo-n-edge",[[0,"#D4CCC0"],[.3,"#8F897E"],[.55,"#1E1D1B"],[1,"#0C0C0B"]])+o("fo-d-edge",[[0,"#FFFEFA"],[.45,"#F4F0E8"],[1,"#B9B2A6"]])+'<mask id="fo-grain" maskContentUnits="objectBoundingBox"><image href="paper/folio/card-grain.webp" x="-.1" y="-.1" width="1.2" height="1.2" preserveAspectRatio="none"/></mask></defs>',document.body.appendChild(t)};Q();const _t="attribute vec2 a_pos; attribute vec4 a_c; attribute vec4 a_h; uniform vec2 u_wh; varying vec2 v_p; varying vec4 v_c; varying vec4 v_h; void main(){ v_p = a_pos; v_c = a_c; v_h = a_h; gl_Position = vec4(a_pos / u_wh * 2.0 - 1.0, 0.0, 1.0); }",J=`float clayEdge(vec2 p,float kind){
  if(kind==1. || kind>2.5)return length(p)-1.;
  vec2 a=abs(p);
  if(kind==1.25){
    // Rounded regular hexagon, flat on top. Keep the flats long even at 20 px.
    float r=.305;
    float apothem=.902;
    vec2 side=vec2(-.8660254,.5);
    a.x*=.911;
    a-=2.*min(dot(side,a),0.)*side;
    float h=apothem-r;
    a-=vec2(clamp(a.x,-.57735027*h,.57735027*h),h);
    return length(a)*sign(a.y)-r;
  }
  bool root=kind==2.;
  float outer=.918;
  float r=.477;
  if(root){
    // Round the four points before easing the sides. Limit the vertical
    // reach independently so the tips clear notes on the next string.
    outer=.875;
    r=.376;
    float tip=1.41421356*(outer-r)+r;
    vec2 v=p*tip/vec2(1.115,1.);
    a=abs(vec2(v.x+v.y,v.x-v.y)*.70710678);
  }
  vec2 b=a-vec2(outer-r);
  float sd=length(max(b,0.))+min(max(b.x,b.y),0.)-r;
  // A small amount of continuous curvature on the square's four flanks.
  if(!root)sd=mix(sd,length(p)-outer,.24);
  return sd;
}
float sdShape(vec2 q,float t,float s){return clayEdge(q/(13.*s),t>9.?t-10.:t)*13.*s;}`,tt=`vec3 afterlightDisplay(vec3 light,float night){
  vec3 c=max(light,vec3(0.))*exp2(mix(.06,-.09,night));
  c*=1.034*(c+.014)/(c+.024);
  const float knee=.51;
  vec3 high=max(c-knee,vec3(0.));
  vec3 channels=min(c,vec3(knee))+high*inversesqrt(1.+high*high/((1.-knee)*(1.-knee)));
  float peak=max(max(c.r,c.g),max(.0001,c.b));
  float over=max(0.,peak-knee);
  float white=min(peak,knee)+over*inversesqrt(1.+over*over/((1.-knee)*(1.-knee)));
  vec3 positive=mix(c*white/peak,channels,.32+.59*smoothstep(1.1,5.9,peak));
  return pow(positive,vec3(1./2.2));
}`,et="vec2 pupil(int i){return vec2(i<2?-.1:.1,i==0||i==2?-.1:.1);}",xt=`precision highp ~0;
~m ~1 v_p;~m ~e v_c;~m ~e v_h;
~4 ~0 u_mode;~4 ~1 u_ko;~4 ~e u_lp;
${C.edge||""}
${J}
${et}
void main(){
~1 q=v_p-v_c.xy;
~0 al=fract(v_h.x)*2.0;
~0 h=floor(v_h.x)/16.0;
if(u_mode<-.5){
~0 radius=13.*v_c.w;
~0 foot=max(0.,h-.31*radius);
~e vis;
for(int i=0;i<4;i++){
~1 ray=(u_lp.xy-v_p)/u_lp.z+pupil(i);
~0 t=~7(-dot(q,ray)/max(.00001,dot(ray,ray)),foot,h);
~0 d=min(~a(q+ray*foot,v_c.z,v_c.w),~a(q+ray*t,v_c.z,v_c.w));
d=min(d,~a(q+ray*h,v_c.z,v_c.w));
d=min(d,~a(q+ray*(h+.10*radius),v_c.z,v_c.w)+.14*radius);
~0 w=.42+.082*t;
vis[i]=1.-al*(1.-~3(-w,w,d));
}
~c=vis;
~6;
}
if(u_mode<0.5){
~1 ko=u_ko;~0 w=0.32+h*0.36;
if(u_lp.w>0.0){h*=1.42;ko=(u_lp.xy-v_c.xy)/u_lp.z;w=0.40+1.65*h*u_lp.w/u_lp.z;}
${C.cast||""}
~0 occ=(1.0-~3(-w,w,~a(q+ko*h,v_c.z,v_c.w)))*al;
~c=~e(~2(1.0-occ),1.0);
}else{
~0 d=~a(q,v_c.z,v_c.w)+(1.0-al)*16.0;
~0 gap=max(0.,d)/max(.1,v_c.w);
~0 lift=max(-.6,h-3.68*v_c.w);
~0 nearPaper=exp(-.235*gap-.19*lift)*al;
~c=~e(~7((d+8.)/32.,0.,1.),1.-nearPaper*v_h.yzw);
}
}`,gt="attribute vec2 a_pos; attribute vec4 a_c; attribute vec4 a_r; attribute vec4 a_f; attribute vec4 a_k; attribute vec4 a_i; attribute vec4 a_g; attribute vec4 a_h; uniform vec2 u_res; uniform float u_dpr; varying vec4 v_c; varying vec4 v_r; varying vec4 v_f; varying vec4 v_k; varying vec4 v_i; varying vec4 v_g; varying vec4 v_h; void main(){ v_c = a_c; v_r = a_r; v_f = a_f; v_k = a_k; v_i = a_i; v_g = a_g; v_h = a_h; gl_Position = vec4(a_pos * u_dpr / u_res * 2.0 - 1.0, 0.0, 1.0); }",it=`${et}
~4 ~e u_study;
~4 ~2 u_source;
~4 ~1 u_aim;
~0 study(~1 p,~0 height){
~1 d=p+(p-u_source.xy)*height/max(1.,u_source.z-height)-u_study.xy;
~1 q=~1(dot(d,u_aim),dot(d,~1(-u_aim.y,u_aim.x)))/u_study.zw;
~0 rho=~f(q);
~6 .64*(1.-~3(.38,1.52,rho))+.36*exp(-.82*rho*rho);
}
~0 irradiance(~2 v){
~0 d2=dot(v,v);
~6 .25*1.52*1.52*u_source.z*u_source.z*v.z*inversesqrt(d2)/d2;
}`;function at([t,o,e,n]){const r=Math.max(410,3.2*Math.max(e,n));return[t-.4*r,o+.6*r,r]}function ot(t,o,e){const n=o.u;"u_study"in n||(n.u_study=t.getUniformLocation(o.p,"u_study"),n.u_source=t.getUniformLocation(o.p,"u_source"),n.u_aim=t.getUniformLocation(o.p,"u_aim")),t.uniform4fv(n.u_study,e.study?e.study.slice(0,4):[0,0,0,0]),e.study&&(t.uniform3fv(n.u_source,at(e.study)),t.uniform2fv(n.u_aim,e.study.slice(4)),e.studyWindow&&("reveal"in n||(n.reveal=t.getUniformLocation(o.p,"u_reveal")),t.uniform4fv(n.reveal,e.studyWindow)))}const yt=`precision highp ~0;
~m ~e v_c;~m ~e v_r;~m ~e v_f;~m ~e v_k;~m ~e v_i;~m ~e v_g;~m ~e v_h;
~4 ~1 ~q;~4 ~1 u_size;~4 ~0 ~g;~4 ~0 ~b;~4 ~0 ~5;~4 ~e u_vp;
~4 ~j ~i;
~4 ~e u_L[6];~4 ~2 u_LC[6];~4 ~0 u_nL;
~4 ~1 u_emit[6];
${J}
${tt}
const ~2 afterWeights=~2(.213,.715,.072);
~2 extinction(~0 kind){
if(kind==0.)~6 ~2(2.13,6.75,9.21);
if(kind==2.)~6 ~2(8.85,3.63,5.03);
if(kind==1.)~6 ~2(0.76,2.24,5.26);
if(kind==1.25)~6 ~2(9.37,6.02,2.89);
~6 ~2(0.);
}
~0 noteStops(){~6 2.25+0.2*~5;}
~2 throughClay(~0 kind,~1 pos,~2 ray,~0 thickness,
~0 cosine,~0 rim){
bool ivory=kind==1.;
~1 q=pos+ray.xy*thickness/max(.36,-ray.z)-~1(-.04,.085);
~0 rr=dot(q,q);
~0 radial=dot(pos,pos);
~2 dye=extinction(kind);
~2 unscattered=exp(-dye*thickness/max(.36,-ray.z));
~2 scattered=exp(-dye*(.31+.068*radial));
~0 footprint=(1.-~3(.13,1.04,rr));
~0 disk=footprint*(.48+2.87*exp(-6.2*rr));
~0 wrap=(.81+.14*cosine)*(1.-.80*rim);
~2 source=ivory?~2(1.68,.86,.31):~2(.60,.62,.68);
~2 light=(unscattered*disk+scattered*.51*exp(-1.96*radial))*source*wrap;
~0 roll=~3(.09,.67,rim)*(1.-~3(.68,1.,rim));
light*=mix(~2(1.),exp(-dye*.12),~3(.18,.96,radial));
light+=exp(-dye*.33)*(.059*roll+.013*rim);
~6 light*(.18+.82*cosine);
}
~0 noteGain(~0 intensity,~0 power){
~6 exp2(power)*intensity*1.68/(1.+.68*intensity);
}
${C.optics||""}
${it}
~2 pageLight(~1 q){
if(~5>0.5){~0 t=~f((q-u_vp.zw*~1(0.24,0.16))/u_vp.zw/~1(1.15,0.75));
~2 a=~2(255.,248.,236.)/255.,b=~2(241.,232.,218.)/255.,c=~2(185.,177.,164.)/255.,d=~2(124.,118.,109.)/255.,e=~2(95.,91.,85.)/255.;
~6 t<.22?mix(a,b,t/.22):t<.5?mix(b,c,(t-.22)/.28):t<.78?mix(c,d,(t-.5)/.28):mix(d,e,min((t-.78)/.22,1.));}
~1 d=~1(0.62932,0.777146);
~6 mix(~2(1.0),~2(0.93725,0.92549,0.90588),~7((dot(q-u_vp.zw*0.5,d)/dot(u_vp.zw,d)+ 0.5-0.18)/0.82,0.0,1.0));
}
~0 ringAt(~e g,~0 d,~0 t){
if(g.x<=0.0)~6 0.0;
~0 aa=0.5/~g,c=1.0-~3(g.y*0.5-aa,g.y*0.5+aa,abs(d-g.x));
~0 dash=floor(g.z/4096.0)/16.0,gap=mod(g.z,4096.0)/16.0;
if(dash>0.0){
~0 tot=max(dash+gap,0.5);
~0 nD=max(4.0,floor(6.2831853*g.x/tot+0.5));
~0 per=6.2831853*g.x/nD,dS=dash*per/tot;
~0 s=mod(t*g.x,per);
c*=~3(-aa,aa,s)*(1.0-~3(dS-aa,dS+aa,s));
}
~6 c;
}
~2 inkOf(~0 w){~6 floor(~2(w/65536.0,mod(w/256.0,256.0),mod(w,256.0)))/255.0;}
~2 reflected(~e source,~1 normal){
if(source.x>=0.0)~6 ~2(0.0);
~0 f=max(0.0,dot(normal,source.yz));
~2 dye=inkOf(source.w);
~6 mix(~2(dot(dye,~2(.213,.715,.072))),dye,.38)*(-source.x*f*f);
}
~0 clearance(~e tile,~1 pos,~0 z,~1 ray,~0 pixel){
if(tile.z>=0.)~6 1.;
~0 r=-tile.z,code=floor(tile.w+.5);
~0 h=mod(code,128.)/32.-.25-z;
if(h+.45*r<=0.)~6 1.;
~1 d=tile.xy-pos;
~0 k=mod(floor(code/128.),4.);
~0 kind=k==0.?1.:k==1.?2.:k==2.?0.:1.25;
~0 t=~7(dot(d,ray)/max(.001,dot(ray,ray)),max(0.,h),max(0.,h+.4*r));
~0 gap=clayEdge((d-ray*t)/r,kind)*r+max(0.,t-h-.31*r);
~0 w=pixel+.08*t;
~6 mix(1.,~3(-w,w,gap),~3(.0,.1*r,h+.43*r));
}
void main(){
~1 p=~h.xy/~g;
~0 sc=max(v_r.z,0.05),s=v_c.w;
~0 matId=floor(v_i.w+.0001);
~1 q=(p-v_c.xy)*~b;
~0 sdp=~a(q,v_c.z,s)/~b,hs=v_f.w,aa=0.5/~g;
~1 wOff=~1(.01,-.055)*(13.*s/~b);
~0 sdb=~a(q-wOff*~b,v_c.z,s)/~b;
~0 acTop=~7(1.0 -(sdp-hs)*~g,0.0,1.0);
~0 acBase=~7(1.0 -(sdb-hs)*~g,0.0,1.0);
~0 ac=max(acTop,acBase);
~0 ~s=~7(acBase-acTop,0.0,1.0);
~1 dp=(p-v_c.xy)/sc;~0 th=atan(dp.y,dp.x)+ 3.14159265;
~0 m0=13.0*(s/sc)/~b,dRing=m0+sdp/sc;
~0 r1=v_g.z<0.?0.:ringAt(v_g,dRing,th),r2=v_h.z<0.?0.:ringAt(v_h,dRing,th),rg=max(r1,r2)*(1.0-ac);
~0 a=max(ac,rg)*v_r.w;
if(a<0.003)discard;
~1 pS=v_r.xy +(p-v_c.xy)/sc;
~1 uv=pS*~g/~q;
~1 pg=u_vp.xy+~1(p.x,u_size.y-p.y);
~2 L=~8(~2(-0.48,0.56,0.67));
if(~5>0.5){if(u_vp.z>0.5){~2 d=~2(u_vp.z*0.24-pg.x,pg.y-u_vp.w*0.16,150.0);L=~8(d);}else L=~8(~2(-0.55,0.68,0.22));}
~0 inFace=~7(0.5 -(sdp+0.45)*~g,0.0,1.0)*(1.0-~s);
~0 lab=~9(~i,uv).b*inFace;
~1 ld=~8(u_study.z>0.?u_source.xy-p:L.xy);
~1 maskStep=~1(1.0)/~q;
~1 sL=ld*0.85*maskStep;
~1 sT=~1(-ld.y,ld.x)*0.75*maskStep;
~0 mUp=~9(~i,uv+sL).b*inFace;
~0 mDn=~9(~i,uv-sL).b*inFace;
~0 mL=~9(~i,uv+sT).b*inFace;
~0 mR=~9(~i,uv-sT).b*inFace;
~0 labInSh=~7(lab-mUp,0.0,1.0);
~0 labSeam=~7(max(max(mUp,mDn),max(mL,mR))-lab,0.,1.);
~0 e=0.35*~b;
~1 g=~1(~a(q+~1(e,0.0),v_c.z,s)- ~a(q-~1(e,0.0),v_c.z,s),~a(q+~1(0.0,e),v_c.z,s)- ~a(q-~1(0.0,e),v_c.z,s));
g/=max(~f(g),1e-4);
~0 radius=13.*s/~b,pxSize=1./(radius*~g);
~1 pos=q/(13.*s);
~0 inset=-sdp/radius;
~0 lip=1.-~3(.02,.27,inset);
~0 roll=1.-~3(0.,.59,inset);
~0 z=.365+.094*(1.-dot(pos,pos))-.052*roll*roll;
~0 slope=.24*roll+1.85*(1.-~3(.0,.134,inset));
~2 normal=~8(~2(.188*pos+g*slope,1.));
~2 rd=~8(~2(-.036,.296,-1.));
~0 view=~7(dot(normal,-rd),0.,1.);
~2 r=reflect(rd,normal);
~1 xy=pos*~1(1.,-1.);
~0 fresnel=.041+.959*pow(1.-view,5.);
bool glazed=v_c.z>9.;
~0 kind=glazed?v_c.z-10.:v_c.z;
bool bisque=matId==5.,black=matId==7.,pearl=matId==8.,custom=matId>=9.,split=matId==10.,ivory=matId==6.&&kind==1.;
~1 room=(u_vp.z>.5?pg/u_vp.zw:pg/u_size)-.5;
~0 power=noteGain(glazed?v_i.r:max(0.,v_i.w-matId)*8.,noteStops());
~0 top=1.-~s;
~2 ~d=v_f.rgb;
if(split){
~0 axis=v_k.w>1.5?-pos.y:pos.x*v_k.w;
~d=mix(v_f.rgb,v_k.rgb,~3(-.57*pxSize,.57*pxSize,axis));
}
~2 base,~n=~2(0.);
${C.face||""}
{
~2 albedo=custom?~2(.53):pearl?mix(~2(.664,.637,.584),~2(.079,.093,.104),~5):
ivory?~2(.88,.72,.56):black?~2(.0044,.0035,.0032):kind==0.?~2(.38,.029,.011):
kind==2.?~2(.011,.089,.025):~2(.009,.036,.193);
~2 panel=mix(~2(-.74,.83,1.),~2(-.95,.71,1.),~5);
~2 light=mix(~2(1.,.99,.99),~2(1.,.875,.742),~5);
~1 uv=(r.xy/max(.1,r.z)-panel.xy+room*~1(.07,-.07))/mix(~1(.46,.32),~1(.31,.263),~5);
~0 w=~7(pxSize*4.,.12,.95);
~0 softbox=(1.-~3(1.-w,1.+w,mix(max(abs(uv.x),abs(uv.y)),~f(uv),~5)))*~3(.1,.51,r.z);
~0 ndl=max(0.,dot(normal,~8(panel)));
base=albedo*light*mix(.37+.66*ndl,.19+.55*ndl,~5)*(1.-.43*lip);
base+=light*(.007+.88*softbox)+~2(.052,.057,.068)*pow(max(0.,dot(r,~8(~2(.73,-.42,.51)))),18.);
base*=1.-.57*~s;
if(u_study.z<=0.)~n=(reflected(v_g,g)+reflected(v_h,g))*.019*roll;
for(int j=0;j<6;j++){
if(~0(j)>=u_nL)break;
~e lamp=u_L[j];
if(distance(lamp.xy,v_c.xy)<1.)continue;
~0 size=max(.1,u_emit[j].x);
~1 v=(lamp.xy-p)/size;
~0 facing=max(0.,dot(g,~8(v)));
~0 gap=max(.08,clayEdge(v,u_emit[j].y)+.11);
~0 dz=(lamp.w/~b-v_i.b-z*radius)/size+.32;
~n+=u_LC[j]*noteGain(lamp.z,noteStops())*facing*facing*.079*lip/(.52+gap*gap+dz*dz);
}
}
if(ivory && u_study.z<=0.){
~0 side=max(0.,dot(normal.xy,~1(.8,-.6)));
base*=~2(1.10,1.11,1.14)*(1.-.43*side);
base+=~2(.15,.18,.22)*side*side*top;
}
bool chroma=matId==6. && !ivory;
~0 crown=~3(.09,.43,inset);
~0 satin=chroma?crown:black?.46*crown:0.;
~0 etch=~3(.15,.37,inset)+max(lab,labSeam);
if(!custom)base*=1.-~7(etch,0.,1.)*~3(.12,.54,dot(base,afterWeights))*(ivory||pearl?.07:.87);
if(~5>.5 && matId==6. &&(kind==0. || kind==2.)){
~2 stock=kind==0.?~2(.68,.089,.045):~2(.038,.293,.148);
~0 wrap=.72+.49*dot(normal,~8(~2(-.95,.71,1.)));
base=mix(base,stock*wrap*(1.-.52*lip),.7*top*(1.-~3(.13,.5,dot(base,afterWeights))));
}
if(chroma && ~5>.5){
base*=1.-(kind==2.?.28:.19)*crown;
~0 turn=~3(.019,.072,inset)*(1.-~3(.102,.209,inset));
~0 wrap=.84+dot(g,~1(.048,-.16));
base+=turn*wrap*top*(.19+v_f.rgb)*(kind==2.?.40:.2);
}
~0 bodyY=dot(base,afterWeights);
bool ruled=pearl&&v_k.w>.5;
if(custom){
~0 glare=~3(mix(.52,.34,~5),mix(.77,.64,~5),bodyY);
base=mix(base*~7(~d*1.25,~2(.022),~2(1.2)),base,glare);
}else if(pearl){
~0 shine=~3(mix(.58,.22,~5),mix(.85,.57,~5),bodyY);
~2 tint=v_k.rgb/max(.03,max(v_k.r,max(v_k.g,v_k.b)));
~2 dye=ruled?mix(~2(1.),tint,mix(.37,.53,~5)):~2(1.-.67*~5);
base*=mix(dye,~2(1.),shine);
}
if(bisque){
~0 wrap=.74+.35*dot(normal,~8(~2(-.74,.83,1.)));
base=~2(.296,.132,.057)*wrap*(1.-.44*lip)*(1.-.58*~s);
~n*=.25;
}
~2 letter=ivory?~2(.018,.012,.009):black?~2(.694,.625,.511):~2(.82,.67,.47);
letter*=mix(~2(.85,.81,.76),~2(.69,.56,.43),~5);
if(!ivory && !black && !custom && !pearl)
letter=mix(~2(.88,.80,.68),~2(.98,.88,.79),~5);
bool dark=ivory ||(pearl && ~5<.5);
if(pearl){
letter=mix(~2(.012,.014,.018),~2(.42,.375,.305),~5);
}else if(custom){
dark=dot(~d,afterWeights)>=mix(.29,.57,~5);
letter=dark?~2(.015,.011,.009):~2(.94,.85,.73);
}
~0 cut=~7(lab+.38*lab*(1.-lab)+mix(.19,.28,~5)*labSeam,0.,1.);
~0 groove=~7(mDn-mUp,0.,1.)*(1.-lab);
~0 glint=~7(mUp-mDn,0.,1.)*(1.-lab);
~2 substrate=base*(1.-.61*groove-.22*labSeam)+~2(.165,.146,.123)*glint;
~0 tooth=~7(mUp-mDn,-1.,1.);
substrate+=~2(.29,.25,.21)*max(tooth,0.)*(1.-lab)*mix(.78,.39,~5);
if(u_study.z>0.){
~0 height=z*radius+v_i.b;
~2 v=u_source-~2(p,height);
~0 body=0.,coat=0.;
for(int i=0;i<4;i++){
~2 ray=v+~2(u_source.z*pupil(i),0.);
~2 l=~8(ray);
~0 energy=irradiance(ray)*max(0.,dot(normal,l));
~1 slopeToLight=ray.xy/ray.z;
energy*=min(clearance(v_g,pos,height/radius,slopeToLight,pxSize),
clearance(v_h,pos,height/radius,slopeToLight,pxSize));
body+=energy;
~0 nh=max(0.,dot(normal,~8(l-rd)));
~0 den=1.-.967*nh*nh;
coat+=energy*.033/(den*den);
}
~2 key=~2(1.045,1.,.916)*study(p,height);
~2 fill=~2(.56,.58,.61);
substrate=substrate*(fill+.64*body*key*(1.-satin*mix(.27,.48,~5)))
+key*top*coat*fresnel*(bisque?.014:.125)*(1.-max(lab,labSeam))*(1.-.92*satin);
letter*=fill+.12+.49*body*key;
}
~2 incident=substrate+~n;
~2 engraving=letter*(1.-.18*labInSh);
engraving*=1.-.16*labInSh/(1.+power);
engraving+=~2(.065,.057,.048)*max(-tooth,0.)/(1.+power);
~0 slit=0.;
~2 filament=~2(0.);
if(power>0.){
~2 lamp=custom?.14+.86*v_f.rgb/max(.025,max(v_f.r,max(v_f.g,v_f.b))):v_f.rgb;
~0 w=max(.022,.91*pxSize);
~0 gap=abs(inset-max(.113,1.63*pxSize));
slit=~7((w-gap)/pxSize+.5,0.,1.)*top;
~0 drive=power/(power+.66);
~0 halo=exp(-gap*20.);
~0 spread=exp(-gap*9.);
~2 source=lamp*power;
~2 hot=(lamp+.062)*power*(1.-fresnel);
filament=hot*(1.21-.32*min(1.,gap/w))+incident*(1.-.88*drive);
~1 stepUV=maskStep*max(1.3,.081/(pxSize*sc));
~1 dx=stepUV*~1(.924,.383),dy=stepUV*~1(-.383,.924);
~0 blur=.25*(~9(~i,uv+dx).b+~9(~i,uv-dx).b+
~9(~i,uv+dy).b+~9(~i,uv-dy).b);
~0 shoulder=top*~3(.10,.24,inset);
~0 edge=(.25*(mUp+mDn+mL+mR)+.49*blur)*shoulder;
~0 seam=labSeam*shoulder;
if(dark){
incident*=1.-.76*drive*exp(-140.*gap*gap);
incident+=source*(.84*seam+.24*edge+.078*shoulder);
cut=mix(cut,lab+.3*lab*(1.-lab),drive);
}else{
engraving=engraving*(1.-.67*drive)+hot*(1.12-.19*labInSh);
incident+=source*(.13*seam+.054*edge)*(1.-.4*satin);
}
if(black)incident+=source*.062*top*exp(-2.8*inset)*(1.-labSeam);
if(matId==6.){
~2 ray=refract(rd,normal,1./1.51)*~2(1.,-1.,1.);
~2 flux=throughClay(kind,xy,ray,max(.03,z),view,lip);
incident+=power*flux*(ivory?.24:.062-.038*satin)*(1.-fresnel)*top*(1.-.82*labSeam);
}
incident+=source*((.10*halo+.014*spread)*top+.044*~s);
if(bisque){
slit=0.;
incident=substrate+~n+source*.019*top;
engraving=letter*(1.+drive);
}
}
if(chroma)incident*=1.-.98*(1.-~3(.009,.075,inset));
~2 exposed=~z(incident,~5);
if(slit>0.)exposed=mix(exposed,~z(filament,~5),slit*power/(power+.09));
~2 cTok=mix(exposed,~z(engraving,~5),cut);
~2 pl=u_vp.z>.5?max(pageLight(pg),~2(.82,.79,.76)):~2(1.);
~2 rc=r2>r1?inkOf(v_h.w):inkOf(v_g.w);
~2 cR=rc*pl;
~c=~e(mix(cTok,cR,rg/max(a/max(v_r.w,1e-3),1e-3)),a);
}`,N=t=>t.map(o=>Math.pow(o/255,2.2)),nt={"196,190,179":[238,234,225],"142,136,126":[238,234,225],"228,94,66":[228,76,46],"240,105,74":[228,76,46],"94,142,226":[64,126,224],"134,169,236":[64,126,224],"36,34,31":[46,43,39],"46,43,39":[46,43,39],"44,41,37":[52,48,43],"50,36,32":[66,44,38],"223,176,74":[232,174,56],"240,181,68":[232,174,56],"125,187,132":[88,154,98]},P=t=>.2126*t[0]+.7152*t[1]+.0722*t[2],bt={home:0,root:2,tone:1,colour:1.25},W={id:8,lamp:[.32,.63,1],dye:[.022,.019,.014]},U={...W,band:!0,dye:[.063,.057,.047]},rt={id:7,lamp:[1,.318,.069],dye:[.184,.18,.177]},j={id:5,lamp:[1,.62,.3],dye:[.106,.143,.164]},st=Object.fromEntries(Object.entries({0:[1,.177,.053],1:[1,.62,.327],2:[.125,.935,.56],1.25:[.163,.365,1]}).map(([t,o])=>[t,{id:6,lamp:o,dye:t==="1"?[.015,.034,.054]:o.map(e=>.175-.144*e)}]));function ct(t){const o=N(t.fill),e=Math.max(...o,.025);return{id:t.splitInk?10:9,lamp:o.map(n=>.14+.86*n/e),dye:o.map(n=>.16-.141*n/e)}}function H(t,o){return!t.el||!t.fill||!(t.glass||t.splitInk)||t.type>2||t.el.matches(".k-target,.m-was")?null:V(t,o)}const wt=[new WeakMap,new WeakMap];function kt(t,o){const e=wt[o?1:0];return e.has(t)||e.set(t,t.fill?V(t,o):W),e.get(t)}function V(t,o){const e=t.el;if(t.splitInk)return ct(t);if(e.matches(".fw-visit"))return j;if(e.matches('.fb-ghost-under-triad,html[data-fb-ghost="1"] :is(.is-mini,.k-ghost)'))return{...U,edge:t.skc||t.ink};const n=window.IntervalMarks?.roleOf(e.__n);return!n||n==="rest"?W:e.matches(".is-dim,.k-ghost,.is-bx.t-pn:not(.k-tonic)")?{...U,edge:t.skc||t.ink}:n==="scale"||n==="passing"||n==="other"?e.matches(".p-b,.is-mini.s-sq")?U:W:n!=="home"&&e.matches('.is-bx,[class*="t-dg"],[style*="--n1:"],[style*="--n2:"]')?ct(t):e.matches(".p-b,.t-a,.t-pn,.k-chromatic,.is-mini.s-sq")?U:n==="tone"&&!o?rt:bt[n]===t.type?st[t.type]:U}const zt=(t,o)=>{const e=[];try{for(const n of o.el.querySelectorAll(".udf-n-ring > *")){const r=getComputedStyle(n);if(r.display==="none"||r.visibility==="hidden"||r.stroke==="none"||parseFloat(r.strokeOpacity||"1")<.05)continue;const l=t.xf(n);if(!l)continue;const c=Math.hypot(l.a,l.b),s=(r.strokeDasharray||"none").split(/[ ,]+/).map(parseFloat).filter(g=>g>=0),h=(r.stroke.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/)||[0,0,0,0]).slice(1,4).map(g=>Math.round(+g)),x=g=>Math.min(4095,Math.round(g*16)),S=+n.getAttribute("r")||+n.getAttribute("data-r")||0;e.push([S*c,(parseFloat(r.strokeWidth)||1)*c,s.length>=2?x(s[0]*c)*4096+x(s[1]*c):0,h[0]*65536+h[1]*256+h[2]])}}catch{}return e};function Mt(t,o,e){const n=new Map;t.forEach((l,c)=>{const s=l.el?.__n;s&&l.glass&&l.fill&&!l.el.classList.contains("m-was")&&n.set(s.f*32+s.s,c)});const r=[0,0,0,0];return(l,c,s,h)=>{const x=l.el?.__n;return x?[-1,1].map(S=>{const g=n.get(x.f*32+x.s+S),a=t[g];if(!a)return r;const d=10*g,_=(o?o[d]:a.x)-c,v=s-(o?o[d+1]:a.y),k=Math.hypot(_,v);if(k<1)return r;if(e&&o){const m=l.M*h,y=a.type===1?0:a.type===2?1:a.type===0?2:3,p=o[d+4]/13-.31*o[d+3];return[_/m,v/m,-o[d+3]*e/m,y*128+Math.max(0,Math.min(127,8+Math.round(32*p*e/m)))]}const z=Math.max(0,k-l.M*h-a.M),F=Math.max(0,1-z/(1.6*a.M))**2*(o?o[d+5]:1),[f,i,b]=a.fill;return[-F,_/k,v/k,Math.round(f)*65536+Math.round(i)*256+Math.round(b)]}):[r,r]}}window.IntervalFolioLit={studyLight:ot,frameStudy(t,o){let e=null;const n=t.host.__udf?.scene,r=n?.study&&(n.activeString!=null?"lane":n.study);if(r&&!n.question&&!t.jam&&!t.host.closest('[data-study-light="off"]')&&!matchMedia("(forced-colors:active), (prefers-contrast:more)").matches){const l=[["lane",".udf-lane.is-active",1.55,22],["grip",'.udf-hull:is([class*=" t-bxf-"],.t-sel,.t-chord) .udf-hull-a',1.63,46],["pitch",".udf-n.r-unison .udf-n-ring > *",1.46,55,!0],["route",".udf-link.k-route:not(.is-dim) .udf-link-b,.udf-n.r-held .udf-n-ring > *",1.6,64],["hand",".udf-region:is(.t-cur,.t-sel,.t-focus,.t-win-cur,.t-win-focus)",1.55,44],["voicing",".udf-n:not(.m-was) .udf-n-shape",1.6,49]];for(const[c,s,h,x,S]of l){if(r!==c)continue;const g=[];let a;for(const m of t.svg.querySelectorAll(s))if(o.has(m)||c==="voicing"&&t.marks.some(y=>y.shapeEl===m&&y.glass)){const y=m.closest(".udf-n");let p;if(y?.__xy){const M=a||=y.parentNode.getScreenCTM();if(!M)continue;const u=new DOMPoint(y.__xy.x,y.__xy.y).matrixTransform(M),w=m.getBBox();p=new DOMRect(u.x+w.x*M.a,u.y+w.y*M.d,w.width*M.a,w.height*M.d)}else p=m.getBoundingClientRect();(p.width||p.height)&&g.push(p)}if(!g.length)continue;const d=t.area.getBoundingClientRect();let _=1,v=0;if(S&&g.length>1){const m=g[0];let y=0;for(const p of g){const M=p.left-m.left+(p.width-m.width)*.5,u=m.top-p.top+(m.height-p.height)*.5,w=Math.hypot(M,u);w>y&&(y=w,_=M/w,v=u/w)}}let k=1/0,z=1/0,F=-1/0,f=-1/0;for(const m of g)for(const y of[m.left-d.left,m.right-d.left])for(const p of[t.H+d.top-m.top,t.H+d.top-m.bottom]){const M=_*y+v*p,u=_*p-v*y;k=Math.min(k,M),F=Math.max(F,M),z=Math.min(z,u),f=Math.max(f,u)}const i=(k+F)*.5,b=(z+f)*.5;e=[_*i-v*b,v*i+_*b,(F-k)*h*.5+x,(f-z)*h*.5+x,_,v];break}}String(t.study)!==String(e)&&(t.study=e,t.cvSig="",t.valid=null,t.host.toggleAttribute("data-study",!!e))},VS:_t,FS:xt,cardsInit(t,o){if(O=!1,B?.enabled)try{const e=this.cardsProg(t,o,E.prefix(t));return O=!0,e}catch(e){console.warn("[interval lit] porcelain unavailable:",e.message)}try{return this.cardsProg(t,o)}catch(e){return console.warn("[interval lit] lit cards off:",e&&e.message),null}},cardsProg(t,o,e=""){const n=t.createProgram();if(t.attachShader(n,o(t.VERTEX_SHADER,gt)),t.attachShader(n,o(t.FRAGMENT_SHADER,e+yt)),["a_pos","a_c","a_r","a_f","a_k","a_i","a_g","a_h"].forEach((l,c)=>t.bindAttribLocation(n,c,l)),t.linkProgram(n),!t.getProgramParameter(n,t.LINK_STATUS))throw new Error(t.getProgramInfoLog(n)||"link");const r={};return["u_res","u_size","u_dpr","u_unit","u_night","u_vp","u_mask","u_L","u_LC","u_nL"].forEach(l=>{r[l]=t.getUniformLocation(n,l)}),r.emit=t.getUniformLocation(n,"u_emit[0]"),{p:n,u:r,buf:t.createBuffer()}},cards(t,o,e,n,r,l,c){const s=o.cards,h=(e.marks||[]).filter(i=>i.type<=2),x=e.livePrev,S=(c||[]).filter(i=>i.I>.01).slice(0,6);let g;const a=[],d=[];e.unified=e.svg.matches(".udf-neck"),e.cv||(e.cv=document.createElement("canvas"),e.cv.className="ivl-over fo-cards",e.cv.setAttribute("aria-hidden","true"),e.over.before(e.cv),e.cvx=e.cv.getContext("2d"));for(const i of["left","top","width","height"])e.cv.style[i]!==e.glass.style[i]&&(e.cv.style[i]=e.glass.style[i]);(e.cv.width!==e.cw||e.cv.height!==e.ch)&&(e.cv.width=e.cw,e.cv.height=e.ch,e.cvSig="");const _=S.map(i=>Math.round(i.k.x)+","+Math.round(i.k.y)+","+Math.round(i.I*40)).join(";"),v=[e.geoSig,e.study,e.night?"n":"d",e.vp?e.vp.join(","):"",e.W,e.H,_,e.unified&&e.litSig,x?Array.prototype.join.call(x,","):""].join("|");if(v===e.cvSig&&(!e.clay||e.clayMarks===e.marks)){for(const i of h)(i.glass||e.clayDrawn?.has(i))&&i.fill&&i.el&&!i.el.classList.contains("fo-lit")&&i.el.classList.add("fo-lit");return e.clayDrawn}const k=e.clay&&new Set,z=[],F=new Set;h.forEach((i,b)=>{if(!i.glass&&!e.clay?.selected.has(i)||!i.fill)return;if(!e.clay&&e.sheetInk&&!g&&(g=Mt(h,x,e.study&&e.mMed)),i.fo===void 0){const A=getComputedStyle(i.shapeEl).stroke||"";i.fo=/url\(/.test(A)?1:0}const m=b*10,y=x&&x.length>=m+10,p=y?x[m]:i.x,M=y?x[m+1]:i.y,u=y?x[m+5]:1,w=y?x[m+3]*(e.mMed||i.M)/i.M:1;if(u<.01)return;const L=e.clay?.selected.has(i),R=i.fill.map(Math.round).join(),G=e.night&&nt[R]||i.fill;let $=i.skc||G;if(i.fo&&P($)<P(G)&&($=G),i.rings===void 0&&(i.rings=e.sheetInk?[]:zt(e,i),e.night&&(R==="196,190,179"||R==="142,136,126")))for(const A of i.rings)(A[3]===156*65536+150*256+139||A[3]===125*65536+119*256+110)&&(A[3]=196*65536+191*256+183);const Y=g?g(i,p,M,w):[0,1].map(A=>i.rings[A]||[0,0,0,0]),q=e.clay?.selected.get(i)||V(i,e.night),lt=e.unified&&e.voices?.get(i),K=lt?.I||0,St=q.id+Math.min(7.9,K)/8;if(K){const A=e.dpr,D=i.M*1.4*w+(i.sw||0)+3,dt=Math.max(0,Math.floor((p-D)*A)),ft=Math.max(0,Math.floor((M-D)*A)),ht=Math.min(e.cw,Math.ceil((p+D)*A))-dt,pt=Math.min(e.ch,Math.ceil((M+D)*A))-ft;ht>0&&pt>0&&d.push([dt,ft,ht,pt])}const X=q.id>=9?N(i.fill):q.lamp,T=[0,0,(lt?.lift||0)/e.unit],At=i.type===0?e.night?[251,113,72]:[188,51,23]:i.type===1.25?e.night?[114,171,253]:[30,76,165]:e.night?[200,188,169]:[58,52,49],Z=N(q.band?q.edge||At:i.splitInk||$),ut=Math.max(i.M*1.4*w+(i.sw||0)+7,...i.rings.slice(0,2).map(A=>(A[0]+A[1])*w+2));if(L){const A=e.clay.active.get(i);T[0]=A?.I||0,T[2]=(A?.lift||0)/e.unit,T[1]=B.visibility(e,h,S,i,p,M,T[2]),B.neighbours(e,h,i,p,M,i.M*w,Y),k.add(i)}const Rt=[p,e.H-M,i.type+(L?10:0),i.M/(e.mMed||i.M)*w,i.x,e.H-i.y,w,u,X[0],X[1],X[2],0,Z[0],Z[1],Z[2],i.splitAxis||(q.band?1:0),T[0],T[1],T[2],L?q.id:St,...Y[0],...Y[1]];for(const[A,D]of[[-1,-1],[1,-1],[-1,1],[-1,1],[1,-1],[1,1]])(K?a:z).push(p+A*ut,e.H-M+D*ut,...Rt);F.add(i.el)});for(const i of e.svg.querySelectorAll(".udf-n.fo-lit, .fw-visit.fo-lit"))F.has(i)||i.classList.remove("fo-lit");for(const i of F)i.classList.contains("fo-lit")||i.classList.add("fo-lit");const f=z.length/30;if(a.length&&z.push(...a),e.unified&&e.glassBoxes){for(const i of e.glassBoxes)e.gctx.clearRect(...i);e.glassBoxes=[]}if(t.bindFramebuffer(t.FRAMEBUFFER,null),t.viewport(0,0,e.cw,e.ch),t.enable(t.SCISSOR_TEST),t.scissor(0,0,e.cw,e.ch),t.clearColor(0,0,0,0),t.clear(t.COLOR_BUFFER_BIT),t.disable(t.SCISSOR_TEST),z.length){t.useProgram(s.p);const i=s.u;e.clay&&(vt.bind(t,s,e),I.bind(t,s,e)),t.uniform2f(i.u_res,e.cw,e.ch),t.uniform2f(i.u_size,e.W,e.H),t.uniform1f(i.u_dpr,e.dpr),t.uniform1f(i.u_unit,e.unit),t.uniform1f(i.u_night,e.night?1:0);const b=e.sheet&&e.vp;t.uniform4f(i.u_vp,b?b[0]:0,b?b[1]:0,b?b[2]:0,b?b[3]:0),ot(t,s,e),t.uniform1i(i.u_mask,0);const m=new Float32Array(24),y=new Float32Array(18),p=new Float32Array(12);S.forEach((u,w)=>{const L=E?.point(e,u.k)||u.k.live||u.k;m.set([L.x,e.H-L.y,u.I,u.lift||0],w*4),p.set([L.radius||u.k.M,u.k.type],w*2);const R=e.clay?e.clay.selected.get(u.k):H(u.k,e.night);y.set(R?.lamp||[1,.72,.42],w*3)}),t.uniform4fv(i.u_L,m),t.uniform3fv(i.u_LC,y),t.uniform1f(i.u_nL,S.length),t.uniform2fv(i.emit,p),t.bindBuffer(t.ARRAY_BUFFER,s.buf),t.bufferData(t.ARRAY_BUFFER,new Float32Array(z),t.DYNAMIC_DRAW);const M=120;t.vertexAttribPointer(0,2,t.FLOAT,!1,M,0);for(let u=1;u<=7;u++)t.enableVertexAttribArray(u),t.vertexAttribPointer(u,4,t.FLOAT,!1,M,8+(u-1)*16);if(a.length){t.drawArrays(t.TRIANGLES,f,a.length/30);for(const[u,w,L,R]of d)e.gctx.drawImage(n,u,r+w,L,R,u,w,L,R);e.glassBoxes=d,t.clear(t.COLOR_BUFFER_BIT)}t.drawArrays(t.TRIANGLES,0,f);for(let u=1;u<=7;u++)t.disableVertexAttribArray(u);t.bindBuffer(t.ARRAY_BUFFER,o.quad),t.vertexAttribPointer(0,2,t.FLOAT,!1,0,0)}return e.cvx.clearRect(0,0,e.cw,e.ch),e.cvx.drawImage(n,0,r,e.cw,e.ch,0,0,e.cw,e.ch),e.cvSig=v,e.clayMarks=e.clay&&e.marks,e.clayDrawn=k,B?.enabled&&I.legend(e,!!k?.size),k},clayLight(t,o,e,n,r,l,c){const s=t.clay?t.clay.selected.get(o.k):H(o.k,t.night);if(!s)return;const h=E?.point(t,o.k)||o.k.live||o.k;c[e*4]=h.x*t.unit,c[e*4+1]=(t.H-h.y)*t.unit,n[e*4+3]=s===j?-2:s===st[1]?-3:-1,n[e*4+1]=(h.radius||o.k.M)/t.mMed;const x=(t.night?.223:.136)*(s===j?.23:s===rt?1.3:1);for(let S=0;S<3;S++)r[e*3+S]=s.lamp[S]*x,l[e*4+S]=s.lamp[S]},room:E?.room,clayEnabled(t){return O&&!t.clayFailed&&B.neck(t)},pcLegend(t,o){if(o&&t.jam&&E.cast(null,null,t,t.unit,t.night),o&&t.clayMarks===t.marks&&t.pcNight===t.night||!o&&!t.clayMarks)return;const e=new Set(o?t.marks.map(n=>n.el):[]);for(const n of t.clayMarks||[])n.el&&!e.has(n.el)&&(n.el.classList.remove("fo-lit"),n.el.removeAttribute("data-glaze"));t.clayMarks=o?t.marks:null,t.clayDrawn=o?new Set(t.marks):null,t.pcNight=t.night;for(const n of e)n&&!n.classList.contains("fo-lit")&&n.classList.add("fo-lit");t.host.toggleAttribute("data-room",o),I.legend(t,o)},cardsOff(t){if(t.voices=t.clay=t.clayDrawn=t.clayMarks=null,t.host.removeAttribute("data-room"),I?.release(t),B?.enabled&&I.legend(t,!1),t.svg)for(const o of t.svg.querySelectorAll(".udf-n.fo-lit, .fw-visit.fo-lit"))o.classList.remove("fo-lit");t.cv&&(t.cv.remove(),t.cv=null,t.cvSig="")},glsl:[`~4 ~j u_sun;
~4 ~e u_reveal;
~4 ~2 u_room;
${tt}
~4 ~0 u_live;
~4 ~e u_vp;
~4 ~0 u_expo;
~4 ~0 u_vnight;
${it}
const ~0 FW=0.0082;
const ~0 TOE=1.65;
~2 ~o(~2 c){
~0 ks=0.80,pk=max(c.r,max(c.g,c.b));
if(pk<ks)~6 max(c,0.0);
~0 d=1.0-ks,npk=1.0-d*d/(pk+d-ks);
c*=npk/pk;
~6 mix(c,~2(npk),1.0-1.0/(0.15*(pk-npk)+ 1.0));
}
~2 pageLight(~1 q){
if(u_vnight>0.5){~0 t=~f((q-u_vp.zw*~1(0.24,0.16))/u_vp.zw/~1(1.15,0.75));
~2 a=~2(255.,248.,236.)/255.,b=~2(241.,232.,218.)/255.,c=~2(185.,177.,164.)/255.,d=~2(124.,118.,109.)/255.,e=~2(95.,91.,85.)/255.;
~6 t<.22?mix(a,b,t/.22):t<.5?mix(b,c,(t-.22)/.28):t<.78?mix(c,d,(t-.5)/.28):mix(d,e,min((t-.78)/.22,1.));}
~1 d=~1(0.62932,0.777146);
~6 mix(~2(1.0),~2(0.93725,0.92549,0.90588),~7((dot(q-u_vp.zw*0.5,d)/dot(u_vp.zw,d)+ 0.5-0.18)/0.82,0.0,1.0));
}`,`  if (u_vnight > 0.5 && u_vp.z > 0.5) { vec2 g = u_vp.xy + vec2(p.x, u_size.y - p.y); ko = vec2(u_vp.z * 0.24 - g.x, g.y - u_vp.w * 0.16) / 150.0; }
  float dF = sdfAt(pu);
  float mS = mix(m, 1.0 - smoothstep(-0.6, 0.4, dF), u_live);
  vec3 Vk = vec3(1.0) - (1.0 - mS) * (vec3(1.0) - mix(vec3(smoothstep(-wK, wK, sdfAt(pu + ko * TH))), texture2D(u_sun, uv).rgb, u_live));
  float aoC = 1.0 - smoothstep(-0.35, mix(2.1, 2.8, u_vnight), dF);
  float aoB = 1.0 - smoothstep(-0.7, mix(9.6, 12.0, u_vnight), dF);
  float ao = 1.0 - (1.0 - mS) * clamp(aoC * mix(0.54, 0.64, u_vnight) + aoB * mix(0.24, 0.36, u_vnight), 0.0, mix(0.70, 0.82, u_vnight));`,"    Vk = min(vec3(1.0), Vk + outd * max(0.0, dip - full));",`  if (u_vp.z > 0.5) { win = 1.0; if (u_vnight > 0.5) { vec2 g = u_vp.xy + vec2(p.x, u_size.y - p.y);
    Lk = normalize(vec3(u_vp.z * 0.24 - g.x, g.y - u_vp.w * 0.16, 150.0)); Ik = 0.75 / Lk.z; ndk = clamp(dot(n, Lk), 0.0, 1.0); ao *= 0.43;
    // Where the desk lamp grazes the page, the room supplies more of
    // the exposure. Only direct light can be lost in a long cast.
    Vk=mix(vec3(1.),Vk,smoothstep(.05,.72,Lk.z)); } }
${C.paper||""}

`,`  rad *= mix(u_expo, mix(0.84, 0.76, u_vnight), icov);
  if(u_study.z>0.){
    vec4 seen=texture2D(u_sun,uv);
    vec3 direct=vec3(0.);
    float beam=study(p,0.);
    if(beam>.001)for(int i=0;i<4;i++){
      vec3 ray=u_source+vec3(pupil(i)*u_source.z-p,0.);
      vec3 l=normalize(ray);
      // Intersect the ray with the page, 2.6 CSS px above the stock.
      // The 12 px rounded opening stays still as the strip slides.
      vec2 q=abs(p+2.6*ray.xy/ray.z-u_reveal.xy)-u_reveal.zw+12.;
      float pass=1.-smoothstep(11.45,12.55,length(max(q,0.)));
      float light=pass*seen[i]*irradiance(ray)*max(0.,dot(n,l));
      direct+=light*(alb+ggx(n,l,rgh,f0)*mix(.37,.48,ifilm));
    }
    // The contact term attenuates the room. Cast shadows occlude only
    // the lamp. Keep the paper and ink in linear light through development.
    rad=(alb*ao*(vec3(.46,.47,.49)+.4*u_vnight)+direct*beam*vec3(1.045,1.,.916)*mix(.85,2.5,u_vnight))
      *mix(u_expo,.84,icov);
  }
  if(u_live>.5) rad*=SDFTEX(uv).gba;`,"  if (u_vp.z > 0.5) col *= mix(pageLight(u_vp.xy + vec2(p.x, u_size.y - p.y)), vec3(1.0), 0.36 * u_vnight * icov);",`float hwR = max(hw * 0.65, 0.56 * u_unit);
float rN = (1. - u_K.y) * (1. - smoothstep(hwR - aa * 0.6, hwR + aa * 0.6, abs(sdA + 0.42 * u_unit)));
cut = max(cut, rN); float rg = max(ring, rN) * (1. - lab);
float n2 = 0.;
for (int i = 0; i < 8; i++) n2 += texture2D(u_mask, (pS + 0.95 * vec2(cos(float(i) * .785398), sin(float(i) * .785398))) * u_dpr / u_res).b;
float brW = mix(2.25, 1.15, u_night);
float br = clamp(max(u_K.y, 1.0 - u_night) * exp(-rd / brW) - cut, 0., 1.) * aaIn, bq = clamp(n2 / 6.2 - cut, 0., 1.) * aaIn;
vec3 em = vec3(1., .32, .06), go = vec3(1., .72, .28);
seen *= mix(vec3(1.), vec3(1., .78, .46), rg) * mix(1., .62, rg * u_night);
body += (mix(em, go, br) * br * (mix(.55, .24, u_night) + mix(.75, .32, u_night) * br) + mix(em, go, bq) * bq * (.12 + .26 * bq) + em * .018 * lobe * lobe * exp(-2.2 * (thick - 1.))) * E * mix(4.15, .12, u_night);`,`float ie = ik.a * (1. - ik.a) * 4. * smoothstep(.06, .28, ik.a);
icov = clamp(icov + ie * (.19 * (vnoise(p * 1.9 + 3.7) - .5) + (1. - u_vnight) * .055) - ik.a * (.065 * (vnoise(rot(1.1) * p * .45) - .5) + .06 * fib), 0., 1.);`,`if (ty < 2.5) { float hw = TH + .24 * L.w; l = normalize(vec3(-q / max(length(q), 1e-3) * max(sd, 0.4), hw));
  direct = on * phi * vis * FW * hw / (sd * sd + hw * hw) * max(dot(nl, l), 0.) / max(l.z, .08) * mix(.82, 1., u_night) * clamp(sd * u_dpr / u_unit, 0., 1.);

  if(u_T[j].w<0.){
    nl=normalize(mix(vec3(0.,0.,1.),nl,.38+.49*iw));
    // The light exits above the foot even with motion disabled. Use
    // clearance to the real die, including the flats of a hexagon.
    float size=13.*sc;
    float a=.85*size;
    float h=(u_T[j].w< -2.5?.43:.25)*size+.72*L.w;
    float h2=h*h;
    float b=(size+sd)*(size+sd)+h2-a*a;
    float inv=inversesqrt(b*b+4.*a*a*h2);
    float factor=max(0.,.5*(.5*(1.-b*inv)+a*a*h2*(2.*h2-b)*inv*inv*inv));
    vec3 low=normalize(vec3(-q,sqrt(h2)));
    float relief=clamp(dot(mix(n,nl,.18),low)/max(low.z,.08),.44,1.56);
    direct=on*vis*factor*phi*mix(.046,.039,u_night)*relief;
${C.emission||""}
    // Use the signed distance to the die to keep the square's tight
    // leak and the jewel's facets while polished circles diffuse wider.
    if(ty!=1.)direct*=exp(-(ty==0.?3.2:ty==1.25?1.4:.86)*max(sd,0.)/size);
  }
// A strip along the sounding string, clipped by the pigment actually
// printed at its centre. Diffuse scatter samples the same stroke one
// fibre away. Release and blocker visibility are the lamp's own.
if(abs(u_room.z)>.5 && u_T[j].w<0. && abs(u_room.z<0.?q.x:q.y)<3.2*u_unit && sd<13.*sc){
  float across=abs(u_room.z<0.?q.x:q.y)/u_unit;
  float lengthMask=1.-smoothstep(1.*sc,13.*sc,max(0.,sd));
  float strand=icov*(1.-smoothstep(.48,1.15,across));
  vec2 centre=u_room.z<0.?vec2(L.x/u_unit*u_dpr/u_res.x,uv.y):vec2(uv.x,L.y/u_unit*u_dpr/u_res.y);
  float sheet=texture2D(u_ink,centre).a;
  float scatterInk=sheet*exp(-across*1.38)*(.08+.024*form)*(1.-strand);
  float throughput=on*L.z*vis*lengthMask*sheet*(1.-m);
  rad+=u_C[j]*throughput*(strand+scatterInk)*mix(.23,.10,u_vnight);
}
}

`,`glowS *= mix(.3, 1., ifilm);
float yg = dot(alb * glowD + glowS, vec3(.2126, .7152, .0722)), tf = yg / (yg + TOE * u_vnight * dot(rad, vec3(.2126, .7152, .0722)) + 1e-6);
glowD *= tf; glowS *= tf;`,"lampC = mix(vec3(1., .8, .55), mix(vec3(1., .82, .64), vec3(1., .56, .27), neutral), u_night);",`if (u_Rk.w > 0.05 && u_K.z < 0.5) {
  float rMx = max(u_Rk.r, max(u_Rk.g, u_Rk.b)), rMn = min(u_Rk.r, min(u_Rk.g, u_Rk.b));
  float dyed = step(0.28, (rMx - rMn) / (rMx + 0.02));
  if (dyed < 0.5 || u_night < 0.5) {
    float hw = u_Rk.w * u_unit, ra = 0.55 * u_unit;
    float rg = (u_K.w > 0.5 ? smoothstep(-0.5 * ra, 0.5 * ra, sdA) : 1.0 - smoothstep(hw - ra, hw + ra, abs(sdA))) * (1.0 - lab);
    vec3 rl = u_Rk.rgb * mix(0.85, 0.5, u_night) + trans * u_Rk.rgb * 0.6;
    rl = pbrNeutral(rl);
    lit = mix(lit, rl, rg * mix(1.0, 0.35, dyed)); rest = mix(rest, u_Rk.rgb, rg);
  }
}`],rim(t,o,e,n){const r=n.night&&nt[e.fill.map(Math.round).join()]||e.fill;let l=e.skc||r;e.fo&&P(l)<P(r)&&(l=r);const c=N(l);t.uniform4f(o.rk||(o.rk=t.getUniformLocation(o,"u_Rk")),c[0],c[1],c[2],(e.sw||0)/2)},lamp:[1,.59,.24],dye:[1,.35],W:[[1,.8,.55],[1,.62,.3]],live(t,o,e,n,r,l,c){const s=o.live,h=r.unit,x=Math.min(2,r.dpr),S=r.night,g=[-.48,.56,.67],a=[g[0]/g[2],g[1]/g[2]],d=S&&r.sheet&&r.vp,_=r.study&&at(r.study),v=_?[..._.map(f=>f*h),_[2]*h*.2]:d?[(d[2]*.24-d[0])*h,(r.H-d[3]*.16+d[1])*h,150*h,70*h]:[0,0,1,0],k=[[Math.max(1,Math.round(r.W*x)),Math.max(1,Math.round(r.H*x))],[r.W,r.H]];["tSun","tField"].forEach((f,i)=>{r[f]&&r[f+"Z"]===k[i].join("x")||(r[f]||(r[f]=e()),t.activeTexture(t.TEXTURE4),t.bindTexture(t.TEXTURE_2D,r[f]),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,k[i][0],k[i][1],0,t.RGBA,t.UNSIGNED_BYTE,null),n(),r[f+"Z"]=k[i].join("x"))});const z=new Float32Array(c*6*10),F=[-1,-1,1,-1,-1,1,-1,1,1,-1,1,1];for(let f=0,i=0;f<c;f++){const b=f*10,m=l[b]*h,y=(r.H-l[b+1])*h,p=l[b+3],M=l[b+4],u=15.6*p+26+(d||_?Math.hypot(v[0]-m,v[1]-y)/v[2]*1.6+2*v[3]/v[2]:Math.hypot(a[0],a[1]))*M,w=Math.round(Math.min(60,M)*16)+Math.min(.4995,Math.max(0,l[b+5])*.5);for(let L=0;L<6;L++)z[i++]=m+F[L*2]*u,z[i++]=y+F[L*2+1]*u,z[i++]=m,z[i++]=y,z[i++]=l[b+2],z[i++]=p,z[i++]=w,z[i++]=l[b+6],z[i++]=l[b+7],z[i++]=l[b+8]}t.useProgram(s.p),t.bindBuffer(t.ARRAY_BUFFER,s.buf),t.bufferData(t.ARRAY_BUFFER,z,t.DYNAMIC_DRAW),t.vertexAttribPointer(0,2,t.FLOAT,!1,40,0),t.enableVertexAttribArray(1),t.vertexAttribPointer(1,4,t.FLOAT,!1,40,8),t.enableVertexAttribArray(2),t.vertexAttribPointer(2,4,t.FLOAT,!1,40,24),t.uniform2f(s.u.u_wh,r.W*h,r.H*h),t.uniform2f(s.u.u_ko,a[0],a[1]),r.clay&&(r.study?(s.u.u_panel??=t.getUniformLocation(s.p,"u_panel"),t.uniform4f(s.u.u_panel,v[0],v[1],v[2],.2)):E.cast(t,s,r,h,S)),t.uniform4fv(s.u.u_lp||(s.u.u_lp=t.getUniformLocation(s.p,"u_lp")),v),t.bindFramebuffer(t.FRAMEBUFFER,o.fb),t.disable(t.SCISSOR_TEST),t.enable(t.BLEND),t.blendEquation(s.min),t.blendFunc(t.ONE,t.ONE),t.clearColor(1,1,1,1),["tSun","tField"].forEach((f,i)=>{t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,r[f],0),t.viewport(0,0,k[i][0],k[i][1]),t.clear(t.COLOR_BUFFER_BIT),t.uniform1f(s.u.u_mode,_&&!i?-1:i),c&&t.drawArrays(t.TRIANGLES,0,c*6)}),t.disable(t.BLEND),t.blendEquation(t.FUNC_ADD),t.clearColor(0,0,0,0),t.bindFramebuffer(t.FRAMEBUFFER,null),t.disableVertexAttribArray(1),t.disableVertexAttribArray(2),t.bindBuffer(t.ARRAY_BUFFER,o.quad),t.vertexAttribPointer(0,2,t.FLOAT,!1,0,0)},liveStep(t,o){if(this.study){const a=this.box,d=a.clientWidth/2,_=a.clientHeight/2,v=[a.scrollLeft+d,this.H-a.scrollTop-_,d,_];String(v)!==String(this.studyWindow)&&(this.studyWindow=v,this.valid=null)}this.clay=this.pcTrace||O?I.begin(this,this.pcTrace?kt:H):null;const e=this.marks||[],n=new Map,r=this.voices=new Map((this.faces||[]).map(a=>[a.k,a]));for(const a of this.silentPoses||[])r.has(a.k)||r.set(a.k,a);let l=!1;try{for(const a of this.pcTrace?this.svg.getAnimations({subtree:!0}):document.getAnimations()){const d=a.effect&&a.effect.target;if(!d||!this.svg.contains(d))continue;const _=a.playState==="running"||a.pending;for(const v of[d,d.parentNode])n.set(v,n.get(v)||_)}}catch{}const c=new Float32Array(e.length*10);let s=0,h=null;for(const a of e){if(a.type>2)continue;let d=a.x,_=a.y,v=1,k=1;const z=n.get(a.el),F=a.shapeEl&&n.get(a.shapeEl);if((z!==void 0||F!==void 0)&&a.shapeEl&&a.w0>0){(z||F)&&(l=!0);const R=a.shapeEl.getBoundingClientRect();h=h||this.area.getBoundingClientRect(),d=R.left+R.width/2-h.left,_=R.top+R.height/2-h.top,v=Math.max(.05,R.width/a.w0),k=(parseFloat(getComputedStyle(a.el).opacity)||0)*(parseFloat(getComputedStyle(a.shapeEl).opacity)||0)/(a.a0>.05?a.a0:1)}const f=s*10;if(this.pcTrace&&this.clay?.selected.has(a)){const R=r.get(a)?.lift??0;!window.porcelain?.overhead&&this.depths?.has(a.id)&&(d-=.38*R,_-=1.25*R),a.live=d!==a.x||_!==a.y?{x:d,y:_,radius:a.M}:null,c[f]=d,c[f+1]=_,c[f+2]=a.type+10,c[f+3]=a.M/(this.mMed||a.M||1),c[f+4]=R,c[f+5]=k,s++;continue}const i=a.el&&a.el.classList;i&&(i.contains("fb-custom-off")||i.contains("fb-live-twin")||i.contains("fb-ghost-under-triad")||document.documentElement.dataset.fbGhost==="1"&&(i.contains("is-mini")||i.contains("k-ghost")))&&(k*=a.a0);const b=!!(i&&i.contains("is-small")),m=!!(i&&(i.contains("p-b")||i.contains("is-mini")||i.contains("is-dim")||i.contains("k-ghost"))),y=!!(i&&i.contains("t-pn")),p=this.clay?.selected.has(a),u=this.clay?.active.get(a)?.lift??r.get(a)?.lift??0;this.depths?.has(a.id)&&(d-=.38*u,_-=1.25*u),(a.glass||p)&&(v=1),a.live=d!==a.x||_!==a.y?{x:d,y:_,radius:a.M*v}:null,p&&c.set(this.clay.selected.get(a).dye,f+6),c[f]=d,c[f+1]=_,c[f+2]=a.type+(p?10:0),c[f+3]=v*a.M/(this.mMed||a.M||1);const w=b?.12:m?o*.36:y?o*.76:o,L=this.study&&(p||a.glass)?.31*13*c[f+3]:p?3.68*c[f+3]:w;c[f+4]=Math.max(.06,L+u),c[f+5]=b&&!p?Math.min(.14,k*.14):Math.min(1,k),s++}const x=[s,this.W,this.H,this.night,this.unit,this.dpr,this.study,this.night&&this.sheet&&this.vpSig].join("|"),S=this.livePrev;let g=x===this.liveSig&&!!S;for(let a=0;g&&a<s*10;a++)c[a]!==S[a]&&(g=!1);return this.clay&&E.pose(this,c),g||(this.liveSig=x,this.livePrev=c,this.pcTrace||t.live(this,c,s),this.valid=null),l},sheetStep(){const t=performance.now();if(!(t-(this.sheetAt||-1e9)<1500)){this.sheetAt=t;let c=!0,s=this.host.parentElement,h=null;for(;s;s=s.parentElement){if(s.classList.contains("iv")){h=s;break}const x=getComputedStyle(s);if(x.backgroundColor!=="rgba(0, 0, 0, 0)"||x.backgroundImage!=="none"){c=!1;break}}this.sheetIv=c?h:null,!!this.sheetIv!=!!this.sheet&&(this.sheet=!!this.sheetIv,this.valid=null)}if(!this.sheet)return;const o=this.area.getBoundingClientRect(),e=this.sheetIv.getBoundingClientRect(),n=c=>Math.round(c/32)*32,r=[n(o.left-e.left),n(o.top-e.top),Math.round(e.width),Math.round(e.height)],l=r.join(",");l!==this.vpSig&&(this.vpSig=l,this.vp=r,this.valid=null)}}};
