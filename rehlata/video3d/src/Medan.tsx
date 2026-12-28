// Medan 3D nyata: citra NASA Blue Marble + data ketinggian (dibuat oleh scripts/perjalanan-2026/medan.py)
import React, {useEffect, useMemo, useState} from 'react';
import {cancelRender, continueRender, delayRender, interpolate, random, staticFile, useCurrentFrame} from 'remotion';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';

const KX = 0.2 * Math.cos((26 * Math.PI) / 180), KY = 0.2;
export const ll = (lon: number, lat: number) => [(lon - 42) * KX, (lat - 26) * KY] as const;
export type Pt = readonly number[];

type Aset = {tex: THREE.Texture[]; h: Int16Array};
const cache: Record<string, Promise<Aset>> = {}; const siap: Record<string, Aset> = {};
const muat = (n: string, gambar: string[]) => cache[n] ??= (async () => {
  const l = new THREE.TextureLoader();
  const [h, ...tex] = await Promise.all([fetch(staticFile(`peta/${n}.bin`)).then((r) => r.arrayBuffer()), ...gambar.map((g) => l.loadAsync(staticFile(`peta/${g}`)))]);
  tex.forEach((t) => {t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8;});
  return (siap[n] = {tex, h: new Int16Array(h as ArrayBuffer)});
})();
export const useAset = (n: string, gambar: string[]) => {
  const [a, set] = useState<Aset | null>(siap[n] ?? null);
  const [tunggu] = useState(() => (siap[n] ? null : delayRender(`medan ${n}`)));
  useEffect(() => {if (!a) muat(n, gambar).then(set).catch(cancelRender);}, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {if (a && tunggu !== null) requestAnimationFrame(() => requestAnimationFrame(() => continueRender(tunggu)));}, [a, tunggu]);
  return a;
};
export const CamSync: React.FC<{z: number}> = ({z}) => {const c = useThree((q) => q.camera); c.position.set(0, 0, z); c.rotation.set(0, 0, 0); c.updateMatrixWorld(); return null;};

const vert = 'varying vec2 vUv; varying float vD; void main(){vUv=uv; vec4 p=modelViewMatrix*vec4(position,1.); vD=-p.z; gl_Position=projectionMatrix*p;}';
const frag = `varying vec2 vUv; varying float vD; uniform sampler2D map,m1,m2; uniform float saudi,israel,iran,mesir,uea,batas,near,far,terang,glow; uniform vec3 merah,emas,kabut;
vec3 cat(vec3 c, float m, vec3 t, float k){float g=dot(c,vec3(.3,.59,.11)); vec3 q=mix(c,t*(.35+1.05*g),.62*k*m); float tepi=smoothstep(.1,.5,m)*(1.-smoothstep(.5,.95,m)); return q+t*tepi*.9*k;}
void main(){float al=1.; vec3 c=texture2D(map,vUv).rgb;
 vec3 a=texture2D(m1,vUv).bgr, b=texture2D(m2,vUv).bgr;
 c=cat(c,a.r,merah,saudi); c=cat(c,a.g,merah,israel); c=cat(c,a.b,merah,iran); c=cat(c,b.b,emas,mesir); c=cat(c,b.g,emas,uea); c=mix(c,vec3(1.,.96,.88),b.r*batas);
 c*=terang; c=mix(c,kabut,smoothstep(near,far,vD)*.96); gl_FragColor=vec4(c,al);}`;
