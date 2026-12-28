import React from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {acak, arahMatahari, Banyak, campur, H, halus, jalur, Kamera, kanvas, langit, Matahari, Suasana, tekstur, useMuat} from './alat';
import {EGYPT, LAIN, Pesawat, TANAH, useBahan} from './Pesawat';

// Terminal memanjang di sumbu z; pesawat parkir menghadap +x. Tanah di y = TANAH.
const Y = TANAH; const JARAK = 74;
const bahan = () => useMuat('bandara', async () => {
  const nor = await tekstur(H('concrete_floor_worn_001_nor_gl.jpg'), false, 120); const pasir = await tekstur(H('aerial_beach_01_diff.jpg'), true, 90);
  const lantai = kanvas(2048, 2048, (x) => {const r = acak(3); x.fillStyle = '#85847f'; x.fillRect(0, 0, 2048, 2048); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {const v = 126 + r() * 14; x.fillStyle = `rgb(${v + 3},${v + 1},${v - 4})`; x.fillRect(i * 512, j * 512, 512, 512);}
    for (let i = 0; i < 90; i++) {const a = r() * 2048, b = r() * 2048, q = 20 + r() * 130; const g = x.createRadialGradient(a, b, 0, a, b, q); g.addColorStop(0, `rgba(40,38,36,${0.05 + r() * 0.1})`); g.addColorStop(1, 'rgba(40,38,36,0)'); x.fillStyle = g; x.fillRect(a - q, b - q, q * 2, q * 2);}
    x.strokeStyle = 'rgba(38,37,35,.75)'; x.lineWidth = 5; for (let i = 0; i <= 4; i++) {x.beginPath(); x.moveTo(i * 512, 0); x.lineTo(i * 512, 2048); x.moveTo(0, i * 512); x.lineTo(2048, i * 512); x.stroke();}}, true); lantai.repeat.set(1 / 28, 1 / 28); lantai.anisotropy = 16;
  const kaca = kanvas(2048, 512, (x) => {const r = acak(5); x.fillStyle = '#0d1216'; x.fillRect(0, 0, 2048, 512); for (let l = 0; l < 3; l++) for (let i = 0; i < 32; i++) {const t = 0.45 + r() * 0.55; const g = x.createLinearGradient(0, l * 170, 0, l * 170 + 170); g.addColorStop(0, `rgba(255,${214 + r() * 20},${150 + r() * 40},${t})`); g.addColorStop(1, `rgba(220,150,80,${t * 0.45})`); x.fillStyle = g; x.fillRect(i * 64 + 3, l * 170 + 8, 58, 150);
    if (r() < 0.5) {x.fillStyle = 'rgba(20,14,8,.6)'; for (let k = 0; k < 3; k++) x.fillRect(i * 64 + 6 + r() * 46, l * 170 + 116, 6, 42);}} x.fillStyle = '#2b3034'; for (let l = 0; l < 4; l++) x.fillRect(0, l * 170 - 6, 2048, 12);}, true); kaca.repeat.set(6, 1);
  const sorot = kanvas(256, 256, (x) => {const g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, 'rgba(255,226,170,1)'); g.addColorStop(0.35, 'rgba(255,214,150,.42)'); g.addColorStop(1, 'rgba(255,205,140,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256);});
  return {nor, pasir, lantai, kaca, sorot};
});
const petak = (w: number, d: number, x: number, z: number, ry = 0) => {const g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2); if (ry) g.rotateY(ry); g.translate(x, 0, z); return g;};
const marka = (gerbang: number[]) => {
  const k: THREE.BufferGeometry[] = [], p: THREE.BufferGeometry[] = [], m: THREE.BufferGeometry[] = [];
  gerbang.forEach((z) => {k.push(petak(118, 0.32, -30, z), petak(0.32, 6, 24, z), petak(0.32, 4, 20, z), petak(0.32, 4, 16, z)); for (const s of [1, -1]) {m.push(petak(74, 0.22, 2, z + s * 35.2)); for (let i = 0; i < 9; i++) p.push(petak(3.2, 0.3, 33 + (i % 3) * 3.4, z + s * (14 + i * 2.2), 0.7));}
    for (let i = 0; i < 14; i++) {const a = (i / 14) * (Math.PI / 2); const R = 30; k.push(petak(3.5, 0.32, -89 + R - Math.cos(a) * R - 0, z + 30 - Math.sin(a) * R, Math.PI / 2 - a + Math.PI));}});
  k.push(petak(0.4, 2400, -89, 0), petak(0.2, 2400, -100.5, 0), petak(0.2, 2400, -77.5, 0)); for (let i = -90; i < 90; i++) {p.push(petak(0.22, 6, 40, i * 12)); p.push(petak(0.22, 6, 34, i * 12));} p.push(petak(0.3, 2400, 45, 0), petak(0.3, 2400, 29.5, 0));
  for (let i = -30; i < 30; i++) p.push(petak(0.9, 30, -215, i * 60)); p.push(petak(0.9, 3400, -192, 0), petak(0.9, 3400, -238, 0)); for (let i = 0; i < 12; i++) p.push(petak(1.7, 32, -194.5 - i * 3.6 - (i > 5 ? 2 : 0), 420), petak(1.7, 32, -194.5 - i * 3.6 - (i > 5 ? 2 : 0), -420));
  return [mergeGeometries(k)!, mergeGeometries(p)!, mergeGeometries(m)!];
};
const kotak = (w: number, h: number, d: number, x: number, y: number, z: number) => {const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); return g;};
const garbarata = (z: number) => {const a = new THREE.Vector3(48, 0, z - 17), b = new THREE.Vector3(24.6, 0, z - 6.2); const g = new THREE.BoxGeometry(a.distanceTo(b), 3.1, 3.1); g.rotateY(-Math.atan2(b.z - a.z, b.x - a.x)); g.translate((a.x + b.x) / 2, Y + 5.6, (a.z + b.z) / 2); const c = kotak(3.6, 3.6, 4.4, 22.6, Y + 5.6, z - 5.0); const r = new THREE.CylinderGeometry(3, 3, 4.4, 20); r.translate(48, Y + 5.6, z - 17); const t = kotak(0.7, 4.4, 0.7, 28, Y + 2.1, z - 7.8), t2 = kotak(2.4, 0.9, 3, 28, Y + 0.45, z - 7.8), t3 = new THREE.CylinderGeometry(0.8, 0.8, 5, 14); t3.translate(48, Y + 2, z - 17); return [g, c, r, t, t2, t3].map((q) => (q.index ? q.toNonIndexed() : q));};
const KENDARAAN: [number, number, number, string][][] = [[[5.2, 1.5, 2.1, '#e8e6df'], [1.7, 2.2, 2.1, '#d9d6cd']], [[3.0, 1.2, 1.7, '#d9a02c'], [1.1, 1.9, 1.6, '#30343a']], [[7.8, 2.6, 2.5, '#eceae4'], [2, 2.4, 2.5, '#2c4a7c']], [[2.6, 1.5, 1.5, '#7c8186'], [2.4, 1.4, 1.5, '#5d6469']]];
export const Bandara: React.FC<{gerbang: number[]; terang: number; malam: number; luas?: boolean}> = ({gerbang, terang, malam, luas}) => {
  const b = bahan(); const kunci = gerbang.join();
  const g = React.useMemo(() => {const [k, p, m] = marka(gerbang); const r = acak(11); const kend = gerbang.flatMap((z) => [0, 1, 2, 3, 4, 5, 6].map((i) => {const j = (r() * 4) | 0; return {j, x: [9, -9, 27, -16, 14, 31, -28][i] + r() * 4, z: z + [9.5, 12, 18, -13, -11, -24, 26][i] + r() * 3, a: [0.2, 1.4, 1.57, 0.4, 0, 1.57, 2.2][i] + r() * 0.4};}));
    const kb: THREE.BufferGeometry[] = []; const warna: number[] = []; const c = new THREE.Color(); kend.forEach((q) => {let ox = 0; KENDARAAN[q.j].forEach(([w, h, d, cl], n) => {const e = new RoundedBoxGeometry(w, h, d, 2, 0.18); e.translate(ox + (n ? w / 2 + KENDARAAN[q.j][0][0] / 2 + 0.05 : 0), h / 2 + 0.45, 0); ox = 0; e.rotateY(q.a); e.translate(q.x, Y, q.z); const u = e.index ? e.toNonIndexed() : e; kb.push(u); c.set(cl); for (let i = 0; i < u.attributes.position.count; i++) warna.push(c.r, c.g, c.b);});});
    const tambah = (e: THREE.BufferGeometry, q: {a: number; x: number; z: number}, cl: string) => {e.rotateY(q.a); e.translate(q.x, Y, q.z); const u = e.index ? e.toNonIndexed() : e; kb.push(u); c.set(cl); for (let i = 0; i < u.attributes.position.count; i++) warna.push(c.r, c.g, c.b);};
    kend.forEach((q) => {const [A0, B0] = KENDARAAN[q.j]; const w = A0[0] as number, d = A0[2] as number, bw = B0[0] as number; for (const px of [-w / 2 + 0.6, w / 2 + bw / 2]) for (const s of [1, -1]) {const e = new THREE.CylinderGeometry(0.42, 0.42, 0.3, 16); e.rotateX(Math.PI / 2); e.translate(px, 0.42, s * (d / 2 - 0.05)); tambah(e, q, '#141517');} if (q.j < 3) {const e = new THREE.BoxGeometry(bw * 0.6, 0.62, d + 0.03); e.translate(w / 2 + bw * 0.62, (B0[1] as number) * 0.72 + 0.45, 0); tambah(e, q, '#10171d'); const f = new THREE.BoxGeometry(0.04, 0.7, d * 0.86); f.translate(w / 2 + bw + 0.06, (B0[1] as number) * 0.7 + 0.45, 0); tambah(f, q, '#10171d');}});
    const kd = mergeGeometries(kb)!; kd.setAttribute('color', new THREE.Float32BufferAttribute(warna, 3));
    const tiang: [number, number][] = gerbang.flatMap((z) => [[46, z + 37] as [number, number], [-62, z + 37] as [number, number]]);
    const kota: number[][] = []; const q = acak(21); while (kota.length < 22000) {const x = 250 + q() * 1700, z = -2300 + q() * 3600; if (Math.abs(x % 190) < 14 || Math.abs(z % 240) < 13) continue; kota.push([x, z, 9 + q() * 14, 9 + q() * 14, 5 + q() * q() * 24, 0.26 + q() * 0.26]);}
    return {k, p, m, kd, bel: mergeGeometries(gerbang.flatMap(garbarata))!, tiang, kota};
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kunci]);
  const tt = React.useMemo(() => new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), []); const kt = React.useMemo(() => new THREE.MeshStandardMaterial({roughness: 0.95}), []);
  if (!b) return null; const L = luas ? 1500 : 900;
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, Y - 0.12, 0]} receiveShadow><planeGeometry args={[9000, 9000]} /><meshStandardMaterial map={b.pasir} color="#e6d8bd" roughness={1} /></mesh>
      <group position={[0, Y, 0]}>
        {([[-10, 160, 0.0], [-215, 62, 0.0]] as number[][]).map(([x, w, y], i) => {const geo = petakUV(w, 3400, i); return <mesh key={i} geometry={geo} position={[x, y, 0]} receiveShadow><meshStandardMaterial map={b.lantai} normalMap={b.nor} normalScale={new THREE.Vector2(0.35, 0.35)} color={i ? '#5a5b5d' : '#d6d3cb'} roughness={0.82} metalness={0} envMapIntensity={0.7} /></mesh>;})}
        {gerbang.filter((_, i) => i % 3 === 0).map((z) => <mesh key={z} geometry={petakUV(100, 34, 5)} position={[-140, 0.01, z + 40]} receiveShadow><meshStandardMaterial map={b.lantai} color="#626365" roughness={0.85} /></mesh>)}
        {[[g.k, '#d6a21d'], [g.p, '#e6e4dc'], [g.m, '#b0402f']].map(([q, c], i) => <mesh key={i} geometry={q as THREE.BufferGeometry} position={[0, 0.03, 0]} receiveShadow><meshStandardMaterial color={c as string} roughness={0.8} polygonOffset polygonOffsetFactor={-2} /></mesh>)}
        {terang * malam > 0.01 ? g.tiang.map(([x, z], i) => <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[x + (x > 0 ? -16 : 10), 0.05, z]}><planeGeometry args={[70, 70]} /><meshBasicMaterial map={b.sorot} transparent opacity={0.5 * terang * malam} blending={THREE.AdditiveBlending} depthWrite={false} fog={false} /></mesh>) : null}
        <group>
          <mesh position={[72, 9.5, 0]} castShadow receiveShadow><boxGeometry args={[42, 19, L]} /><meshStandardMaterial color="#8d9195" roughness={0.6} /></mesh>
          <mesh position={[50.8, 10, 0]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[L, 15]} /><meshStandardMaterial map={b.kaca} color="#5b666e" emissiveMap={b.kaca} emissive="#ffffff" emissiveIntensity={terang * (0.25 + 1.5 * malam)} roughness={0.12} metalness={0.5} /></mesh>
          <mesh position={[69, 19.6, 0]} castShadow receiveShadow><boxGeometry args={[52, 1.1, L + 8]} /><meshStandardMaterial color="#dcdad3" roughness={0.55} /></mesh>
          <Banyak geo={tt} mat={kt} n={90} atur={(i, o, c) => {o.position.set(60 + (i % 3) * 11, 20, -L / 2 + 10 + (i * L) / 92); o.scale.set(5 + (i % 4), 2 + (i % 3) * 0.6, 7); c.setScalar(0.62);}} />
        </group>
        {g.tiang.map(([x, z], i) => <group key={i} position={[x, 0, z]}><mesh position={[0, 12, 0]} castShadow><cylinderGeometry args={[0.16, 0.3, 24, 10]} /><meshStandardMaterial color="#7f858a" metalness={0.6} roughness={0.4} /></mesh><mesh position={[0, 24, 0]}><boxGeometry args={[0.7, 0.4, 5]} /><meshBasicMaterial color={new THREE.Color('#ffe2ad').multiplyScalar(0.15 + 3.4 * terang * malam)} toneMapped={false} /></mesh></group>)}
        <Banyak geo={tt} mat={kt} n={g.kota.length} bayang={false} atur={(i, o, c) => {const q = g.kota[i]; o.position.set(q[0], 0, q[1]); o.scale.set(q[2], q[4], q[3]); c.setRGB(q[5] * 1.2, q[5] * 0.98, q[5] * 0.72);}} />
      </group>
      <mesh geometry={g.bel} castShadow receiveShadow><meshStandardMaterial color="#c9cbca" roughness={0.45} metalness={0.25} /></mesh>
      <mesh geometry={g.kd} castShadow receiveShadow><meshStandardMaterial vertexColors roughness={0.45} metalness={0.1} /></mesh>
    </>
  );
};
const pk = new Map<string, THREE.BufferGeometry>();
const petakUV = (w: number, d: number, i: number) => {const k = `${w},${d},${i}`; let g = pk.get(k); if (!g) {g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2); const p = g.attributes.position, u = g.attributes.uv; for (let j = 0; j < p.count; j++) u.setXY(j, p.getX(j), p.getZ(j)); pk.set(k, g);} return g;};

