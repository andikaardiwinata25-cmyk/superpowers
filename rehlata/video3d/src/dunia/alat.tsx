import React from 'react';
import {continueRender, delayRender, staticFile} from 'remotion';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {RGBELoader} from 'three/examples/jsm/loaders/RGBELoader.js';

export const A = (f: string) => staticFile('v1/w/' + f);
export const H = (f: string) => staticFile('v1/h/' + f);
export const acak = (s: number) => {let a = s >>> 0; return () => {a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296;};};
export const jepit = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const halus = (x: number, a: number, b: number) => {const t = jepit((x - a) / (b - a)); return t * t * t * (t * (t * 6 - 15) + 10);};
export const campur = (a: number, b: number, t: number) => a + (b - a) * t;

const simpan = new Map<string, unknown>();
// gambar ulang kanvas 3D setelah bahan selesai dimuat, sebelum frame diambil
const segarkan = new Set<() => void>();
/** Muat bahan sekali saja; frame ditahan sampai siap. */
export const useMuat = <T,>(kunci: string, buat: () => Promise<T>): T | null => {
  const [v, set] = React.useState<T | null>(() => (simpan.get(kunci) as T) ?? null);
  const [h] = React.useState(() => (simpan.has(kunci) ? null : delayRender('muat ' + kunci, {timeoutInMilliseconds: 110000})));
  React.useEffect(() => {
    if (h === null) return;
    buat().then((q) => {simpan.set(kunci, q); set(() => q); requestAnimationFrame(() => requestAnimationFrame(() => {segarkan.forEach((f) => f()); requestAnimationFrame(() => {segarkan.forEach((f) => f()); continueRender(h);});}));});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [h]);
  return v;
};
export const gambar = (src: string) => new Promise<HTMLImageElement>((ok, no) => {const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => ok(i); i.onerror = no; i.src = src;});
export const tekstur = async (src: string, srgb = true, ulang = 1) => {const t = await new THREE.TextureLoader().loadAsync(src); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(ulang, ulang); t.anisotropy = 8; return t;};
export const kanvas = (w: number, h: number, isi: (c: CanvasRenderingContext2D) => void, ulang = false) => {
  const e = document.createElement('canvas'); e.width = w; e.height = h; isi(e.getContext('2d')!); const t = new THREE.CanvasTexture(e); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (ulang) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
};
/** Langit HDR; digeser mendatar supaya matahari ada di azimut `ke` (0..1). */
export const langit = async (nama: string, dari: number, ke: number) => {
  const t = (await new RGBELoader().loadAsync(H(nama + '_puresky.hdr'))) as THREE.DataTexture; const {data, width: w, height: h} = t.image as {data: Uint16Array; width: number; height: number};
  const g = Math.round((((ke - dari) % 1) + 1) * w) % w; const o = new Uint16Array(data.length);
  for (let y = 0; y < h; y++) {const r = data.subarray(y * w * 4, (y + 1) * w * 4); o.set(r.subarray(0, (w - g) * 4), (y * w + g) * 4); o.set(r.subarray((w - g) * 4), y * w * 4);}
  const n = new THREE.DataTexture(o, w, h, THREE.RGBAFormat, t.type); n.mapping = THREE.EquirectangularReflectionMapping; n.flipY = t.flipY; n.colorSpace = t.colorSpace; n.minFilter = n.magFilter = THREE.LinearFilter; n.wrapS = THREE.RepeatWrapping; n.needsUpdate = true; return n;
};
export const arahMatahari = (u: number, elev: number) => {const a = (u - 0.5) * Math.PI * 2; const e = (elev * Math.PI) / 180; return new THREE.Vector3(Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e));};

