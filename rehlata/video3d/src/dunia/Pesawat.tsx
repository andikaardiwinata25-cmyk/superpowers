import React from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {A, gambar, kanvas, useMuat} from './alat';

// Satuan meter. Hidung ke +x, atas +y, kanan +z. Pusat badan di y = 0, tanah di y = -5.05.
export const TANAH = -5.05;
const R = 2.95;
const badanDi = (x: number) => {
  if (x > 21) {const k = (x - 21) / 9; return [R * Math.pow(Math.max(0, 1 - Math.pow(k, 2.05)), 0.62), -0.85 * k * k];}
  if (x < -11) {const k = (-11 - x) / 19; return [R * (1 - 0.94 * Math.pow(k, 1.55)), R * 0.66 * Math.pow(k, 1.75)];}
  return [R, 0];
};
const geoBadan = (nx: number, na: number) => {
  const p: number[] = [], uv: number[] = [], ix: number[] = [];
  for (let i = 0; i <= nx; i++) {const s = i / nx; const x = -30 + 60 * (s < 0.8 ? s : 1 - 0.2 * Math.pow((1 - s) / 0.2, 1.5)); const [r, cy] = badanDi(Math.min(x, 29.999));
    for (let j = 0; j <= na; j++) {const a = -Math.PI + (2 * Math.PI * j) / na; p.push(x, cy + Math.cos(a) * r, Math.sin(a) * r); uv.push((x + 30) / 60, j / na);}}
  for (let i = 0; i < nx; i++) for (let j = 0; j < na; j++) {const a = i * (na + 1) + j, b = a + na + 1; ix.push(a, a + 1, b, b, a + 1, b + 1);}
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
};
/** Sayap: tiap irisan [z, y, xDepan, panjang, tebal]; tegak = sirip ekor. */
const geoBilah = (irisan: number[][], tegak = false, balik = false) => {
  const N = 14; const prof: number[][] = []; const th = (t: number) => 5 * (0.2969 * Math.sqrt(t) - 0.126 * t - 0.3516 * t * t + 0.2843 * t ** 3 - 0.1036 * t ** 4);
  for (let i = 0; i <= N; i++) {const t = 1 - (1 - Math.cos((Math.PI * i) / N)) / 2; prof.push([t, th(t)]);} for (let i = 1; i <= N; i++) {const t = (1 - Math.cos((Math.PI * i) / N)) / 2; prof.push([t, -th(t) * 0.75]);}
  const m = prof.length; const p: number[] = [], uv: number[] = [], ix: number[] = []; const s = balik ? -1 : 1;
  irisan.forEach(([z, y, x0, c, t]) => prof.forEach(([u, v]) => {const X = x0 - u * c, Y = v * c * t; if (tegak) p.push(X, y, Y); else p.push(X, y + Y, z * s); uv.push(tegak ? X : u, tegak ? y : z / 30);}));
  for (let i = 0; i < irisan.length - 1; i++) for (let j = 0; j < m; j++) {const a = i * m + j, b = i * m + ((j + 1) % m), c = a + m, d = b + m; if (balik !== tegak) ix.push(a, b, c, b, d, c); else ix.push(a, c, b, b, c, d);}
  const L = (irisan.length - 1) * m; for (let j = 1; j < m - 1; j++) {if (balik !== tegak) ix.push(L, L + j, L + j + 1); else ix.push(L, L + j + 1, L + j);}
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); const h = g.toNonIndexed(); h.computeVertexNormals(); g.computeVertexNormals(); return g;
};
const putar = (pts: number[][], seg = 40) => {const g = new THREE.LatheGeometry(pts.map(([x, r]) => new THREE.Vector2(r, x)), seg); g.rotateZ(-Math.PI / 2); return g;};
const kotak = (w: number, h: number, d: number, x: number, y: number, z: number, ry = 0, rz = 0) => {const g = new THREE.BoxGeometry(w, h, d); if (ry) g.rotateY(ry); if (rz) g.rotateZ(rz); g.translate(x, y, z); return g;};
const bakarWarna = (g: THREE.BufferGeometry, w: string) => {const q = g.index ? g.toNonIndexed() : g; const c = new THREE.Color(w); const n = q.attributes.position.count; const a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); q.setAttribute('color', new THREE.BufferAttribute(a, 3)); return q;};

