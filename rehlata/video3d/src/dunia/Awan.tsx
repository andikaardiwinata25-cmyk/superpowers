import React from 'react';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {acak, arahMatahari, halus, jalur, Kamera, langit, Matahari, Suasana, useMuat} from './alat';
import {EGYPT, LAIN, Pesawat, useBahan} from './Pesawat';

// Lautan awan volumetrik: dirender setengah resolusi, lalu pesawat 3D di atasnya
const N = 64;
const buatNoise = () => {
  const r = acak(5); const mk = (g: number) => {const v = new Float32Array(g * g * g); for (let i = 0; i < v.length; i++) v[i] = r(); return (x: number, y: number, z: number) => {const X = x * g, Yy = y * g, Z = z * g; const x0 = Math.floor(X), y0 = Math.floor(Yy), z0 = Math.floor(Z); const s = (t: number) => t * t * (3 - 2 * t); const fx = s(X - x0), fy = s(Yy - y0), fz = s(Z - z0); const q = (a: number, b: number, c: number) => v[(((c % g) + g) % g) * g * g + (((b % g) + g) % g) * g + (((a % g) + g) % g)]; const l = (a: number, b: number, t: number) => a + (b - a) * t; return l(l(l(q(x0, y0, z0), q(x0 + 1, y0, z0), fx), l(q(x0, y0 + 1, z0), q(x0 + 1, y0 + 1, z0), fx), fy), l(l(q(x0, y0, z0 + 1), q(x0 + 1, y0, z0 + 1), fx), l(q(x0, y0 + 1, z0 + 1), q(x0 + 1, y0 + 1, z0 + 1), fx), fy), fz);};};
  const o = [mk(5), mk(10), mk(20), mk(32)]; const w = [0.52, 0.27, 0.14, 0.07]; const pts = Array.from({length: 6 * 6 * 6}, (_, i) => [((i % 6) + r()) / 6, ((((i / 6) | 0) % 6) + r()) / 6, (((i / 36) | 0) + r()) / 6]);
  const d = new Uint8Array(N * N * N * 2); let k = 0;
  for (let z = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {const a = x / N, b = y / N, c = z / N; let f = 0; o.forEach((q, i) => (f += q(a, b, c) * w[i])); let m = 9; const cx = Math.floor(a * 6), cy = Math.floor(b * 6), cz = Math.floor(c * 6); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (let l = -1; l < 2; l++) {const p = pts[((cz + l + 6) % 6) * 36 + ((cy + j + 6) % 6) * 6 + ((cx + i + 6) % 6)]; let dx = Math.abs(p[0] - a), dy = Math.abs(p[1] - b), dz = Math.abs(p[2] - c); dx = Math.min(dx, 1 - dx); dy = Math.min(dy, 1 - dy); dz = Math.min(dz, 1 - dz); m = Math.min(m, dx * dx + dy * dy + dz * dz);} d[k++] = f * 255; d[k++] = Math.max(0, 1 - Math.sqrt(m) * 6 * 0.86) * 255;}
  const t = new THREE.Data3DTexture(d, N, N, N); t.format = THREE.RGFormat; t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.unpackAlignment = 1; t.needsUpdate = true; return t;
};
const FRAG = `precision highp float; precision highp sampler3D; in vec2 vUv; out vec4 o; uniform sampler3D n3; uniform mat4 iv, ip; uniform vec3 cam, sun; uniform float geser;
const float B=-620.,T=-36.;
float dens(vec3 p,bool rinci){ float h=(p.y-B)/(T-B); if(h<0.||h>1.)return 0.; vec3 q=p+vec3(geser,0.,geser*.3); vec2 a=texture(n3,q*vec3(.00042,.0005,.00042)).rg; float luas=texture(n3,vec3(q.x*.00012,.37,q.z*.00012)).r; float gumpal=texture(n3,vec3(q.x*.00061,.11,q.z*.00061)).g; float puncak=clamp(.10+2.1*(luas-.40)+1.0*(gumpal-.30),.10,1.); float d=.30+.62*(a.g-.35)+.75*(a.r-.5)+.5*(luas-.45); d*=smoothstep(0.,.08,h); d-=1.15*smoothstep(puncak*.42,puncak,h); if(rinci&&d>-.02){vec2 e=texture(n3,q*vec3(.0021,.0024,.0021)).rg; d-=(1.-e.g)*.24+(1.-e.r)*.05; float g=texture(n3,q*.0074).g; d-=(1.-g)*.09;} else d-=.17; return clamp(d*4.2,0.,1.); }
vec3 langit(vec3 r){ float h=max(r.y,0.); float s=max(dot(r,sun),0.); vec3 c=mix(vec3(1.02,.70,.46),vec3(.36,.48,.66),smoothstep(0.,.22,h)); c=mix(c,vec3(.10,.19,.36),smoothstep(.15,.75,h)); c=mix(c,vec3(.52,.48,.52),(1.-smoothstep(-.4,.8,s))*(1.-smoothstep(0.,.3,h))*.75); c+=vec3(1.,.62,.3)*(pow(s,9.)*.38+pow(s,90.)*.8+pow(s,1500.)*2.6); return c; }
void main(){ vec4 f=ip*vec4(vUv*2.-1.,1.,1.); vec3 r=normalize((iv*vec4(f.xyz/f.w,0.)).xyz); vec3 lang=langit(r); vec3 hor=langit(normalize(vec3(r.x,.012,r.z)));
 float t0=(T-cam.y)/r.y,t1=(B-cam.y)/r.y; vec3 C=vec3(0.); float tr=1.; float jauh=0.;
 if(r.y<-.0015){ t1=min(t1,15000.); float L=t1-t0; if(t0<15000.){ float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); const int NS=64; float mu=dot(r,sun); float ph=mix(.55+.45*mu*mu,1.9/pow(1.+.45-1.34*mu,1.5)*.4,.55);
  for(int i=0;i<NS;i++){ float u=(float(i)+j)/float(NS); float t=t0+L*u; float dt=L/float(NS); vec3 p=cam+r*t; float d=dens(p,t<6500.); if(d>.004){ float ls=0.; for(int k=1;k<=5;k++){float s=float(k*k)*9.; ls+=dens(p+sun*s+vec3(0.,s*.12,0.),false)*float(2*k-1)*9.;} float be=exp(-ls*.021)+.32*exp(-ls*.005); float hh=(p.y-B)/(T-B); vec3 amb=mix(vec3(.26,.30,.42),vec3(.62,.66,.78),hh); vec3 S=vec3(2.7,1.75,1.0)*be*ph*(1.-.5*exp(-d*7.))+amb*.42; float ab=exp(-d*dt*.028); vec3 kab=mix(S,hor,1.-exp(-t*.00017)); C+=tr*(1.-ab)*kab; tr*=ab; if(tr<.012)break; } } } }
 vec3 dasar=r.y<0.?mix(vec3(.20,.27,.40),hor,1.-exp(-max(t1,0.)*.0004)):lang; if(r.y<.0)dasar=mix(dasar,hor,smoothstep(-.05,0.,r.y)); o=vec4(C+dasar*tr,1.); }`;
const LatarAwan: React.FC<{n3: THREE.Data3DTexture; sun: THREE.Vector3; geser: number}> = ({n3, sun, geser}) => {
  const {gl, scene, camera} = useThree();
  const a = React.useMemo(() => {const rt = new THREE.WebGLRenderTarget(1120, 630, {type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter}); const m = new THREE.ShaderMaterial({glslVersion: THREE.GLSL3, vertexShader: 'out vec2 vUv; void main(){vUv=uv; gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: FRAG, depthTest: false, depthWrite: false, uniforms: {n3: {value: n3}, iv: {value: new THREE.Matrix4()}, ip: {value: new THREE.Matrix4()}, cam: {value: new THREE.Vector3()}, sun: {value: sun}, geser: {value: 0}}}); const s = new THREE.Scene(); s.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m)); (s.children[0] as THREE.Mesh).frustumCulled = false; return {rt, m, s, c: new THREE.Camera()};}, [n3, sun]);
  a.m.uniforms.iv.value.copy(camera.matrixWorld); a.m.uniforms.ip.value.copy(camera.projectionMatrix).invert(); a.m.uniforms.cam.value.copy(camera.position); a.m.uniforms.geser.value = geser;
  const lama = gl.getRenderTarget(); gl.setRenderTarget(a.rt); gl.render(a.s, a.c); gl.setRenderTarget(lama); scene.background = a.rt.texture; return null;
};
const SUN = arahMatahari(0.215, 6.5);
export const AwanShot: React.FC<{t: number}> = ({t}) => {
  const b = useBahan([EGYPT, ...LAIN], 4096); const hdr = useMuat('fajar', () => langit('qwantani_sunrise', 0.6, 0.215)); const n3 = useMuat('noise-awan', async () => buatNoise());
  const K = [[145.0, -62, 26, 62, 3, -4, 0, 37, 0.03], [146.6, -27, 16, 72, 1, -8.5, 0, 38, 0], [149.4, 32, 12, 70, -2, -9.5, 0, 38, -0.03]];
  const g = Math.sin(t * 0.8); const [cx] = jalur(t, K); void cx; const naik = halus(t, 145, 149.4);
  return (
    <>
      <Kamera t={t} k={K} near={1} far={4000} /><Suasana hdr={hdr} exp={1.0} env={0.95} tanpaLatar /><Matahari dir={SUN} warna="#ffd2a0" kuat={3.2} luas={45} />
      {n3 ? <LatarAwan n3={n3} sun={SUN} geser={t * 95} /> : null}
      {b ? <Pesawat b={b[3 + 1]} pos={[0, g * 0.6, 0]} angkat={0.045 + 0.01 * g} miring={-0.1 + naik * 0.16} roda={false} lampu={0.7} /> : null}
    </>
  );
};
