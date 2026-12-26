// Shared GLSL. "real" is 1 inside the scan radius (night city) and 0 outside (hologram).
export const COMMON = /* glsl */ `
uniform vec3 uScan; uniform float uTime; uniform vec3 uCam; uniform vec3 uAccent; uniform float uGray; uniform float uAlpha;
float hash(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float realAt(vec3 w){ float f=uScan.z-distance(w.xz,uScan.xy)-w.y*.35+(hash(floor(w.xz/5.))-.5)*14.; return smoothstep(0.,10.,f); }
float ringAt(vec3 w){ if(uScan.z<1.) return 0.; float f=uScan.z-distance(w.xz,uScan.xy)-w.y*.35; return exp(-abs(f)/9.); }
vec3 skyCol(vec3 d,float real){ float h=max(d.y,0.);
  vec3 r=mix(vec3(.060,.040,.036),vec3(.005,.007,.014),smoothstep(0.,.42,h)); 
  vec3 o=mix(vec3(.0045,.0090,.0150),vec3(.0015,.0030,.0060),smoothstep(0.,.5,h)); return mix(o,r,real); }
vec3 fogged(vec3 c,vec3 w,float real){ float d=distance(w,uCam); float f=1.-exp(-pow(d/mix(1700.,1250.,real),1.6)); return mix(c,skyCol(normalize(vec3(w.x-uCam.x,0.02,w.z-uCam.z)),real),f); }
vec3 graded(vec3 c){ float g=dot(c,vec3(.3,.59,.11)); return mix(c,vec3(g)*vec3(.82,.95,1.1),uGray); }
`;

export const solidVert = /* glsl */ `
attribute vec3 col; attribute vec3 dat;
varying vec3 vW; varying vec3 vN; varying vec3 vC; varying vec3 vD;
void main(){ vec4 p=vec4(position,1.); vec3 n=normal;
#ifdef USE_INSTANCING
  p=instanceMatrix*p; n=mat3(instanceMatrix)*n;
#endif
  vec4 w=modelMatrix*p; vW=w.xyz; vN=normalize(mat3(modelMatrix)*n); vC=col; vD=dat;
  gl_Position=projectionMatrix*viewMatrix*w; }`;

export const solidFrag = /* glsl */ `
${COMMON}
uniform float uKeepReal; uniform float uBoost;
varying vec3 vW; varying vec3 vN; varying vec3 vC; varying vec3 vD;
void main(){ vec3 V=normalize(uCam-vW); vec3 n=normalize(vN); if(dot(n,V)<0.) n=-n;
  float real=max(realAt(vW),uKeepReal);
  float key=.55+.45*dot(n,normalize(vec3(.5,.55,.65)));
  float rim=pow(1.-max(dot(n,V),0.),3.);
  vec3 r=vC*(vec3(.030,.038,.060)*(.6+.4*n.y)+vD.x*key*.62*vec3(1.,.77,.50)+uBoost*key*vec3(.62,.70,.78))+rim*vec3(.10,.13,.17)*(.3+uBoost);
  vec2 q=abs(n.x)>abs(n.z)?vW.zy:vW.xy; float near=1.-smoothstep(.10,.45,max(fwidth(q.x),fwidth(q.y)));
  if(vD.x<.12&&vD.y>.2&&vD.y<1.5&&vD.z>.9){ // lit interiors behind mullions
    vec2 g=q/vec2(.95,1.55); vec2 f=abs(fract(g)-.5); float m=smoothstep(.5,.44,f.x)*smoothstep(.5,.46,f.y);
    float room=.45+.75*hash(floor(q/vec2(3.8,3.1))+7.); r+=vC*vD.y*mix(.55,m*room*(.62+.38*fract(-q.y/3.1)),near); }
  else r+=vC*vD.y;
  if(vD.z>.9&&vD.x>.12){ vec2 f=abs(fract(q/vec2(2.4,1.2))-.5); float j=max(smoothstep(.485,.5,f.x),smoothstep(.47,.5,f.y))*(1.-abs(n.y)); r*=1.-.22*j*(1.-smoothstep(.02,.16,max(fwidth(q.x),fwidth(q.y)))); r*=.93+.14*hash(floor(q/vec2(2.4,1.2))); }
  if(abs(vD.z-.45)<.02){ float l=hash(floor(vW.xy*3.1)+floor(vW.z*3.1)*7.); float l2=hash(floor(vW.zy*1.1)+floor(vW.x*1.1)*3.); r*=.35+.75*l+.55*l2; }
  vec3 h=mix(vec3(.004,.007,.012),uAccent*(.022+.16*rim),vD.z);
  vec3 c=mix(h,r,real)+uAccent*ringAt(vW)*.8*(1.-uKeepReal);
  gl_FragColor=vec4(fogged(graded(c),vW,real),uAlpha); }`;