const SAYAP = [[1.6, -1.55, 10.2, 14, 0.13], [9.6, -0.75, 4.6, 8.0, 0.115], [18.5, 0.25, -1.4, 5.2, 0.105], [26.6, 1.3, -6.9, 2.9, 0.1], [28.6, 1.85, -8.6, 2.1, 0.09], [29.5, 3.0, -10.1, 1.25, 0.08], [29.8, 4.1, -11.3, 0.6, 0.08]];
const DATAR = [[0.4, 1.35, -22.0, 6.2, 0.1], [5, 1.75, -24.7, 4.1, 0.1], [9.8, 2.2, -27.5, 2.1, 0.09]];
const SIRIP = [[0, 1.5, -17.6, 11.0, 0.09], [0, 3.6, -20.2, 8.4, 0.1], [0, 7.6, -23.4, 5.9, 0.095], [0, 11.4, -26.4, 3.5, 0.09]];
let G: ReturnType<typeof bangun> | null = null;
const bangun = () => {
  const sayap = mergeGeometries([geoBilah(SAYAP), geoBilah(SAYAP, false, true), geoBilah(DATAR), geoBilah(DATAR, false, true)])!;
  const nasel = [1, -1].map((s) => {const g = putar([[-2.9, 0.98], [-2.7, 1.12], [-1.2, 1.5], [0.6, 1.68], [1.9, 1.6], [2.35, 1.46]]); g.translate(7.4, -2.75, 9.6 * s); return g;});
  const bibir = [1, -1].map((s) => {const g = putar([[2.35, 1.46], [2.56, 1.4], [2.62, 1.3], [2.5, 1.2], [1.6, 1.2], [1.1, 1.24]]); g.translate(7.4, -2.75, 9.6 * s); return g;});
  const inti = [1, -1].flatMap((s) => {const g = putar([[-4.2, 0.02], [-3.4, 0.42], [-2.6, 0.72], [-1.8, 0.86]]); g.translate(7.4, -2.75, 9.6 * s); return [g];});
  const spin = [1, -1].map((s) => {const g = putar([[1.75, 0.02], [1.55, 0.2], [1.15, 0.36]], 24); g.translate(7.4, -2.75, 9.6 * s); return g;});
  const kipas = [1, -1].map((s) => {const g = new THREE.CircleGeometry(1.24, 48); g.rotateY(Math.PI / 2); g.translate(8.55, -2.75, 9.6 * s); return g;});
  const tiang = [1, -1].map((s) => {const g = geoBilah([[0, -1.6, 8.8, 6.4, 0.06], [0, -0.85, 5.6, 5.0, 0.06]], true); g.translate(0, 0, 9.6 * s); return g;});
  const sirip = [1, -1].flatMap((s) => [6.6, 13.2, 19.0].map((z, i) => {const g = new THREE.SphereGeometry(1, 14, 10); g.scale(2.5 - i * 0.5, 0.34, 0.24); g.translate([-2.9, -3.5, -5.2][i], [-1.35, -0.55, 0.05][i], z * s); return g;}));
  const perut = (() => {const g = new THREE.SphereGeometry(1, 30, 18); g.scale(10.5, 1.35, 2.55); g.translate(1.5, -2.25, 0); return g;})();
  const roda = (x: number, z: number, r: number, w: number) => {const g = new THREE.CylinderGeometry(r, r, w, 22); g.rotateX(Math.PI / 2); g.translate(x, TANAH + r, z); return g;};
  const ban = [roda(21.5, 0.34, 0.5, 0.36), roda(21.5, -0.34, 0.5, 0.36), ...[1, -1].flatMap((s) => [-0.2, -2.0].flatMap((x) => [2.7, 3.75].map((z) => roda(x, z * s, 0.66, 0.5))))];
  const kaki = [kotak(0.22, 2.6, 0.22, 21.5, -3.6, 0), ...[1, -1].flatMap((s) => [kotak(0.34, 2.6, 0.34, -1.1, -3.1, 3.2 * s), kotak(2.0, 0.26, 0.26, -1.1, TANAH + 0.66, 3.2 * s)])];
  return {badan: geoBadan(190, 72), badanJauh: geoBadan(70, 28), sayap, siripEkor: geoBilah(SIRIP, true), abu: mergeGeometries([...nasel, ...tiang, ...sirip].map((g) => {const q = g.index ? g.toNonIndexed() : g; return q;}))!, krom: mergeGeometries(bibir)!, gelap: mergeGeometries([...inti.map((g) => bakarWarna(g, '#4a4642')), ...spin.map((g) => bakarWarna(g, '#2a2c30')), ...ban.map((g) => bakarWarna(g, '#121315')), ...kaki.map((g) => bakarWarna(g, '#a9adb0'))])!, kipas: mergeGeometries(kipas)!, perut};
};
const geo = () => (G ??= bangun());

