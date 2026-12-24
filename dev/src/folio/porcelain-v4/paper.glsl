// The frosted foot leaks light even when reduced motion holds the
    // piece against the sheet. Use local clearance from the actual edge
    // to keep the falloff equidistant around the diamond and hexagon.
    float size=13.*u_T[j].y;
    float a=.87*size;
    float h=.258*size+.73*L.w;
    float h2=h*h;
    float b=(size+sd)*(size+sd)+h2-a*a;
    float inv=inversesqrt(b*b+4.*a*a*h2);
    float factor=max(0.,.5*(.5*(1.-b*inv)+a*a*h2*(2.*h2-b)*inv*inv*inv));
    vec3 low=normalize(vec3(-q,h));
    float relief=clamp(dot(mix(n,nl,.16),low)/max(low.z,.08),.46,1.54);
    direct=on*vis*factor*phi*mix(.042,.037,u_night)*relief;
