import React from 'react';
import * as THREE from 'three';
import {A, acak, Banyak, gambar, H, halus, jalur, Kamera, kanvas, langit, Matahari, arahMatahari, Suasana, tekstur, useMuat} from './alat';
import {EGYPT, Pesawat, useBahan} from './Pesawat';

// Foto satelit 880x850 -> 1 piksel foto = 2.11 m. Utara = -z, timur = +x.
const M = 2.11, W = 880, D = 850; const X = (px: number) => (px / 2 - W / 2) * M; const Z = (py: number) => (py / 2 - D / 2) * M;
// [cx, cy, sisi, tinggi, puncakX, puncakY] dalam piksel gambar 2x
const PIRAMIDA = [[995, 819, 220, 139, 991, 808], [660, 1164, 216, 137, 657, 1155], [415, 1541, 100, 62, 414, 1536], [1186, 862, 46, 22, 1187, 860], [1186, 908, 44, 24, 1187, 905], [1182, 958, 46, 24, 1182, 955], [322, 1632, 38, 16, 322, 1630], [367, 1632, 36, 18, 367, 1630], [418, 1632, 40, 20, 418, 1630]];
const geoPiramida = ([cx, cy, s, h, ax, ay]: number[]) => {
  const N = 90; const p: number[] = [], uv: number[] = [], ix: number[] = []; const r = s / 2; const sudut = [[cx - r, cy - r], [cx + r, cy - r], [cx + r, cy + r], [cx - r, cy + r]];
  for (let f = 0; f < 4; f++) {const a = sudut[f], b = sudut[(f + 1) % 4]; const o = p.length / 3;
    for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) {const t = i / N, u = j / N; const gx = a[0] + (b[0] - a[0]) * u, gy = a[1] + (b[1] - a[1]) * u; const tier = h > 100 ? (Math.round(t * 60) / 60) * 0.25 + t * 0.75 : t; p.push(X(gx + (cx - gx) * t), h * tier - 1, Z(gy + (cy - gy) * t)); uv.push((gx + (ax - gx) * t) / (W * 2), 1 - (gy + (ay - gy) * t) / (D * 2));}
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {const q = o + i * (N + 1) + j; ix.push(q, q + N + 1, q + 1, q + 1, q + N + 1, q + N + 2);}}
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
};
const KABUT = '#dfd0b6';
const langitGiza = () => new THREE.MeshBasicMaterial({side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false, map: kanvas(8, 1024, (x) => {const g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#6f8ba3'); g.addColorStop(0.62, '#9db0b8'); g.addColorStop(0.84, '#ccc9ba'); g.addColorStop(0.95, KABUT); g.addColorStop(1, KABUT); x.fillStyle = KABUT; x.fillRect(0, 0, 8, 1024); x.fillStyle = g; x.fillRect(0, 0, 8, 512);})});
export const GIZA_AZ = 0.79; // matahari dari selatan-tenggara, sama dengan arah cahaya di foto satelit
export const Giza: React.FC<{t: number}> = ({t}) => {
  const b = useBahan([EGYPT]); const hdr = useMuat('giza-hdr', () => langit('kloppenheim_06', 0.607, GIZA_AZ));
  const d = useMuat('giza', async () => {
    const img = await gambar(A('giza.jpg')); const peta = await tekstur(A('giza.jpg')); peta.wrapS = peta.wrapT = THREE.MirroredRepeatWrapping; peta.anisotropy = 16; const kasar = await tekstur(H('aerial_beach_01_nor_gl.jpg'), false, 60);
    const c = document.createElement('canvas'); c.width = W; c.height = D; const k = c.getContext('2d', {willReadFrequently: true})!; k.drawImage(img, 0, 0, W, D); const px = k.getImageData(0, 0, W, D).data;
    const at = (x: number, y: number) => {const q = (Math.max(0, Math.min(D - 1, y | 0)) * W + Math.max(0, Math.min(W - 1, x | 0))) * 4; return [px[q], px[q + 1], px[q + 2]];};
    // relief halus dari terang-gelap foto; kota = daerah gelap dan ramai
    const seg = 320; const g = new THREE.PlaneGeometry(W * M, D * M, seg, seg); g.rotateX(-Math.PI / 2); const P = g.attributes.position as THREE.BufferAttribute;
    const lum = new Float32Array(W * D); for (let i = 0; i < W * D; i++) lum[i] = (px[i * 4] + px[i * 4 + 1] + px[i * 4 + 2]) / 765;
    const rata = (x: number, y: number, r: number) => {let s = 0, n = 0; for (let j = -r; j <= r; j += 2) for (let i = -r; i <= r; i += 2) {const u = Math.max(0, Math.min(W - 1, (x + i) | 0)), v = Math.max(0, Math.min(D - 1, (y + j) | 0)); s += lum[v * W + u]; n++;} return s / n;};
    const dekatPiramida = (x: number, y: number) => PIRAMIDA.some((q) => Math.abs(x * 2 - q[0]) < q[2] * 0.72 && Math.abs(y * 2 - q[1]) < q[2] * 0.78);
    for (let i = 0; i < P.count; i++) {const x = P.getX(i) / M + W / 2, y = P.getZ(i) / M + D / 2; if (dekatPiramida(x, y)) continue; P.setY(i, (rata(x, y, 4) - rata(x, y, 16)) * 26);}
    g.computeVertexNormals();
    const r = acak(7); const rumah: number[][] = []; const pohon: number[][] = [];
    // wilayah kota pada foto (piksel gambar 2x)
    const diKota = (a: number, b: number) => (a > 1470 && b > 380 && b < 1520 && !(a < 1600 && b > 1150)) || (a > 1540 && b <= 380) || (b < 330 && a > 720) || (b < 640 && a > 1010 && a < 1100 && b < 420) || a + b * 1.3 < 520;
    const cari = (n: number) => {for (let i = 0; i < n; i++) {const x = r() * W, y = r() * D; if (!diKota(x * 2, y * 2)) continue; const [R, G, B] = at(x, y); const l = (R + G + B) / 3; if (G > R + 5 || l < 34) {if (l < 44 && r() < 0.5) pohon.push([(x - W / 2) * M, (y - D / 2) * M, 2.2 + r() * 2.8]); continue;} if (l > 62) rumah.push([(x - W / 2) * M, (y - D / 2) * M, 6 + r() * 8, 6 + r() * 8, 4 + r() * r() * 15, R, G, B]);}};
    cari(60000);
    // kota Kairo di luar foto, makin jauh makin tertutup kabut
    const jauh: number[][] = []; while (jauh.length < 30000) {const x = -1500 + r() * 7500, z = -5200 + r() * 7600; if (Math.abs(x) < (W * M) / 2 + 6 && Math.abs(z) < (D * M) / 2 + 6) continue; if (x < 780 - z * 0.1 && z > -780) continue; if (Math.abs(((x * 0.94 + z * 0.34) % 210) + 0) < 16 || Math.abs((z * 0.94 - x * 0.34) % 260) < 14) continue; const v = 84 + r() * 70; jauh.push([x, z, 9 + r() * 14, 9 + r() * 14, 5 + r() * r() * 26, v * 1.05, v * 0.94, v * 0.8]);}
    return {peta, kasar, tanah: g, piramida: PIRAMIDA.map(geoPiramida), rumah, pohon, jauh};
  });
  const bhn = React.useMemo(() => d && {
    tanah: new THREE.MeshStandardMaterial({map: d.peta, color: '#ffe3c2', roughness: 1, metalness: 0, normalMap: d.kasar, normalScale: new THREE.Vector2(0.55, 0.55)}),
    batu: (() => {const m = new THREE.MeshStandardMaterial({map: d.peta, color: '#f6d3a8', roughness: 0.95, emissive: '#ffffff', emissiveMap: d.peta, emissiveIntensity: 0.1}); m.onBeforeCompile = (s) => {s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vW; float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}`).replace('#include <map_fragment>', `#include <map_fragment>
float ly=vW.y/1.35; float id=floor(ly); float al=abs(dFdx(vW.x))+abs(dFdy(vW.x))>abs(dFdx(vW.z))+abs(dFdy(vW.z))?vW.x:vW.z; float bl=al/2.3+hs(vec2(id,3.))*7.; float fd=1.-smoothstep(.25,1.1,fwidth(ly));
float bt=hs(vec2(floor(bl),id)); float gr=smoothstep(.0,.16,fract(ly))*smoothstep(.0,.08,fract(bl)); diffuseColor.rgb*=mix(1.,(.72+.5*bt)*mix(.55,1.,gr),fd*.75); diffuseColor.rgb*=.93+.14*hs(vec2(id,9.));`);}; return m;})(),
    rumah: new THREE.MeshStandardMaterial({roughness: 0.95}), pohon: new THREE.MeshStandardMaterial({color: '#3f4a2c', roughness: 1}), pasir: new THREE.MeshStandardMaterial({color: '#a08a66', roughness: 1}), kotak: new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), bulat: new THREE.IcosahedronGeometry(1, 1),
  }, [d]);
  const langitM = React.useMemo(langitGiza, []); const dir = arahMatahari(GIZA_AZ, 32); const K = [[132.6, -330, 330, 830, 60, 10, -40, 40, 0], [134.4, -90, 268, 690, 90, 24, -90, 38, 0.012], [136.9, 230, 205, 520, 60, 40, -130, 36, 0.02]];
  // pesawat melintas di depan kamera menuju Kairo
  const JP = [[132.6, -262, 286, 770], [133.8, -128, 251, 585], [134.9, 26, 236, 420], [136.0, 235, 250, 190], [137.2, 520, 292, -140]];
  const px = jalur(t, JP), q2 = jalur(t + 0.05, JP), q1 = jalur(t - 0.05, JP); const vx = q2[0] - q1[0], vy = q2[1] - q1[1], vz = q2[2] - q1[2];
  return (
    <>
      <Kamera t={t} k={K} near={4} far={14000} /><Suasana hdr={hdr} exp={0.86} env={0.55} bg={0.9} fog={[KABUT, 450, 3500]} tanpaLatar /><Matahari dir={dir} warna="#ffd9a0" kuat={3.2} pusat={[60, 0, -40]} luas={760} peta={4096} bias={-0.0008} />
      <mesh material={langitM} position={[0, 0, 0]}><sphereGeometry args={[12500, 48, 32]} /></mesh>
      {d && bhn ? <>
        <mesh geometry={d.tanah} material={bhn.tanah} receiveShadow /><mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -7, 0]} material={bhn.pasir}><circleGeometry args={[13000, 48]} /></mesh>
        {d.piramida.map((g, i) => <mesh key={i} geometry={g} material={bhn.batu} castShadow />)}
        <Banyak geo={bhn.kotak} mat={bhn.rumah} n={d.rumah.length} atur={(i, o, c) => {const q = d.rumah[i]; o.position.set(q[0], -1, q[1]); o.rotation.y = 0.35 + ((i % 7) - 3) * 0.03; o.scale.set(q[2], q[4], q[3]); c.setRGB(q[5] / 262, q[6] / 268, q[7] / 280, THREE.SRGBColorSpace);}} />
        <Banyak geo={bhn.kotak} mat={bhn.rumah} n={d.jauh.length} bayang={false} atur={(i, o, c) => {const q = d.jauh[i]; o.position.set(q[0], -7, q[1]); o.rotation.y = 0.35 + ((i % 5) - 2) * 0.05; o.scale.set(q[2], q[4] + 6, q[3]); c.setRGB(q[5] / 255, q[6] / 255, q[7] / 255, THREE.SRGBColorSpace);}} />
        <Banyak geo={bhn.bulat} mat={bhn.pohon} n={d.pohon.length} atur={(i, o, c) => {const q = d.pohon[i]; o.position.set(q[0], q[2] * 0.6, q[1]); o.scale.set(q[2], q[2] * 0.9, q[2]); c.setScalar(0.7 + (i % 9) * 0.06);}} />
      </> : null}
      {b ? <Pesawat b={b[0]} pos={[px[0], px[1], px[2]]} putarY={Math.atan2(-vz, vx)} angkat={Math.atan2(vy, Math.hypot(vx, vz)) + 0.05} miring={0.16 - 0.1 * halus(t, 133, 137)} roda={false} lampu={0.5} /> : null}
    </>
  );
};