export type Corak = {ekor: string; perut?: string; garis?: string; egypt?: boolean};
const catBadan = (c: Corak, logo: HTMLImageElement | null, W: number) => kanvas(W, W / 4, (x) => {
  const Hh = W / 4; const mx = W / 60, my = Hh / (2 * Math.PI * R); x.fillStyle = '#f3f3ef'; x.fillRect(0, 0, W, Hh);
  // bawah badan (dua sisi kanvas) sedikit abu-abu
  for (const s of [0, 1]) {const g = x.createLinearGradient(0, s ? Hh : 0, 0, s ? Hh * 0.84 : Hh * 0.16); g.addColorStop(0, '#b9bcbe'); g.addColorStop(0.8, '#c9cbcc'); g.addColorStop(1, 'rgba(243,243,239,0)'); x.fillStyle = g; x.fillRect(0, s ? Hh * 0.84 : 0, W, Hh * 0.16);}
  // cat ekor menyapu ke badan
  for (const s of [1, -1]) {x.save(); x.translate(0, Hh / 2); x.scale(1, s); x.fillStyle = c.ekor; x.beginPath(); x.moveTo(0, -4); x.lineTo(14.5 * mx, -4); x.bezierCurveTo(11 * mx, 2.2 * my, 8 * mx, 5 * my, 4.4 * mx, 9.3 * my); x.lineTo(0, 9.3 * my); x.fill();
    if (c.garis) {x.strokeStyle = c.garis; x.lineWidth = 0.34 * my; x.beginPath(); x.moveTo(15.2 * mx, -4); x.bezierCurveTo(11.7 * mx, 2.2 * my, 8.7 * mx, 5 * my, 5.1 * mx, 9.3 * my); x.stroke();}
    // sambungan panel
    x.strokeStyle = 'rgba(70,76,82,.17)'; x.lineWidth = Math.max(1, W / 6000); for (let q = 4; q < 58; q += 2.6) {x.beginPath(); x.moveTo(q * mx, 0); x.lineTo(q * mx, 8.4 * my); x.stroke();} for (const q of [1.6, 5.6, 7.2]) {x.beginPath(); x.moveTo(6 * mx, q * my); x.lineTo(56 * mx, q * my); x.stroke();}
    // jendela penumpang
    const yj = 3.72; for (let q = 9.5; q < 51; q += 0.56) {if ([13, 27.4, 40.6].some((d) => Math.abs(q - d) < 0.95)) continue; x.fillStyle = 'rgba(120,126,130,.55)'; x.beginPath(); x.roundRect((q - 0.17) * mx, (yj - 0.25) * my, 0.34 * mx, 0.5 * my, 0.13 * mx); x.fill(); x.fillStyle = '#10161d'; x.beginPath(); x.roundRect((q - 0.125) * mx, (yj - 0.195) * my, 0.25 * mx, 0.39 * my, 0.1 * mx); x.fill();}
    for (const d of [13, 27.4, 40.6, 51.4]) {x.strokeStyle = 'rgba(50,56,62,.75)'; x.lineWidth = 0.055 * mx; x.beginPath(); x.roundRect((d - 0.54) * mx, 3.15 * my, 1.08 * mx, 2.0 * my, 0.2 * mx); x.stroke(); x.fillStyle = '#141b22'; x.fillRect((d - 0.1) * mx, 3.55 * my, 0.2 * mx, 0.3 * my);}
    x.restore();}
  // kaca kokpit
  for (const s of [1, -1]) {x.save(); x.translate(0, Hh / 2); x.scale(1, s); x.fillStyle = '#0c1117'; const p = (a: number[][]) => {x.beginPath(); a.forEach(([u, v], i) => (i ? x.lineTo((u + 30) * mx, v * my) : x.moveTo((u + 30) * mx, v * my))); x.fill();};
    p([[25.9, 0.1], [27.6, 0.12], [27.45, 2.0], [25.85, 1.7]]); p([[25.8, 1.86], [27.4, 2.18], [26.7, 3.55], [25.3, 3.1]]); p([[25.15, 3.2], [26.5, 3.68], [25.6, 4.45], [24.35, 3.95]]); x.restore();}
  if (c.egypt && logo) {const lw = 12.4 * mx, lh = (1.85 * my); const e = document.createElement('canvas'); e.width = logo.width; e.height = logo.height; const k = e.getContext('2d')!; k.drawImage(logo, 0, 0); k.globalCompositeOperation = 'source-in'; k.fillStyle = '#12275a'; k.fillRect(0, 0, e.width, e.height);
    x.save(); x.translate(43.5 * mx, Hh / 2 - 2.3 * my); x.scale(1, -1); x.drawImage(e, -lw / 2, -lh / 2, lw, lh); x.restore();
    x.save(); x.translate(43.5 * mx, Hh / 2 + 2.3 * my); x.scale(-1, 1); x.drawImage(e, -lw / 2, -lh / 2, lw, lh); x.restore();}
}, true);
// v kanvas dibalik (flipY), jadi sisi +z ada di paruh atas kanvas
const catSirip = (c: Corak, logo: HTMLImageElement | null) => kanvas(1024, 1024, (x) => {
  const g = x.createLinearGradient(0, 0, 0, 1024); g.addColorStop(0, c.ekor); g.addColorStop(1, c.ekor); x.fillStyle = g; x.fillRect(0, 0, 1024, 1024);
  if (c.egypt && logo) {const sx = logo.width * 0.868, sw = logo.width - sx; const e = document.createElement('canvas'); e.width = sw; e.height = logo.height; const k = e.getContext('2d')!; k.drawImage(logo, sx, 0, sw, logo.height, 0, 0, sw, logo.height); k.globalCompositeOperation = 'source-in'; k.fillStyle = '#d9a944'; k.fillRect(0, 0, sw, e.height); const w = 330, h = (w * e.height) / sw; x.drawImage(e, 330, 420, w, h);}
  else {x.fillStyle = c.garis ?? 'rgba(255,255,255,.25)'; x.beginPath(); x.moveTo(0, 760); x.lineTo(1024, 470); x.lineTo(1024, 600); x.lineTo(0, 890); x.fill();}
});
const potongUV = (g: THREE.BufferGeometry) => {const u = g.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < u.count; i++) u.setXY(i, (u.getX(i) + 30) / 13, (u.getY(i) - 0.6) / 11); return g;};
let siripSiap = false;
const catKipas = () => kanvas(512, 512, (x) => {x.fillStyle = '#0b0d10'; x.fillRect(0, 0, 512, 512); x.translate(256, 256); for (let i = 0; i < 22; i++) {x.rotate((Math.PI * 2) / 22); const g = x.createLinearGradient(0, -20, 0, 46); g.addColorStop(0, '#59616a'); g.addColorStop(1, '#14171b'); x.fillStyle = g; x.beginPath(); x.moveTo(60, -6); x.quadraticCurveTo(160, -34, 250, -14); x.lineTo(250, 26); x.quadraticCurveTo(150, 14, 60, 10); x.fill();}});