export const Suasana: React.FC<{hdr: THREE.Texture | null; exp: number; env?: number; bg?: number; blur?: number; fog?: [string, number, number]; tanpaLatar?: boolean}> = ({hdr, exp, env = 1, bg = 1, blur = 0, fog, tanpaLatar}) => {
  const {scene, gl, advance} = useThree(); React.useEffect(() => {const f = () => advance(performance.now()); segarkan.add(f); return () => {segarkan.delete(f);};}, [advance]); gl.toneMappingExposure = exp; gl.localClippingEnabled = true;
  scene.environment = hdr; scene.background = tanpaLatar ? null : hdr; scene.environmentIntensity = env; scene.backgroundIntensity = bg; scene.backgroundBlurriness = blur;
  if (fog) {if (!(scene.fog instanceof THREE.Fog)) scene.fog = new THREE.Fog(fog[0], fog[1], fog[2]); const f = scene.fog as THREE.Fog; f.color.set(fog[0]); f.near = fog[1]; f.far = fog[2];}
  return null;
};
/** Kunci kamera: [detik, x,y,z, tx,ty,tz, fov, miring?] disambung halus (Hermite). */
export const jalur = (t: number, k: number[][]) => {
  const n = k.length; if (t <= k[0][0]) return k[0].slice(1); if (t >= k[n - 1][0]) return k[n - 1].slice(1);
  let i = 0; while (t > k[i + 1][0]) i++; const a = k[i], b = k[i + 1], d = b[0] - a[0], u = (t - a[0]) / d; const m = (j: number, c: number) => {const p = k[Math.max(0, j - 1)], q = k[Math.min(n - 1, j + 1)]; return ((q[c] ?? 0) - (p[c] ?? 0)) / (q[0] - p[0]);};
  const u2 = u * u, u3 = u2 * u; return a.slice(1).map((v, c) => (2 * u3 - 3 * u2 + 1) * v + (u3 - 2 * u2 + u) * d * m(i, c + 1) + (-2 * u3 + 3 * u2) * (b[c + 1] ?? 0) + (u3 - u2) * d * m(i + 1, c + 1));
};
export const Kamera: React.FC<{t: number; k: number[][]; near?: number; far?: number; up?: [number, number, number]}> = ({t, k, near = 0.5, far = 6000, up = [0, 1, 0]}) => {
  const c = useThree((q) => q.camera) as THREE.PerspectiveCamera; const [x, y, z, a, b, d, fov, roll = 0] = jalur(t, k);
  c.up.set(...up); c.position.set(x, y, z); c.lookAt(a, b, d); if (roll) c.rotateZ(roll); c.fov = fov; c.near = near; c.far = far; c.aspect = 1920 / 1080; c.updateProjectionMatrix(); c.updateMatrixWorld(); return null;
};
export const Matahari: React.FC<{dir: THREE.Vector3; warna: string; kuat: number; pusat?: [number, number, number]; luas?: number; peta?: number; bias?: number}> = ({dir, warna, kuat, pusat = [0, 0, 0], luas = 90, peta = 2048, bias = -0.0004}) => {
  const l = React.useRef<THREE.DirectionalLight>(null); const sasaran = React.useMemo(() => new THREE.Object3D(), []); sasaran.position.set(...pusat); sasaran.updateMatrixWorld();
  const J = luas * 3; return <><primitive object={sasaran} /><directionalLight ref={l} target={sasaran} position={[pusat[0] + dir.x * J, pusat[1] + dir.y * J, pusat[2] + dir.z * J]} color={warna} intensity={kuat} castShadow shadow-mapSize={[peta, peta]} shadow-bias={bias} shadow-normalBias={luas / 900} shadow-camera-left={-luas} shadow-camera-right={luas} shadow-camera-top={luas} shadow-camera-bottom={-luas} shadow-camera-near={luas * 0.5} shadow-camera-far={luas * 6} /></>;
};
/** Banyak benda serupa: matriks & warna dihitung sekali (atau tiap frame bila `ubah` berganti). */
export const Banyak: React.FC<{geo: THREE.BufferGeometry; mat: THREE.Material; n: number; atur: (i: number, o: THREE.Object3D, c: THREE.Color) => void; ubah?: unknown; bayang?: boolean; warna?: boolean}> = ({geo, mat, n, atur, ubah, bayang = true, warna = true}) => {
  const m = React.useMemo(() => {const q = new THREE.InstancedMesh(geo, mat, n); q.frustumCulled = false; return q;}, [geo, mat, n]);
  React.useMemo(() => {const o = new THREE.Object3D(); const c = new THREE.Color(); for (let i = 0; i < n; i++) {o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1); c.set('#fff'); atur(i, o, c); o.updateMatrix(); m.setMatrixAt(i, o.matrix); if (warna) m.setColorAt(i, c);} m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [m, ubah]);
  m.castShadow = bayang; m.receiveShadow = bayang; return <primitive object={m} />;
};