type Warna = Partial<Record<'saudi' | 'israel' | 'iran' | 'mesir' | 'uea' | 'batas' | 'terang' | 'glow', number>>;
const useBahan = (a: Aset | null) => useMemo(() => new THREE.ShaderMaterial({vertexShader: vert, fragmentShader: frag, uniforms: {
  map: {value: a?.tex[0]}, m1: {value: a?.tex[1]}, m2: {value: a?.tex[2]}, saudi: {value: 0}, israel: {value: 0}, iran: {value: 0}, mesir: {value: 0}, uea: {value: 0}, batas: {value: 0.3}, terang: {value: 0.82}, glow: {value: 0}, near: {value: 6}, far: {value: 12},
  merah: {value: new THREE.Vector3(0.86, 0.27, 0.14)}, emas: {value: new THREE.Vector3(0.93, 0.74, 0.38)}, kabut: {value: new THREE.Vector3(0.035, 0.075, 0.062)}}}), [a]);

export const Kawasan: React.FC<{w: Warna; near: number; far: number; a: Aset | null}> = ({w, near, far, a}) => {
  const mat = useBahan(a);
  const geo = useMemo(() => {
    if (!a) return null; const W = 601, H = 421; const [x0, y1] = ll(14, 48), [x1, y0] = ll(74, 6);
    const g = new THREE.PlaneGeometry(x1 - x0, y1 - y0, W - 1, H - 1); g.translate((x0 + x1) / 2, (y0 + y1) / 2, 0);
    const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, a.h[i] * 5.2e-5); return g;
  }, [a]);
  if (!geo) return null;
  Object.entries({...w, near, far}).forEach(([k, v]) => {mat.uniforms[k].value = v;});
  return <mesh geometry={geo} material={mat} />;
};
const vertG = 'varying vec2 vUv; varying float vD,vH; varying vec2 vP; void main(){vUv=uv; vH=position.z; vP=position.xy; vec3 q=position; q.z=max(q.z,0.); vec4 p=modelViewMatrix*vec4(q,1.); vD=-p.z; gl_Position=projectionMatrix*p;}';
const fragG = `varying vec2 vUv; varying float vD,vH; varying vec2 vP; uniform sampler2D map; uniform float near,far,glow,t;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);} float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float om(vec2 p){return ns(p*vec2(22.,34.)+vec2(t*.5,t*.8))*.5+ns(p*vec2(58.,92.)+vec2(-t*.9,t*1.1))*.27+ns(p*vec2(140.,230.)+vec2(t*1.6,-t))*.14+ns(p*vec2(330.,520.)+t*2.)*.07;}
float fb(vec2 p){return ns(p*70.)*.45+ns(p*160.)*.33+ns(p*370.)*.22;}
void main(){float r=length(vP); vec3 c=texture2D(map,vUv).rgb; float d1=fb(vP)-fb(vP+vec2(.0025,-.0025)); c*=.72+.56*fb(vP+3.)+d1*1.3; c+=vec3(1.,.34,.1)*glow*(exp(-r*r*420.)*1.7+exp(-r*r*16.)*.34);
 float ee=.0035; float w=om(vP); float sx=(om(vP+vec2(ee,0.))-w), sy=(om(vP+vec2(0.,ee))-w); float jauh=smoothstep(6.,15.,vD); float lr=clamp(.5+(sy*1.1-sx*.7)*mix(2.2,.8,jauh),0.,1.);
 vec3 s=mix(vec3(.012,.06,.078),vec3(.07,.2,.225),lr*.85); s=mix(s,vec3(.1,.17,.17),jauh*.55); s+=vec3(.6,.68,.66)*pow(lr,6.)*.3; s+=vec3(1.,.38,.13)*glow*exp(-r*r*1.3)*(.05+.5*lr*lr);
 float buih=smoothstep(-.006,-.0005,vH)*smoothstep(.4,.7,ns(vP*vec2(90.)+t*.5)); s=mix(s,vec3(.7,.78,.77),buih*.6);
 c=mix(s,c,smoothstep(-.0015,.003,vH)); gl_FragColor=vec4(c,1.-smoothstep(near,far,vD));}`;