type Bahan = {badan: THREE.MeshStandardMaterial; sirip: THREE.MeshStandardMaterial; sayap: THREE.Material; abu: THREE.Material; krom: THREE.Material; gelap: THREE.Material; kipas: THREE.Material; perut: THREE.Material};
export const EGYPT: Corak = {ekor: '#142b66', garis: '#d9a944', egypt: true};
export const LAIN: Corak[] = [{ekor: '#8c1f2b', garis: '#d8c9a0'}, {ekor: '#1f5c4a', garis: '#d8b25a'}, {ekor: '#c47a2c', garis: '#7a3b12'}, {ekor: '#3b4a63', garis: '#aab4c4'}, {ekor: '#2c7fb0', garis: '#dfe9ef'}];
export const useBahan = (daftar: Corak[], besar = 8192): Bahan[] | null => useMuat('pesawat' + JSON.stringify(daftar) + besar, async () => {
  const logo = await gambar(A('egyptair.png')); if (!siripSiap) {potongUV(geo().siripEkor); siripSiap = true;}
  const sayap = new THREE.MeshStandardMaterial({color: '#c4c8cb', roughness: 0.42, metalness: 0.35}); const abu = new THREE.MeshStandardMaterial({color: '#e9e9e6', roughness: 0.32, metalness: 0.1}); const krom = new THREE.MeshStandardMaterial({color: '#dfe3e6', roughness: 0.16, metalness: 1});
  const gelap = new THREE.MeshStandardMaterial({vertexColors: true, roughness: 0.6, metalness: 0.3}); const kipas = new THREE.MeshStandardMaterial({map: catKipas(), roughness: 0.5, metalness: 0.6}); const perut = new THREE.MeshStandardMaterial({color: '#c3c6c7', roughness: 0.4, metalness: 0.1});
  return daftar.map((c, i) => ({badan: new THREE.MeshStandardMaterial({map: catBadan(c, logo, i ? 2048 : besar), roughness: 0.27, metalness: 0.08}), sirip: new THREE.MeshStandardMaterial({map: catSirip(c, logo), roughness: 0.3, metalness: 0.1}), sayap, abu, krom, gelap, kipas, perut}));
});
export const Pesawat: React.FC<{b: Bahan; pos?: [number, number, number]; putarY?: number; miring?: number; angkat?: number; s?: number; jauh?: boolean; roda?: boolean; potong?: THREE.Plane[]; lampu?: number}> = ({b, pos = [0, 0, 0], putarY = 0, miring = 0, angkat = 0, s = 1, jauh, roda = true, potong, lampu = 0}) => {
  const g = geo(); const bd = React.useMemo(() => {if (!potong) return b.badan; const m = b.badan.clone(); m.side = THREE.DoubleSide; m.clipShadows = false; return m;}, [b, !potong]); const sr = React.useMemo(() => (potong ? b.sirip.clone() : b.sirip), [b, !potong]);
  if (potong) {bd.clippingPlanes = potong; sr.clippingPlanes = potong;}
  return (
    <group position={pos} rotation={[miring, putarY, angkat, 'YZX']} scale={s}>
      <mesh geometry={jauh ? g.badanJauh : g.badan} material={bd} castShadow receiveShadow /><mesh geometry={g.siripEkor} material={sr} castShadow /><mesh geometry={g.sayap} material={b.sayap} castShadow receiveShadow />
      <mesh geometry={g.abu} material={b.abu} castShadow /><mesh geometry={g.krom} material={b.krom} /><mesh geometry={g.kipas} material={b.kipas} /><mesh geometry={g.perut} material={b.perut} castShadow />
      {roda ? <mesh geometry={g.gelap} material={b.gelap} castShadow /> : null}
      {lampu ? <>{([[28.8, 1.9, -9.4, '#4dff88'], [-28.8, 1.9, -9.4, '#ff4a3a'], [0, 3.02, 2, '#ff5a44']] as [number, number, number, string][]).slice(0, potong ? 2 : 3).map(([z, y, x, w], i) => <mesh key={i} position={[x, y, z]}><sphereGeometry args={[0.16, 10, 8]} /><meshBasicMaterial color={new THREE.Color(w).multiplyScalar(4 * lampu)} toneMapped={false} /></mesh>)}</> : null}
    </group>
  );
};
