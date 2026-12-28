import React from 'react';
import * as THREE from 'three';
import {acak, campur, halus, jepit, Kamera, kanvas, langit, Suasana, useMuat} from './alat';

const FONT = '600 74px Inter, Montserrat, sans-serif'; const HURUF = ' ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const KOL = 26, CW = 74, CH = 112, GX = 8, GY = 26; const LB = KOL * (CW + GX) + 100, TB = 660;
const ISI: [string, string, string][] = [['JEDDAH', 'DESEMBER', 'SEGERA'], ['MADINAH', 'DESEMBER', 'SEGERA'], ['KAIRO', 'DESEMBER', 'TUTUP']];
const baris = (a: [string, string, string]) => (a[0].padEnd(10) + a[1].padEnd(9) + a[2].padEnd(7)).slice(0, KOL);
/** Papan jadwal lipat: tiap huruf berputar lewat beberapa huruf acak lalu berhenti. */
const gambarPapan = (x: CanvasRenderingContext2D, t: number) => {
  x.fillStyle = '#101416'; x.fillRect(0, 0, LB, TB); x.fillStyle = '#f6f1e6'; x.font = '600 62px Inter, sans-serif'; x.textBaseline = 'middle'; x.textAlign = 'left'; x.fillText('Keberangkatan', 56, 78); x.font = '500 34px Inter, sans-serif'; x.fillStyle = '#ddbf83'; x.fillText('Tujuan', 56, 168); x.fillText('Bulan', 56 + 10 * (CW + GX), 168); x.fillText('Status', 56 + 19 * (CW + GX), 168);
  const r = acak(31);
  ISI.forEach((q, b) => {const s = baris(q); for (let k = 0; k < KOL; k++) {const X = 50 + k * (CW + GX), Y0 = 212 + b * (CH + GY); const akhir = Math.max(0, HURUF.indexOf(s[k])); const n = akhir ? 7 + ((r() * 9) | 0) : (r() * 5) | 0; const mulai = b * 0.09 + k * 0.022 + r() * 0.1; const laju = 0.075; const u = jepit((t - mulai) / laju, 0, n); const i = Math.floor(u), f = u - i; const hr = (j: number) => HURUF[(akhir - (n - j) + HURUF.length * 9) % HURUF.length]; const a = hr(i), z = hr(Math.min(n, i + 1)); const w = k >= 19 ? (q[2] === 'TUTUP' ? '#e0795a' : q[2] === 'PENUH' ? '#e8c273' : '#ffffff') : '#f3eee2';
    const setengah = (c: string, atas: boolean, sk: number, gelap: number) => {x.save(); x.translate(X, Y0 + CH / 2); x.scale(1, sk); x.beginPath(); x.rect(0, atas ? -CH / 2 : 0, CW, CH / 2); x.clip(); const g = x.createLinearGradient(0, -CH / 2, 0, CH / 2); g.addColorStop(0, '#2b3135'); g.addColorStop(0.5, '#1f2528'); g.addColorStop(0.51, '#262c30'); g.addColorStop(1, '#191e21'); x.fillStyle = g; x.beginPath(); x.roundRect(0, -CH / 2, CW, CH, 9); x.fill(); x.fillStyle = w; x.font = FONT; x.textAlign = 'center'; x.fillText(c, CW / 2, 5); if (gelap) {x.fillStyle = `rgba(0,0,0,${gelap})`; x.fillRect(0, -CH / 2, CW, CH);} x.restore();};
    setengah(z, true, 1, 0); setengah(a, false, 1, 0); if (f < 0.5) setengah(a, true, Math.max(0.02, 1 - f * 2), f * 0.7); else setengah(z, false, Math.max(0.02, f * 2 - 1), (1 - f) * 0.7); x.fillStyle = '#07090a'; x.fillRect(X, Y0 + CH / 2 - 2, CW, 4);}});
};
export const PapanShot: React.FC<{t: number}> = ({t}) => {
  const hdr = useMuat('senja', () => langit('qwantani_dusk_2', 0.611, 0.36)); const f = useMuat('inter', async () => {await document.fonts.load('600 74px Inter'); await document.fonts.load('500 34px Inter'); return true;});
  const q = React.useMemo(() => kanvas(LB, TB, () => undefined), []); const c = (q.image as HTMLCanvasElement).getContext('2d')!; if (f) {gambarPapan(c, t - 142.75); q.needsUpdate = true;}
  const bola = React.useMemo(() => {const r = acak(4); return Array.from({length: 70}, () => [campur(-34, 34, r()), campur(-7, 13, r()), campur(-34, -13, r()), 0.25 + r() * 0.9, r()]);}, []); const cincin = React.useMemo(() => kanvas(128, 128, (x) => {const g = x.createRadialGradient(64, 64, 0, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(0.82, 'rgba(255,255,255,.7)'); g.addColorStop(0.93, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128);}), []);
  const K = [[142.4, -8.5, -3.4, 12.6, -1.6, -1.2, 0, 40, 0.02], [143.8, -3.6, -2.6, 15.2, -0.4, -1.7, 0, 40, 0], [145.6, 2.4, -1.8, 16.4, 0.2, -2.0, 0, 40, -0.01]]; const L = 17, Tt = (L * TB) / LB; const ny = halus(t, 142.4, 143.2);
  return (
    <>
      <Kamera t={t} k={K} near={0.1} far={200} /><Suasana hdr={hdr} exp={0.8} env={0.3} tanpaLatar /><color attach="background" args={['#0a0f10']} />
      <pointLight position={[-6, 6, 8]} intensity={170} color="#ffe3b5" distance={40} /><pointLight position={[9, 3, 7]} intensity={90} color="#9fc0e0" distance={40} />
      <mesh position={[0, 1.1, 0]}><planeGeometry args={[L, Tt]} /><meshStandardMaterial map={q} emissiveMap={q} emissive="#ffffff" emissiveIntensity={0.55 * ny} roughness={0.42} metalness={0.15} /></mesh>
      <mesh position={[0, 1.1, -0.32]}><boxGeometry args={[L + 0.5, Tt + 0.5, 0.6]} /><meshStandardMaterial color="#30363a" metalness={0.85} roughness={0.32} /></mesh>{[-5.5, 5.5].map((x) => <mesh key={x} position={[x, 8, -0.3]}><cylinderGeometry args={[0.07, 0.07, 8, 10]} /><meshStandardMaterial color="#596066" metalness={0.9} roughness={0.3} /></mesh>)}
      {bola.map(([x, y, z, s, a], i) => <mesh key={i} position={[x, y, z]} scale={s * 1.7}><planeGeometry /><meshBasicMaterial map={cincin} transparent depthWrite={false} blending={THREE.AdditiveBlending} opacity={0.1 + a * 0.22} color={a < 0.62 ? '#ffc885' : a < 0.85 ? '#fff0d4' : '#9fc4e8'} /></mesh>)}
    </>
  );
};