export const Gunung: React.FC<{glow: number; near: number; far: number; t: number; a: Aset | null}> = ({glow, near, far, t, a}) => {
  const mat = useMemo(() => new THREE.ShaderMaterial({vertexShader: vertG, fragmentShader: fragG, transparent: true, uniforms: {map: {value: a?.tex[0]}, glow: {value: 0}, near: {value: 9}, far: {value: 17}, t: {value: 0}}}), [a]);
  const geo = useMemo(() => {if (!a) return null; const g = new THREE.PlaneGeometry(10, 10, 400, 400); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, (a.h[i] - 1.5) * 8.6e-4); return g;}, [a]);
  if (!geo) return null;
  Object.entries({glow, near, far, t}).forEach(([k, v]) => {mat.uniforms[k].value = v;});
  return <mesh geometry={geo} material={mat} />;
};

/* asap lembut */
const asapTex = () => {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d')!;
  for (let i = 0; i < 26; i++) {const x = 64 + (random(`ax${i}`) - 0.5) * 62, y = 64 + (random(`ay${i}`) - 0.5) * 62, r = 14 + random(`ar${i}`) * 20; const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(255,255,255,.2)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128);}
  return new THREE.CanvasTexture(c);
};
export const Asap: React.FC<{t: number; go: number; z: number}> = ({t, go, z}) => {
  const tex = useMemo(asapTex, []); const N = 170;
  const c0 = new THREE.Color('#ff9d5c'), c1 = new THREE.Color('#5b4a44'), c2 = new THREE.Color('#8b8a88');
  return <>{Array.from({length: N}, (_, i) => {
    const life = 3.4; const u = ((t + 9 + random(`o${i}`) * life) % life) / life; const an = random(`a${i}`) * 6.283, s = random(`s${i}`);
    const sp = 0.07 + u * (0.4 + 1.1 * s); const c = u < 0.18 ? c0.clone().lerp(c1, u / 0.18) : c1.clone().lerp(c2, (u - 0.18) / 0.82); c.multiplyScalar(0.75 + 0.5 * random(`k${i}`));
    return <sprite key={i} position={[Math.cos(an) * sp + u * u * 1.5, Math.sin(an) * sp + u * u * 0.4, z + u ** 0.75 * 3.3]} scale={0.42 + u * 1.9}><spriteMaterial map={tex} color={c} transparent depthWrite={false} rotation={an + t * 0.25 * (s - 0.5)} opacity={go * Math.min(1, u * 9) * (1 - u) ** 0.8 * 0.95} /></sprite>;
  })}</>;
};

