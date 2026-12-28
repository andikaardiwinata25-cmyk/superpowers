import React from 'react';
import * as THREE from 'three';
import {acak, campur, halus, Kamera, kanvas, langit, Matahari, Suasana, useMuat} from './alat';

const TUJUAN: [string, string, string][] = [['CGK', 'JED', 'Jeddah'], ['CGK', 'MED', 'Madinah'], ['CGK', 'CAI', 'Kairo'], ['CGK', 'JED', 'Jeddah']]; const PITA = ['#14342a', '#8a6b2e', '#1d2f55', '#5a2a2c'];
const kartu = (i: number, penuh: boolean) => kanvas(1200, 520, (x) => {
  const [a, b, kota] = TUJUAN[i]; x.fillStyle = '#f7f3ea'; x.fillRect(0, 0, 1200, 520); x.fillStyle = PITA[i]; x.fillRect(0, 0, 1200, 96); x.fillStyle = '#f7f3ea'; x.font = '600 44px Inter'; x.textBaseline = 'middle'; x.letterSpacing = '-2px'; x.fillText('Boarding pass', 44, 50); x.textAlign = 'right'; x.fillText('Umroh', 1156, 50); x.textAlign = 'left';
  x.fillStyle = '#1a1f1d'; x.font = '600 132px Inter'; x.letterSpacing = '-9px'; x.fillText(a, 44, 214); x.fillText(b, 470, 214); x.strokeStyle = PITA[i]; x.lineWidth = 5; x.setLineDash([14, 12]); x.beginPath(); x.moveTo(320, 214); x.lineTo(440, 214); x.stroke(); x.setLineDash([]); x.fillStyle = PITA[i]; x.beginPath(); x.moveTo(400, 214); x.lineTo(366, 194); x.lineTo(374, 214); x.lineTo(366, 234); x.fill();
  x.font = '500 32px Inter'; x.letterSpacing = '-1px'; x.fillStyle = '#7b7f78'; x.fillText('Jakarta', 48, 300); x.fillText(kota, 474, 300); x.fillText('Bulan', 48, 384); x.fillText('Kelas', 300, 384); x.fillText('Kursi', 520, 384); x.fillStyle = '#1a1f1d'; x.font = '600 42px Inter'; x.fillText('Desember', 46, 440); x.fillText('Ekonomi', 298, 440); x.fillText('–', 520, 440);
  x.strokeStyle = 'rgba(60,60,55,.45)'; x.lineWidth = 4; x.setLineDash([10, 12]); x.beginPath(); x.moveTo(810, 96); x.lineTo(810, 520); x.stroke(); x.setLineDash([]); const r = acak(40 + i); x.fillStyle = '#15191a'; let k = 862; while (k < 1140) {const w = 3 + r() * 9; x.fillRect(k, 140, w, 300); k += w + 3 + r() * 7;}
  if (penuh) {x.save(); x.translate(640, 330); x.rotate(-0.16); x.strokeStyle = '#b5432e'; x.fillStyle = '#b5432e'; x.lineWidth = 13; x.beginPath(); x.roundRect(-216, -82, 432, 164, 22); x.stroke(); x.font = '700 124px Inter'; x.letterSpacing = '-6px'; x.textAlign = 'center'; x.fillText('Penuh', -4, 8); x.restore();}
});
const N = 92;
export const TiketShot: React.FC<{t: number}> = ({t}) => {
  const hdr = useMuat('sore-t', () => langit('belfast_sunset', 0.61, 0.3)); const d = useMuat('tiket', async () => {await Promise.all(['500 32px Inter', '600 44px Inter', '700 124px Inter'].map((f) => document.fonts.load(f))); return [0, 1, 2, 3].map((i) => new THREE.MeshStandardMaterial({map: kartu(i, i !== 3), side: THREE.DoubleSide, roughness: 0.55}));});
  const g = React.useMemo(() => {const s = new THREE.PlaneGeometry(2.4, 1.04, 24, 8); const p = s.attributes.position; for (let i = 0; i < p.count; i++) {const x = p.getX(i); p.setZ(i, Math.cos(x * 1.1) * 0.13 + Math.sin(x * 2.2 + p.getY(i)) * 0.025);} s.computeVertexNormals(); return s;}, []);
  const q = React.useMemo(() => {const r = acak(12); return Array.from({length: N}, (_, i) => {const a = i * 2.399 + r() * 0.5; const R = 1.95 + r() * r() * 5.4; return {x: Math.cos(a) * R * 1.35, y: Math.sin(a) * R * 0.86, z: 6 - (i / N) * 40, rx: campur(-0.5, 0.5, r()), ry: campur(-0.6, 0.6, r()), rz: campur(-0.55, 0.55, r()), f: r() * 6.28, m: (r() * 4) | 0};});}, []);
  const K = [[154.7, 0.5, 0.3, 11, 0, 0, 0, 44, 0.05], [156.2, -0.2, 0.05, 3.2, 0, 0, -10, 45, 0], [157.9, 0.15, -0.05, -5, 0, 0, -20, 46, -0.05]]; const lt = halus(t, 154.7, 155.6);
  return (
    <>
      <Kamera t={t} k={K} near={0.15} far={90} /><Suasana hdr={hdr} exp={0.82} env={0.5} tanpaLatar fog={['#0b1f18', 5, 34]} /><color attach="background" args={['#0b1f18']} />
      <Matahari dir={new THREE.Vector3(-0.45, 0.7, 0.55)} warna="#ffe6bd" kuat={2.6 * lt + 0.4} pusat={[0, 0, -8]} luas={16} />
      {d ? q.map((k, i) => {const u = t * 0.55 + k.f; return <mesh key={i} geometry={g} material={d[k.m]} castShadow receiveShadow position={[k.x + Math.sin(u) * 0.09, k.y + Math.cos(u * 0.8) * 0.12, k.z]} rotation={[k.rx + Math.sin(u) * 0.1, k.ry + Math.cos(u * 0.9) * 0.12, k.rz + Math.sin(u * 0.7) * 0.05]} />;}) : null}
    </>
  );
};
