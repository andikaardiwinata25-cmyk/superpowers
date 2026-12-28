import React from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {acak, arahMatahari, Banyak, H, Kamera, kanvas, langit, Matahari, Suasana, tekstur, useMuat} from './alat';

// Ka'bah: 12,0 x 10,7 m, tinggi 13,1 m. Jamaah tawaf berlawanan arah jarum jam.
const kiswah = (pintu: boolean) => kanvas(1024, 1100, (x) => {
  x.fillStyle = '#0c0c0d'; x.fillRect(0, 0, 1024, 1100); const r = acak(pintu ? 2 : 4);
  for (let i = 0; i < 24; i++) {x.strokeStyle = `rgba(70,68,66,${0.16 + r() * 0.12})`; x.lineWidth = 2; x.beginPath(); for (let k = 0; k <= 40; k++) {const u = (k / 40) * 1024; const y = i * 48 + Math.abs(((k % 8) / 8) * 2 - 1) * 26; if (k) x.lineTo(u, y); else x.moveTo(u, y);} x.stroke();}
  const g = x.createLinearGradient(0, 236, 0, 330); g.addColorStop(0, '#8f6a24'); g.addColorStop(0.5, '#d9b04e'); g.addColorStop(1, '#8f6a24'); x.fillStyle = g; x.fillRect(0, 236, 1024, 86); x.fillStyle = '#15120c'; x.fillRect(0, 248, 1024, 62);
  x.strokeStyle = '#e0ba5c'; x.lineWidth = 6; x.lineCap = 'round'; for (let i = 0; i < 64; i++) {const a = 14 + i * 16; x.beginPath(); x.moveTo(a, 300); x.bezierCurveTo(a + 4 + r() * 10, 246 + r() * 16, a - 8 + r() * 12, 280, a + 8 + r() * 8, 258 + r() * 34); x.stroke();}
  x.fillStyle = '#c39a40'; for (let i = 0; i < 5; i++) {x.beginPath(); x.roundRect(110 + i * 180, 372, 86, 34, 14); x.fill();}
  if (pintu) {x.fillStyle = '#c99b3b'; x.fillRect(190, 640, 178, 290); x.fillStyle = '#f0cd74'; x.fillRect(206, 656, 146, 258); x.strokeStyle = '#8c6420'; x.lineWidth = 6; x.strokeRect(216, 668, 58, 234); x.strokeRect(284, 668, 58, 234); const q = x.createLinearGradient(0, 420, 0, 640); q.addColorStop(0, '#1c160b'); q.addColorStop(1, '#a9812f'); x.fillStyle = q; x.fillRect(180, 424, 198, 212);}
});
const galeri = () => kanvas(2048, 512, (x) => {
  x.fillStyle = '#d9d2c2'; x.fillRect(0, 0, 2048, 512); for (let i = 0; i < 16; i++) {const a = i * 128; const g = x.createLinearGradient(0, 110, 0, 470); g.addColorStop(0, '#ffe3a8'); g.addColorStop(0.45, '#c9924a'); g.addColorStop(1, '#4a3a2a'); x.fillStyle = g; x.beginPath(); x.moveTo(a + 16, 470); x.lineTo(a + 16, 200); x.quadraticCurveTo(a + 18, 120, a + 64, 78); x.quadraticCurveTo(a + 110, 120, a + 112, 200); x.lineTo(a + 112, 470); x.fill(); x.strokeStyle = '#a79c86'; x.lineWidth = 5; x.stroke(); x.fillStyle = 'rgba(255,244,214,.95)'; x.beginPath(); x.arc(a + 64, 190, 9, 0, 7); x.fill(); x.fillStyle = '#c4bba8'; x.fillRect(a - 5, 60, 10, 420);}
  x.fillStyle = '#efe9db'; x.fillRect(0, 0, 2048, 46); x.fillStyle = '#b8ae98'; x.fillRect(0, 46, 2048, 6); x.fillStyle = '#efe9db'; x.fillRect(0, 470, 2048, 42);
}, true);
const lantai = () => kanvas(2048, 2048, (x) => {x.fillStyle = '#ece9e1'; x.fillRect(0, 0, 2048, 2048); x.translate(1024, 1024); for (let r = 60; r < 1020; r += 22) {x.strokeStyle = r % 88 < 22 ? 'rgba(120,116,106,.36)' : 'rgba(150,146,136,.2)'; x.lineWidth = r % 88 < 22 ? 3 : 1.4; x.beginPath(); x.arc(0, 0, r, 0, 7); x.stroke();} for (let i = 0; i < 180; i++) {x.rotate(Math.PI / 90); x.strokeStyle = 'rgba(150,146,136,.17)'; x.lineWidth = 1.3; x.beginPath(); x.moveTo(90, 0); x.lineTo(1024, 0); x.stroke();}});
const N = 15500; const RL = 62;
const ring = (r0: number, r1: number, h: number, y: number) => {const s = new THREE.Shape(); s.absarc(0, 0, r1, 0, Math.PI * 2, false); const l = new THREE.Path(); l.absarc(0, 0, r0, 0, Math.PI * 2, true); s.holes.push(l); const g = new THREE.ExtrudeGeometry(s, {depth: h, bevelEnabled: false, curveSegments: 96}); g.rotateX(-Math.PI / 2); g.translate(0, y, 0); return g;};
const menara = () => {const g = new THREE.LatheGeometry([[4.2, 0], [4.2, 22], [5, 23], [5, 24.5], [3.4, 25], [3.1, 47], [4.3, 48.5], [4.3, 50], [2.6, 50.5], [2.4, 66], [3.5, 67.5], [3.5, 69], [1.9, 69.5], [1.8, 78], [2.4, 79], [1.6, 84], [0.5, 88], [0.25, 95], [0.01, 95.5]].map(([a, b]) => new THREE.Vector2(a, b)), 24); return g;};
const SOROT = arahMatahari(0.2, 48);
export const HaramShot: React.FC<{t: number}> = ({t}) => {
  const hdr = useMuat('malam', () => langit('qwantani_dusk_2', 0.611, 0.72));
  const d = useMuat('haram', async () => {
    const r = acak(77); const org = Array.from({length: N}, (_, i) => {const u = r(); const R = 10.4 + (RL - 13) * Math.pow(u, 0.86) + r(); const c = r(); return {R, a: r() * Math.PI * 2, v: (0.62 + r() * 0.3) / Math.max(9, R), s: 0.9 + r() * 0.18, w: c < 0.55 ? '#f3f1ec' : c < 0.68 ? '#e2d9c8' : c < 0.86 ? '#191a1d' : ['#4a5d52', '#6d6258', '#39465c', '#8a7a66', '#5b3a40'][i % 5], k: c < 0.3 ? '#2b1f18' : c < 0.55 ? '#f4f2ee' : c < 0.68 ? '#c9b89f' : c < 0.86 ? '#141416' : '#e5ded2'};});
    const badan = new THREE.CylinderGeometry(0.15, 0.27, 1.38, 8); badan.translate(0, 0.69, 0); const bahu = new THREE.SphereGeometry(0.2, 8, 6); bahu.scale(1.1, 0.7, 0.8); bahu.translate(0, 1.36, 0); const kepala = new THREE.SphereGeometry(0.135, 8, 7); kepala.translate(0, 1.6, 0);
    const lt = lantai(); lt.anisotropy = 16; const gl = galeri(); gl.repeat.set(9, 1); const mr = await tekstur(H('marble_01_diff.jpg'), true, 1); mr.repeat.set(0.12, 0.12);
    const jauh: number[][] = []; const q = acak(9); while (jauh.length < 3200) {const a = q() * 6.283, R = 190 + q() * 1500; jauh.push([Math.cos(a) * R, Math.sin(a) * R, 18 + q() * 26, 18 + q() * 26, 14 + q() * q() * 110, q()]);}
    const jd = kanvas(256, 256, (x) => {x.fillStyle = '#16130f'; x.fillRect(0, 0, 256, 256); const z = acak(8); for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) if (z() < 0.5) {x.fillStyle = `rgba(255,${190 + z() * 50},${120 + z() * 70},${0.4 + z() * 0.6})`; x.fillRect(i * 16 + 4, j * 16 + 4, 7, 8);}});
    const hijr = new THREE.RingGeometry(5.6, 6.6, 40, 1, Math.PI * 0.03, Math.PI * 0.94);
    return {org, orang: mergeGeometries([badan.toNonIndexed(), bahu.toNonIndexed()])!, kepala, lt, gl, mr, k1: kiswah(true), k2: kiswah(false), jauh, jd, hijr: (() => {const s = new THREE.Shape(); s.absarc(0, 0, 6.6, 0.12, Math.PI - 0.12, false); s.absarc(0, 0, 5.6, Math.PI - 0.12, 0.12, true); const g = new THREE.ExtrudeGeometry(s, {depth: 1.32, bevelEnabled: false, curveSegments: 40}); g.rotateX(-Math.PI / 2); hijr.dispose(); return g;})()};
  });
  const g = React.useMemo(() => ({atap: mergeGeometries([ring(RL + 1, RL + 34, 0.9, 7.6), ring(RL + 3, RL + 34, 0.9, 15.4), ring(RL + 5, RL + 60, 1.2, 23.4), ring(RL + 5, RL + 5.6, 1.4, 24.4)].map((q) => q))!, menara: menara(), kotak: new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0)}), []);
  const m = React.useMemo(() => ({baju: new THREE.MeshStandardMaterial({roughness: 0.9}), kota: d ? new THREE.MeshStandardMaterial({color: '#4a4540', roughness: 0.9, emissive: '#ffffff', emissiveMap: d.jd, emissiveIntensity: 0.9}) : null}), [d]);
  const K = [[152.4, 58, 66, 70, 0, 1, 0, 40, 0], [153.7, 24, 44, 64, 0, 3, 0, 40, 0], [155.3, -14, 27, 54, 0, 5, 0, 40, 0]];
  return (
    <>
      <Kamera t={t} k={K} near={1} far={5000} /><Suasana hdr={hdr} exp={0.78} env={0.07} bg={0.09} fog={['#1b1c26', 130, 900]} /><Matahari dir={SOROT} warna="#fff0d6" kuat={2.5} luas={98} peta={4096} />
      <hemisphereLight args={['#fff6e6', '#6b6258', 0.75]} />
      {d && m.kota ? <>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><circleGeometry args={[RL + 34, 96]} /><meshStandardMaterial map={d.lt} roughness={0.28} metalness={0.02} /></mesh><mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.6, 0]}><circleGeometry args={[4000, 48]} /><meshStandardMaterial color="#0f0e0c" roughness={1} /></mesh>
        <group rotation={[0, 0.5, 0]}>
          <mesh position={[0, 0.45, 0]} castShadow receiveShadow><boxGeometry args={[13.1, 0.9, 11.8]} /><meshStandardMaterial map={d.mr} color="#efe9dd" roughness={0.4} /></mesh>
          <mesh position={[0, 6.95, 0]} castShadow receiveShadow><boxGeometry args={[12, 13.1, 10.7]} />{[0, 1, 2, 3, 4, 5].map((i) => <meshStandardMaterial key={i} attach={`material-${i}`} map={i === 2 || i === 3 ? null : i === 4 ? d.k1 : d.k2} color={i === 2 ? '#e8e4da' : '#ffffff'} roughness={0.78} />)}</mesh>
          <mesh position={[0, 13.75, 0]} castShadow><boxGeometry args={[12.1, 0.5, 10.8]} /><meshStandardMaterial color="#131212" roughness={0.8} /></mesh><mesh position={[0, 13.9, 0]} receiveShadow><boxGeometry args={[11, 0.3, 9.7]} /><meshStandardMaterial color="#e9e5db" roughness={0.5} /></mesh>
          <group position={[6.6, 0, 0]} rotation={[0, -Math.PI / 2, 0]}><mesh geometry={d.hijr} castShadow receiveShadow><meshStandardMaterial color="#e8e3d7" roughness={0.4} /></mesh></group>
          <mesh position={[-2, 1.6, 15.5]} castShadow><cylinderGeometry args={[0.7, 0.85, 2.4, 8]} /><meshStandardMaterial color="#d9ab45" metalness={0.9} roughness={0.25} /></mesh>
        </group>
        <Banyak geo={d.orang} mat={m.baju} n={N} ubah={t} atur={(i, o, c) => {const q = d.org[i]; const a = q.a - q.v * (t - 150) * 1.5; const x = Math.cos(a) * q.R, z = Math.sin(a) * q.R; o.position.set(x, Math.abs(Math.sin(t * 7 + i)) * 0.03, z); o.rotation.y = -a; o.scale.set(q.s, q.s * (0.94 + (i % 7) * 0.02), q.s); c.set(q.w);}} />
        <Banyak geo={d.kepala} mat={m.baju} n={N} ubah={t} atur={(i, o, c) => {const q = d.org[i]; const a = q.a - q.v * (t - 150) * 1.5; o.position.set(Math.cos(a) * q.R, Math.abs(Math.sin(t * 7 + i)) * 0.03, Math.sin(a) * q.R); o.scale.set(q.s, q.s * (0.94 + (i % 7) * 0.02), q.s); c.set(q.k);}} />
        {[0, 1, 2].map((l) => <mesh key={l} position={[0, 3.8 + l * 7.8, 0]}><cylinderGeometry args={[RL + 4 + l * 2, RL + 4 + l * 2, 7.7, 128, 1, true]} /><meshStandardMaterial map={d.gl} side={THREE.BackSide} emissive="#ffffff" emissiveMap={d.gl} emissiveIntensity={0.62} roughness={0.7} /></mesh>)}
        <mesh geometry={g.atap} castShadow receiveShadow><meshStandardMaterial color="#b3aa99" roughness={0.6} /></mesh>
        {[0.35, 0.95, 2.1, 2.75, 3.9, 4.6, 5.55].map((a) => <mesh key={a} geometry={g.menara} position={[Math.cos(a) * (RL + 48), 20, Math.sin(a) * (RL + 48)]} castShadow><meshStandardMaterial color="#eee6d4" roughness={0.5} emissive="#ffd9a0" emissiveIntensity={0.34} /></mesh>)}
        <Banyak geo={g.kotak} mat={m.kota} n={d.jauh.length} bayang={false} atur={(i, o, c) => {const q = d.jauh[i]; o.position.set(q[0], -1, q[1]); o.rotation.y = q[5] * 3; o.scale.set(q[2], q[4], q[3]); c.setScalar(0.6 + q[5] * 0.5);}} />
      </> : null}
    </>
  );
};