/* pesawat penumpang */
const bentuk = (p: number[][], d: number) => {const s = new THREE.Shape(p.map((q) => new THREE.Vector2(q[0], q[1]))); const g = new THREE.ExtrudeGeometry(s, {depth: d, bevelEnabled: false}); g.translate(0, 0, -d / 2); return g;};
const G = {
  badan: new THREE.CapsuleGeometry(0.066, 0.92, 8, 20).rotateZ(-Math.PI / 2),
  sayap: bentuk([[0.16, 0], [-0.17, 0.56], [-0.25, 0.56], [-0.12, 0], [-0.25, -0.56], [-0.17, -0.56]], 0.016),
  ekor: bentuk([[-0.38, 0], [-0.5, 0.2], [-0.55, 0.2], [-0.51, 0], [-0.55, -0.2], [-0.5, -0.2]], 0.012),
  sirip: bentuk([[-0.34, 0.03], [-0.5, 0.25], [-0.57, 0.25], [-0.52, 0.03]], 0.014).rotateX(Math.PI / 2),
  mesin: new THREE.CylinderGeometry(0.034, 0.028, 0.15, 14).rotateZ(-Math.PI / 2),
};
const Pesawat: React.FC<{pos: THREE.Vector3; arah: THREE.Vector3; ekor: string; s: number; o: number}> = ({pos, arah, ekor, s, o}) => {
  const x = arah.clone().normalize(); const y = new THREE.Vector3(0, 0, 1).cross(x).normalize(); const z = x.clone().cross(y);
  const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
  const B = (c: string) => <meshStandardMaterial color={c} roughness={0.45} metalness={0.1} transparent opacity={o} />;
  return <group position={pos} quaternion={q} scale={s}><mesh geometry={G.badan}>{B('#f7f4ec')}</mesh><mesh geometry={G.sayap} position={[0, 0, -0.02]}>{B('#d9d9d4')}</mesh><mesh geometry={G.ekor}>{B('#d9d9d4')}</mesh><mesh geometry={G.sirip}>{B(ekor)}</mesh>{[0.2, -0.2].map((v) => <mesh key={v} geometry={G.mesin} position={[0.04, v, -0.055]}>{B('#b9bab6')}</mesh>)}</group>;
};
export const titik = (a: Pt, b: Pt, u: number, up: number) => {const [x0, y0] = ll(a[0], a[1]); const [x1, y1] = ll(b[0], b[1]); return new THREE.Vector3(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, 0.1 + Math.sin(Math.PI * u) * up);};
// jalur p = sejauh mana garis tergambar; dot = posisi pesawat (bawaan: ujung garis)
export const Rute: React.FC<{a: Pt; b: Pt; p: number; color?: string; o?: number; up?: number; w?: number; dot?: number; plane?: number; ekor?: string}> = ({a, b, p, color = '#DDBF83', o = 1, up = 0.6, w = 0.011, dot, plane = 0.2, ekor = '#12305c'}) => {
  if (p <= 0.01 || o <= 0.01) return null;
  const pts = Array.from({length: 40}, (_, i) => titik(a, b, (i / 39) * p, up)); const u = Math.min(0.995, dot ?? p);
  const bay = pts.map((q) => new THREE.Vector3(q.x + 0.02, q.y - 0.02, 0.085));
  const pos = titik(a, b, u, up); const arah = titik(a, b, u + 0.005, up).sub(titik(a, b, u - 0.005, up));
  return (
    <group>
      <mesh geometry={new THREE.TubeGeometry(new THREE.CatmullRomCurve3(bay), 40, w * 1.5, 5)}><meshBasicMaterial color="#000" transparent opacity={0.28 * o} depthWrite={false} /></mesh>
      <mesh geometry={new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, w, 8)}><meshBasicMaterial color={color} transparent opacity={o} /></mesh>
      {plane ? <Pesawat pos={pos.add(new THREE.Vector3(0, 0, 0.03))} arah={arah} ekor={ekor} s={plane * Math.min(1, u * 12 + 0.2)} o={Math.min(1, o * 1.4)} /> : null}
    </group>
  );
};

/* latar gelap untuk kartu tanggal dan angka: pegunungan Hijaz dari sudut rendah */
export const LatarMedan: React.FC<{children: (el: React.ReactNode, z: number) => React.ReactNode; pilih?: number}> = ({children, pilih = 0}) => {
  const n = useCurrentFrame(); const a = useAset('medan', ['medan.jpg', 'topeng1.png', 'topeng2.png']);
  const [lon, lat, yaw] = [[36.5, 25.8, 0.55], [47, 33.5, -0.4], [34, 27.8, 0.2]][pilih % 3]; const [x, y] = ll(lon, lat); const z = 2.5;
  const m = new THREE.Matrix4().makeTranslation(0, -0.42, 0).multiply(new THREE.Matrix4().makeRotationX(-1.2)).multiply(new THREE.Matrix4().makeRotationZ(yaw + n * 0.0011)).multiply(new THREE.Matrix4().makeTranslation(-x, -y - n * 0.0016, 0));
  return <>{children(<><CamSync z={z} /><group matrixAutoUpdate={false} matrix={m}><Kawasan a={a} near={2.2} far={6} w={{terang: 0.5, batas: 0}} /></group></>, z)}</>;
};
export const jalan = (n: number, a: number, b: number, dari: number, ke: number) => interpolate(n, [a, b], [dari, ke], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
