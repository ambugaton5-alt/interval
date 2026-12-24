window.IntervalCreateFolioLight=(vt={})=>{const{Afterlight:j,Porcelain:B,Finish:xt,Studio:D,shaders:O={}}=vt;let H=!1;const it=()=>{if(document.getElementById("fo-defs"))return;if(!document.body){requestAnimationFrame(it);return}const t=document.createElementNS("http://www.w3.org/2000/svg","svg");t.id="fo-defs",t.setAttribute("aria-hidden","true"),t.setAttribute("style","position:absolute;width:0;height:0;overflow:hidden;pointer-events:none");const a=(e,s)=>'<linearGradient id="'+e+'" x1=".18" y1="0" x2=".82" y2="1">'+s.map(([n,c])=>'<stop offset="'+n+'" stop-color="'+c+'"/>').join("")+"</linearGradient>";t.innerHTML="<defs>"+a("fo-n-face",[[0,"#CEC8BD"],[.5,"#C4BEB3"],[1,"#B8B2A7"]])+a("fo-n-edge",[[0,"#D4CCC0"],[.3,"#8F897E"],[.55,"#1E1D1B"],[1,"#0C0C0B"]])+a("fo-d-edge",[[0,"#FFFEFA"],[.45,"#F4F0E8"],[1,"#B9B2A6"]])+"</defs>",document.body.appendChild(t)};it();const gt="attribute vec2 a_pos; attribute vec4 a_c; attribute vec4 a_h; uniform vec2 u_wh; varying vec2 v_p; varying vec4 v_c; varying vec4 v_h; void main(){ v_p = a_pos; v_c = a_c; v_h = a_h; gl_Position = vec4(a_pos / u_wh * 2.0 - 1.0, 0.0, 1.0); }",at=`~0 clayEdge(~1 p,~0 kind){
if(kind==1. || kind>2.5)~6 ~f(p)-1.;
~1 a=abs(p);
if(kind==1.25){
~0 r=.305;
~0 apothem=.902;
~1 side=~1(-.8660254,.5);
a.x*=.911;
a-=2.*min(dot(side,a),0.)*side;
~0 h=apothem-r;
a-=~1(~7(a.x,-.57735027*h,.57735027*h),h);
~6 ~f(a)*sign(a.y)-r;
}
bool root=kind==2.;
~0 outer=.918;
~0 r=.477;
if(root){
outer=.875;
r=.376;
~0 tip=1.41421356*(outer-r)+r;
~1 v=p*tip/~1(1.115,1.);
a=abs(~1(v.x+v.y,v.x-v.y)*.70710678);
}
~1 b=a-~1(outer-r);
~0 sd=~f(max(b,0.))+min(max(b.x,b.y),0.)-r;
if(!root)sd=mix(sd,~f(p)-outer,.24);
~6 sd;
}
~0 ~a(~1 q,~0 t,~0 s){~6 clayEdge(q/(13.*s),t>9.?t-10.:t)*13.*s;}`,nt=`~2 ~z(~2 light,~0 night){
~2 c=max(light,~2(0.))*exp2(mix(.06,-.09,night));
c*=1.034*(c+.014)/(c+.024);
const ~0 knee=.51;
~2 high=max(c-knee,~2(0.));
~2 channels=min(c,~2(knee))+high*inversesqrt(1.+high*high/((1.-knee)*(1.-knee)));
~0 peak=max(max(c.r,c.g),max(.0001,c.b));
~0 over=max(0.,peak-knee);
~0 ~y=min(peak,knee)+over*inversesqrt(1.+over*over/((1.-knee)*(1.-knee)));
~2 positive=mix(c*~y/peak,channels,.32+.59*~3(1.1,5.9,peak));
~6 pow(positive,~2(1./2.2));
}`,rt="~1 pupil(int i){~6 ~1(i<2?-.1:.1,i==0||i==2?-.1:.1);}",_t=`precision highp ~0;
~m ~1 v_p;~m ~e v_c;~m ~e v_h;
~4 ~0 u_mode;~4 ~1 u_ko;~4 ~e u_lp;
${O.edge||""}
${at}
${rt}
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
${O.cast||""}
~0 occ=(1.0-~3(-w,w,~a(q+ko*h,v_c.z,v_c.w)))*al;
~c=~e(~2(1.0-occ),1.0);
}else{
~0 d=~a(q,v_c.z,v_c.w)+(1.0-al)*16.0;
~0 gap=max(0.,d)/max(.1,v_c.w);
~0 lift=max(-.6,h-3.68*v_c.w);
~0 nearPaper=exp(-.235*gap-.19*lift)*al;
~c=~e(~7((d+8.)/32.,0.,1.),1.-nearPaper*v_h.yzw);
}
}`,bt="attribute vec2 a_pos; attribute vec4 a_c; attribute vec4 a_r; attribute vec4 a_f; attribute vec4 a_k; attribute vec4 a_i; attribute vec4 a_g; attribute vec4 a_h; uniform vec2 u_res; uniform float u_dpr; varying vec4 v_c; varying vec4 v_r; varying vec4 v_f; varying vec4 v_k; varying vec4 v_i; varying vec4 v_g; varying vec4 v_h; void main(){ v_c = a_c; v_r = a_r; v_f = a_f; v_k = a_k; v_i = a_i; v_g = a_g; v_h = a_h; gl_Position = vec4(a_pos * u_dpr / u_res * 2.0 - 1.0, 0.0, 1.0); }",ot=`${rt}
~4 ~e u_study;
~4 bool u_grip;
~4 bool u_inset;
~4 ~2 u_source;
~4 ~1 u_aim;
~0 study(~1 p,~0 height){
~1 d=p+(p-u_source.xy)*height/max(1.,u_source.z-height)-u_study.xy;
~1 q=~1(dot(d,u_aim),dot(d,~1(-u_aim.y,u_aim.x)))/u_study.zw;
~0 rho=~f(q);
if(rho>=2.45)~6 0.;
~0 tail=1.-~3(1.85,2.45,rho);
~6(.64*(1.-~3(.38,1.52,rho))+.36*exp(-.82*rho*rho))*tail;
}
~0 irradiance(~2 v){
~0 d2=dot(v,v);
~6 .25*1.52*1.52*u_source.z*u_source.z*v.z*inversesqrt(d2)/d2;
}`;function st([t,a,e,s]){const n=Math.max(410,3.2*Math.max(e,s));return[t-.4*n,a+.6*n,n]}const wt=`
~2 wetDye(~1 q,~0 phase,~2 dye,~0 ~v,out ~0 edge){
~1 cell=floor(q*22.);
~2 h=fract(cell.xyx*~2(.1031,.11369,.13787));
h+=dot(h,h.yzx+19.19);
~0 grain=fract((h.x+h.y)*h.z);
~0 settle=~3(.04,.94,phase);
~1 spot=q-~1(-.48+.43*settle,.77);
spot=~1(dot(spot,~1(.86,.51)),dot(spot,~1(-.51,.86)));
edge=exp(-dot(spot*~1(3.6,22.),spot))*(1.-settle)*(.86+.28*grain);
~2 body=dye*mix(~2(.96,1.025,1.08),~2(1.,.96,.91),settle);
~2 sheen=mix(~2(.25,.088,.046),~2(.22,.20,.16),~v);
~6 body*(.94+.045*grain)+max(dye.r,max(dye.g,dye.b))*edge*sheen;
}
~4 int wetCount;
~4 ~e wetStop[8],wetColour[8];
~4 ~1 wetGauge[8];
~2 wetPaper(~1 p,~0 coverage,~2 dry,~0 night,~0 fibre,
~j plate,~1 uv,~1 pitch){
~2 sum=~2(0.);
for(int i=0;i<8;i++){
if(i>=wetCount)break;
~e stop=wetStop[i],paint=wetColour[i];
~0 r=abs(stop.z);
~1 q=(p-stop.xy)/r;
if(max(abs(q.x),abs(q.y))>2.2)continue;
~0 edge;
~2 dye=wetDye(~1(q.x,-q.y),stop.w,paint.rgb,paint.a==1.?1.:0.,edge);
~1 a=abs(q);
~0 d=~f(q);
if(paint.a==2.)d=(a.x+a.y)*.707107;
if(paint.a==0.)d=max(a.x,a.y);
if(paint.a==1.25)d=max(a.y,dot(a,~1(.866,.5)));
~1 gauge=wetGauge[i];
~0 limit=1.-~3(gauge.x,gauge.x+gauge.y,(d-1.)*r);
~0 cover=coverage*limit;
~0 gap=stop.z<0.?max(d-1.,0.):abs(d-1.);
~0 spread=exp(-gap*4.7)*(1.-~3(.64,1.,gap));
if(stop.z>0. && d<.78){
~1 dx=~1(.12*r*pitch.x,0.),dy=~1(0.,.12*r*pitch.y);
~0 nearInk=~9(plate,uv+dx).a+~9(plate,uv-dx).a
+~9(plate,uv+dy).a+~9(plate,uv-dy).a;
spread+=.22*nearInk*(1.-~3(.54,.78,d));
}
~0 scatter=(1.-coverage)*spread*~7(1.+.38*fibre,.62,1.38);
~0 power=max(paint.r,max(paint.g,paint.b));
~0 activeDye=power/(.38+.68*power);
~2 hue=dye/max(.001,power);
~2 day=hue*(paint.a==1.?~2(1.02,.27,.064):hue);
day+=edge*~2(.16,.075,.035);
~2 source=mix(day,1.55*hue,night);
~2 loss=dry*mix(~2(.78),~2(.24),night);
~2 ~n=mix(day*.94-dry*(1.-min(day,~2(1.)))*.36,hue*.37,night);
sum+=activeDye*((source-loss)*cover+~n*scatter);
}
~6 sum;
}`,kt=`
~2 chartSource(~1 q,~0 phase,~2 dye,~0 kind,~0 pen,~0 night){
~0 wet=1.-~3(.18,1.,phase);
~0 ~v=kind==1.?1.:0.;
~1 a=abs(q);
~0 depth=kind==1.?1.-~f(q):kind==2.?.89-.707107*(a.x+a.y):.90-max(a.x,a.y);
~0 inset=depth+pen;
~0 lip=1.-~3(.035,.22,inset);
~0 window=dot(q,~1(-.48,.877));
~0 flank=dot(q,~1(.877,.48))-.48*(.62-wet);
~0 band=(window-.49-.32*wet)*5.;
~0 satin=exp(-band*band-flank*flank*1.65)*wet;
~0 bed=.98+.16*window;
~0 rim=lip*(.5+.5*window)*mix(1.4,2.7,~v)*(.55+.45*wet);
if(pen>0.)rim*=.20;
~0 peak=max(dye.r,max(dye.g,dye.b));
~0 catchLight=mix(.78*satin,4.2*satin*satin,~v);
~6 dye*(bed+(rim+catchLight)*mix(1.,.52,night))
+~2(.084*peak*satin*(1.-~v));
}
~2 chartExposure(~2 direct,~2 flux,~0 grain,~0 slope,~0 night,
~e ink,~0 printed,~2 reflected){
~0 tooth=~7(grain,-.72,.72);
~0 facing=~7(slope,-.8,.8);
~2 body=direct*(1.+.46*tooth+.37*facing);
~0 paper=1.-ink.a;
~0 rule=ink.a*(1.-printed)*mix(1.-~3(.38,.76,ink.r),~3(.24,.66,ink.r),night);
~0 path=~7(1.+.64*tooth+.42*facing,.42,1.62);
~2 bleed=flux*path;
~2 returnLight=bleed/(1.+bleed*mix(.24,.45,night));
~2 stock=mix(~7(reflected,~2(.62),~2(1.12)),~2(1.),night);
~6 body+returnLight*(paper*stock+rule*mix(.155,.53,night));
}`;function ct(t,a,e){const s=a.u;"u_study"in s||(s.u_grip=t.getUniformLocation(a.p,"u_grip"),s.u_inset=t.getUniformLocation(a.p,"u_inset"),s.u_study=t.getUniformLocation(a.p,"u_study"),s.u_source=t.getUniformLocation(a.p,"u_source"),s.u_aim=t.getUniformLocation(a.p,"u_aim")),t.uniform1i(s.u_grip,e.grip?1:0),t.uniform1i(s.u_inset,+!!e.inset),t.uniform4fv(s.u_study,e.study?e.study.slice(0,4):[0,0,0,0]),e.study&&(t.uniform3fv(s.u_source,st(e.study)),t.uniform2fv(s.u_aim,e.study.slice(4)))}const zt=`precision highp ~0;
~m ~e v_c;~m ~e v_r;~m ~e v_f;~m ~e v_k;~m ~e v_i;~m ~e v_g;~m ~e v_h;
~4 ~1 ~q;~4 ~1 u_size;~4 ~0 ~g;~4 ~0 ~b;~4 ~0 ~5;~4 ~e u_vp;
~4 ~j ~i;
~4 ~e u_L[6];~4 ~2 u_LC[6];~4 ~0 u_nL;
~4 ~e u_emit[6];
${at}
${nt}
const ~2 afterWeights=~2(.213,.715,.072);
~2 extinction(~0 kind){
if(kind==0.)~6 ~2(9.37,6.02,2.89);
if(kind==2.)~6 ~2(2.13,6.75,9.21);
if(kind==1.)~6 ~2(0.76,2.24,5.26);
if(kind==1.25)~6 ~2(9.37,3.02,5.65);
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
${O.optics||""}
${ot}
~2 pageLight(~1 q){
if(~5>0.5){~0 t=~f((q-u_vp.zw*~1(0.39,0.16))/u_vp.zw/~1(1.25,0.95));
~2 a=~2(240.,232.,220.)/255.,b=~2(226.,217.,204.)/255.,c=~2(194.,187.,176.)/255.,d=~2(158.,152.,143.)/255.,e=~2(133.,128.,120.)/255.;
~6 t<.25?mix(a,b,t/.25):t<.55?mix(b,c,(t-.25)/.3):t<.82?mix(c,d,(t-.55)/.27):mix(d,e,min((t-.82)/.18,1.));}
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
~2 wallDye(~e emitter,~2 dye,~1 toward,~0 gap){
if(emitter.z==0.)~6 dye;
~0 axis=emitter.z>1.5?toward.y:-toward.x*emitter.z;
~0 span=.22+.47*gap;
~6 mix(dye,inkOf(emitter.w),~3(-span,span,axis));
}
~0 reflectedArc(~1 dir,~2 ray,~2 eye,~0 gap,~0 variance){
~1 miss=~1(dot(eye.xy,~1(-dir.y,dir.x)),eye.z-ray.z);
~1 spread=~1(.116,.083)+~1(.72,.14)/(.69+gap);
~1 blurred=spread*spread+~1(.32,2.4)*variance;
~0 q=1.+dot(miss*miss,1./blurred);
~0 energy=spread.x*spread.y*inversesqrt(blurred.x*blurred.y);
~6 energy*~3(.24,.8,dot(ray,eye))/(q*q);
}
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
if(~5>0.5){if(u_vp.z>0.5){~2 d=~2(u_vp.z*0.39-pg.x,pg.y-u_vp.w*0.16,480.0);L=~8(d);}else L=~8(~2(-0.55,0.68,0.22));}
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
${O.face||""}
{
~2 albedo=custom?~2(.53):pearl?mix(~2(.664,.637,.584),~2(.079,.093,.104),~5):
ivory?~2(.88,.72,.56):black?~2(.0044,.0035,.0032):
kind==2.?~2(.38,.029,.011):kind==0.?~2(.009,.036,.193):~2(.004,.102,.052);
~2 panel=mix(~2(-.74,.83,1.),~2(-.95,.71,1.),~5);
~2 light=mix(~2(1.,.99,.99),~2(1.,.875,.742),~5);
~1 uv=(r.xy/max(.1,r.z)-panel.xy+room*~1(.07,-.07))/mix(~1(.46,.32),~1(.31,.263),~5);
~0 w=~7(pxSize*4.,.12,.95);
~0 softbox=(1.-~3(1.-w,1.+w,mix(max(abs(uv.x),abs(uv.y)),~f(uv),~5)))*~3(.1,.51,r.z);
~0 ndl=max(0.,dot(normal,~8(panel)));
base=albedo*light*mix(.37+.66*ndl,.28+.68*ndl,~5)*(1.-.43*lip);
base+=light*(.007+.88*softbox)+~2(.052,.057,.068)*pow(max(0.,dot(r,~8(~2(.73,-.42,.51)))),18.);
base*=1.-.57*~s;
if(u_study.z<=0.)~n=(reflected(v_g,g)+reflected(v_h,g))*.019*roll;
for(int j=0;j<6;j++){
if(~0(j)>=u_nL)break;
~e lamp=u_L[j];
if(distance(lamp.xy,v_c.xy)<1.)continue;
~0 size=max(.1,u_emit[j].x);
~1 v=(lamp.xy-p)/size;
~1 dir=v/max(.01,~f(v));
~0 facing=max(0.,dot(g,dir));
~0 gap=max(.08,clayEdge(v,u_emit[j].y)+.11);
if(facing<=0.||gap>3.9||lip<=0.)continue;
~0 dz=(lamp.w/~b-v_i.b-z*radius)/size+.32;
~2 ray=~8(~2(dir*gap,dz));
~0 pickup=reflectedArc(dir,ray,r,gap,min(.33,23.*pxSize*pxSize*lip*lip));
~0 mask=lip*(1.-~3(.0,.12,lab+labSeam))*(1.-~3(2.1,3.9,gap));
~0 flux=mask*facing*(.069*facing+.24*pickup)*mix(1.04,2.22,~5);
~n+=wallDye(u_emit[j],u_LC[j],v,gap)*noteGain(lamp.z,noteStops())*flux/(.52+gap*gap+dz*dz);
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
bool vermilion=chroma && kind==2.;
if(vermilion){
~0 body=max(0.,base.r-base.g);
base+=body*~2(.80*v_k.r,-.025,-.006);
if(~5>.5){
~2 stock=v_k.rgb*~2(.84,.59,.55);
~0 wrap=.72+.49*dot(normal,~8(~2(-.95,.71,1.)));
base=mix(base,stock*wrap*(1.-.52*lip),.7*top*(1.-~3(.13,.5,dot(base,afterWeights))));
}
}
if(chroma && ~5>.5){
base*=1.-.19*crown;
~0 turn=~3(.019,.072,inset)*(1.-~3(.102,.209,inset));
~0 wrap=.84+dot(g,~1(.048,-.16));
base+=turn*wrap*top*(.19+v_f.rgb)*.2;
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
if(v_k.w>1.5){
~0 width=~7(1.4*pxSize,.30,.46);
~0 ring=1.-~3(width-.5*pxSize,width+.5*pxSize,inset);
~2 paper=mix(~2(.76,.72,.65),~2(.018,.016,.013),~5);
~2 rule=v_k.rgb*(1.+.85*~5);
base=mix(paper,rule,ring)*(.92+.16*normal.z)+.07*base;
}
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
~0 beam=study(p,height);
~0 body=0.,coat=0.;
if(beam>.001){
~2 v=u_source-~2(p,height);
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
}
~2 key=~2(1.045,1.,.916)*beam;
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
~2 lamp=custom?.055+.945*~d/max(.025,max(~d.r,max(~d.g,~d.b))):v_f.rgb;
~0 w=max(.022,.91*pxSize);
~0 gap=abs(inset-max(.113,1.63*pxSize));
slit=~7((w-gap)/pxSize+.5,0.,1.)*top;
~0 drive=power/(power+.66);
~0 halo=exp(-gap*20.);
~0 spread=exp(-gap*9.);
~2 source=lamp*power;
~2 hot=(lamp+.062)*power*(1.-fresnel);
~0 returnLight=.65+.35*max(0.,dot(normal,~8(~2(-.68,.5,.54))));
filament=hot*(.53-.15*min(1.,gap/w))*returnLight+incident*(1.-.48*drive);
slit*=.42;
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
~2 clear=mix(hot,~2(1.,.97,.92)*power,.81);
engraving=engraving*(1.-.46*drive)+clear*(.89-.16*labInSh);
incident+=source*(.052*seam+.017*edge)*(1.-.4*satin);
}
if(black)incident+=source*.062*top*exp(-2.8*inset)*(1.-labSeam);
if(matId==6.){
~2 ray=refract(rd,normal,1./1.51)*~2(1.,-1.,1.);
~2 flux=throughClay(kind,xy,ray,max(.03,z),view,lip);
incident+=power*flux*(ivory?.24:.062-.038*satin)*(1.-fresnel)*top*(1.-.82*labSeam);
}
~0 path=inset+dot(pos,~1(.038,-.05));
~0 polish=~3(.02,.195,inset)*(1.-~3(.15,.57,path));
~0 seat=dark?1.:1.-.84*max(labSeam,blur);
~0 wrap=polish*seat*(.035+.15*returnLight)*(1.-fresnel);
incident+=source*((wrap+.066*halo+.013*spread)*top+.044*~s);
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
}`,W=t=>t.map(a=>Math.pow(a/255,2.2)),dt={"196,190,179":[238,234,225],"142,136,126":[238,234,225],"228,94,66":[228,76,46],"240,105,74":[228,76,46],"94,142,226":[64,126,224],"134,169,236":[64,126,224],"36,34,31":[46,43,39],"46,43,39":[46,43,39],"44,41,37":[52,48,43],"50,36,32":[66,44,38],"223,176,74":[232,174,56],"240,181,68":[232,174,56],"125,187,132":[88,154,98]},G=t=>.2126*t[0]+.7152*t[1]+.0722*t[2],Mt={home:0,root:2,tone:1,colour:1.25},N={id:8,lamp:[.32,.63,1],dye:[.022,.019,.014]},U={...N,band:!0,dye:[.063,.057,.047]},ut={id:7,lamp:[1,.318,.069],dye:[.184,.18,.177]},K={id:5,lamp:[1,.62,.3],dye:[.106,.143,.164]},V=Object.fromEntries(Object.entries({0:[.163,.365,1],1:[1,.62,.327],2:[1,.177,.053],1.25:[.12,1,.54]}).map(([t,a])=>[t,{id:6,lamp:a,dye:t==="1"?[.015,.034,.054]:a.map(e=>.175-.144*e)}]));function $(t){const a=W(t.fill),e=Math.max(...a,.025);return{id:t.splitInk?10:9,lamp:a.map(s=>.14+.86*s/e),dye:a.map(s=>.16-.141*s/e)}}function X(t,a){return!t.el||!t.fill||!(t.glass||t.splitInk)||t.type>2||t.el.matches(".k-target,.m-was")?null:Z(t,a)}const St=[new WeakMap,new WeakMap];function At(t,a){const e=St[a?1:0];return e.has(t)||e.set(t,t.fill?Z(t,a):N),e.get(t)}function Z(t,a){const e=t.el;if(t.splitInk)return $(t);if(e.matches(".fw-visit"))return K;if(e.matches('.fb-ghost-under-triad,html[data-fb-ghost="1"] :is(.is-mini,.k-ghost)'))return{...U,edge:t.skc||t.ink};const s=window.IntervalMarks?.roleOf(e.__n);return!s||s==="rest"?N:e.matches(".is-open")?{...U,band:2,edge:t.skc||t.ink,lamp:V[t.type]?.lamp||N.lamp}:e.matches(".is-dim,.k-ghost,.is-bx.t-pn:not(.k-tonic)")?{...U,edge:t.skc||t.ink}:s==="scale"||s==="passing"||s==="other"?e.matches(".p-b,.is-mini.s-sq")?U:N:s!=="home"&&e.matches('.is-bx,[class*="t-dg"],[style*="--n1:"],[style*="--n2:"]')?$(t):e.matches(".p-b,.t-a,.t-pn,.k-chromatic,.is-mini.s-sq")?U:s==="tone"&&!a?ut:Mt[s]===t.type?V[t.type]:U}const qt=(t,a)=>{const e=[];try{for(const s of a.el.querySelectorAll(".udf-n-ring > *")){const n=getComputedStyle(s);if(n.display==="none"||n.visibility==="hidden"||n.stroke==="none"||parseFloat(n.strokeOpacity||"1")<.05)continue;const c=t.xf(s);if(!c)continue;const d=Math.hypot(c.a,c.b),r=(n.strokeDasharray||"none").split(/[ ,]+/).map(parseFloat).filter(f=>f>=0),u=(n.stroke.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/)||[0,0,0,0]).slice(1,4).map(f=>Math.round(+f)),p=f=>Math.min(4095,Math.round(f*16)),w=+s.getAttribute("r")||+s.getAttribute("data-r")||0;e.push([w*d,(parseFloat(n.strokeWidth)||1)*d,r.length>=2?p(r[0]*d)*4096+p(r[1]*d):0,u[0]*65536+u[1]*256+u[2]])}}catch{}return e};function Lt(t,a,e){const s=new Map;t.forEach((c,d)=>{const r=c.el?.__n;r&&c.glass&&c.fill&&!c.el.classList.contains("m-was")&&s.set(r.f*32+r.s,d)});const n=[0,0,0,0];return(c,d,r,u)=>{const p=c.el?.__n;return p?[-1,1].map(w=>{const f=s.get(p.f*32+p.s+w),b=t[f];if(!b)return n;const x=10*f,o=(a?a[x]:b.x)-d,m=r-(a?a[x+1]:b.y),g=Math.hypot(o,m);if(g<1)return n;if(e&&a){const v=c.M*u,S=b.type===1?0:b.type===2?1:b.type===0?2:3,z=a[x+4]/13-.31*a[x+3];return[o/v,m/v,-a[x+3]*e/v,S*128+Math.max(0,Math.min(127,8+Math.round(32*z*e/v)))]}const _=Math.max(0,g-c.M*u-b.M),A=Math.max(0,1-_/(1.6*b.M))**2*(a?a[x+5]:1),[h,i,l]=b.fill;return[-A,o/g,m/g,Math.round(h)*65536+Math.round(i)*256+Math.round(l)]}):[n,n]}}function lt(t){return!t.visible||document.hidden||t.host.closest('.udf-reduced,[data-motion="reduce"]')||matchMedia("(prefers-reduced-motion: reduce)").matches}function Q(t){const a=t.host?.style;if(!a)return;if(!t.study||!t.box){t._studyCss&&(a.removeProperty("--study-x"),a.removeProperty("--study-y"),a.removeProperty("--study-rx"),a.removeProperty("--study-ry"),t._studyCss="");return}const[e,s,n,c]=t.study,d=Math.round(t.box.offsetLeft-t.box.scrollLeft+e),r=Math.round(t.box.offsetTop-t.box.scrollTop+(t.H-s)),u=Math.round(Math.max(40,n*1.45)),p=Math.round(Math.max(40,c*1.45)),w=d+","+r+","+u+","+p;w!==t._studyCss&&(t._studyCss=w,a.setProperty("--study-x",d+"px"),a.setProperty("--study-y",r+"px"),a.setProperty("--study-rx",u+"px"),a.setProperty("--study-ry",p+"px"))}function Ft(t,a,e){const s=t.host.__udf,n=s?.geometry,c=t.studyTarget,d=a==="lane",r=e&&n&&[a,n.vert,n.lh,n.sp,n.from,n.to,n.ss,d?n.across:[n.fw,t.W,t.H],s.instrument?.midi,s.instrument?.starts,s.instrument?.capo].join("/"),u=r===t.studySheet;if(u&&String(c)===String(e))return;const p=d&&n?n.vert?0:1:null;if(u&&t.studyMove&&c&&e&&(d?Math.abs(c[p]-e[p])<.01:e.every((x,o)=>Math.abs(x-c[o])<.01))){t.studyTarget=e;return}const w=t.study;let f=!1,b=144;if(r&&u&&c&&w&&t.liveOn&&!lt(t)&&(d||a==="hand"||a==="grip")){const x=t.box,o=x.scrollLeft,m=t.H-x.scrollTop,g=x.clientWidth,_=x.clientHeight,A=([l,v])=>(p===1||l>o&&l<o+g)&&(p===0||v>m-_&&v<m),h=l=>d?Math.abs(e[p]-l[p])<=n.ss+1:Math.abs(e[0]-l[0])<Math.min(g*.4,l[2],e[2])&&Math.abs(e[1]-l[1])<Math.min(_*.4,l[3],e[3]),i=d?Math.abs(e[p]-c[p]):Math.abs(e[0]-c[0])+Math.abs(e[1]-c[1]);if(f=i>1&&h(c)&&h(w)&&A(e)&&A(c)&&A(w),f&&d&&t.studyMove){const l=Math.abs(e[p]-w[p]);b*=Math.max(.5,Math.min(1,Math.sqrt(l/i)))}}t.studySheet=r,t.studyTarget=e,t.studyMove=f?{from:w,axis:p,duration:b,start:document.timeline.currentTime??performance.now(),elapsed:0}:null,f||(t.study=e),t.cvSig="",t.valid=null,t.host.toggleAttribute("data-study",!!e),Q(t)}function Et(t){const a=t.studyMove;if(!a)return!1;const e=document.timeline.currentTime??performance.now();a.elapsed+=Math.min(40,Math.max(0,e-(a.at??a.start))),a.at=e;const s=a.elapsed/a.duration;if(s>=1||e-a.start>=300||lt(t))t.study=t.studyTarget,t.studyMove=null;else{const n=s*s*(3-2*s);t.study=t.studyTarget.map((c,d)=>a.axis!=null&&d!==a.axis?c:a.from[d]+(c-a.from[d])*n)}return t.valid=null,Q(t),!!t.studyMove}window.IntervalFolioLit={studyLight:ct,syncStudyGutter:Q,frameStudy(t,a){let e=null;const s=t.host.__udf?.scene,n=s?.study&&(s.activeString!=null?"lane":s.study);if(n&&!s.question&&!t.jam&&!t.host.closest('[data-question],[data-study-light="off"]')&&!matchMedia("(forced-colors:active), (prefers-contrast:more)").matches){const c=[["lane",".udf-lane.is-active",1.55,22],["grip",'.udf-hull:is([class*=" t-bxf-"],.t-sel,.t-chord) .udf-hull-a',1.63,46],["pitch",".udf-n.r-unison .udf-n-ring > *",1.46,55,!0],["route",".udf-link.k-route:not(.is-dim) .udf-link-b,.udf-n.r-held .udf-n-ring > *",1.6,64],["hand",".udf-region:is(.t-cur,.t-sel,.t-focus,.t-win-cur,.t-win-focus)",1.55,44],["voicing",".udf-n:not(.m-was) .udf-n-shape",1.6,49]];for(const[d,r,u,p,w]of c){if(n!==d)continue;const f=[];let b;for(const v of t.svg.querySelectorAll(r))if(a.has(v)||d==="voicing"&&t.marks.some(S=>S.shapeEl===v&&S.glass)){const S=v.closest(".udf-n");let z;if(S?.__xy){const k=b||=S.parentNode.getScreenCTM();if(!k)continue;const y=new DOMPoint(S.__xy.x,S.__xy.y).matrixTransform(k),M=v.getBBox();z=new DOMRect(y.x+M.x*k.a,y.y+M.y*k.d,M.width*k.a,M.height*k.d)}else z=v.getBoundingClientRect();(z.width||z.height)&&f.push(z)}if(!f.length)continue;const x=t.area.getBoundingClientRect();let o=1,m=0;if(w&&f.length>1){const v=f[0];let S=0;for(const z of f){const k=z.left-v.left+(z.width-v.width)*.5,y=v.top-z.top+(v.height-z.height)*.5,M=Math.hypot(k,y);M>S&&(S=M,o=k/M,m=y/M)}}let g=1/0,_=1/0,A=-1/0,h=-1/0;for(const v of f)for(const S of[v.left-x.left,v.right-x.left])for(const z of[t.H+x.top-v.top,t.H+x.top-v.bottom]){const k=o*S+m*z,y=o*z-m*S;g=Math.min(g,k),A=Math.max(A,k),_=Math.min(_,y),h=Math.max(h,y)}const i=(g+A)*.5,l=(_+h)*.5;e=[o*i-m*l,m*i+o*l,(A-g)*u*.5+p,(h-_)*u*.5+p,o,m];break}}Ft(t,n,e)},VS:gt,FS:_t,cardsInit(t,a){if(H=!1,B?.enabled)try{const e=this.cardsProg(t,a,D.prefix(t));return H=!0,e}catch(e){console.warn("[interval lit] porcelain unavailable:",e.message)}try{return this.cardsProg(t,a)}catch(e){return console.warn("[interval lit] lit cards off:",e&&e.message),null}},cardsProg(t,a,e=""){const s=t.createProgram();if(t.attachShader(s,a(t.VERTEX_SHADER,bt)),t.attachShader(s,a(t.FRAGMENT_SHADER,e+zt)),["a_pos","a_c","a_r","a_f","a_k","a_i","a_g","a_h"].forEach((c,d)=>t.bindAttribLocation(s,d,c)),t.linkProgram(s),!t.getProgramParameter(s,t.LINK_STATUS))throw new Error(t.getProgramInfoLog(s)||"link");const n={};return["u_res","u_size","u_dpr","u_unit","u_night","u_vp","u_mask","u_L","u_LC","u_nL"].forEach(c=>{n[c]=t.getUniformLocation(s,c)}),n.emit=t.getUniformLocation(s,"u_emit[0]"),{p:s,u:n,buf:t.createBuffer()}},cards(t,a,e,s,n,c,d){const r=a.cards,u=(e.marks||[]).filter(i=>i.type<=2),p=e.livePrev,w=(d||[]).filter(i=>i.I>.01).slice(0,6);let f;const b=[],x=[];e.unified=e.grip||e.svg.matches(".udf-neck"),e.cv||(e.cv=document.createElement("canvas"),e.cv.className="ivl-over fo-cards",e.cv.setAttribute("aria-hidden","true"),e.over.before(e.cv),e.cvx=e.cv.getContext("2d"));for(const i of["left","top","width","height"])e.cv.style[i]!==e.glass.style[i]&&(e.cv.style[i]=e.glass.style[i]);(e.cv.width!==e.cw||e.cv.height!==e.ch)&&(e.cv.width=e.cw,e.cv.height=e.ch,e.cvSig="");const o=w.map(i=>Math.round(i.k.x)+","+Math.round(i.k.y)+","+Math.round(i.I*40)).join(";"),m=[e.geoSig,e.study,e.night?"n":"d",e.vp?e.vp.join(","):"",e.W,e.H,o,e.unified&&e.litSig,p?Array.prototype.join.call(p,","):""].join("|");if(m===e.cvSig&&(!e.clay||e.clayMarks===e.marks)){for(const i of u)(i.glass||e.clayDrawn?.has(i))&&i.fill&&i.el&&!i.el.classList.contains("fo-lit")&&i.el.classList.add("fo-lit");return e.clayDrawn}const g=e.clay&&new Set,_=[],A=new Set;u.forEach((i,l)=>{if(!i.glass&&!e.clay?.selected.has(i)||!i.fill)return;if(!e.clay&&e.sheetInk&&!f&&(f=Lt(u,p,e.study&&e.mMed)),i.fo===void 0){const L=getComputedStyle(i.shapeEl).stroke||"";i.fo=/url\(/.test(L)?1:0}const v=l*10,S=p&&p.length>=v+10,z=S?p[v]:i.x,k=S?p[v+1]:i.y,y=S?p[v+5]:1,M=S?p[v+3]*(e.mMed||i.M)/i.M:1;if(y<.01)return;const F=e.clay?.selected.has(i),E=i.fill.map(Math.round).join(),q=e.night&&dt[E]||i.fill;let I=i.skc||q;if(i.fo&&G(I)<G(q)&&(I=q),i.rings===void 0&&(i.rings=e.sheetInk?[]:qt(e,i),e.night&&(E==="196,190,179"||E==="142,136,126")))for(const L of i.rings)(L[3]===156*65536+150*256+139||L[3]===125*65536+119*256+110)&&(L[3]=196*65536+191*256+183);const R=f?f(i,z,k,M):[0,1].map(L=>i.rings[L]||[0,0,0,0]),T=e.clay?.selected.get(i)||Z(i,e.night),Y=e.unified&&e.voices?.get(i),J=Y?.I||0,Rt=T.id+Math.min(7.9,J)/8;if(J){const L=e.dpr,P=i.M*1.4*M+(i.sw||0)+3,ft=Math.max(0,Math.floor((z-P)*L)),mt=Math.max(0,Math.floor((k-P)*L)),ht=Math.min(e.cw,Math.ceil((z+P)*L))-ft,yt=Math.min(e.ch,Math.ceil((k+P)*L))-mt;ht>0&&yt>0&&x.push([ft,mt,ht,yt])}const tt=T.id>=9?W(i.fill):T.lamp,C=[0,0,(Y?.lift||0)/e.unit],It=i.type===2?e.night?[251,113,72]:[188,51,23]:i.type===0?e.night?[144,185,252]:[38,78,148]:i.type===1.25?e.night?[114,210,171]:[16,98,70]:e.night?[200,188,169]:[58,52,49],Tt=T.id===6&&i.type!==1,et=W(Tt?i.fill:T.band?T.edge||It:i.splitInk||I),pt=Math.max(i.M*1.4*M+(i.sw||0)+7,...i.rings.slice(0,2).map(L=>(L[0]+L[1])*M+2));if(F){const L=e.clay.active.get(i);C[0]=L?.I||0,C[2]=(L?.lift||0)/e.unit,C[1]=B.visibility(e,u,w,i,z,k,C[2]),B.neighbours(e,u,i,z,k,i.M*M,R),g.add(i)}const Ct=[z,e.H-k,i.type+(F?10:0),i.M/(e.mMed||i.M)*M,i.x,e.H-i.y,M,y,tt[0],tt[1],tt[2],0,et[0],et[1],et[2],i.splitAxis||+T.band||0,C[0],C[1],C[2],F?T.id:Rt,...R[0],...R[1]];for(const[L,P]of[[-1,-1],[1,-1],[-1,1],[-1,1],[1,-1],[1,1]])(J?b:_).push(z+L*pt,e.H-k+P*pt,...Ct);A.add(i.el)});for(const i of e.svg.querySelectorAll(".udf-n.fo-lit, .fw-visit.fo-lit"))A.has(i)||i.classList.remove("fo-lit");for(const i of A)i.classList.contains("fo-lit")||i.classList.add("fo-lit");const h=_.length/30;if(b.length&&_.push(...b),e.unified&&e.glassBoxes){for(const i of e.glassBoxes)e.gctx.clearRect(...i);e.glassBoxes=[]}if(t.bindFramebuffer(t.FRAMEBUFFER,null),t.viewport(0,0,e.cw,e.ch),t.enable(t.SCISSOR_TEST),t.scissor(0,0,e.cw,e.ch),t.clearColor(0,0,0,0),t.clear(t.COLOR_BUFFER_BIT),t.disable(t.SCISSOR_TEST),_.length){t.useProgram(r.p);const i=r.u;e.clay&&(xt.bind(t,r,e),j.bind(t,r,e)),t.uniform2f(i.u_res,e.cw,e.ch),t.uniform2f(i.u_size,e.W,e.H),t.uniform1f(i.u_dpr,e.dpr),t.uniform1f(i.u_unit,e.unit),t.uniform1f(i.u_night,e.night?1:0);const l=e.sheet&&e.vp;t.uniform4f(i.u_vp,l?l[0]:0,l?l[1]:0,l?l[2]:0,l?l[3]:0),ct(t,r,e),t.uniform1i(i.u_mask,0);const v=r.la||=new Float32Array(24),S=r.lc||=new Float32Array(18),z=r.sz||=new Float32Array(24);v.fill(0),S.fill(0),z.fill(0),w.forEach((y,M)=>{const F=D?.point(e,y.k)||y.k.live||y.k;v.set([F.x,e.H-F.y,y.I,y.lift||0],M*4);const E=e.clay?e.clay.selected.get(y.k):X(y.k,e.night),q=E?.id===10&&y.k.splitInk,I=q&&(y.k.splitLamp??=$({fill:q}).lamp),R=I?I.reduce((T,Y)=>T*256+Math.round(255*Y),0):0;z.set([F.radius||y.k.M,y.k.type,I?y.k.splitAxis:0,R],M*4),S.set(E?.lamp||[1,.72,.42],M*3)}),t.uniform4fv(i.u_L,v),t.uniform3fv(i.u_LC,S),t.uniform1f(i.u_nL,w.length),t.uniform4fv(i.emit,z),t.bindBuffer(t.ARRAY_BUFFER,r.buf),t.bufferData(t.ARRAY_BUFFER,new Float32Array(_),t.DYNAMIC_DRAW);const k=120;t.vertexAttribPointer(0,2,t.FLOAT,!1,k,0);for(let y=1;y<=7;y++)t.enableVertexAttribArray(y),t.vertexAttribPointer(y,4,t.FLOAT,!1,k,8+(y-1)*16);if(b.length){t.drawArrays(t.TRIANGLES,h,b.length/30);for(const[y,M,F,E]of x)e.gctx.drawImage(s,y,n+M,F,E,y,M,F,E);e.glassBoxes=x,t.clear(t.COLOR_BUFFER_BIT)}t.drawArrays(t.TRIANGLES,0,h);for(let y=1;y<=7;y++)t.disableVertexAttribArray(y);t.bindBuffer(t.ARRAY_BUFFER,a.quad),t.vertexAttribPointer(0,2,t.FLOAT,!1,0,0)}return e.cvx.clearRect(0,0,e.cw,e.ch),e.cvx.drawImage(s,0,n,e.cw,e.ch,0,0,e.cw,e.ch),e.cvSig=m,e.clayMarks=e.clay&&e.marks,e.clayDrawn=g,B?.enabled&&j.legend(e,!!g?.size),g},clayLight(t,a,e,s,n,c,d,r){const u=t.clay?t.clay.selected.get(a.k):X(a.k,t.night);if(!u)return;const p=D?.point(t,a.k)||a.k.live||a.k;d[e*4]=p.x*t.unit,d[e*4+1]=(t.H-p.y)*t.unit,s[e*4+3]=u===K?-2:u===V[1]?-3:-1,s[e*4+1]=(p.radius||a.k.M)/t.mMed;const w=(t.night?.223:.136)*(u===K?.23:u===ut?1.3:1);for(let f=0;f<3;f++)n[e*3+f]=u.lamp[f]*w,c[e*4+f]=u.lamp[f];if(r&&u.id===10&&a.k.splitInk){const f=a.k.splitLamp??=$({fill:a.k.splitInk}).lamp;for(let b=0;b<3;b++)r[e*4+b]=f[b]*w;r[e*4+3]=a.k.splitAxis===2?-3:a.k.splitAxis===-1?-2:-1}},room:D?.room,clayEnabled(t){return H&&!t.clayFailed&&B.neck(t)},cardsOff(t){if(t.voices=t.clay=t.clayDrawn=t.clayMarks=null,t.host.removeAttribute("data-room"),j?.release(t),B?.enabled&&j.legend(t,!1),t.svg)for(const a of t.svg.querySelectorAll(".udf-n.fo-lit, .fw-visit.fo-lit"))a.classList.remove("fo-lit");t.cv&&(t.cv.remove(),t.cv=null,t.cvSig="")},bindPrint(t,a,e){const s=a.printHits?.length||0;if(t.uniform1i(e("wetCount"),s),!s)return;const n=a.printStops||=new Float32Array(32),c=a.printColours||=new Float32Array(32),d=a.printGauges||=new Float32Array(16);a.printHits.forEach(({k:r,I:u,phase:p},w)=>{const f=w*4;n[f]=r.x*a.unit,n[f+1]=r.y*a.unit,n[f+2]=r.M*a.unit*(r.dot?-1:1),n[f+3]=p;const b=V[r.type].lamp;for(let x=0;x<3;x++)c[f+x]=b[x]*u;c[f+3]=r.type,d[w*2]=r.nib*a.unit,d[w*2+1]=a.unit/a.dpr}),t.uniform4fv(e("wetStop[0]"),n),t.uniform4fv(e("wetColour[0]"),c),t.uniform2fv(e("wetGauge[0]"),d)},glsl:[`~4 ~j u_sun;
~4 ~2 u_room;
${nt}
${wt}
${kt}
~4 ~0 u_live;
~4 ~e u_vp;
~4 ~0 u_expo;
~4 ~0 u_vnight;
${ot}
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
if(u_vnight>0.5){~0 t=~f((q-u_vp.zw*~1(0.39,0.16))/u_vp.zw/~1(1.25,0.95));
~2 a=~2(240.,232.,220.)/255.,b=~2(226.,217.,204.)/255.,c=~2(194.,187.,176.)/255.,d=~2(158.,152.,143.)/255.,e=~2(133.,128.,120.)/255.;
~6 t<.25?mix(a,b,t/.25):t<.55?mix(b,c,(t-.25)/.3):t<.82?mix(c,d,(t-.55)/.27):mix(d,e,min((t-.82)/.18,1.));}
~1 d=~1(0.62932,0.777146);
~6 mix(~2(1.0),~2(0.93725,0.92549,0.90588),~7((dot(q-u_vp.zw*0.5,d)/dot(u_vp.zw,d)+ 0.5-0.18)/0.82,0.0,1.0));
}`,`  if(u_vnight>0.5 && u_vp.z>0.5){~1 g=u_vp.xy+~1(p.x,u_size.y-p.y);ko=~1(u_vp.z*0.39-g.x,g.y-u_vp.w*0.16)/480.0;}
~0 dF=sdfAt(pu);
~0 mS=mix(m,1.0-~3(-0.6,0.4,dF),u_live);
~2 Vk=~2(1.0)-(1.0-mS)*(~2(1.0)- mix(~2(~3(-wK,wK,sdfAt(pu+ko*TH))),~9(u_sun,uv).rgb,u_live));
~0 aoC=1.0-~3(-0.35,mix(2.1,2.8,u_vnight),dF);
~0 aoB=1.0-~3(-0.7,mix(9.6,12.0,u_vnight),dF);
~0 ao=1.0 -(1.0-mS)*~7(aoC*mix(0.54,0.64,u_vnight)+ aoB*mix(0.24,0.36,u_vnight),0.0,mix(0.70,0.82,u_vnight));`,"    Vk = min(vec3(1.0), Vk + outd * max(0.0, dip - full));",`  if(u_vp.z>0.5){win=1.0;if(u_vnight>0.5){~1 g=u_vp.xy+~1(p.x,u_size.y-p.y);
Lk=~8(~2(u_vp.z*0.39-g.x,g.y-u_vp.w*0.16,480.0));Ik=0.75/Lk.z;ndk=~7(dot(n,Lk),0.0,1.0);ao*=0.43;
Vk=mix(~2(1.),Vk,~3(.05,.72,Lk.z));}}
${O.paper||""}
`,`  rad*=mix(u_expo,u_grip?mix(.84-.46*max(0.,ik.r-ik.g)-.92*max(0.,ik.b-ik.r),.96-.09*max(0.,ik.r-ik.g),u_vnight):mix(0.84,0.76,u_vnight),icov);
if(u_study.z>0.){
~e seen=~9(u_sun,uv);
~2 direct=~2(0.);
~0 beam=study(p,0.);
if(beam>.001)for(int i=0;i<4;i++){
~2 ray=u_source+~2(pupil(i)*u_source.z-p,0.);
~2 l=~8(ray);
~0 light=seen[i]*irradiance(ray)*max(0.,dot(n,l));
direct+=light*(alb+ggx(n,l,rgh,f0)*mix(.37,.48,ifilm));
}
rad=(alb*ao*(~2(.46,.47,.49)+.4*u_vnight)+direct*beam*~2(1.045,1.,.916)*mix(.85,2.5,u_vnight))
*mix(u_expo,.84,icov);
}
if(u_live>.5)rad*=SDFTEX(uv).gba;`,`  if(u_vp.z>0.5)col*=mix(pageLight(u_vp.xy+~1(p.x,u_size.y-p.y)),~2(1.0),
max((u_grip?.87:.36)*icov,inkEmission)*u_vnight);
if(u_inset){
~1 edge=min(p,u_size-p);
sheetAlpha=~3(0.,.32,ik.a+min(.32,sheetSpill)*~3(0.,3.5,min(edge.x,edge.y)));
}`,`~0 hwR=max(hw*0.65,0.56*~b);
~0 rN=(1.-u_K.y)*(1.-~3(hwR-aa*0.6,hwR+aa*0.6,abs(sdA+0.42*~b)));
cut=max(cut,rN);~0 rg=max(ring,rN)*(1.-lab);
~0 n2=0.;
for(int i=0;i<8;i++)n2 +=~9(~i,(pS+0.95*~1(cos(~0(i)*.785398),sin(~0(i)*.785398)))*~g/~q).b;
~0 brW=mix(2.25,1.15,~5);
~0 br=~7(max(u_K.y,1.0-~5)*exp(-rd/brW)- cut,0.,1.)*aaIn,bq=~7(n2/6.2-cut,0.,1.)*aaIn;
~2 em=~2(1.,.32,.06),go=~2(1.,.72,.28);
seen*=mix(~2(1.),~2(1.,.78,.46),rg)*mix(1.,.62,rg*~5);
body +=(mix(em,go,br)*br*(mix(.55,.24,~5)+ mix(.75,.32,~5)*br)+ mix(em,go,bq)*bq*(.12+.26*bq)+ em*.018*lobe*lobe*exp(-2.2*(thick-1.)))*E*mix(4.15,.12,~5);`,`~0 ie=ik.a*(1.-ik.a)*4.*~3(.06,.28,ik.a);
icov=~7(icov+ie*(.19*(~k(p*1.9+3.7)- .5)+(1.-u_vnight)*.055)- ik.a*(.065*(~k(rot(1.1)*p*.45)- .5)+ .06*fib),0.,1.);
if(u_grip)icov=mix(icov,ik.a,.72);`,`if(ty<2.5){~0 hw=TH+.24*L.w;l=~8(~2(-q/max(~f(q),1e-3)*max(sd,0.4),hw));
direct=on*phi*vis*FW*hw/(sd*sd+hw*hw)*max(dot(nl,l),0.)/max(l.z,.08)*mix(.82,1.,~5)*~7(sd*~g/~b,0.,1.);
if(u_T[j].w<0.){
if(u_F[j].w<0.){
~0 axis=u_F[j].w<-2.5?-q.y:u_F[j].w<-1.5?-q.x:q.x;
~0 width=2.9*sc+.47*max(0.,sd);
castDye=mix(castDye,u_F[j].rgb,~3(-width,width,axis));
}
nl=~8(mix(~2(0.,0.,1.),nl,.38+.49*iw));
~0 size=13.*sc;
~0 a=.85*size;
~0 h=(u_T[j].w<-2.5?.43:.25)*size+.72*L.w;
~0 h2=h*h;
~0 b=(size+sd)*(size+sd)+h2-a*a;
~0 inv=inversesqrt(b*b+4.*a*a*h2);
~0 factor=max(0.,.5*(.5*(1.-b*inv)+a*a*h2*(2.*h2-b)*inv*inv*inv));
~2 low=~8(~2(-q,sqrt(h2)));
~0 relief=~7(dot(mix(n,nl,.18),low)/max(low.z,.08),.44,1.56);
direct=on*vis*factor*phi*mix(.046,.039,~5)*relief;
${O.emission||""}
if(ty!=1.)direct*=exp(-(ty==0.?3.2:ty==1.25?1.4:.86)*max(sd,0.)/size);
}
if(abs(u_room.z)>.5 && u_T[j].w<0. && abs(u_room.z<0.?q.x:q.y)<3.2*~b && sd<13.*sc){
~0 across=abs(u_room.z<0.?q.x:q.y)/~b;
~0 lengthMask=1.-~3(1.*sc,13.*sc,max(0.,sd));
~0 strand=icov*(1.-~3(.48,1.15,across));
~1 centre=u_room.z<0.?~1(L.x/~b*~g/~q.x,uv.y):~1(uv.x,L.y/~b*~g/~q.y);
~0 sheet=~9(u_ink,centre).a;
~0 scatterInk=sheet*exp(-across*1.38)*(.08+.024*form)*(1.-strand);
~0 throughput=on*L.z*vis*lengthMask*sheet*(1.-m);
rad+=castDye*throughput*(strand+scatterInk)*mix(.23,.10,u_vnight);
}
}
`,`glowS*=mix(.3,1.,ifilm);
~0 yg=dot(alb*glowD+glowS,~2(.2126,.7152,.0722)),tf=yg/(yg+TOE*u_vnight*dot(rad,~2(.2126,.7152,.0722))+ 1e-6);
glowD*=tf;glowS*=tf;
if(u_grip){
~e plate=~9(~i,uv);
~0 typeInk=plate.g*plate.a;
rad=rad*(1.-.50*u_vnight*typeInk)+~2(.48*(1.-u_vnight)*typeInk);
}
~0 inkEmission=0.;
if(wetCount>0){
~2 emittedInk=wetPaper(~1(pu.x,u_size.y*~b-pu.y),icov,rad,u_vnight,form-.5,
u_ink,uv,~g/(~q*~b))*(1.-mS);
inkEmission=.88*~3(0.,.42,max(emittedInk.r,max(emittedInk.g,emittedInk.b)));
rad+=emittedInk;
}`,"lampC = mix(vec3(1., .8, .55), mix(vec3(1., .82, .64), vec3(1., .56, .27), neutral), u_night);",`if(u_Rk.w>0.05 && u_K.z<0.5){
~0 rMx=max(u_Rk.r,max(u_Rk.g,u_Rk.b)),rMn=min(u_Rk.r,min(u_Rk.g,u_Rk.b));
~0 dyed=step(0.28,(rMx-rMn)/(rMx+0.02));
if(dyed<0.5 || ~5<0.5){
~0 hw=u_Rk.w*~b,ra=0.55*~b;
~0 rg=(u_K.w>0.5?~3(-0.5*ra,0.5*ra,sdA):1.0-~3(hw-ra,hw+ra,abs(sdA)))*(1.0-lab);
~2 rl=u_Rk.rgb*mix(0.85,0.5,~5)+ trans*u_Rk.rgb*0.6;
rl=~o(rl);
lit=mix(lit,rl,rg*mix(1.0,0.35,dyed));rest=mix(rest,u_Rk.rgb,rg);
}
}`,`if(u_grip){
~e ink=~9(~i,uv);
~0 cover=ink.a*(1.-ink.g)*step(abs(ink.b*15.9375-u_T[j].w),.5);
~0 d=max(0.,abs(sd)-.5*u_T[j].z);
if(d>16. && cover==0.)continue;
~0 spill=(.64*exp(-d*.57)+.36*exp(-d*.25))*mix(2.5,.34,u_vnight);
~0 screen=mix(ty==2.?.27:.21,ty==2.?1.55:1.,u_vnight);
~0 radius=max(1.,u_F[j].y);
~2 dye=chartSource(q/radius,u_F[j].x,u_C[j],ty,.5*u_T[j].z/radius,u_vnight);
if(u_T[j].z>0. && sd<0.)spill*=1.-.88*~3(0.,5.,d);
~2 flux=u_C[j]*spill;
rad+=L.z*chartExposure(dye*cover*screen,flux,(form-.5)*2.,dot(pg,~1(.64,.86)),
u_vnight,ik,ink.a,rad);
if(u_inset)sheetSpill=max(sheetSpill,spill*L.z*mix(1.5,5.4,u_vnight));
continue;
}`],chartDye(t,a){const e=(t.el.classList.contains("is-open")?t.skc:t.fill)||[0,0,0],s=Math.max(...e);if(s-Math.min(...e)<24){const c=a?.76:.4;return[c,c,c]}const n=t.type===2?a?1.52:.99:a?1.14:.86;return e.map(c=>n*Math.pow(c/s,a?3.12:2.2))},rim(t,a,e,s){const n=s.night&&dt[e.fill.map(Math.round).join()]||e.fill;let c=e.skc||n;e.fo&&G(c)<G(n)&&(c=n);const d=W(c);t.uniform4f(a.rk||(a.rk=t.getUniformLocation(a,"u_Rk")),d[0],d[1],d[2],(e.sw||0)/2)},lamp:[1,.59,.24],dye:[1,.35],W:[[1,.8,.55],[1,.62,.3]],live(t,a,e,s,n,c,d){const r=a.live,u=n.unit,p=Math.min(2,n.dpr),w=n.night,f=[-.48,.56,.67],b=[f[0]/f[2],f[1]/f[2]],x=w&&n.sheet&&n.vp,o=n.study&&st(n.study),m=o?[...o.map(h=>h*u),o[2]*u*.2]:x?[(x[2]*.24-x[0])*u,(n.H-x[3]*.16+x[1])*u,150*u,70*u]:[0,0,1,0],g=[[Math.max(1,Math.round(n.W*p)),Math.max(1,Math.round(n.H*p))],[n.W,n.H]];["tSun","tField"].forEach((h,i)=>{n[h]&&n[h+"Z"]===g[i].join("x")||(n[h]||(n[h]=e()),t.activeTexture(t.TEXTURE4),t.bindTexture(t.TEXTURE_2D,n[h]),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,g[i][0],g[i][1],0,t.RGBA,t.UNSIGNED_BYTE,null),s(),n[h+"Z"]=g[i].join("x"))}),(!r.verts||r.verts.length<d*60)&&(r.verts=new Float32Array(Math.max(d*60,60)));const _=d?r.verts.subarray(0,d*60):r.verts.subarray(0,0),A=[-1,-1,1,-1,-1,1,-1,1,1,-1,1,1];for(let h=0,i=0;h<d;h++){const l=h*10,v=c[l]*u,S=(n.H-c[l+1])*u,z=c[l+3],k=c[l+4],y=15.6*z+26+(x||o?Math.hypot(m[0]-v,m[1]-S)/m[2]*1.6+2*m[3]/m[2]:Math.hypot(b[0],b[1]))*k,M=Math.round(Math.min(60,k)*16)+Math.min(.4995,Math.max(0,c[l+5])*.5);for(let F=0;F<6;F++)_[i++]=v+A[F*2]*y,_[i++]=S+A[F*2+1]*y,_[i++]=v,_[i++]=S,_[i++]=c[l+2],_[i++]=z,_[i++]=M,_[i++]=c[l+6],_[i++]=c[l+7],_[i++]=c[l+8]}t.useProgram(r.p),t.bindBuffer(t.ARRAY_BUFFER,r.buf),t.bufferData(t.ARRAY_BUFFER,_,t.DYNAMIC_DRAW),t.vertexAttribPointer(0,2,t.FLOAT,!1,40,0),t.enableVertexAttribArray(1),t.vertexAttribPointer(1,4,t.FLOAT,!1,40,8),t.enableVertexAttribArray(2),t.vertexAttribPointer(2,4,t.FLOAT,!1,40,24),t.uniform2f(r.u.u_wh,n.W*u,n.H*u),t.uniform2f(r.u.u_ko,b[0],b[1]),n.clay&&(n.study?(r.u.u_panel??=t.getUniformLocation(r.p,"u_panel"),t.uniform4f(r.u.u_panel,m[0],m[1],m[2],.2)):D.cast(t,r,n,u,w)),t.uniform4fv(r.u.u_lp||(r.u.u_lp=t.getUniformLocation(r.p,"u_lp")),m),t.bindFramebuffer(t.FRAMEBUFFER,a.fb),t.disable(t.SCISSOR_TEST),t.enable(t.BLEND),t.blendEquation(r.min),t.blendFunc(t.ONE,t.ONE),t.clearColor(1,1,1,1),["tSun","tField"].forEach((h,i)=>{t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,n[h],0),t.viewport(0,0,g[i][0],g[i][1]),t.clear(t.COLOR_BUFFER_BIT),t.uniform1f(r.u.u_mode,o&&!i?-1:i),d&&t.drawArrays(t.TRIANGLES,0,d*6)}),t.disable(t.BLEND),t.blendEquation(t.FUNC_ADD),t.clearColor(0,0,0,0),t.bindFramebuffer(t.FRAMEBUFFER,null),t.disableVertexAttribArray(1),t.disableVertexAttribArray(2),t.bindBuffer(t.ARRAY_BUFFER,a.quad),t.vertexAttribPointer(0,2,t.FLOAT,!1,0,0)},liveStep(t,a){const e=Et(this);this.clay=this.pcTrace||H?j.begin(this,this.pcTrace?At:X):null;const s=this.marks||[],n=new Map,c=this.voices=new Map((this.faces||[]).map(o=>[o.k,o]));for(const o of this.silentPoses||[])c.has(o.k)||c.set(o.k,o);let d=!1;try{for(const o of this.svg.getAnimations?.({subtree:!0})??document.getAnimations()){const m=o.effect&&o.effect.target;if(!m||!this.svg.contains(m))continue;const g=o.playState==="running"||o.pending;for(const _ of[m,m.parentNode])n.set(_,n.get(_)||g)}}catch{}const r=new Float32Array(s.length*10);let u=0,p=null,w=null;for(const o of s){if(o.type>2)continue;let m=o.x,g=o.y,_=1,A=1;const h=o.el?.__pose;if(h){w||=new Map;let q=w.get(o.el.parentNode);q===void 0&&(q=this.xf(o.el.parentNode)||null,w.set(o.el.parentNode,q)),q&&(m=q.a*h.x+q.c*h.y+q.e,g=q.b*h.x+q.d*h.y+q.f),h.scale!=null&&(_=h.scale),h.alpha!=null&&(A=h.alpha),h.moving&&(d=!0)}else{const q=n.get(o.el),I=o.shapeEl&&n.get(o.shapeEl);if((q!==void 0||I!==void 0)&&o.shapeEl&&o.w0>0){(q||I)&&(d=!0);const R=o.shapeEl.getBoundingClientRect();p=p||this.area.getBoundingClientRect(),m=R.left+R.width/2-p.left,g=R.top+R.height/2-p.top,_=Math.max(.05,R.width/o.w0),A=(parseFloat(getComputedStyle(o.el).opacity)||0)*(parseFloat(getComputedStyle(o.shapeEl).opacity)||0)/(o.a0>.05?o.a0:1)}}const i=u*10;if(this.pcTrace&&this.clay?.selected.has(o)){const q=h?.lift??c.get(o)?.lift??0;!window.porcelain?.overhead&&this.depths?.has(o.id)&&(m-=.38*q,g-=1.25*q),o.live=m!==o.x||g!==o.y?{x:m,y:g,radius:o.M}:null,r[i]=m,r[i+1]=g,r[i+2]=o.type+10,r[i+3]=o.M/(this.mMed||o.M||1),r[i+4]=q,r[i+5]=A,u++;continue}const l=o.el&&o.el.classList;l&&(l.contains("fb-custom-off")||l.contains("fb-live-twin")||l.contains("fb-ghost-under-triad")||document.documentElement.dataset.fbGhost==="1"&&(l.contains("is-mini")||l.contains("k-ghost")))&&(A*=o.a0);const v=!!(l&&l.contains("is-small")),S=!!(l&&(l.contains("p-b")||l.contains("is-mini")||l.contains("is-dim")||l.contains("k-ghost"))),z=!!(l&&l.contains("t-pn")),k=this.clay?.selected.has(o),y=this.clay?.active.get(o),M=h?.lift??y?.lift??c.get(o)?.lift??0;h?.lift?(m-=.22*M,g-=.72*M):this.depths?.has(o.id)&&(m-=.38*M,g-=1.25*M),!h&&(o.glass||k)&&(_=1),o.live=m!==o.x||g!==o.y?{x:m,y:g,radius:o.M*_}:null,k&&r.set(this.clay.selected.get(o).dye,i+6),r[i]=m,r[i+1]=g,r[i+2]=o.type+(k?10:0),r[i+3]=_*o.M/(this.mMed||o.M||1);const F=v?.12:S?a*.36:z?a*.76:a,E=this.study&&(k||o.glass)?.31*13*r[i+3]:k?3.68*r[i+3]:F;r[i+4]=Math.max(.06,E+M),r[i+5]=v&&!k?Math.min(.14,A*.14):Math.min(1,A),u++}const f=[u,this.W,this.H,this.night,this.unit,this.dpr,this.study,this.night&&this.sheet&&this.vpSig].join("|"),b=this.livePrev;let x=f===this.liveSig&&!!b;for(let o=0;x&&o<u*10;o++)r[o]!==b[o]&&(x=!1);return this.clay&&D.pose(this,r),x||(this.liveSig=f,this.livePrev=r,this.pcTrace||t.live(this,r,u),this.valid=null),d||e},sheetStep(){const t=performance.now();if(!(t-(this.sheetAt||-1e9)<1500)){this.sheetAt=t;let d=!0,r=this.host.parentElement,u=null;if(this.grip)u=r?.closest(".iv");else for(;r;r=r.parentElement){if(r.classList.contains("iv")){u=r;break}const p=getComputedStyle(r);if(p.backgroundColor!=="rgba(0, 0, 0, 0)"||p.backgroundImage!=="none"){d=!1;break}}this.sheetIv=d?u:null,!!this.sheetIv!=!!this.sheet&&(this.sheet=!!this.sheetIv,this.valid=null)}if(!this.sheet)return;const a=this.area.getBoundingClientRect(),e=this.sheetIv.getBoundingClientRect(),s=this.grip&&this.pcTrace?Math.round:d=>Math.round(d/32)*32,n=[s(a.left-e.left),s(a.top-e.top),Math.round(e.width),Math.round(e.height)],c=n.join(",");c!==this.vpSig&&(this.vpSig=c,this.vp=n,this.valid=null)}}};
