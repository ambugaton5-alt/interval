window.IntervalCreateFolioLight=(vt={})=>{const{Afterlight:W,Porcelain:B,Finish:yt,Studio:C,shaders:D={}}=vt;let H=!1;const et=()=>{if(document.getElementById("fo-defs"))return;if(!document.body){requestAnimationFrame(et);return}const t=document.createElementNS("http://www.w3.org/2000/svg","svg");t.id="fo-defs",t.setAttribute("aria-hidden","true"),t.setAttribute("style","position:absolute;width:0;height:0;overflow:hidden;pointer-events:none");const a=(e,o)=>'<linearGradient id="'+e+'" x1=".18" y1="0" x2=".82" y2="1">'+o.map(([r,c])=>'<stop offset="'+r+'" stop-color="'+c+'"/>').join("")+"</linearGradient>";t.innerHTML="<defs>"+a("fo-n-face",[[0,"#CEC8BD"],[.5,"#C4BEB3"],[1,"#B8B2A7"]])+a("fo-n-edge",[[0,"#D4CCC0"],[.3,"#8F897E"],[.55,"#1E1D1B"],[1,"#0C0C0B"]])+a("fo-d-edge",[[0,"#FFFEFA"],[.45,"#F4F0E8"],[1,"#B9B2A6"]])+"</defs>",document.body.appendChild(t)};et();const xt="attribute vec2 a_pos; attribute vec4 a_c; attribute vec4 a_h; uniform vec2 u_wh; varying vec2 v_p; varying vec4 v_c; varying vec4 v_h; void main(){ v_p = a_pos; v_c = a_c; v_h = a_h; gl_Position = vec4(a_pos / u_wh * 2.0 - 1.0, 0.0, 1.0); }",it=`~0 clayEdge(~1 p,~0 kind){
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
~0 ~a(~1 q,~0 t,~0 s){~6 clayEdge(q/(13.*s),t>9.?t-10.:t)*13.*s;}`,at=`~2 ~z(~2 light,~0 night){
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
}`,nt="~1 pupil(int i){~6 ~1(i<2?-.1:.1,i==0||i==2?-.1:.1);}",_t=`precision highp ~0;
~m ~1 v_p;~m ~e v_c;~m ~e v_h;
~4 ~0 u_mode;~4 ~1 u_ko;~4 ~e u_lp;
${D.edge||""}
${it}
${nt}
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
${D.cast||""}
~0 occ=(1.0-~3(-w,w,~a(q+ko*h,v_c.z,v_c.w)))*al;
~c=~e(~2(1.0-occ),1.0);
}else{
~0 d=~a(q,v_c.z,v_c.w)+(1.0-al)*16.0;
~0 gap=max(0.,d)/max(.1,v_c.w);
~0 lift=max(-.6,h-3.68*v_c.w);
~0 nearPaper=exp(-.235*gap-.19*lift)*al;
~c=~e(~7((d+8.)/32.,0.,1.),1.-nearPaper*v_h.yzw);
}
}`,gt="attribute vec2 a_pos; attribute vec4 a_c; attribute vec4 a_r; attribute vec4 a_f; attribute vec4 a_k; attribute vec4 a_i; attribute vec4 a_g; attribute vec4 a_h; uniform vec2 u_res; uniform float u_dpr; varying vec4 v_c; varying vec4 v_r; varying vec4 v_f; varying vec4 v_k; varying vec4 v_i; varying vec4 v_g; varying vec4 v_h; void main(){ v_c = a_c; v_r = a_r; v_f = a_f; v_k = a_k; v_i = a_i; v_g = a_g; v_h = a_h; gl_Position = vec4(a_pos * u_dpr / u_res * 2.0 - 1.0, 0.0, 1.0); }",rt=`${nt}
~4 ~e u_study;
~4 bool u_grip;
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
}`;function ot([t,a,e,o]){const r=Math.max(410,3.2*Math.max(e,o));return[t-.4*r,a+.6*r,r]}function st(t,a,e){const o=a.u;"u_study"in o||(o.u_grip=t.getUniformLocation(a.p,"u_grip"),o.u_study=t.getUniformLocation(a.p,"u_study"),o.u_source=t.getUniformLocation(a.p,"u_source"),o.u_aim=t.getUniformLocation(a.p,"u_aim")),t.uniform1i(o.u_grip,e.grip?1:0),t.uniform4fv(o.u_study,e.study?e.study.slice(0,4):[0,0,0,0]),e.study&&(t.uniform3fv(o.u_source,ot(e.study)),t.uniform2fv(o.u_aim,e.study.slice(4)),e.studyWindow&&("reveal"in o||(o.reveal=t.getUniformLocation(a.p,"u_reveal")),t.uniform4fv(o.reveal,e.studyWindow)))}const bt=`precision highp ~0;
~m ~e v_c;~m ~e v_r;~m ~e v_f;~m ~e v_k;~m ~e v_i;~m ~e v_g;~m ~e v_h;
~4 ~1 ~q;~4 ~1 u_size;~4 ~0 ~g;~4 ~0 ~b;~4 ~0 ~5;~4 ~e u_vp;
~4 ~j ~i;
~4 ~e u_L[6];~4 ~2 u_LC[6];~4 ~0 u_nL;
~4 ~e u_emit[6];
${it}
${at}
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
${D.optics||""}
${rt}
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
${D.face||""}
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
~0 width=~7(1.4*pxSize,u_grip?.235:.30,.46);
~0 ring=1.-~3(width-.5*pxSize,width+.5*pxSize,inset);
~2 paper=mix(~2(.76,.72,.65),~2(.018,.016,.013),~5);
~2 rule=v_k.rgb*(u_grip?1.-.29*~5:1.+.85*~5);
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
if(u_grip && !pearl){
~0 seat=~3(.05,.29,inset)*top;
~2 clay=ivory?~2(.91,.83,.71):black?~2(.012,.010,.009):
vermilion?mix(.63,.35,~5)*v_k.rgb+~2(.0,.004,.004):base;
incident=mix(incident,clay*(.73+.27*normal.z),seat*.56);
engraving=ivory?~2(.004,.003,.002):~2(1.20,1.15,1.06);
cut=~3(.025,.925,lab);
}
~0 slit=0.;
~2 filament=~2(0.);
if(power>0. && u_grip && pearl && v_k.w>1.5){
~0 width=~7(1.4*pxSize,.235,.46);
~0 aaBand=max(.09,.53*pxSize);
~0 band=1.-~3(aaBand*.45,aaBand*1.68,abs(inset-width*.91));
~2 dye=kind==1.?~2(.29,.144,.044):~2(.69,.052,.009);
incident+=power*dye*band*top*(.65+.35*view);
}else if(power>0.){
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
~0 seatMask=u_grip?1.-.75*~3(.13,.52,inset):1.;
incident+=source*((wrap+.066*halo+.013*spread)*top*seatMask+.044*~s);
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
}`,N=t=>t.map(a=>Math.pow(a/255,2.2)),ct={"196,190,179":[238,234,225],"142,136,126":[238,234,225],"228,94,66":[228,76,46],"240,105,74":[228,76,46],"94,142,226":[64,126,224],"134,169,236":[64,126,224],"36,34,31":[46,43,39],"46,43,39":[46,43,39],"44,41,37":[52,48,43],"50,36,32":[66,44,38],"223,176,74":[232,174,56],"240,181,68":[232,174,56],"125,187,132":[88,154,98]},V=t=>.2126*t[0]+.7152*t[1]+.0722*t[2],wt={home:0,root:2,tone:1,colour:1.25},P={id:8,lamp:[.32,.63,1],dye:[.022,.019,.014]},O={...P,band:!0,dye:[.063,.057,.047]},dt={id:7,lamp:[1,.318,.069],dye:[.184,.18,.177]},Y={id:5,lamp:[1,.62,.3],dye:[.106,.143,.164]},K=Object.fromEntries(Object.entries({0:[.163,.365,1],1:[1,.62,.327],2:[1,.177,.053],1.25:[.12,1,.54]}).map(([t,a])=>[t,{id:6,lamp:a,dye:t==="1"?[.015,.034,.054]:a.map(e=>.175-.144*e)}]));function G(t){const a=N(t.fill),e=Math.max(...a,.025);return{id:t.splitInk?10:9,lamp:a.map(o=>.14+.86*o/e),dye:a.map(o=>.16-.141*o/e)}}function X(t,a){return!t.el||!t.fill||!(t.glass||t.splitInk)||t.type>2||t.el.matches(".k-target,.m-was")?null:Z(t,a)}const kt=[new WeakMap,new WeakMap];function zt(t,a){const e=kt[a?1:0];return e.has(t)||e.set(t,t.fill?Z(t,a):P),e.get(t)}function Z(t,a){const e=t.el;if(t.splitInk)return G(t);if(e.matches(".fw-visit"))return Y;if(e.matches('.fb-ghost-under-triad,html[data-fb-ghost="1"] :is(.is-mini,.k-ghost)'))return{...O,edge:t.skc||t.ink};const o=window.IntervalMarks?.roleOf(e.__n);return!o||o==="rest"?P:e.matches(".is-open")?{...O,band:2,edge:t.skc||t.ink,lamp:K[t.type]?.lamp||P.lamp}:e.matches(".is-dim,.k-ghost,.is-bx.t-pn:not(.k-tonic)")?{...O,edge:t.skc||t.ink}:o==="scale"||o==="passing"||o==="other"?e.matches(".p-b,.is-mini.s-sq")?O:P:o!=="home"&&e.matches('.is-bx,[class*="t-dg"],[style*="--n1:"],[style*="--n2:"]')?G(t):e.matches(".p-b,.t-a,.t-pn,.k-chromatic,.is-mini.s-sq")?O:o==="tone"&&!a?dt:wt[o]===t.type?K[t.type]:O}const Mt=(t,a)=>{const e=[];try{for(const o of a.el.querySelectorAll(".udf-n-ring > *")){const r=getComputedStyle(o);if(r.display==="none"||r.visibility==="hidden"||r.stroke==="none"||parseFloat(r.strokeOpacity||"1")<.05)continue;const c=t.xf(o);if(!c)continue;const u=Math.hypot(c.a,c.b),s=(r.strokeDasharray||"none").split(/[ ,]+/).map(parseFloat).filter(f=>f>=0),l=(r.stroke.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/)||[0,0,0,0]).slice(1,4).map(f=>Math.round(+f)),p=f=>Math.min(4095,Math.round(f*16)),S=+o.getAttribute("r")||+o.getAttribute("data-r")||0;e.push([S*u,(parseFloat(r.strokeWidth)||1)*u,s.length>=2?p(s[0]*u)*4096+p(s[1]*u):0,l[0]*65536+l[1]*256+l[2]])}}catch{}return e};function St(t,a,e){const o=new Map;t.forEach((c,u)=>{const s=c.el?.__n;s&&c.glass&&c.fill&&!c.el.classList.contains("m-was")&&o.set(s.f*32+s.s,u)});const r=[0,0,0,0];return(c,u,s,l)=>{const p=c.el?.__n;return p?[-1,1].map(S=>{const f=o.get(p.f*32+p.s+S),_=t[f];if(!_)return r;const n=10*f,m=(a?a[n]:_.x)-u,h=s-(a?a[n+1]:_.y),x=Math.hypot(m,h);if(x<1)return r;if(e&&a){const y=c.M*l,M=_.type===1?0:_.type===2?1:_.type===0?2:3,w=a[n+4]/13-.31*a[n+3];return[m/y,h/y,-a[n+3]*e/y,M*128+Math.max(0,Math.min(127,8+Math.round(32*w*e/y)))]}const g=Math.max(0,x-c.M*l-_.M),A=Math.max(0,1-g/(1.6*_.M))**2*(a?a[n+5]:1),[k,i,d]=_.fill;return[-A,m/x,h/x,Math.round(k)*65536+Math.round(i)*256+Math.round(d)]}):[r,r]}}function lt(t){return!t.visible||document.hidden||t.host.closest('.udf-reduced,[data-motion="reduce"]')||matchMedia("(prefers-reduced-motion: reduce)").matches}function At(t,a,e){const o=t.host.__udf,r=o?.geometry,c=t.studyTarget,u=a==="lane",s=e&&r&&[a,r.vert,r.lh,r.sp,r.from,r.to,r.ss,u?r.across:[r.fw,t.W,t.H],o.instrument?.midi,o.instrument?.starts,o.instrument?.capo].join("/"),l=s===t.studySheet;if(l&&String(c)===String(e))return;const p=u&&r?r.vert?0:1:null;if(l&&t.studyMove&&c&&e&&(u?Math.abs(c[p]-e[p])<.01:e.every((n,m)=>Math.abs(n-c[m])<.01))){t.studyTarget=e;return}const S=t.study;let f=!1,_=144;if(s&&l&&c&&S&&t.liveOn&&!lt(t)&&(u||a==="hand"||a==="grip")){const n=t.box,m=n.scrollLeft,h=t.H-n.scrollTop,x=n.clientWidth,g=n.clientHeight,A=([d,y])=>(p===1||d>m&&d<m+x)&&(p===0||y>h-g&&y<h),k=d=>u?Math.abs(e[p]-d[p])<=r.ss+1:Math.abs(e[0]-d[0])<Math.min(x*.4,d[2],e[2])&&Math.abs(e[1]-d[1])<Math.min(g*.4,d[3],e[3]),i=u?Math.abs(e[p]-c[p]):Math.abs(e[0]-c[0])+Math.abs(e[1]-c[1]);if(f=i>1&&k(c)&&k(S)&&A(e)&&A(c)&&A(S),f&&u&&t.studyMove){const d=Math.abs(e[p]-S[p]);_*=Math.max(.5,Math.min(1,Math.sqrt(d/i)))}}t.studySheet=s,t.studyTarget=e,t.studyMove=f?{from:S,axis:p,duration:_,start:document.timeline.currentTime??performance.now(),elapsed:0}:null,f||(t.study=e),t.cvSig="",t.valid=null,t.host.toggleAttribute("data-study",!!e)}function Lt(t){const a=t.studyMove;if(!a)return!1;const e=document.timeline.currentTime??performance.now();a.elapsed+=Math.min(40,Math.max(0,e-(a.at??a.start))),a.at=e;const o=a.elapsed/a.duration;if(o>=1||e-a.start>=300||lt(t))t.study=t.studyTarget,t.studyMove=null;else{const r=o*o*(3-2*o);t.study=t.studyTarget.map((c,u)=>a.axis!=null&&u!==a.axis?c:a.from[u]+(c-a.from[u])*r)}return t.valid=null,!!t.studyMove}window.IntervalFolioLit={studyLight:st,frameStudy(t,a){let e=null;const o=t.host.__udf?.scene,r=o?.study&&(o.activeString!=null?"lane":o.study);if(r&&!o.question&&!t.jam&&!t.host.closest('[data-question],[data-study-light="off"]')&&!matchMedia("(forced-colors:active), (prefers-contrast:more)").matches){const c=[["lane",".udf-lane.is-active",1.55,22],["grip",'.udf-hull:is([class*=" t-bxf-"],.t-sel,.t-chord) .udf-hull-a',1.63,46],["pitch",".udf-n.r-unison .udf-n-ring > *",1.46,55,!0],["route",".udf-link.k-route:not(.is-dim) .udf-link-b,.udf-n.r-held .udf-n-ring > *",1.6,64],["hand",".udf-region:is(.t-cur,.t-sel,.t-focus,.t-win-cur,.t-win-focus)",1.55,44],["voicing",".udf-n:not(.m-was) .udf-n-shape",1.6,49]];for(const[u,s,l,p,S]of c){if(r!==u)continue;const f=[];let _;for(const y of t.svg.querySelectorAll(s))if(a.has(y)||u==="voicing"&&t.marks.some(M=>M.shapeEl===y&&M.glass)){const M=y.closest(".udf-n");let w;if(M?.__xy){const b=_||=M.parentNode.getScreenCTM();if(!b)continue;const v=new DOMPoint(M.__xy.x,M.__xy.y).matrixTransform(b),z=y.getBBox();w=new DOMRect(v.x+z.x*b.a,v.y+z.y*b.d,z.width*b.a,z.height*b.d)}else w=y.getBoundingClientRect();(w.width||w.height)&&f.push(w)}if(!f.length)continue;const n=t.area.getBoundingClientRect();let m=1,h=0;if(S&&f.length>1){const y=f[0];let M=0;for(const w of f){const b=w.left-y.left+(w.width-y.width)*.5,v=y.top-w.top+(y.height-w.height)*.5,z=Math.hypot(b,v);z>M&&(M=z,m=b/z,h=v/z)}}let x=1/0,g=1/0,A=-1/0,k=-1/0;for(const y of f)for(const M of[y.left-n.left,y.right-n.left])for(const w of[t.H+n.top-y.top,t.H+n.top-y.bottom]){const b=m*M+h*w,v=m*w-h*M;x=Math.min(x,b),A=Math.max(A,b),g=Math.min(g,v),k=Math.max(k,v)}const i=(x+A)*.5,d=(g+k)*.5;e=[m*i-h*d,h*i+m*d,(A-x)*l*.5+p,(k-g)*l*.5+p,m,h];break}}At(t,r,e)},VS:xt,FS:_t,cardsInit(t,a){if(H=!1,B?.enabled)try{const e=this.cardsProg(t,a,C.prefix(t));return H=!0,e}catch(e){console.warn("[interval lit] porcelain unavailable:",e.message)}try{return this.cardsProg(t,a)}catch(e){return console.warn("[interval lit] lit cards off:",e&&e.message),null}},cardsProg(t,a,e=""){const o=t.createProgram();if(t.attachShader(o,a(t.VERTEX_SHADER,gt)),t.attachShader(o,a(t.FRAGMENT_SHADER,e+bt)),["a_pos","a_c","a_r","a_f","a_k","a_i","a_g","a_h"].forEach((c,u)=>t.bindAttribLocation(o,u,c)),t.linkProgram(o),!t.getProgramParameter(o,t.LINK_STATUS))throw new Error(t.getProgramInfoLog(o)||"link");const r={};return["u_res","u_size","u_dpr","u_unit","u_night","u_vp","u_mask","u_L","u_LC","u_nL"].forEach(c=>{r[c]=t.getUniformLocation(o,c)}),r.emit=t.getUniformLocation(o,"u_emit[0]"),{p:o,u:r,buf:t.createBuffer()}},cards(t,a,e,o,r,c,u){const s=a.cards,l=(e.marks||[]).filter(i=>i.type<=2),p=e.livePrev,S=(u||[]).filter(i=>i.I>.01).slice(0,6);let f;const _=[],n=[];e.unified=e.grip||e.svg.matches(".udf-neck"),e.cv||(e.cv=document.createElement("canvas"),e.cv.className="ivl-over fo-cards",e.cv.setAttribute("aria-hidden","true"),e.over.before(e.cv),e.cvx=e.cv.getContext("2d"));for(const i of["left","top","width","height"])e.cv.style[i]!==e.glass.style[i]&&(e.cv.style[i]=e.glass.style[i]);(e.cv.width!==e.cw||e.cv.height!==e.ch)&&(e.cv.width=e.cw,e.cv.height=e.ch,e.cvSig="");const m=S.map(i=>Math.round(i.k.x)+","+Math.round(i.k.y)+","+Math.round(i.I*40)).join(";"),h=[e.geoSig,e.study,e.night?"n":"d",e.vp?e.vp.join(","):"",e.W,e.H,m,e.unified&&e.litSig,p?Array.prototype.join.call(p,","):""].join("|");if(h===e.cvSig&&(!e.clay||e.clayMarks===e.marks)){for(const i of l)(i.glass||e.clayDrawn?.has(i))&&i.fill&&i.el&&!i.el.classList.contains("fo-lit")&&i.el.classList.add("fo-lit");return e.clayDrawn}const x=e.clay&&new Set,g=[],A=new Set;l.forEach((i,d)=>{if(!i.glass&&!e.clay?.selected.has(i)||!i.fill)return;if(!e.clay&&e.sheetInk&&!f&&(f=St(l,p,e.study&&e.mMed)),i.fo===void 0){const L=getComputedStyle(i.shapeEl).stroke||"";i.fo=/url\(/.test(L)?1:0}const y=d*10,M=p&&p.length>=y+10,w=M?p[y]:i.x,b=M?p[y+1]:i.y,v=M?p[y+5]:1,z=M?p[y+3]*(e.mMed||i.M)/i.M:1;if(v<.01)return;const F=e.clay?.selected.has(i),q=i.fill.map(Math.round).join(),R=e.night&&ct[q]||i.fill;let T=i.skc||R;if(i.fo&&V(T)<V(R)&&(T=R),i.rings===void 0&&(i.rings=e.sheetInk?[]:Mt(e,i),e.night&&(q==="196,190,179"||q==="142,136,126")))for(const L of i.rings)(L[3]===156*65536+150*256+139||L[3]===125*65536+119*256+110)&&(L[3]=196*65536+191*256+183);const j=f?f(i,w,b,z):[0,1].map(L=>i.rings[L]||[0,0,0,0]),E=e.clay?.selected.get(i)||Z(i,e.night),$=e.unified&&e.voices?.get(i),Q=$?.I||0,Ft=E.id+Math.min(7.9,Q)/8;if(Q){const L=e.dpr,U=i.M*1.4*z+(i.sw||0)+3,pt=Math.max(0,Math.floor((w-U)*L)),ft=Math.max(0,Math.floor((b-U)*L)),mt=Math.min(e.cw,Math.ceil((w+U)*L))-pt,ht=Math.min(e.ch,Math.ceil((b+U)*L))-ft;mt>0&&ht>0&&n.push([pt,ft,mt,ht])}const J=E.id>=9?N(i.fill):E.lamp,I=[0,0,($?.lift||0)/e.unit],Rt=i.type===2?e.night?[251,113,72]:[188,51,23]:i.type===0?e.night?[144,185,252]:[38,78,148]:i.type===1.25?e.night?[114,210,171]:[16,98,70]:e.night?[200,188,169]:[58,52,49],qt=E.id===6&&i.type!==1,tt=N(qt?i.fill:E.band?E.edge||Rt:i.splitInk||T),ut=Math.max(i.M*1.4*z+(i.sw||0)+7,...i.rings.slice(0,2).map(L=>(L[0]+L[1])*z+2));if(F){const L=e.clay.active.get(i);I[0]=L?.I||0,I[2]=(L?.lift||0)/e.unit,I[1]=B.visibility(e,l,S,i,w,b,I[2]),B.neighbours(e,l,i,w,b,i.M*z,j),x.add(i)}const Et=[w,e.H-b,i.type+(F?10:0),i.M/(e.mMed||i.M)*z,i.x,e.H-i.y,z,v,J[0],J[1],J[2],0,tt[0],tt[1],tt[2],i.splitAxis||+E.band||0,I[0],I[1],I[2],F?E.id:Ft,...j[0],...j[1]];for(const[L,U]of[[-1,-1],[1,-1],[-1,1],[-1,1],[1,-1],[1,1]])(Q?_:g).push(w+L*ut,e.H-b+U*ut,...Et);A.add(i.el)});for(const i of e.svg.querySelectorAll(".udf-n.fo-lit, .fw-visit.fo-lit"))A.has(i)||i.classList.remove("fo-lit");for(const i of A)i.classList.contains("fo-lit")||i.classList.add("fo-lit");const k=g.length/30;if(_.length&&g.push(..._),e.unified&&e.glassBoxes){for(const i of e.glassBoxes)e.gctx.clearRect(...i);e.glassBoxes=[]}if(t.bindFramebuffer(t.FRAMEBUFFER,null),t.viewport(0,0,e.cw,e.ch),t.enable(t.SCISSOR_TEST),t.scissor(0,0,e.cw,e.ch),t.clearColor(0,0,0,0),t.clear(t.COLOR_BUFFER_BIT),t.disable(t.SCISSOR_TEST),g.length){t.useProgram(s.p);const i=s.u;e.clay&&(yt.bind(t,s,e),W.bind(t,s,e)),t.uniform2f(i.u_res,e.cw,e.ch),t.uniform2f(i.u_size,e.W,e.H),t.uniform1f(i.u_dpr,e.dpr),t.uniform1f(i.u_unit,e.unit),t.uniform1f(i.u_night,e.night?1:0);const d=e.sheet&&e.vp;t.uniform4f(i.u_vp,d?d[0]:0,d?d[1]:0,d?d[2]:0,d?d[3]:0),st(t,s,e),t.uniform1i(i.u_mask,0);const y=new Float32Array(24),M=new Float32Array(18),w=new Float32Array(24);S.forEach((v,z)=>{const F=C?.point(e,v.k)||v.k.live||v.k;y.set([F.x,e.H-F.y,v.I,v.lift||0],z*4);const q=e.clay?e.clay.selected.get(v.k):X(v.k,e.night),R=q?.id===10&&v.k.splitInk,T=R&&(v.k.splitLamp??=G({fill:R}).lamp),j=T?T.reduce((E,$)=>E*256+Math.round(255*$),0):0;w.set([F.radius||v.k.M,v.k.type,T?v.k.splitAxis:0,j],z*4),M.set(q?.lamp||[1,.72,.42],z*3)}),t.uniform4fv(i.u_L,y),t.uniform3fv(i.u_LC,M),t.uniform1f(i.u_nL,S.length),t.uniform4fv(i.emit,w),t.bindBuffer(t.ARRAY_BUFFER,s.buf),t.bufferData(t.ARRAY_BUFFER,new Float32Array(g),t.DYNAMIC_DRAW);const b=120;t.vertexAttribPointer(0,2,t.FLOAT,!1,b,0);for(let v=1;v<=7;v++)t.enableVertexAttribArray(v),t.vertexAttribPointer(v,4,t.FLOAT,!1,b,8+(v-1)*16);if(_.length){t.drawArrays(t.TRIANGLES,k,_.length/30);for(const[v,z,F,q]of n)e.gctx.drawImage(o,v,r+z,F,q,v,z,F,q);e.glassBoxes=n,t.clear(t.COLOR_BUFFER_BIT)}t.drawArrays(t.TRIANGLES,0,k);for(let v=1;v<=7;v++)t.disableVertexAttribArray(v);t.bindBuffer(t.ARRAY_BUFFER,a.quad),t.vertexAttribPointer(0,2,t.FLOAT,!1,0,0)}return e.cvx.clearRect(0,0,e.cw,e.ch),e.cvx.drawImage(o,0,r,e.cw,e.ch,0,0,e.cw,e.ch),e.cvSig=h,e.clayMarks=e.clay&&e.marks,e.clayDrawn=x,B?.enabled&&W.legend(e,!!x?.size),x},clayLight(t,a,e,o,r,c,u,s){const l=t.clay?t.clay.selected.get(a.k):X(a.k,t.night);if(!l)return;const p=C?.point(t,a.k)||a.k.live||a.k;u[e*4]=p.x*t.unit,u[e*4+1]=(t.H-p.y)*t.unit,o[e*4+3]=l===Y?-2:l===K[1]?-3:-1,o[e*4+1]=(p.radius||a.k.M)/t.mMed;const S=(t.night?.223:.136)*(l===Y?.23:l===dt?1.3:1);for(let f=0;f<3;f++)r[e*3+f]=l.lamp[f]*S,c[e*4+f]=l.lamp[f];if(s&&l.id===10&&a.k.splitInk){const f=a.k.splitLamp??=G({fill:a.k.splitInk}).lamp;for(let _=0;_<3;_++)s[e*4+_]=f[_]*S;s[e*4+3]=a.k.splitAxis===2?-3:a.k.splitAxis===-1?-2:-1}},room:C?.room,clayEnabled(t){return H&&!t.clayFailed&&B.neck(t)},cardsOff(t){if(t.voices=t.clay=t.clayDrawn=t.clayMarks=null,t.host.removeAttribute("data-room"),W?.release(t),B?.enabled&&W.legend(t,!1),t.svg)for(const a of t.svg.querySelectorAll(".udf-n.fo-lit, .fw-visit.fo-lit"))a.classList.remove("fo-lit");t.cv&&(t.cv.remove(),t.cv=null,t.cvSig="")},glsl:[`~4 ~j u_sun;
~4 ~e u_reveal;
~4 ~2 u_room;
${at}
~4 ~0 u_live;
~4 ~e u_vp;
~4 ~0 u_expo;
~4 ~0 u_vnight;
${rt}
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
}`,`  if(u_vnight>0.5 && u_vp.z>0.5){~1 g=u_vp.xy+~1(p.x,u_size.y-p.y);ko=~1(u_vp.z*0.24-g.x,g.y-u_vp.w*0.16)/150.0;}
~0 dF=sdfAt(pu);
~0 mS=mix(m,1.0-~3(-0.6,0.4,dF),u_live);
~2 Vk=~2(1.0)-(1.0-mS)*(~2(1.0)- mix(~2(~3(-wK,wK,sdfAt(pu+ko*TH))),~9(u_sun,uv).rgb,u_live));
~0 aoC=1.0-~3(-0.35,mix(2.1,2.8,u_vnight),dF);
~0 aoB=1.0-~3(-0.7,mix(9.6,12.0,u_vnight),dF);
~0 ao=1.0 -(1.0-mS)*~7(aoC*mix(0.54,0.64,u_vnight)+ aoB*mix(0.24,0.36,u_vnight),0.0,mix(0.70,0.82,u_vnight));`,"    Vk = min(vec3(1.0), Vk + outd * max(0.0, dip - full));",`  if(u_vp.z>0.5){win=1.0;if(u_vnight>0.5){~1 g=u_vp.xy+~1(p.x,u_size.y-p.y);
Lk=~8(~2(u_vp.z*0.24-g.x,g.y-u_vp.w*0.16,150.0));Ik=0.75/Lk.z;ndk=~7(dot(n,Lk),0.0,1.0);ao*=0.43;
Vk=mix(~2(1.),Vk,~3(.05,.72,Lk.z));}}
${D.paper||""}
`,`  rad*=mix(u_expo,mix(0.84,0.76,u_vnight),icov);
if(u_study.z>0.){
~e seen=~9(u_sun,uv);
~2 direct=~2(0.);
~0 beam=study(p,0.);
if(beam>.001)for(int i=0;i<4;i++){
~2 ray=u_source+~2(pupil(i)*u_source.z-p,0.);
~2 l=~8(ray);
~1 q=abs(p+2.6*ray.xy/ray.z-u_reveal.xy)-u_reveal.zw+12.;
~0 pass=1.-~3(11.45,12.55,~f(max(q,0.)));
~0 light=pass*seen[i]*irradiance(ray)*max(0.,dot(n,l));
direct+=light*(alb+ggx(n,l,rgh,f0)*mix(.37,.48,ifilm));
}
rad=(alb*ao*(~2(.46,.47,.49)+.4*u_vnight)+direct*beam*~2(1.045,1.,.916)*mix(.85,2.5,u_vnight))
*mix(u_expo,.84,icov);
}
if(u_live>.5)rad*=SDFTEX(uv).gba;`,"  if (u_vp.z > 0.5) col *= mix(pageLight(u_vp.xy + vec2(p.x, u_size.y - p.y)), vec3(1.0), (u_grip ? .87 : .36) * u_vnight * icov);",`~0 hwR=max(hw*0.65,0.56*~b);
~0 rN=(1.-u_K.y)*(1.-~3(hwR-aa*0.6,hwR+aa*0.6,abs(sdA+0.42*~b)));
cut=max(cut,rN);~0 rg=max(ring,rN)*(1.-lab);
~0 n2=0.;
for(int i=0;i<8;i++)n2 +=~9(~i,(pS+0.95*~1(cos(~0(i)*.785398),sin(~0(i)*.785398)))*~g/~q).b;
~0 brW=mix(2.25,1.15,~5);
~0 br=~7(max(u_K.y,1.0-~5)*exp(-rd/brW)- cut,0.,1.)*aaIn,bq=~7(n2/6.2-cut,0.,1.)*aaIn;
~2 em=~2(1.,.32,.06),go=~2(1.,.72,.28);
seen*=mix(~2(1.),~2(1.,.78,.46),rg)*mix(1.,.62,rg*~5);
body +=(mix(em,go,br)*br*(mix(.55,.24,~5)+ mix(.75,.32,~5)*br)+ mix(em,go,bq)*bq*(.12+.26*bq)+ em*.018*lobe*lobe*exp(-2.2*(thick-1.)))*E*mix(4.15,.12,~5);`,`~0 ie=ik.a*(1.-ik.a)*4.*~3(.06,.28,ik.a);
icov=~7(icov+ie*(.19*(~k(p*1.9+3.7)- .5)+(1.-u_vnight)*.055)- ik.a*(.065*(~k(rot(1.1)*p*.45)- .5)+ .06*fib),0.,1.);`,`if(ty<2.5){~0 hw=TH+.24*L.w;l=~8(~2(-q/max(~f(q),1e-3)*max(sd,0.4),hw));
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
${D.emission||""}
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
glowD*=tf;glowS*=tf;`,"lampC = mix(vec3(1., .8, .55), mix(vec3(1., .82, .64), vec3(1., .56, .27), neutral), u_night);",`if(u_Rk.w>0.05 && u_K.z<0.5){
~0 rMx=max(u_Rk.r,max(u_Rk.g,u_Rk.b)),rMn=min(u_Rk.r,min(u_Rk.g,u_Rk.b));
~0 dyed=step(0.28,(rMx-rMn)/(rMx+0.02));
if(dyed<0.5 || ~5<0.5){
~0 hw=u_Rk.w*~b,ra=0.55*~b;
~0 rg=(u_K.w>0.5?~3(-0.5*ra,0.5*ra,sdA):1.0-~3(hw-ra,hw+ra,abs(sdA)))*(1.0-lab);
~2 rl=u_Rk.rgb*mix(0.85,0.5,~5)+ trans*u_Rk.rgb*0.6;
rl=~o(rl);
lit=mix(lit,rl,rg*mix(1.0,0.35,dyed));rest=mix(rest,u_Rk.rgb,rg);
}
}`],rim(t,a,e,o){const r=o.night&&ct[e.fill.map(Math.round).join()]||e.fill;let c=e.skc||r;e.fo&&V(c)<V(r)&&(c=r);const u=N(c);t.uniform4f(a.rk||(a.rk=t.getUniformLocation(a,"u_Rk")),u[0],u[1],u[2],(e.sw||0)/2)},lamp:[1,.59,.24],dye:[1,.35],W:[[1,.8,.55],[1,.62,.3]],live(t,a,e,o,r,c,u){const s=a.live,l=r.unit,p=Math.min(2,r.dpr),S=r.night,f=[-.48,.56,.67],_=[f[0]/f[2],f[1]/f[2]],n=S&&r.sheet&&r.vp,m=r.study&&ot(r.study),h=m?[...m.map(k=>k*l),m[2]*l*.2]:n?[(n[2]*.24-n[0])*l,(r.H-n[3]*.16+n[1])*l,150*l,70*l]:[0,0,1,0],x=[[Math.max(1,Math.round(r.W*p)),Math.max(1,Math.round(r.H*p))],[r.W,r.H]];["tSun","tField"].forEach((k,i)=>{r[k]&&r[k+"Z"]===x[i].join("x")||(r[k]||(r[k]=e()),t.activeTexture(t.TEXTURE4),t.bindTexture(t.TEXTURE_2D,r[k]),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,x[i][0],x[i][1],0,t.RGBA,t.UNSIGNED_BYTE,null),o(),r[k+"Z"]=x[i].join("x"))});const g=new Float32Array(u*6*10),A=[-1,-1,1,-1,-1,1,-1,1,1,-1,1,1];for(let k=0,i=0;k<u;k++){const d=k*10,y=c[d]*l,M=(r.H-c[d+1])*l,w=c[d+3],b=c[d+4],v=15.6*w+26+(n||m?Math.hypot(h[0]-y,h[1]-M)/h[2]*1.6+2*h[3]/h[2]:Math.hypot(_[0],_[1]))*b,z=Math.round(Math.min(60,b)*16)+Math.min(.4995,Math.max(0,c[d+5])*.5);for(let F=0;F<6;F++)g[i++]=y+A[F*2]*v,g[i++]=M+A[F*2+1]*v,g[i++]=y,g[i++]=M,g[i++]=c[d+2],g[i++]=w,g[i++]=z,g[i++]=c[d+6],g[i++]=c[d+7],g[i++]=c[d+8]}t.useProgram(s.p),t.bindBuffer(t.ARRAY_BUFFER,s.buf),t.bufferData(t.ARRAY_BUFFER,g,t.DYNAMIC_DRAW),t.vertexAttribPointer(0,2,t.FLOAT,!1,40,0),t.enableVertexAttribArray(1),t.vertexAttribPointer(1,4,t.FLOAT,!1,40,8),t.enableVertexAttribArray(2),t.vertexAttribPointer(2,4,t.FLOAT,!1,40,24),t.uniform2f(s.u.u_wh,r.W*l,r.H*l),t.uniform2f(s.u.u_ko,_[0],_[1]),r.clay&&(r.study?(s.u.u_panel??=t.getUniformLocation(s.p,"u_panel"),t.uniform4f(s.u.u_panel,h[0],h[1],h[2],.2)):C.cast(t,s,r,l,S)),t.uniform4fv(s.u.u_lp||(s.u.u_lp=t.getUniformLocation(s.p,"u_lp")),h),t.bindFramebuffer(t.FRAMEBUFFER,a.fb),t.disable(t.SCISSOR_TEST),t.enable(t.BLEND),t.blendEquation(s.min),t.blendFunc(t.ONE,t.ONE),t.clearColor(1,1,1,1),["tSun","tField"].forEach((k,i)=>{t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,r[k],0),t.viewport(0,0,x[i][0],x[i][1]),t.clear(t.COLOR_BUFFER_BIT),t.uniform1f(s.u.u_mode,m&&!i?-1:i),u&&t.drawArrays(t.TRIANGLES,0,u*6)}),t.disable(t.BLEND),t.blendEquation(t.FUNC_ADD),t.clearColor(0,0,0,0),t.bindFramebuffer(t.FRAMEBUFFER,null),t.disableVertexAttribArray(1),t.disableVertexAttribArray(2),t.bindBuffer(t.ARRAY_BUFFER,a.quad),t.vertexAttribPointer(0,2,t.FLOAT,!1,0,0)},liveStep(t,a){const e=Lt(this);if(this.study){const n=this.box,m=n.clientWidth/2,h=n.clientHeight/2,x=[n.scrollLeft+m,this.H-n.scrollTop-h,m,h];String(x)!==String(this.studyWindow)&&(this.studyWindow=x,this.valid=null)}this.clay=this.pcTrace||H?W.begin(this,this.pcTrace?zt:X):null;const o=this.marks||[],r=new Map,c=this.voices=new Map((this.faces||[]).map(n=>[n.k,n]));for(const n of this.silentPoses||[])c.has(n.k)||c.set(n.k,n);let u=!1;try{for(const n of this.svg.getAnimations?.({subtree:!0})??document.getAnimations()){const m=n.effect&&n.effect.target;if(!m||!this.svg.contains(m))continue;const h=n.playState==="running"||n.pending;for(const x of[m,m.parentNode])r.set(x,r.get(x)||h)}}catch{}const s=new Float32Array(o.length*10);let l=0,p=null;for(const n of o){if(n.type>2)continue;let m=n.x,h=n.y,x=1,g=1;const A=r.get(n.el),k=n.shapeEl&&r.get(n.shapeEl);if((A!==void 0||k!==void 0)&&n.shapeEl&&n.w0>0){(A||k)&&(u=!0);const R=n.shapeEl.getBoundingClientRect();p=p||this.area.getBoundingClientRect(),m=R.left+R.width/2-p.left,h=R.top+R.height/2-p.top,x=Math.max(.05,R.width/n.w0),g=(parseFloat(getComputedStyle(n.el).opacity)||0)*(parseFloat(getComputedStyle(n.shapeEl).opacity)||0)/(n.a0>.05?n.a0:1)}const i=l*10;if(this.pcTrace&&this.clay?.selected.has(n)){const R=c.get(n)?.lift??0;!window.porcelain?.overhead&&this.depths?.has(n.id)&&(m-=.38*R,h-=1.25*R),n.live=m!==n.x||h!==n.y?{x:m,y:h,radius:n.M}:null,s[i]=m,s[i+1]=h,s[i+2]=n.type+10,s[i+3]=n.M/(this.mMed||n.M||1),s[i+4]=R,s[i+5]=g,l++;continue}const d=n.el&&n.el.classList;d&&(d.contains("fb-custom-off")||d.contains("fb-live-twin")||d.contains("fb-ghost-under-triad")||document.documentElement.dataset.fbGhost==="1"&&(d.contains("is-mini")||d.contains("k-ghost")))&&(g*=n.a0);const y=!!(d&&d.contains("is-small")),M=!!(d&&(d.contains("p-b")||d.contains("is-mini")||d.contains("is-dim")||d.contains("k-ghost"))),w=!!(d&&d.contains("t-pn")),b=this.clay?.selected.has(n),z=this.clay?.active.get(n)?.lift??c.get(n)?.lift??0;this.depths?.has(n.id)&&(m-=.38*z,h-=1.25*z),(n.glass||b)&&(x=1),n.live=m!==n.x||h!==n.y?{x:m,y:h,radius:n.M*x}:null,b&&s.set(this.clay.selected.get(n).dye,i+6),s[i]=m,s[i+1]=h,s[i+2]=n.type+(b?10:0),s[i+3]=x*n.M/(this.mMed||n.M||1);const F=y?.12:M?a*.36:w?a*.76:a,q=this.study&&(b||n.glass)?.31*13*s[i+3]:b?3.68*s[i+3]:F;s[i+4]=Math.max(.06,q+z),s[i+5]=y&&!b?Math.min(.14,g*.14):Math.min(1,g),l++}const S=[l,this.W,this.H,this.night,this.unit,this.dpr,this.study,this.night&&this.sheet&&this.vpSig].join("|"),f=this.livePrev;let _=S===this.liveSig&&!!f;for(let n=0;_&&n<l*10;n++)s[n]!==f[n]&&(_=!1);return this.clay&&C.pose(this,s),_||(this.liveSig=S,this.livePrev=s,this.pcTrace||t.live(this,s,l),this.valid=null),u||e},sheetStep(){const t=performance.now();if(!(t-(this.sheetAt||-1e9)<1500)){this.sheetAt=t;let u=!0,s=this.host.parentElement,l=null;if(this.grip)l=s?.closest(".iv");else for(;s;s=s.parentElement){if(s.classList.contains("iv")){l=s;break}const p=getComputedStyle(s);if(p.backgroundColor!=="rgba(0, 0, 0, 0)"||p.backgroundImage!=="none"){u=!1;break}}this.sheetIv=u?l:null,!!this.sheetIv!=!!this.sheet&&(this.sheet=!!this.sheetIv,this.valid=null)}if(!this.sheet)return;const a=this.area.getBoundingClientRect(),e=this.sheetIv.getBoundingClientRect(),o=u=>Math.round(u/32)*32,r=[o(a.left-e.left),o(a.top-e.top),Math.round(e.width),Math.round(e.height)],c=r.join(",");c!==this.vpSig&&(this.vpSig=c,this.vp=r,this.valid=null)}}};