export const cityVert = /* glsl */ `
attribute float seed; varying vec3 vW; varying vec3 vN; varying vec2 vU; varying float vS;
void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vN=normal; vU=uv; vS=seed; gl_Position=projectionMatrix*viewMatrix*w; }`;

export const cityFrag = /* glsl */ `
${COMMON}
varying vec3 vW; varying vec3 vN; varying vec2 vU; varying float vS;
void main(){ vec3 V=normalize(uCam-vW); vec3 n=normalize(vN); if(dot(n,V)<0.) n=-n; float real=realAt(vW);
  float key=.6+.4*dot(n,normalize(vec3(.5,.4,.7)));
  vec3 base=mix(vec3(.012,.015,.023),vec3(.030,.026,.024),fract(vS*7.3))*key;
  vec3 r=base; float street=exp(-vU.y/9.);
  if(n.y<.5){
    vec2 cs=vec2(mix(2.4,4.2,fract(vS*13.7)),3.6); vec2 g=vU/cs; vec2 id=floor(g); vec2 f=fract(g);
    float fw=max(fwidth(g.x),fwidth(g.y));
    vec2 e=smoothstep(vec2(.10,.22),vec2(.17,.30),f)*(1.-smoothstep(vec2(.83,.78),vec2(.90,.86),f));
    float win=mix(e.x*e.y,.5,smoothstep(.35,1.1,fw));
    float floorOn=step(.62,hash(vec2(id.y,vS*91.)))*.35;
    float on=step(.66-floorOn,hash(id+vS*517.)); on=mix(on,.36,smoothstep(.6,1.6,fw));
    vec3 wc=mix(vec3(1.,.70,.38),vec3(.72,.86,1.),step(.62,fract(vS*31.+hash(id*3.1)*.3)));
    r+=wc*win*on*mix(.18,.80,hash(id+3.))*.55; r+=win*(1.-on)*vec3(.012,.018,.028);
    r+=vec3(1.,.66,.36)*street*.075*key;
    float crown=step(.8,fract(vS*47.)); 
    r+=crown*step(40.,vU.y)*step(.93,fract(vU.y/43.))*vec3(.3,.8,.9)*.5;
  } else r*=.55;
  vec3 h=vec3(.0035,.0060,.0100)+vec3(.004,.007,.011)*(1.-exp(-vU.y/60.));
  if(n.y<.5){ float l=fract(vU.y/8.); h+=vec3(.022,.030,.040)*smoothstep(.93,1.,l)*(1.-smoothstep(.02,.12,fwidth(vU.y/8.))); }
  vec3 c=mix(h,r,real)+uAccent*ringAt(vW)*.55;
  gl_FragColor=vec4(fogged(graded(c),vW,real),1.); }`;

export const groundVert = /* glsl */ `varying vec3 vW; varying vec4 vP;
void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; vP=gl_Position; }`;

