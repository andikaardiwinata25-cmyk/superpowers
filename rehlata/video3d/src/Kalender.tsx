// Kalender duduk 3D: lembaran dibalik, tanggal asli 2026, empat tanggal dilingkari
import React, {useEffect, useMemo, useState} from 'react';
import {cancelRender, continueRender, delayRender, Easing, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {RoundedBox} from '@react-three/drei';
import * as THREE from 'three';

const W = 5.0, H = 3.5, PX = 400; // satuan dunia, piksel per satuan
const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const HARI = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
const X0 = 2.12, DX = 0.392, Y0 = 1.42, DY = 0.362; // kisi tanggal (dari kiri atas lembar)
const sel = (b: number, d: number) => {const off = new Date(2026, b, 1).getDay(); const i = off + d - 1; return [X0 + (i % 7) * DX, Y0 + Math.floor(i / 7) * DY];};
const lembar = (b: number, foto: HTMLImageElement) => {
  const c = document.createElement('canvas'); c.width = W * PX; c.height = H * PX; const g = c.getContext('2d')!; g.scale(PX, PX);
  g.fillStyle = '#fbf8f0'; g.fillRect(0, 0, W, H);
  const fw = 1.72, fh = H; const r = Math.max(fw / foto.width, fh / foto.height); g.save(); g.beginPath(); g.rect(0, 0, fw, fh); g.clip(); g.drawImage(foto, (fw - foto.width * r) / 2, (fh - foto.height * r) / 2, foto.width * r, foto.height * r); g.fillStyle = 'rgba(10,40,30,.12)'; g.fillRect(0, 0, fw, fh); g.restore();
  const T = (t: string, x: number, y: number, s: number, col: string, w = 600, al: CanvasTextAlign = 'left', ls = -0.05) => {g.font = `${w} ${s * 100}px Inter`; g.letterSpacing = `${ls * s * 100}px`; g.textAlign = al; g.fillStyle = col; g.save(); g.translate(x, y); g.scale(0.01, 0.01); g.fillText(t, 0, 0); g.restore();};
  T(BULAN[(b + 12) % 12], X0 - 0.14, 0.86, 0.39, '#16382c', 600, 'left', -0.065); T(String(2026 + Math.floor(b / 12)), X0 + 6 * DX + 0.16, 0.86, 0.22, '#b08a45', 500, 'right');
  HARI.forEach((h, i) => T(h, X0 + i * DX, 1.13, 0.115, i === 0 ? '#b9422f' : '#8b938c', 600, 'center', -0.03));
  const jml = new Date(2026, b + 1, 0).getDate();
  for (let d = 1; d <= jml; d++) {const [x, y] = sel(b, d); T(String(d), x, y + 0.075, 0.205, new Date(2026, b, d).getDay() === 0 ? '#b9422f' : '#1c2b25', 600, 'center');}
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; return t;
};
// lembar melengkung: engsel di atas (y=0), fi = sudut balik
const lengkung = (fi: number, curl: number, z0: number) => {
  const N = 36; const g = new THREE.PlaneGeometry(W, H, 1, N); const p = g.attributes.position; let y = 0, z = z0; const ds = H / N;
  for (let j = 0; j <= N; j++) {for (let i = 0; i < 2; i++) p.setXYZ(j * 2 + i, (i - 0.5) * W, y, z); const f = fi - curl * (j / N); y -= Math.cos(f) * ds; z += Math.sin(f) * ds;}
  g.computeVertexNormals(); return g;
};
const CL = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const Kalender: React.FC<{lingkar: number; bulan?: number; tanggal?: number[]; x?: number}> = ({lingkar, bulan = 0, tanggal = [6, 8, 15, 29], x = 1.95}) => {
  const n = useCurrentFrame(); const [tex, set] = useState<THREE.Texture[] | null>(null); const [h] = useState(() => delayRender('kalender'));
  useEffect(() => {(async () => {
    await document.fonts.load('600 40px Inter'); await document.fonts.ready;
    const im = await Promise.all(['kal3.jpg', 'kal2.jpg', 'kal1.jpg'].map(async (f) => {const i = new Image(); i.src = staticFile(`v1/w/${f}`); await i.decode(); return i;}));
    set([bulan - 2, bulan - 1, bulan].map((b, i) => lembar(b, im[i])));
  })().catch(cancelRender);}, [bulan]);
  useEffect(() => {if (tex) requestAnimationFrame(() => requestAnimationFrame(() => continueRender(h)));}, [tex, h]);
  const masuk = interpolate(n, [0, 34], [0, 1], {...CL, easing: Easing.bezier(0.16, 1, 0.3, 1)});
  const kawat = useMemo(() => new THREE.TorusGeometry(0.13, 0.016, 10, 28), []);
  const balik = [0, 1].map((i) => interpolate(n, [6 + i * 9, 28 + i * 9], [0, 1], {...CL, easing: Easing.bezier(0.45, 0, 0.35, 1)}));
  return (
    <ThreeCanvas width={1920} height={1080} shadows camera={{position: [0, 0, 11], fov: 34}}>
      <ambientLight intensity={1.35} /><directionalLight position={[-3.5, 6, 7]} intensity={2.3} color="#fff3de" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={6} shadow-camera-bottom={-6} shadow-bias={-0.0006} shadow-radius={5} />
      <group position={[x, 1.98 - (1 - masuk) * 0.9, 0]} rotation={[0.1, -0.44 + masuk * 0.12 + n * 0.0017, 0]} scale={1.06 + n * 0.0006}>
        <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, -3.72, 0]}><planeGeometry args={[40, 22]} /><shadowMaterial transparent opacity={0.5} /></mesh>
        <group rotation={[-0.17, 0, 0]}>
          <RoundedBox args={[W + 0.16, H + 0.26, 0.07]} radius={0.03} position={[0, -H / 2 - 0.03, -0.075]} castShadow receiveShadow><meshStandardMaterial color="#1d4738" roughness={0.8} /></RoundedBox>
          {Array.from({length: 5}, (_, i) => <mesh key={i} position={[0.008 * i, -H / 2 - 0.006 * i, -0.012 - i * 0.006]}><planeGeometry args={[W, H]} /><meshStandardMaterial color={i % 2 ? '#e6e0d1' : '#f3eee2'} /></mesh>)}
          {tex ? <mesh geometry={lengkung(0, 0, 0.004)} receiveShadow><meshStandardMaterial map={tex[2]} roughness={0.92} /></mesh> : null}
          {tex ? [1, 0].map((k) => {const u = balik[k]; if (u >= 1) return null; const z0 = 0.012 + (1 - k) * 0.008; const geo = lengkung(u * Math.PI * 1.86, Math.sin(Math.PI * u) * 1.15, z0);
            return <group key={k}><mesh geometry={geo} castShadow><meshStandardMaterial map={tex[k]} roughness={0.92} side={THREE.FrontSide} /></mesh><mesh geometry={geo}><meshStandardMaterial color="#efe9db" roughness={0.95} side={THREE.BackSide} /></mesh></group>;}) : null}
          {Array.from({length: 30}, (_, i) => (i > 12 && i < 17 ? null : <mesh key={i} geometry={kawat} position={[-W / 2 + 0.2 + i * ((W - 0.4) / 29), 0.03, -0.03]} rotation={[0, Math.PI / 2, 0]} castShadow><meshStandardMaterial color="#d9c08a" metalness={0.85} roughness={0.28} /></mesh>))}
          {tex ? tanggal.map((d, i) => {
            const u = interpolate(n, [lingkar + i * 9, lingkar + 13 + i * 9], [0, 1], {...CL, easing: Easing.bezier(0.3, 0, 0.2, 1)}); if (u <= 0.01) return null; const [cx, cy] = sel(bulan, d);
            return <group key={d} position={[cx - W / 2, -cy, 0.03]} rotation={[0, 0, 2.2 + i * 0.35]}><mesh castShadow scale={[1.06, 0.97, 1]}><torusGeometry args={[0.166, 0.0155, 10, 60, u * Math.PI * 2.06]} /><meshStandardMaterial color="#c8952f" roughness={0.45} metalness={0.25} /></mesh><mesh position={[0, 0, -0.016]}><circleGeometry args={[0.165, 40]} /><meshBasicMaterial color="#f0c45c" transparent opacity={0.26 * u} depthWrite={false} /></mesh></group>;
          }) : null}
        </group>
      </group>
    </ThreeCanvas>
  );
};
