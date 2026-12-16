'use strict';

// Local study. Apply this to the studio response in a disposable browser.
// Keep the existing board, texture loader, labels, poses, study lamp, note
// emission, neighbouring blockers, sheet shadows and film curve.
function replaceOnce(source, pattern, replacement) {
  if ([...source.matchAll(new RegExp(pattern, 'g'))].length !== 1) {
    throw Error('Studio input changed at ' + pattern);
  }
  return source.replace(pattern, replacement);
}

function variant(source, name) {
  if (!/^(control(-reverse)?|(satin|soft)(-reverse|-fixed|-shift)?)$/.test(name))
    throw Error('Unknown finish ' + name);
  const reverse = name.endsWith('-reverse');
  if (reverse) {
    // Mirror the room key, the shadow pass and the fibre relief. The original
    // face map is intentionally left alone in control-reverse as a canary.
    source = replaceOnce(source, /("?angleDeg"?:\s*)141/, (_, prefix) => prefix+'219');
    source = replaceOnce(source, /("?center"?:\s*\[)0?\.24,/, '$1.76,');
    source = replaceOnce(source, /vec3\(-\.48,\.56,\.67\)/, 'vec3(.48,.56,.67)');
    source = replaceOnce(source, /u_vp\.z\*\.24-pixel\.x/, 'u_vp.z*.76-pixel.x');
  }
  if (name.startsWith('control')) return source;

  const key = reverse ? '.69225' : '-.69225';
  const lampX = reverse ? '.76' : '.24';
  const finish = name.startsWith('satin') ? 'mix(.038,.285,smoothstep(.115,.33,inset))' : '.382';
  // -fixed is a deliberately broken reflection. Every face samples the
  // centre of the room, regardless of its location or height.
  const fixed = name.endsWith('-fixed');
  const camera = name.endsWith('-shift') ? '.254' : '-.036';
  return replaceOnce(source, /vec2 panel=mix\(vec2\(-\.74,\.83\)[\s\S]*?(?=float bodyY=dot\(base,afterWeights\);)/, `
    // Read only the quiet centre of each tile. No coordinates at the
    // baked window or lip are used, even on the rim of a diamond.
    vec2 atlas=(tile+.5+xy*.122)*.25;
    vec3 stock=texture2D(u_glaze,atlas).rgb;
    base=(exp2(stock*log2(321.))-1.)/64.;

    // Ray from a fixed observer to this point of the crown, then back
    // into the room. pg is in CSS pixels, y down. Reflection space is y up.
    vec2 extent=u_vp.z>.5?u_vp.zw:u_size;
    float zFace=${fixed?'0.':'z*radius+v_i.b'};
    float focus=1.85*max(extent.x,extent.y);
    vec2 page=${fixed?'vec2(0.)':'(pg-.5*extent)*vec2(1.,-1.)'};
    rd=normalize(vec3(vec2(${camera},.296)*focus+page,zFace-focus));
    r=reflect(rd,normal);
    view=clamp(dot(normal,-rd),0.,1.);
    fresnel=.041+.959*pow(1.-view,5.);

    // The same distant day key and registered near lamp as Studio.cast.
    vec3 toKey=mix(vec3(vec2(${key},.85486)*1e5-page,1e5-zFace),
      vec3((vec2(${lampX},.16)*extent-${fixed?'.5*extent':'pg'})*vec2(1.,-1.),150.-zFace),u_night);
    vec2 panel=toKey.xy/toKey.z;
    L=normalize(toKey);
    vec3 right=normalize(cross(vec3(0.,1.,0.),L)),up=cross(L,right);
    float ahead=dot(r,L);
    vec2 ray=vec2(dot(r,right),dot(r,up))/max(.05,ahead);
    // Angular bounds of a window or a circular reading lamp. Widen
    // both edges of the aperture equally so a soft glaze lowers the peak.
    float rough=${finish};
    float sigma=sqrt(rough*rough+1.65*variance);
    vec2 halfSize=mix(vec2(.287,.178),vec2(70./length(toKey)),u_night);
    vec2 aperture=smoothstep(vec2(-sigma),vec2(sigma),halfSize-ray)
                 -smoothstep(vec2(-sigma),vec2(sigma),-halfSize-ray);
    float radial=length(ray);
    float disc=smoothstep(-sigma,sigma,halfSize.x-radial)
              -smoothstep(-sigma,sigma,-halfSize.x-radial);
    float mullion=smoothstep(-sigma,sigma,-.044-ray.x)-smoothstep(-sigma,sigma,-.091-ray.x);
    float pane=max(0.,aperture.x-mullion)*aperture.y;
    float reflection=mix(pane,disc*min(1.,halfSize.x/sigma),u_night);
    float ndl=max(0.,dot(normal,L));
    float shield=(1.-max(lab,labSeam))*(1.-smoothstep(.13,.345,inset));
    vec3 light=mix(vec3(.94,.966,1.),vec3(1.,.794,.547),u_night);
    // Pigment, broad room return and the finite source, in linear light.
    base*=mix(.41+.88*ndl,.65+.59*ndl,u_night)*(1.-.43*lip);
    float sky=smoothstep(-.5,.97,r.y);
    vec3 roomFill=mix(vec3(.067,.045,.028),vec3(.37,.42,.50),sky);
    // The return of the stock rises at grazing angles below the horizon.
    float horizon=1.-smoothstep(.04,.58+rough,abs(r.z+.24));
    roomFill+=mix(vec3(.79,.755,.68),vec3(.15,.18,.23),u_night)*horizon;
    base+=roomFill*fresnel*(.22+.78*lip)*(.27+.73*view);
    float keyGlaze=reflection*mix(20.,32.,u_night);
    // Wide secondary scatter from the pigmented clay. Damp it as the
    // lamp recedes so the return follows the solid angle at each stop.
    float wrap=pow(max(0.,ahead),8.)*min(1.,halfSize.x*6.);
    base+=light*(keyGlaze+wrap*1.26)*fresnel*shield*smoothstep(0.,.42,ndl);
    if(ivory)base+=light*ndl*ndl*.098*(1.-.48*lip);
    base*=1.-.64*isWall;
    `);
}

module.exports = {variant};