export const groundFrag = /* glsl */ `
${COMMON}
uniform sampler2D tNear; uniform sampler2D tFar; uniform sampler2D tLight; uniform sampler2D tRefl; uniform float uNear; uniform float uFar;
varying vec3 vW; varying vec4 vP;
float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y); }
void main(){ float real=realAt(vW); vec2 a=vW.xz/uNear*.5+.5; vec2 b=vW.xz/uFar*.5+.5;
  float inN=step(max(abs(vW.x),abs(vW.z)),uNear-4.); 
  vec3 m=mix(texture2D(tFar,b).rgb*step(max(abs(vW.x),abs(vW.z)),uFar-9.),texture2D(tNear,a).rgb,inN);
  vec3 L=texture2D(tLight,a).rgb*inN;
  float d=distance(vW,uCam); float det=exp(-d/60.);
  float n1=noise(vW.xz*.35),n2=noise(vW.xz*6.);
  float road=smoothstep(.35,.65,m.r), grass=smoothstep(.3,.6,m.g)*(1.-road);
  vec3 pave=vec3(.115,.110,.105)*(1.-.35*det*step(.93,max(fract(vW.x/1.2),fract(vW.z/1.2))));
  vec3 alb=mix(pave,vec3(.030,.034,.040)*(.8+.4*n2*det+.2),road); alb=mix(alb,vec3(.022,.052,.020)*(.6+.8*mix(n1,n2,.5)),grass);
  float mark=road*smoothstep(.25,.6,m.b); alb=mix(alb,vec3(.42),mark);
  vec3 r=alb*(vec3(.08,.10,.15)+L*2.0);
  // wet reflection, stretched vertically like real wet asphalt
  float pud=smoothstep(.35,.7,noise(vW.xz*.12+4.)); float wet=(road*(.55+.45*pud)+(1.-road)*(1.-grass)*.45*(.4+.6*pud));
  vec2 s=vP.xy/vP.w*.5+.5; float rough=mix(.022,.006,pud)*(.4+.6*exp(-d/200.));
  vec2 wob=(vec2(noise(vW.xz*2.3+uTime*.0),noise(vW.xz*2.3+9.))-.5)*rough*1.1;
  vec3 rf=vec3(0.); for(int i=0;i<5;i++){ float k=(float(i)-2.); rf+=texture2D(tRefl,s+wob+vec2(0.,k*rough)).rgb; } rf/=5.;
  vec3 V=normalize(uCam-vW); float fr=.10+.90*pow(1.-max(V.y,0.),3.5);
  r+=rf*wet*fr*1.05;
  float line=smoothstep(.25,.75,m.b)*(1.-road);
  float grid=max(step(.985,fract(vW.x/50.)),step(.985,fract(vW.z/50.)))*exp(-d/500.);
  vec3 h=vec3(.0025,.0048,.0080)+vec3(.16,.21,.26)*line*(.35+.65*exp(-d/350.))+vec3(.007,.012,.017)*grid+uAccent*.035*grass*step(.8,hash(floor(vW.xz/2.)))*exp(-d/300.);
  vec3 c=mix(h,r,real)+uAccent*ringAt(vW)*(.35+line);
  gl_FragColor=vec4(fogged(graded(c),vW,real),1.); }`;

export const skyFrag = /* glsl */ `
${COMMON}
uniform float uSky; varying vec3 vW; varying vec4 vP;
void main(){ vec3 d=normalize(vW-uCam); vec3 c=skyCol(d,uSky); 
  float n=hash(floor(d.xz/(abs(d.y)+.2)*90.)); c+=step(.9975,n)*.10*smoothstep(.1,.4,d.y)*(1.-uSky);
  gl_FragColor=vec4(graded(c),1.); }`;

// Thick anti-aliased lines. mode 0 = hologram edges, 1 = drawn-on effects.
export const lineVert = /* glsl */ `
attribute vec3 a; attribute vec3 b; attribute vec3 lc; attribute vec2 lt;
uniform vec2 uRes; uniform float uWidth;
varying vec3 vW; varying vec3 vC; varying float vT; varying float vS; varying float vF;
void main(){ vec4 A=viewMatrix*vec4(a,1.), B=viewMatrix*vec4(b,1.); float nz=-.6;
  if(A.z>nz&&B.z>nz){ gl_Position=vec4(2.,2.,2.,1.); return; }
  float k=position.x; vec3 wa=a,wb=b;
  if(A.z>nz){ float q=(nz-A.z)/(B.z-A.z); A=mix(A,B,q); wa=mix(a,b,q);} 
  if(B.z>nz){ float q=(nz-B.z)/(A.z-B.z); B=mix(B,A,q); wb=mix(b,a,q);} 
  vec4 pa=projectionMatrix*A, pb=projectionMatrix*B; vec2 sa=pa.xy/pa.w*uRes, sb=pb.xy/pb.w*uRes; vec2 d=sb-sa; float L=length(d); d=L>1e-4?d/L:vec2(1.,0.);
  vec4 p=mix(pa,pb,k); float dist=-mix(A.z,B.z,k); vF=dist; float w=uWidth*clamp(170./dist,.62,2.3);
  p.xy+=vec2(-d.y,d.x)*position.y*w/uRes*p.w; p.z-=.0004*p.w; gl_Position=p;
  vW=mix(wa,wb,k); vC=lc; vT=mix(lt.x,lt.y,k); vS=position.y; }`;