/* ---- 1. Drone naik dari samping pesawat, atap terbuka, kursi terisi ---- */
const SEN = arahMatahari(0.36, 9);
const kursi = (() => {const s: [number, number, number][] = []; const r = acak(19); const zs = [-2.32, -1.82, -0.78, -0.26, 0.26, 0.78, 1.82, 2.32]; for (let i = 0; i < 49; i++) {const x = 21.2 - i * 0.84; if ((x < 10.6 && x > 8.4) || (x < -5.6 && x > -7.8)) continue; if (Math.abs(x) > 40) continue; zs.forEach((z) => {if (x < -13.5 && Math.abs(z) > 2) return; s.push([x, z, r()]);});} return s;})();
const RAMBUT = ['#17120f', '#1d1714', '#eceae4', '#f4f2ec', '#22302b', '#e9dcc8', '#2a211c', '#7d8f86']; const BAJU = ['#f0eee8', '#e6e2d8', '#27483d', '#33475f', '#8d6f4c', '#ddd3c0', '#5c2f36', '#f3f1ec'];
const Kabin: React.FC<{t: number}> = ({t}) => {
  const g = React.useMemo(() => {const a = new RoundedBoxGeometry(0.5, 0.16, 0.45, 3, 0.05); a.translate(0.02, 0.4, 0); const b = new RoundedBoxGeometry(0.13, 0.78, 0.45, 3, 0.06); b.rotateZ(0.2); b.translate(-0.3, 0.76, 0); const c = new RoundedBoxGeometry(0.1, 0.2, 0.28, 3, 0.05); c.rotateZ(0.2); c.translate(-0.39, 1.16, 0); const d = kotak(0.42, 0.06, 0.05, 0, 0.6, 0.25), e = kotak(0.42, 0.06, 0.05, 0, 0.6, -0.25); const n = (q: THREE.BufferGeometry) => (q.index ? q.toNonIndexed() : q);
    const badan = new THREE.CapsuleGeometry(0.19, 0.3, 5, 14); badan.scale(0.72, 1, 1.08); badan.rotateZ(0.16); badan.translate(-0.1, 0.76, 0); const paha = new RoundedBoxGeometry(0.46, 0.16, 0.34, 3, 0.07); paha.translate(0.14, 0.55, 0); const kepala = new THREE.SphereGeometry(0.128, 18, 14); kepala.scale(1.08, 1.12, 0.95); kepala.translate(-0.14, 1.27, 0);
    return {kursi: mergeGeometries([a, b, c, d, e].map(n))!, badan: mergeGeometries([badan, paha].map(n))!, kepala};}, []);
  const mk = React.useMemo(() => new THREE.MeshStandardMaterial({roughness: 0.65}), []); const mb = React.useMemo(() => new THREE.MeshStandardMaterial({roughness: 0.85}), []);
  const isi = (i: number) => {const [x, , a] = kursi[i]; return halus(t, 138.9 + (1 - (x + 20) / 42) * 1.9 + a * 0.6, 139.25 + (1 - (x + 20) / 42) * 1.9 + a * 0.6);};
  const biru = new THREE.Color('#2a3d63'), emas = new THREE.Color('#d8a84a'); const LT = -1.05;
  return (
    <group>
      <mesh position={[1.2, LT, 0]} receiveShadow rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[43, 5.4]} /><meshStandardMaterial color="#3a3f4a" roughness={0.95} /></mesh>
      {[-1.3, 1.3].map((z) => <mesh key={z} position={[1.2, LT + 0.012, z]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[42, 0.4]} /><meshStandardMaterial color="#7a6844" roughness={0.9} emissive="#d8a84a" emissiveIntensity={0.12} /></mesh>)}
      {[9.5, -6.7, 22.9].map((x) => [-1.55, 1.55].map((z) => <mesh key={x + ',' + z} position={[x, LT + 0.75, z * (x > 20 ? 0.8 : 1)]} castShadow receiveShadow><boxGeometry args={[1.5, 1.3, 1.6]} /><meshStandardMaterial color="#8f8b82" roughness={0.6} /></mesh>))}
      <Banyak geo={g.kursi} mat={mk} n={kursi.length} ubah={t} atur={(i, o, c) => {const [x, z] = kursi[i]; o.position.set(x, LT, z); c.copy(biru).lerp(emas, isi(i));}} />
      <Banyak geo={g.badan} mat={mb} n={kursi.length} ubah={t} atur={(i, o, c) => {const [x, z, a] = kursi[i]; const k = isi(i); o.position.set(x, LT + (1 - k) * 0.35, z); o.scale.setScalar(Math.max(0.0001, k)); c.set(BAJU[(a * 997) % 8 | 0]);}} />
      <Banyak geo={g.kepala} mat={mb} n={kursi.length} ubah={t} atur={(i, o, c) => {const [x, z, a] = kursi[i]; const k = isi(i); o.position.set(x, LT + (1 - k) * 0.35, z); o.scale.setScalar(Math.max(0.0001, k)); c.set(RAMBUT[(a * 1613) % 8 | 0]);}} />
    </group>
  );
};
const GER1 = [-2, -1, 0, 1, 2, 3].map((i) => i * JARAK);
export const KabinShot: React.FC<{t: number}> = ({t}) => {
  const b = useBahan([EGYPT]); const hdr = useMuat('senja', () => langit('qwantani_dusk_2', 0.611, 0.36));
  const K = [[136.4, 46, 3.5, 46, 6, 0.5, 2, 38, 0], [137.5, 34, 17, 40, 8, 0, 1, 38, 0], [138.7, 20, 33, 15, 9, -1, 0.6, 38, 0], [139.8, 11, 24, 6.2, 9.5, -1, 0.7, 38, 0], [141.4, -1, 21, 5.4, -2, -1, 0.8, 38, 0], [143.0, -9, 27, 6.6, -9.6, -1, 0.9, 38, 0]];
  const pot = React.useMemo(() => [new THREE.Plane(new THREE.Vector3(0, -1, 0), 20)], []); const buka = halus(t, 137.7, 139.1); pot[0].constant = campur(12, 0.42, buka); const dalam = halus(t, 137.9, 139.0);
  return (
    <>
      <Kamera t={t} k={K} near={0.4} far={7000} /><Suasana hdr={hdr} exp={0.64} env={0.4} bg={0.62} fog={['#8d7f86', 260, 2600]} /><Matahari dir={SEN} warna="#ffb77d" kuat={2.3} luas={95} peta={4096} />
      <Bandara gerbang={GER1} terang={1} malam={1} />
      {b ? GER1.map((z) => <Pesawat key={z} b={b[0]} pos={[0, 0, z]} jauh={z !== 0} potong={z === 0 ? pot : undefined} lampu={0.6} />) : null}
      {dalam > 0 ? <><Kabin t={t} /><pointLight position={[14, 5, 0]} intensity={95 * dalam} color="#ffe6bd" distance={26} decay={1.7} /><pointLight position={[0, 5, 0]} intensity={95 * dalam} color="#ffe6bd" distance={26} decay={1.7} /><pointLight position={[-13, 5, 0]} intensity={95 * dalam} color="#ffe6bd" distance={26} decay={1.7} /></> : null}
    </>
  );
};

