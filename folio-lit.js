window.IntervalCreateFolioLight=(vt={})=>{const{Afterlight:W,Porcelain:C,Finish:yt,Studio:D,shaders:O={}}=vt;let P=!1;const et=()=>{if(document.getElementById("fo-defs"))return;if(!document.body){requestAnimationFrame(et);return}const t=document.createElementNS("http://www.w3.org/2000/svg","svg");t.id="fo-defs",t.setAttribute("aria-hidden","true"),t.setAttribute("style","position:absolute;width:0;height:0;overflow:hidden;pointer-events:none");const a=(e,r)=>'<linearGradient id="'+e+'" x1=".18" y1="0" x2=".82" y2="1">'+r.map(([o,c])=>'<stop offset="'+o+'" stop-color="'+c+'"/>').join("")+"</linearGradient>";t.innerHTML="<defs>"+a("fo-n-face",[[0,"#CEC8BD"],[.5,"#C4BEB3"],[1,"#B8B2A7"]])+a("fo-n-edge",[[0,"#D4CCC0"],[.3,"#8F897E"],[.55,"#1E1D1B"],[1,"#0C0C0B"]])+a("fo-d-edge",[[0,"#FFFEFA"],[.45,"#F4F0E8"],[1,"#B9B2A6"]])+"</defs>",document.body.appendChild(t)};et();const xt="attribute vec2 a_pos; attribute vec4 a_c; attribute vec4 a_h; uniform vec2 u_wh; varying vec2 v_p; varying vec4 v_c; varying vec4 v_h; void main(){ v_p = a_pos; v_c = a_c; v_h = a_h; gl_Position = vec4(a_pos / u_wh * 2.0 - 1.0, 0.0, 1.0); }",it=`~0 clayEdge(~1 p,~0 kind){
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
${O.edge||""}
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
}`,gt="attribute vec2 a_pos; attribute vec4 a_c; attribute vec4 a_r; attribute vec4 a_f; attribute vec4 a_k; attribute vec4 a_i; attribute vec4 a_g; attribute vec4 a_h; uniform vec2 u_res; uniform float u_dpr; varying vec4 v_c; varying vec4 v_r; varying vec4 v_f; varying vec4 v_k; varying vec4 v_i; varying vec4 v_g; varying vec4 v_h; void main(){ v_c = a_c; v_r = a_r; v_f = a_f; v_k = a_k; v_i = a_i; v_g = a_g; v_h = a_h; gl_Position = vec4(a_pos * u_dpr / u_res * 2.0 - 1.0, 0.0, 1.0); }",rt=`${nt}
~4 ~e u_study;
~4 bool u_grip;
~4 bool u_inset;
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
}`;function ot([t,a,e,r]){const o=Math.max(410,3.2*Math.max(e,r));return[t-.4*o,a+.6*o,o]}function st(t,a,e){const r=a.u;"u_study"in r||(r.u_grip=t.getUniformLocation(a.p,"u_grip"),r.u_inset=t.getUniformLocation(a.p,"u_inset"),r.u_study=t.getUniformLocation(a.p,"u_study"),r.u_source=t.getUniformLocation(a.p,"u_source"),r.u_aim=t.getUniformLocation(a.p,"u_aim")),t.uniform1i(r.u_grip,e.grip?1:0),t.uniform1i(r.u_inset,+!!e.inset),t.uniform4fv(r.u_study,e.study?e.study.slice(0,4):[0,0,0,0]),e.study&&(t.uniform3fv(r.u_source,ot(e.study)),t.uniform2fv(r.u_aim,e.study.slice(4)),e.studyWindow&&("reveal"in r||(r.reveal=t.getUniformLocation(a.p,"u_reveal")),t.uniform4fv(r.reveal,e.studyWindow)))}const bt=`precision highp ~0;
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
${O.optics||""}
${rt}
~2 pageLight(~1 q){
if(~5>0.5){~0 t=~f((q-u_vp.zw*~1(0.38,0.22))/u_vp.zw/~1(1.85,1.45));
~2 a=~2(220.,212.,199.)/255.,b=~2(216.,208.,195.)/255.,c=~2(212.,204.,192.)/255.,d=~2(204.,197.,185.)/255.,e=~2(197.,190.,178.)/255.;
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
if(~5>0.5){if(u_vp.z>0.5){~2 d=~2(u_vp.z*0.38-pg.x,pg.y-u_vp.w*0.22,620.0);L=~8(d);}else L=~8(~2(-0.55,0.68,0.22));}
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
}`,H=t=>t.map(a=>Math.pow(a/255,2.2)),ct={"196,190,179":[238,234,225],"142,136,126":[238,234,225],"228,94,66":[228,76,46],"240,105,74":[228,76,46],"94,142,226":[64,126,224],"134,169,236":[64,126,224],"36,34,31":[46,43,39],"46,43,39":[46,43,39],"44,41,37":[52,48,43],"50,36,32":[66,44,38],"223,176,74":[232,174,56],"240,181,68":[232,174,56],"125,187,132":[88,154,98]},V=t=>.2126*t[0]+.7152*t[1]+.0722*t[2],wt={home:0,root:2,tone:1,colour:1.25},N={id:8,lamp:[.32,.63,1],dye:[.022,.019,.014]},U={...N,band:!0,dye:[.063,.057,.047]},dt={id:7,lamp:[1,.318,.069],dye:[.184,.18,.177]},K={id:5,lamp:[1,.62,.3],dye:[.106,.143,.164]},G=Object.fromEntries(Object.entries({0:[.163,.365,1],1:[1,.62,.327],2:[1,.177,.053],1.25:[.12,1,.54]}).map(([t,a])=>[t,{id:6,lamp:a,dye:t==="1"?[.015,.034,.054]:a.map(e=>.175-.144*e)}]));function $(t){const a=H(t.fill),e=Math.max(...a,.025);return{id:t.splitInk?10:9,lamp:a.map(r=>.14+.86*r/e),dye:a.map(r=>.16-.141*r/e)}}function X(t,a){return!t.el||!t.fill||!(t.glass||t.splitInk)||t.type>2||t.el.matches(".k-target,.m-was")?null:Z(t,a)}const kt=[new WeakMap,new WeakMap];function zt(t,a){const e=kt[a?1:0];return e.has(t)||e.set(t,t.fill?Z(t,a):N),e.get(t)}function Z(t,a){const e=t.el;if(t.splitInk)return $(t);if(e.matches(".fw-visit"))return K;if(e.matches('.fb-ghost-under-triad,html[data-fb-ghost="1"] :is(.is-mini,.k-ghost)'))return{...U,edge:t.skc||t.ink};const r=window.IntervalMarks?.roleOf(e.__n);return!r||r==="rest"?N:e.matches(".is-open")?{...U,band:2,edge:t.skc||t.ink,lamp:G[t.type]?.lamp||N.lamp}:e.matches(".is-dim,.k-ghost,.is-bx.t-pn:not(.k-tonic)")?{...U,edge:t.skc||t.ink}:r==="scale"||r==="passing"||r==="other"?e.matches(".p-b,.is-mini.s-sq")?U:N:r!=="home"&&e.matches('.is-bx,[class*="t-dg"],[style*="--n1:"],[style*="--n2:"]')?$(t):e.matches(".p-b,.t-a,.t-pn,.k-chromatic,.is-mini.s-sq")?U:r==="tone"&&!a?dt:wt[r]===t.type?G[t.type]:U}const Mt=(t,a)=>{const e=[];try{for(const r of a.el.querySelectorAll(".udf-n-ring > *")){const o=getComputedStyle(r);if(o.display==="none"||o.visibility==="hidden"||o.stroke==="none"||parseFloat(o.strokeOpacity||"1")<.05)continue;const c=t.xf(r);if(!c)continue;const u=Math.hypot(c.a,c.b),s=(o.strokeDasharray||"none").split(/[ ,]+/).map(parseFloat).filter(m=>m>=0),l=(o.stroke.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/)||[0,0,0,0]).slice(1,4).map(m=>Math.round(+m)),p=m=>Math.min(4095,Math.round(m*16)),S=+r.getAttribute("r")||+r.getAttribute("data-r")||0;e.push([S*u,(parseFloat(o.strokeWidth)||1)*u,s.length>=2?p(s[0]*u)*4096+p(s[1]*u):0,l[0]*65536+l[1]*256+l[2]])}}catch{}return e};function St(t,a,e){const r=new Map;t.forEach((c,u)=>{const s=c.el?.__n;s&&c.glass&&c.fill&&!c.el.classList.contains("m-was")&&r.set(s.f*32+s.s,u)});const o=[0,0,0,0];return(c,u,s,l)=>{const p=c.el?.__n;return p?[-1,1].map(S=>{const m=r.get(p.f*32+p.s+S),g=t[m];if(!g)return o;const b=10*m,n=(a?a[b]:g.x)-u,f=s-(a?a[b+1]:g.y),y=Math.hypot(n,f);if(y<1)return o;if(e&&a){const _=c.M*l,M=g.type===1?0:g.type===2?1:g.type===0?2:3,z=a[b+4]/13-.31*a[b+3];return[n/_,f/_,-a[b+3]*e/_,M*128+Math.max(0,Math.min(127,8+Math.round(32*z*e/_)))]}const x=Math.max(0,y-c.M*l-g.M),A=Math.max(0,1-x/(1.6*g.M))**2*(a?a[b+5]:1),[h,i,d]=g.fill;return[-A,n/y,f/y,Math.round(h)*65536+Math.round(i)*256+Math.round(d)]}):[o,o]}}function lt(t){return!t.visible||document.hidden||t.host.closest('.udf-reduced,[data-motion="reduce"]')||matchMedia("(prefers-reduced-motion: reduce)").matches}function At(t,a,e){const r=t.host.__udf,o=r?.geometry,c=t.studyTarget,u=a==="lane",s=e&&o&&[a,o.vert,o.lh,o.sp,o.from,o.to,o.ss,u?o.across:[o.fw,t.W,t.H],r.instrument?.midi,r.instrument?.starts,r.instrument?.capo].join("/"),l=s===t.studySheet;if(l&&String(c)===String(e))return;const p=u&&o?o.vert?0:1:null;if(l&&t.studyMove&&c&&e&&(u?Math.abs(c[p]-e[p])<.01:e.every((b,n)=>Math.abs(b-c[n])<.01))){t.studyTarget=e;return}const S=t.study;let m=!1,g=144;if(s&&l&&c&&S&&t.liveOn&&!lt(t)&&(u||a==="hand"||a==="grip")){const b=t.box,n=b.scrollLeft,f=t.H-b.scrollTop,y=b.clientWidth,x=b.clientHeight,A=([d,_])=>(p===1||d>n&&d<n+y)&&(p===0||_>f-x&&_<f),h=d=>u?Math.abs(e[p]-d[p])<=o.ss+1:Math.abs(e[0]-d[0])<Math.min(y*.4,d[2],e[2])&&Math.abs(e[1]-d[1])<Math.min(x*.4,d[3],e[3]),i=u?Math.abs(e[p]-c[p]):Math.abs(e[0]-c[0])+Math.abs(e[1]-c[1]);if(m=i>1&&h(c)&&h(S)&&A(e)&&A(c)&&A(S),m&&u&&t.studyMove){const d=Math.abs(e[p]-S[p]);g*=Math.max(.5,Math.min(1,Math.sqrt(d/i)))}}t.studySheet=s,t.studyTarget=e,t.studyMove=m?{from:S,axis:p,duration:g,start:document.timeline.currentTime??performance.now(),elapsed:0}:null,m||(t.study=e),t.cvSig="",t.valid=null,t.host.toggleAttribute("data-study",!!e)}function Lt(t){const a=t.studyMove;if(!a)return!1;const e=document.timeline.currentTime??performance.now();a.elapsed+=Math.min(40,Math.max(0,e-(a.at??a.start))),a.at=e;const r=a.elapsed/a.duration;if(r>=1||e-a.start>=300||lt(t))t.study=t.studyTarget,t.studyMove=null;else{const o=r*r*(3-2*r);t.study=t.studyTarget.map((c,u)=>a.axis!=null&&u!==a.axis?c:a.from[u]+(c-a.from[u])*o)}return t.valid=null,!!t.studyMove}window.IntervalFolioLit={studyLight:st,frameStudy(t,a){let e=null;const r=t.host.__udf?.scene,o=r?.study&&(r.activeString!=null?"lane":r.study);if(o&&!r.question&&!t.jam&&!t.host.closest('[data-question],[data-study-light="off"]')&&!matchMedia("(forced-colors:active), (prefers-contrast:more)").matches){const c=[["lane",".udf-lane.is-active",1.55,22],["grip",'.udf-hull:is([class*=" t-bxf-"],.t-sel,.t-chord) .udf-hull-a',1.63,46],["pitch",".udf-n.r-unison .udf-n-ring > *",1.46,55,!0],["route",".udf-link.k-route:not(.is-dim) .udf-link-b,.udf-n.r-held .udf-n-ring > *",1.6,64],["hand",".udf-region:is(.t-cur,.t-sel,.t-focus,.t-win-cur,.t-win-focus)",1.55,44],["voicing",".udf-n:not(.m-was) .udf-n-shape",1.6,49]];for(const[u,s,l,p,S]of c){if(o!==u)continue;const m=[];let g;for(const _ of t.svg.querySelectorAll(s))if(a.has(_)||u==="voicing"&&t.marks.some(M=>M.shapeEl===_&&M.glass)){const M=_.closest(".udf-n");let z;if(M?.__xy){const w=g||=M.parentNode.getScreenCTM();if(!w)continue;const v=new DOMPoint(M.__xy.x,M.__xy.y).matrixTransform(w),k=_.getBBox();z=new DOMRect(v.x+k.x*w.a,v.y+k.y*w.d,k.width*w.a,k.height*w.d)}else z=_.getBoundingClientRect();(z.width||z.height)&&m.push(z)}if(!m.length)continue;const b=t.area.getBoundingClientRect();let n=1,f=0;if(S&&m.length>1){const _=m[0];let M=0;for(const z of m){const w=z.left-_.left+(z.width-_.width)*.5,v=_.top-z.top+(_.height-z.height)*.5,k=Math.hypot(w,v);k>M&&(M=k,n=w/k,f=v/k)}}let y=1/0,x=1/0,A=-1/0,h=-1/0;for(const _ of m)for(const M of[_.left-b.left,_.right-b.left])for(const z of[t.H+b.top-_.top,t.H+b.top-_.bottom]){const w=n*M+f*z,v=n*z-f*M;y=Math.min(y,w),A=Math.max(A,w),x=Math.min(x,v),h=Math.max(h,v)}const i=(y+A)*.5,d=(x+h)*.5;e=[n*i-f*d,f*i+n*d,(A-y)*l*.5+p,(h-x)*l*.5+p,n,f];break}}At(t,o,e)},VS:xt,FS:_t,cardsInit(t,a){if(P=!1,C?.enabled)try{const e=this.cardsProg(t,a,D.prefix(t));return P=!0,e}catch(e){console.warn("[interval lit] porcelain unavailable:",e.message)}try{return this.cardsProg(t,a)}catch(e){return console.warn("[interval lit] lit cards off:",e&&e.message),null}},cardsProg(t,a,e=""){const r=t.createProgram();if(t.attachShader(r,a(t.VERTEX_SHADER,gt)),t.attachShader(r,a(t.FRAGMENT_SHADER,e+bt)),["a_pos","a_c","a_r","a_f","a_k","a_i","a_g","a_h"].forEach((c,u)=>t.bindAttribLocation(r,u,c)),t.linkProgram(r),!t.getProgramParameter(r,t.LINK_STATUS))throw new Error(t.getProgramInfoLog(r)||"link");const o={};return["u_res","u_size","u_dpr","u_unit","u_night","u_vp","u_mask","u_L","u_LC","u_nL"].forEach(c=>{o[c]=t.getUniformLocation(r,c)}),o.emit=t.getUniformLocation(r,"u_emit[0]"),{p:r,u:o,buf:t.createBuffer()}},cards(t,a,e,r,o,c,u){const s=a.cards,l=(e.marks||[]).filter(i=>i.type<=2),p=e.livePrev,S=(u||[]).filter(i=>i.I>.01).slice(0,6);let m;const g=[],b=[];e.unified=e.grip||e.svg.matches(".udf-neck"),e.cv||(e.cv=document.createElement("canvas"),e.cv.className="ivl-over fo-cards",e.cv.setAttribute("aria-hidden","true"),e.over.before(e.cv),e.cvx=e.cv.getContext("2d"));for(const i of["left","top","width","height"])e.cv.style[i]!==e.glass.style[i]&&(e.cv.style[i]=e.glass.style[i]);(e.cv.width!==e.cw||e.cv.height!==e.ch)&&(e.cv.width=e.cw,e.cv.height=e.ch,e.cvSig="");const n=S.map(i=>Math.round(i.k.x)+","+Math.round(i.k.y)+","+Math.round(i.I*40)).join(";"),f=[e.geoSig,e.study,e.night?"n":"d",e.vp?e.vp.join(","):"",e.W,e.H,n,e.unified&&e.litSig,p?Array.prototype.join.call(p,","):""].join("|");if(f===e.cvSig&&(!e.clay||e.clayMarks===e.marks)){for(const i of l)(i.glass||e.clayDrawn?.has(i))&&i.fill&&i.el&&!i.el.classList.contains("fo-lit")&&i.el.classList.add("fo-lit");return e.clayDrawn}const y=e.clay&&new Set,x=[],A=new Set;l.forEach((i,d)=>{if(!i.glass&&!e.clay?.selected.has(i)||!i.fill)return;if(!e.clay&&e.sheetInk&&!m&&(m=St(l,p,e.study&&e.mMed)),i.fo===void 0){const F=getComputedStyle(i.shapeEl).stroke||"";i.fo=/url\(/.test(F)?1:0}const _=d*10,M=p&&p.length>=_+10,z=M?p[_]:i.x,w=M?p[_+1]:i.y,v=M?p[_+5]:1,k=M?p[_+3]*(e.mMed||i.M)/i.M:1;if(v<.01)return;const R=e.clay?.selected.has(i),q=i.fill.map(Math.round).join(),L=e.night&&ct[q]||i.fill;let T=i.skc||L;if(i.fo&&V(T)<V(L)&&(T=L),i.rings===void 0&&(i.rings=e.sheetInk?[]:Mt(e,i),e.night&&(q==="196,190,179"||q==="142,136,126")))for(const F of i.rings)(F[3]===156*65536+150*256+139||F[3]===125*65536+119*256+110)&&(F[3]=196*65536+191*256+183);const E=m?m(i,z,w,k):[0,1].map(F=>i.rings[F]||[0,0,0,0]),I=e.clay?.selected.get(i)||Z(i,e.night),Y=e.unified&&e.voices?.get(i),Q=Y?.I||0,Ft=I.id+Math.min(7.9,Q)/8;if(Q){const F=e.dpr,j=i.M*1.4*k+(i.sw||0)+3,pt=Math.max(0,Math.floor((z-j)*F)),ft=Math.max(0,Math.floor((w-j)*F)),mt=Math.min(e.cw,Math.ceil((z+j)*F))-pt,ht=Math.min(e.ch,Math.ceil((w+j)*F))-ft;mt>0&&ht>0&&b.push([pt,ft,mt,ht])}const J=I.id>=9?H(i.fill):I.lamp,B=[0,0,(Y?.lift||0)/e.unit],Rt=i.type===2?e.night?[251,113,72]:[188,51,23]:i.type===0?e.night?[144,185,252]:[38,78,148]:i.type===1.25?e.night?[114,210,171]:[16,98,70]:e.night?[200,188,169]:[58,52,49],qt=I.id===6&&i.type!==1,tt=H(qt?i.fill:I.band?I.edge||Rt:i.splitInk||T),ut=Math.max(i.M*1.4*k+(i.sw||0)+7,...i.rings.slice(0,2).map(F=>(F[0]+F[1])*k+2));if(R){const F=e.clay.active.get(i);B[0]=F?.I||0,B[2]=(F?.lift||0)/e.unit,B[1]=C.visibility(e,l,S,i,z,w,B[2]),C.neighbours(e,l,i,z,w,i.M*k,E),y.add(i)}const Et=[z,e.H-w,i.type+(R?10:0),i.M/(e.mMed||i.M)*k,i.x,e.H-i.y,k,v,J[0],J[1],J[2],0,tt[0],tt[1],tt[2],i.splitAxis||+I.band||0,B[0],B[1],B[2],R?I.id:Ft,...E[0],...E[1]];for(const[F,j]of[[-1,-1],[1,-1],[-1,1],[-1,1],[1,-1],[1,1]])(Q?g:x).push(z+F*ut,e.H-w+j*ut,...Et);A.add(i.el)});for(const i of e.svg.querySelectorAll(".udf-n.fo-lit, .fw-visit.fo-lit"))A.has(i)||i.classList.remove("fo-lit");for(const i of A)i.classList.contains("fo-lit")||i.classList.add("fo-lit");const h=x.length/30;if(g.length&&x.push(...g),e.unified&&e.glassBoxes){for(const i of e.glassBoxes)e.gctx.clearRect(...i);e.glassBoxes=[]}if(t.bindFramebuffer(t.FRAMEBUFFER,null),t.viewport(0,0,e.cw,e.ch),t.enable(t.SCISSOR_TEST),t.scissor(0,0,e.cw,e.ch),t.clearColor(0,0,0,0),t.clear(t.COLOR_BUFFER_BIT),t.disable(t.SCISSOR_TEST),x.length){t.useProgram(s.p);const i=s.u;e.clay&&(yt.bind(t,s,e),W.bind(t,s,e)),t.uniform2f(i.u_res,e.cw,e.ch),t.uniform2f(i.u_size,e.W,e.H),t.uniform1f(i.u_dpr,e.dpr),t.uniform1f(i.u_unit,e.unit),t.uniform1f(i.u_night,e.night?1:0);const d=e.sheet&&e.vp;t.uniform4f(i.u_vp,d?d[0]:0,d?d[1]:0,d?d[2]:0,d?d[3]:0),st(t,s,e),t.uniform1i(i.u_mask,0);const _=new Float32Array(24),M=new Float32Array(18),z=new Float32Array(24);S.forEach((v,k)=>{const R=D?.point(e,v.k)||v.k.live||v.k;_.set([R.x,e.H-R.y,v.I,v.lift||0],k*4);const q=e.clay?e.clay.selected.get(v.k):X(v.k,e.night),L=q?.id===10&&v.k.splitInk,T=L&&(v.k.splitLamp??=$({fill:L}).lamp),E=T?T.reduce((I,Y)=>I*256+Math.round(255*Y),0):0;z.set([R.radius||v.k.M,v.k.type,T?v.k.splitAxis:0,E],k*4),M.set(q?.lamp||[1,.72,.42],k*3)}),t.uniform4fv(i.u_L,_),t.uniform3fv(i.u_LC,M),t.uniform1f(i.u_nL,S.length),t.uniform4fv(i.emit,z),t.bindBuffer(t.ARRAY_BUFFER,s.buf),t.bufferData(t.ARRAY_BUFFER,new Float32Array(x),t.DYNAMIC_DRAW);const w=120;t.vertexAttribPointer(0,2,t.FLOAT,!1,w,0);for(let v=1;v<=7;v++)t.enableVertexAttribArray(v),t.vertexAttribPointer(v,4,t.FLOAT,!1,w,8+(v-1)*16);if(g.length){t.drawArrays(t.TRIANGLES,h,g.length/30);for(const[v,k,R,q]of b)e.gctx.drawImage(r,v,o+k,R,q,v,k,R,q);e.glassBoxes=b,t.clear(t.COLOR_BUFFER_BIT)}t.drawArrays(t.TRIANGLES,0,h);for(let v=1;v<=7;v++)t.disableVertexAttribArray(v);t.bindBuffer(t.ARRAY_BUFFER,a.quad),t.vertexAttribPointer(0,2,t.FLOAT,!1,0,0)}return e.cvx.clearRect(0,0,e.cw,e.ch),e.cvx.drawImage(r,0,o,e.cw,e.ch,0,0,e.cw,e.ch),e.cvSig=f,e.clayMarks=e.clay&&e.marks,e.clayDrawn=y,C?.enabled&&W.legend(e,!!y?.size),y},clayLight(t,a,e,r,o,c,u,s){const l=t.clay?t.clay.selected.get(a.k):X(a.k,t.night);if(!l)return;const p=D?.point(t,a.k)||a.k.live||a.k;u[e*4]=p.x*t.unit,u[e*4+1]=(t.H-p.y)*t.unit,r[e*4+3]=l===K?-2:l===G[1]?-3:-1,r[e*4+1]=(p.radius||a.k.M)/t.mMed;const S=(t.night?.223:.136)*(l===K?.23:l===dt?1.3:1);for(let m=0;m<3;m++)o[e*3+m]=l.lamp[m]*S,c[e*4+m]=l.lamp[m];if(s&&l.id===10&&a.k.splitInk){const m=a.k.splitLamp??=$({fill:a.k.splitInk}).lamp;for(let g=0;g<3;g++)s[e*4+g]=m[g]*S;s[e*4+3]=a.k.splitAxis===2?-3:a.k.splitAxis===-1?-2:-1}},room:D?.room,clayEnabled(t){return P&&!t.clayFailed&&C.neck(t)},cardsOff(t){if(t.voices=t.clay=t.clayDrawn=t.clayMarks=null,t.host.removeAttribute("data-room"),W?.release(t),C?.enabled&&W.legend(t,!1),t.svg)for(const a of t.svg.querySelectorAll(".udf-n.fo-lit, .fw-visit.fo-lit"))a.classList.remove("fo-lit");t.cv&&(t.cv.remove(),t.cv=null,t.cvSig="")},glsl:[`~4 ~j u_sun;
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
if(u_vnight>0.5){~0 t=~f((q-u_vp.zw*~1(0.38,0.22))/u_vp.zw/~1(1.85,1.45));
~2 a=~2(220.,212.,199.)/255.,b=~2(216.,208.,195.)/255.,c=~2(212.,204.,192.)/255.,d=~2(204.,197.,185.)/255.,e=~2(197.,190.,178.)/255.;
~6 t<.22?mix(a,b,t/.22):t<.5?mix(b,c,(t-.22)/.28):t<.78?mix(c,d,(t-.5)/.28):mix(d,e,min((t-.78)/.22,1.));}
~1 d=~1(0.62932,0.777146);
~6 mix(~2(1.0),~2(0.93725,0.92549,0.90588),~7((dot(q-u_vp.zw*0.5,d)/dot(u_vp.zw,d)+ 0.5-0.18)/0.82,0.0,1.0));
}`,`  if(u_vnight>0.5 && u_vp.z>0.5){~1 g=u_vp.xy+~1(p.x,u_size.y-p.y);ko=~1(u_vp.z*0.38-g.x,g.y-u_vp.w*0.22)/620.0;}
~0 dF=sdfAt(pu);
~0 mS=mix(m,1.0-~3(-0.6,0.4,dF),u_live);
~2 Vk=~2(1.0)-(1.0-mS)*(~2(1.0)- mix(~2(~3(-wK,wK,sdfAt(pu+ko*TH))),~9(u_sun,uv).rgb,u_live));
~0 aoC=1.0-~3(-0.35,mix(2.1,2.8,u_vnight),dF);
~0 aoB=1.0-~3(-0.7,mix(9.6,12.0,u_vnight),dF);
~0 ao=1.0 -(1.0-mS)*~7(aoC*mix(0.54,0.64,u_vnight)+ aoB*mix(0.24,0.36,u_vnight),0.0,mix(0.70,0.82,u_vnight));`,"    Vk = min(vec3(1.0), Vk + outd * max(0.0, dip - full));",`  if(u_vp.z>0.5){win=1.0;if(u_vnight>0.5){~1 g=u_vp.xy+~1(p.x,u_size.y-p.y);
Lk=~8(~2(u_vp.z*0.38-g.x,g.y-u_vp.w*0.22,620.0));Ik=0.75/Lk.z;ndk=~7(dot(n,Lk),0.0,1.0);ao*=0.43;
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
~1 q=abs(p+2.6*ray.xy/ray.z-u_reveal.xy)-u_reveal.zw+12.;
~0 pass=1.-~3(11.45,12.55,~f(max(q,0.)));
~0 light=pass*seen[i]*irradiance(ray)*max(0.,dot(n,l));
direct+=light*(alb+ggx(n,l,rgh,f0)*mix(.37,.48,ifilm));
}
rad=(alb*ao*(~2(.46,.47,.49)+.4*u_vnight)+direct*beam*~2(1.045,1.,.916)*mix(.85,2.5,u_vnight))
*mix(u_expo,.84,icov);
}
if(u_live>.5)rad*=SDFTEX(uv).gba;`,`  if(u_vp.z>0.5)col*=mix(pageLight(u_vp.xy+~1(p.x,u_size.y-p.y)),~2(1.0),(u_grip?.87:.36)*u_vnight*icov);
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
}`,`if(u_grip){
~e ink=~9(~i,uv);
~0 cover=ink.a*step(abs(ink.b*15.9375-u_T[j].w),.5);
~0 d=sd-.5*u_T[j].z;
~0 spill=(1.-ik.a)*exp(-abs(d)*.54)*~3(-1.,.4,d)*mix(3.6,.46,u_vnight)*(.86+.28*form);
if(u_vnight<.5)cover*=ty==1.?.52:.19;
else if(ty==2.)cover*=1.55;
rad+=L.z*u_C[j]*(cover+spill);
if(u_inset)sheetSpill=max(sheetSpill,spill*L.z*mix(1.5,5.4,u_vnight));
continue;
}`],chartDye(t,a){const e=(a?[1.38,1.02,1.88]:[.92,.44,1.06])[t.type];return G[t.type].lamp.map(r=>e*(t.type===1?a?.72+.28*r:Math.pow(r,1.45):t.type===2?.012+r*(.14+.848*r):r))},rim(t,a,e,r){const o=r.night&&ct[e.fill.map(Math.round).join()]||e.fill;let c=e.skc||o;e.fo&&V(c)<V(o)&&(c=o);const u=H(c);t.uniform4f(a.rk||(a.rk=t.getUniformLocation(a,"u_Rk")),u[0],u[1],u[2],(e.sw||0)/2)},lamp:[1,.59,.24],dye:[1,.35],W:[[1,.8,.55],[1,.62,.3]],live(t,a,e,r,o,c,u){const s=a.live,l=o.unit,p=Math.min(2,o.dpr),S=o.night,m=[-.48,.56,.67],g=[m[0]/m[2],m[1]/m[2]],b=S&&o.sheet&&o.vp,n=o.study&&ot(o.study),f=n?[...n.map(h=>h*l),n[2]*l*.2]:b?[(b[2]*.24-b[0])*l,(o.H-b[3]*.16+b[1])*l,150*l,70*l]:[0,0,1,0],y=[[Math.max(1,Math.round(o.W*p)),Math.max(1,Math.round(o.H*p))],[o.W,o.H]];["tSun","tField"].forEach((h,i)=>{o[h]&&o[h+"Z"]===y[i].join("x")||(o[h]||(o[h]=e()),t.activeTexture(t.TEXTURE4),t.bindTexture(t.TEXTURE_2D,o[h]),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,y[i][0],y[i][1],0,t.RGBA,t.UNSIGNED_BYTE,null),r(),o[h+"Z"]=y[i].join("x"))});const x=new Float32Array(u*6*10),A=[-1,-1,1,-1,-1,1,-1,1,1,-1,1,1];for(let h=0,i=0;h<u;h++){const d=h*10,_=c[d]*l,M=(o.H-c[d+1])*l,z=c[d+3],w=c[d+4],v=15.6*z+26+(b||n?Math.hypot(f[0]-_,f[1]-M)/f[2]*1.6+2*f[3]/f[2]:Math.hypot(g[0],g[1]))*w,k=Math.round(Math.min(60,w)*16)+Math.min(.4995,Math.max(0,c[d+5])*.5);for(let R=0;R<6;R++)x[i++]=_+A[R*2]*v,x[i++]=M+A[R*2+1]*v,x[i++]=_,x[i++]=M,x[i++]=c[d+2],x[i++]=z,x[i++]=k,x[i++]=c[d+6],x[i++]=c[d+7],x[i++]=c[d+8]}t.useProgram(s.p),t.bindBuffer(t.ARRAY_BUFFER,s.buf),t.bufferData(t.ARRAY_BUFFER,x,t.DYNAMIC_DRAW),t.vertexAttribPointer(0,2,t.FLOAT,!1,40,0),t.enableVertexAttribArray(1),t.vertexAttribPointer(1,4,t.FLOAT,!1,40,8),t.enableVertexAttribArray(2),t.vertexAttribPointer(2,4,t.FLOAT,!1,40,24),t.uniform2f(s.u.u_wh,o.W*l,o.H*l),t.uniform2f(s.u.u_ko,g[0],g[1]),o.clay&&(o.study?(s.u.u_panel??=t.getUniformLocation(s.p,"u_panel"),t.uniform4f(s.u.u_panel,f[0],f[1],f[2],.2)):D.cast(t,s,o,l,S)),t.uniform4fv(s.u.u_lp||(s.u.u_lp=t.getUniformLocation(s.p,"u_lp")),f),t.bindFramebuffer(t.FRAMEBUFFER,a.fb),t.disable(t.SCISSOR_TEST),t.enable(t.BLEND),t.blendEquation(s.min),t.blendFunc(t.ONE,t.ONE),t.clearColor(1,1,1,1),["tSun","tField"].forEach((h,i)=>{t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,o[h],0),t.viewport(0,0,y[i][0],y[i][1]),t.clear(t.COLOR_BUFFER_BIT),t.uniform1f(s.u.u_mode,n&&!i?-1:i),u&&t.drawArrays(t.TRIANGLES,0,u*6)}),t.disable(t.BLEND),t.blendEquation(t.FUNC_ADD),t.clearColor(0,0,0,0),t.bindFramebuffer(t.FRAMEBUFFER,null),t.disableVertexAttribArray(1),t.disableVertexAttribArray(2),t.bindBuffer(t.ARRAY_BUFFER,a.quad),t.vertexAttribPointer(0,2,t.FLOAT,!1,0,0)},liveStep(t,a){const e=Lt(this);if(this.study){const n=this.box,f=n.clientWidth/2,y=n.clientHeight/2,x=[n.scrollLeft+f,this.H-n.scrollTop-y,f,y];String(x)!==String(this.studyWindow)&&(this.studyWindow=x,this.valid=null)}this.clay=this.pcTrace||P?W.begin(this,this.pcTrace?zt:X):null;const r=this.marks||[],o=new Map,c=this.voices=new Map((this.faces||[]).map(n=>[n.k,n]));for(const n of this.silentPoses||[])c.has(n.k)||c.set(n.k,n);let u=!1;try{for(const n of this.svg.getAnimations?.({subtree:!0})??document.getAnimations()){const f=n.effect&&n.effect.target;if(!f||!this.svg.contains(f))continue;const y=n.playState==="running"||n.pending;for(const x of[f,f.parentNode])o.set(x,o.get(x)||y)}}catch{}const s=new Float32Array(r.length*10);let l=0,p=null,S=null;for(const n of r){if(n.type>2)continue;let f=n.x,y=n.y,x=1,A=1;const h=n.el?.__pose;if(h){S||=new Map;let L=S.get(n.el.parentNode);L===void 0&&(L=this.xf(n.el.parentNode)||null,S.set(n.el.parentNode,L)),L&&(f=L.a*h.x+L.c*h.y+L.e,y=L.b*h.x+L.d*h.y+L.f),h.scale!=null&&(x=h.scale),h.alpha!=null&&(A=h.alpha),h.moving&&(u=!0)}else{const L=o.get(n.el),T=n.shapeEl&&o.get(n.shapeEl);if((L!==void 0||T!==void 0)&&n.shapeEl&&n.w0>0){(L||T)&&(u=!0);const E=n.shapeEl.getBoundingClientRect();p=p||this.area.getBoundingClientRect(),f=E.left+E.width/2-p.left,y=E.top+E.height/2-p.top,x=Math.max(.05,E.width/n.w0),A=(parseFloat(getComputedStyle(n.el).opacity)||0)*(parseFloat(getComputedStyle(n.shapeEl).opacity)||0)/(n.a0>.05?n.a0:1)}}const i=l*10;if(this.pcTrace&&this.clay?.selected.has(n)){const L=h?.lift??c.get(n)?.lift??0;!window.porcelain?.overhead&&this.depths?.has(n.id)&&(f-=.38*L,y-=1.25*L),n.live=f!==n.x||y!==n.y?{x:f,y,radius:n.M}:null,s[i]=f,s[i+1]=y,s[i+2]=n.type+10,s[i+3]=n.M/(this.mMed||n.M||1),s[i+4]=L,s[i+5]=A,l++;continue}const d=n.el&&n.el.classList;d&&(d.contains("fb-custom-off")||d.contains("fb-live-twin")||d.contains("fb-ghost-under-triad")||document.documentElement.dataset.fbGhost==="1"&&(d.contains("is-mini")||d.contains("k-ghost")))&&(A*=n.a0);const _=!!(d&&d.contains("is-small")),M=!!(d&&(d.contains("p-b")||d.contains("is-mini")||d.contains("is-dim")||d.contains("k-ghost"))),z=!!(d&&d.contains("t-pn")),w=this.clay?.selected.has(n),v=this.clay?.active.get(n),k=h?.lift??v?.lift??c.get(n)?.lift??0;h?.lift?(f-=.22*k,y-=.72*k):this.depths?.has(n.id)&&(f-=.38*k,y-=1.25*k),!h&&(n.glass||w)&&(x=1),n.live=f!==n.x||y!==n.y?{x:f,y,radius:n.M*x}:null,w&&s.set(this.clay.selected.get(n).dye,i+6),s[i]=f,s[i+1]=y,s[i+2]=n.type+(w?10:0),s[i+3]=x*n.M/(this.mMed||n.M||1);const R=_?.12:M?a*.36:z?a*.76:a,q=this.study&&(w||n.glass)?.31*13*s[i+3]:w?3.68*s[i+3]:R;s[i+4]=Math.max(.06,q+k),s[i+5]=_&&!w?Math.min(.14,A*.14):Math.min(1,A),l++}const m=[l,this.W,this.H,this.night,this.unit,this.dpr,this.study,this.night&&this.sheet&&this.vpSig].join("|"),g=this.livePrev;let b=m===this.liveSig&&!!g;for(let n=0;b&&n<l*10;n++)s[n]!==g[n]&&(b=!1);return this.clay&&D.pose(this,s),b||(this.liveSig=m,this.livePrev=s,this.pcTrace||t.live(this,s,l),this.valid=null),u||e},sheetStep(){const t=performance.now();if(!(t-(this.sheetAt||-1e9)<1500)){this.sheetAt=t;let u=!0,s=this.host.parentElement,l=null;if(this.grip)l=s?.closest(".iv");else for(;s;s=s.parentElement){if(s.classList.contains("iv")){l=s;break}const p=getComputedStyle(s);if(p.backgroundColor!=="rgba(0, 0, 0, 0)"||p.backgroundImage!=="none"){u=!1;break}}this.sheetIv=u?l:null,!!this.sheetIv!=!!this.sheet&&(this.sheet=!!this.sheetIv,this.valid=null)}if(!this.sheet)return;const a=this.area.getBoundingClientRect(),e=this.sheetIv.getBoundingClientRect(),r=this.grip&&this.pcTrace?Math.round:u=>Math.round(u/32)*32,o=[r(a.left-e.left),r(a.top-e.top),Math.round(e.width),Math.round(e.height)],c=o.join(",");c!==this.vpSig&&(this.vpSig=c,this.vp=o,this.valid=null)}}};