export const lineFrag = /* glsl */ `
${COMMON}
uniform float uMode; uniform float uTint; uniform vec2 uProg; uniform float uGain;
varying vec3 vW; varying vec3 vC; varying float vT; varying float vS; varying float vF;
void main(){ float e=1.-abs(vS)*.6; vec3 c; vec3 vK=mix(vC,uAccent*1.25,uTint);
  if(uMode<.5){ float real=realAt(vW); c=vK*(1.-real)*exp(-vF/900.)*uGain; c+=vK*ringAt(vW)*1.2; }
  else { float on=smoothstep(uProg.x,uProg.x+.08,vT)*(1.-smoothstep(uProg.y-.02,uProg.y,vT)); float head=exp(-max(uProg.y-vT,0.)*14.); c=vC*on*(.55+2.2*head)*uGain; }
  if(max(c.r,max(c.g,c.b))<.002) discard;
  gl_FragColor=vec4(c*e,0.); }`;

export const quadVert = /* glsl */ `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`;
export const brightFrag = /* glsl */ `varying vec2 vUv; uniform sampler2D t; uniform vec2 px; void main(){ vec3 c=vec3(0.); for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++) c+=min(texture2D(t,vUv+vec2(x,y)*px*1.3).rgb,vec3(4.)); c/=9.; float l=max(c.r,max(c.g,c.b)); gl_FragColor=vec4(c*smoothstep(.28,.95,l),1.); }`;
export const blurFrag = /* glsl */ `varying vec2 vUv; uniform sampler2D t; uniform vec2 px; void main(){ vec3 c=texture2D(t,vUv).rgb*.1964; c+=(texture2D(t,vUv+px*1.41).rgb+texture2D(t,vUv-px*1.41).rgb)*.2969; c+=(texture2D(t,vUv+px*3.29).rgb+texture2D(t,vUv-px*3.29).rgb)*.0945; c+=(texture2D(t,vUv+px*5.18).rgb+texture2D(t,vUv-px*5.18).rgb)*.0104; gl_FragColor=vec4(c,1.); }`;
export const finalFrag = /* glsl */ `varying vec2 vUv; uniform sampler2D t,tD,b1,b2; uniform mat4 uInv,uPrev; uniform float uBlur,uFlash,uGlitch,uSeed; uniform vec3 uFlashC;
float hash(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
void main(){ vec2 uv=vUv; float band=floor(uv.y*26.); float g=step(1.-uGlitch*.55,hash(vec2(band,uSeed)))*uGlitch; uv.x+=(hash(vec2(band,uSeed+3.))-.5)*.16*g;
  float z=texture2D(tD,uv).r; vec4 w=uInv*vec4(uv*2.-1.,z*2.-1.,1.); w/=w.w; vec4 p=uPrev*w; vec2 v=(uv-(p.xy/p.w*.5+.5))*uBlur; float vl=length(v); v*=min(1.,.07/max(vl,1e-5));
  vec4 c0=texture2D(t,uv); vec3 c=c0.rgb; 
  if(c0.a>.5&&vl>.0012){ float n=hash(gl_FragCoord.xy+uSeed)-.5; float s=1.; for(int i=0;i<8;i++){ vec4 q=texture2D(t,uv-v*((float(i)+.5+n)/8.-.5)); float k=q.a>.5?1.:.0; c+=min(q.rgb,vec3(5.))*k; s+=k; } c/=s; }
  vec2 ca=(uv-.5)*(.0016+uGlitch*.02); if(uGlitch>.01){ c.r=texture2D(t,uv+ca).r; c.b=texture2D(t,uv-ca).b; }
  c+=texture2D(b1,uv).rgb*.55+texture2D(b2,uv).rgb*.60;
  c=aces(c*1.25); c=pow(c,vec3(1./2.2)); 
  c=mix(c,uFlashC,uFlash); float vg=length((vUv-.5)*vec2(.85,1.)); c*=1.-smoothstep(.36,.80,vg)*.42; c+=(hash(gl_FragCoord.xy+uSeed*7.)-.5)*.028; c*=.985+.015*sin(gl_FragCoord.y*3.14159*.5);
  gl_FragColor=vec4(c,1.); }`;
