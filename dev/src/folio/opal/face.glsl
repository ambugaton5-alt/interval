// Mapped porcelain is partly transmitting. Its thin coloured skin sits
// above a dark cavity, so only a fraction of the room light returns.
// Reserve the polished reflection and the lettering for their own paths.
vec3 firedSurface(vec3 pigment,bool opaqueCut){
  return pigment*(opaqueCut?mix(.40,.175,night):.76);
}
// On outlined fretboard notes, the dark clay behind a pale letter
// absorbs both the desk lamp and the internal light. Keep the rim clear.
float outlineReturn(vec2 xy){
  return 1.-.92*night*(1.-smoothstep(.42,.70,length(xy)));
}
// The pale glaze also admits diffuse room fill through its opal backing.
// Integrate the broad field separately from the directional reflection.
// This short path takes up less dye and closes at the rounded edge.
vec3 backingFill(vec3 pigment,float roomFill,float inset){
  vec3 ambientTint=gripChart?vec3(.78,.665,.56):vec3(.54,.423,.325);
  float room=night*roomFill*(target.z>0.?.79:1.);
  return sqrt(max(pigment,vec3(0.)))*ambientTint*(.93*room)*smoothstep(.0,.42,inset);
}

// A single white opal source below the crown. The inlaid inscription is
// translucent through to that source. Surrounding fired clay filters the
// same radiance along longer paths. All distances are in marker radii.
vec3 litPorcelain(vec4 k,vec2 xy,vec3 refracted,float thickness,float inset,
                  float view,float fired,float grain,float cut,float wall,vec2 uv,
                  bool dark,bool decorated,bool reverse,vec3 pigment,bool outlineOnly){
  // Open strings have no inscription. Only the inlaid shoulder transmits
  // light, leaving the centre and the outer edge readable on white paper.
  if(gripChart&&outlineOnly){
    float band=smoothstep(.08,.25,inset)*(1.-smoothstep(.30,.49,inset));
    vec3 dye=k.w==1.?vec3(.29,.144,.044):k.w==0.?vec3(.016,.060,.81):vec3(.69,.052,.009);
    return dye*band*(.65+.35*view)*(1.-.54*wall);
  }
  // The fired cap closes over the diffuser at .126. The engraving
  // removes part of it. Use the refracted path, including at the bevel.
  float depth=max(.035,thickness-.126)/max(.24,-refracted.z);
  vec2 exitPoint=xy+refracted.xy*depth-vec2(.063,.072);
  // Solid angle of the finite diffuser as seen from the refracted hit.
  float h2=depth*depth,area=.455*.455;
  float b=dot(exitPoint,exitPoint)+h2-area;
  float disk=.5*(1.-b*inversesqrt(b*b+4.*area*h2));
  // Integrate the inscription itself over short and long diffusion paths.
  // Mip levels are linear averages of the actual glyph coverage. Small
  // offsets in four directions smooth the wider footprint under the glaze.
  vec2 texel=k.z/extent;
  float pixels=texel.x*float(textureSize(glyphs,0).x);
  float scatterLength=sqrt(depth/.31);
  float lod=log2(max(1.,pixels*(.048+.082*scatterLength)));
  float shortWalk=textureLod(glyphs,uv,lod).b;
  vec2 r=texel*(.062+.135*scatterLength);
  vec2 a=vec2(.91,.41)*r,c=vec2(-.41,.91)*r;
  float longWalk=.25*(textureLod(glyphs,uv+a,lod+1.4).b+textureLod(glyphs,uv-a,lod+1.4).b+
      textureLod(glyphs,uv+c,lod+1.4).b+textureLod(glyphs,uv-c,lod+1.4).b);
  vec3 lamp=vec3(1.,.956,.876);
  vec3 filterRGB=dark?vec3(.22,.061,.014):
    k.w==2.?vec3(.79,.030,.009):k.w==0.?vec3(.016,.060,.81):vec3(.009,.48,.095);
  if(decorated){
    // A backlit filter passes its own hue even if its diffuse reflection
    // is dark. Bound the open channel separately from the other dyes.
    float peak=max(pigment.r,max(pigment.g,pigment.b));
    vec3 dye=pigment/max(.12,peak);
    filterRGB=max(vec3(.002),reverse?.81*pow(dye,vec3(1.65)):.235*dye);
  }
  // A dense coloured skin over a scattering body. Light that travels
  // sideways through the cap crosses more pigment. A clear inlay leaks
  // into the surrounding body while an opaque engraving absorbs light.
  float rho=clamp(1.+.32*grain+.23*fired,.64,1.36);
  vec3 tau=-log(clamp(filterRGB,.001,1.))*rho;
  float radial=length(exitPoint);
  float run=max(0.,radial-.455);
  float path=length(vec2(run,depth));
  vec3 ballistic=exp(-tau*(.50+1.45*depth));
  vec3 diffuse=exp(-tau*(.67+1.26*path));
  float fill=exp(-1.54*radial*radial);
  float shortReturn=reverse?-.28:.52;
  float longReturn=reverse?-.17:.97;
  vec3 body=ballistic*(.46*disk+shortReturn*shortWalk)+
            diffuse*(.68*fill+longReturn*longWalk);
  body=max(body,vec3(0.));
  // The broader source fills the curved cap. Preserve the dark cut all
  // the way to its wall. Give the transmitting channels more light than
  // the weak ones so the two dyes remain distinct through the shoulder.
  if(reverse){
    vec3 open=filterRGB/max(.01,max(filterRGB.r,max(filterRGB.g,filterRGB.b)));
    float fillGain=1.23+.26*smoothstep(.10,.73,radial);
    // Violet and red transmit less green and need more incident light.
    float lampGain=mix(1.85,1.,smoothstep(.12,.78,open.g));
    body*=fillGain*lampGain*(vec3(.50)+(.94+.40*smoothstep(.18,.81,radial))*open);
    // The ivory grip has an opaque centre behind the number. Leave
    // the translucent shoulder free to carry the attack.
    if(gripChart)body*=mix(.07,.65,smoothstep(.40,.93,radial));
  }else{
    // Close to the clear inlay its dense seat absorbs stray light. Both
    // distances are measured from the actual engraving, including accents.
    float clear=(1.-smoothstep(.018,.26,shortWalk))*(1.-.72*smoothstep(.05,.30,longWalk));
    float radius=length(xy);
    if(decorated){
      float scatter=smoothstep(.10,.73,radial);
      float seat=1.-smoothstep(.012,.33,shortWalk);
      float bed=1.-.58*smoothstep(.025,.235,longWalk);
      body*=mix(.23,1.02+.57*scatter,seat)*bed;
      float areaLight=clear*(.14+.86*smoothstep(.25,.70,radius));
      float green=filterRGB.g/.235;
      body*=1.+areaLight*(1.76+1.70*(1.-green))-.38*smoothstep(.025,.20,longWalk);
    }else{
      // Shorter paths from the wide diffuser reach the primary glazes.
      vec3 scatter=exp(-tau*(.56+.56*path));
      float lateral=clear*smoothstep(.36,.79,radius);
      body*=1.-.21*smoothstep(.055,.25,longWalk);
      body+=lateral*scatter*(dark?.58:k.w==0.?.65:k.w==2.?.33:.49);
    }
    // The opal inlay sits in a denser plug of fired clay. Keep its floor
    // dark even inside a counter. Its foot follows the engraving beyond
    // the centre, including the tiny strokes of a flat or sharp. Let the
    // longer paths escape through the shoulder as the clay thins. Keep
    // the light linear in lamp power so a held chord can reuse its plate.
    float bed=1.-smoothstep(.35,.64,radius);
    float seat=smoothstep(.025,.25,shortWalk);
    // The opaque bed under a clear letter absorbs stray light in the
    // counter. Ease back to the original transmission before the shoulder
    // so that the edge still identifies the sounding note.
    float floorLight=mix(.092,.036,seat)*mix(.24,1.,smoothstep(.38,.53,radius));
    float shoulder=smoothstep(.45,.89,radius);
    float crown=1.07+shoulder*(.29+.22*(1.-view));
    body*=mix(crown,floorLight,max(bed,.84*seat));
    // On the smaller chart dies the digits extend almost to the shoulder.
    // Continue the opaque seat out to the stems of the outermost strokes.
    if(gripChart)body*=mix(.17,.78,smoothstep(.50,.94,radius))*(1.-.62*seat);
  }
  // Return from the walls of the cut and from the rounded shoulder.
  // Both lose energy at grazing angles. There is no perimeter emitter.
  float escape=(.36+.64*view)*smoothstep(-.015,.225,inset);
  body*=escape*(1.-.60*wall)*max(.45,1.+.34*fired+.10*grain);
  float inlay=exp(-.21*(depth-.31))*(1.+.075*fired+.048*grain);
  // The clear insert reaches white well before the glaze. Diffuse the
  // excess within the plug to reduce flare in the tiny letter openings.
  float clearPath=reverse?0.:(1.16+.54*disk+.22*shortWalk)*inlay*(1.-.24*wall);
  // The brighter red glaze reflects more room light at rest. Let more
  // of the diffuser through its shoulder and clear inlay while keeping
  // the clay inside the letter relatively opaque, including during fade.
  if(!gripChart&&!decorated&&k.w==2.){
    float shoulder=smoothstep(.42,.57,length(xy));
    body*=mix(.36,1.08+.055*night,shoulder);
    clearPath*=1.+.38*(1.-night);
  }
  if(outlineOnly)body*=outlineReturn(xy);
  return lamp*mix(body,vec3(clearPath),cut);
}