/* ---- 2. Bandara penuh sesak dari udara ---- */
const GER2 = [-7, -6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7].map((i) => i * JARAK); const EMAS = arahMatahari(0.3, 20);
export const PadatShot: React.FC<{t: number}> = ({t}) => {
  const b = useBahan([EGYPT, ...LAIN], 4096); const hdr = useMuat('sore', () => langit('belfast_sunset', 0.61, 0.3)); const u = t - 148.7;
  const K = [[148.6, -128, 44, 300, -34, 0, 60, 40, 0], [150.4, -186, 96, 226, -52, 0, 10, 40, 0], [153.0, -236, 158, 118, -72, 0, -36, 40, 0]];
  const lepas = jalur(u, [[-1, -215, 0, 520], [1.2, -215, 0, 300], [2.4, -215, 8, 120], [4.6, -215, 66, -330]]); const na = halus(u, 0.9, 1.9) * 0.2;
  return (
    <>
      <Kamera t={t} k={K} near={3} far={9000} /><Suasana hdr={hdr} exp={0.84} env={0.42} bg={0.6} fog={['#dcc6a4', 200, 1500]} /><Matahari dir={EMAS} warna="#ffd9a3" kuat={3.4} pusat={[-70, 0, 10]} luas={330} peta={4096} bias={-0.0006} />
      <Bandara gerbang={GER2} terang={0.8} malam={0.1} luas />
      {b ? <>{GER2.map((z, i) => <Pesawat key={z} b={b[[0, 1, 2, 0, 5, 3, 0, 4, 1, 0, 2, 5, 0, 3, 1][i]]} pos={[0, 0, z]} jauh />)}
        {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => <Pesawat key={i} b={b[[3, 0, 5, 1, 0, 2, 4, 0, 1][i]]} pos={[-89, 0, 470 - i * 84 - u * 7]} putarY={Math.PI / 2} jauh />)}
        <Pesawat b={b[0]} pos={[lepas[0], lepas[1], lepas[2]]} putarY={Math.PI / 2} angkat={na} jauh /></> : null}
    </>
  );
};
