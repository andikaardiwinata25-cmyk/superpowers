// Tumpukan dolar 3D dari foto pengguna: lembaran jatuh menyusun tumpukan, lalu terangkat saat angka muncul
import React, {useEffect, useMemo, useState} from 'react';
import {cancelRender, continueRender, delayRender, Easing, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';

const U = 6 / 1080, PAD = 60;
// kotak tiap lembar di foto (dari uang.py), urut dari bawah ke atas; [arah datang x, y, putaran]
const LEMBAR: [string, number[], number[]][] = [
  ['a', [295, 30, 735, 556], [-2, 2.4, 1.1]], ['g', [730, 0, 1080, 360], [2.6, 2, -0.9]], ['b', [410, 400, 1080, 885], [3, 0.6, -1.2]], ['d', [0, 722, 293, 1212], [-3, 0.4, 1]],
  ['e', [0, 1402, 905, 1868], [-2.6, -1.8, -0.9]], ['c', [67, 755, 970, 1438], [1.4, 2.2, 1.3]], ['f', [297, 1652, 1080, 1920], [2.4, -2, 0.8]],
];
const CL = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const lengkung = (w: number, h: number, b: number, fase: number) => {
  const g = new THREE.PlaneGeometry(w, h, 28, 14); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {const x = p.getX(i), y = p.getY(i); p.setZ(i, b * (0.26 * Math.sin(x * 1.7 + fase) + 0.16 * Math.cos(y * 1.5 + x * 0.7 + fase * 1.3)));}
  return g;
};
export const Uang: React.FC<{hit: number}> = ({hit}) => {
  const n = useCurrentFrame(); const [tex, set] = useState<THREE.Texture[] | null>(null); const [h] = useState(() => delayRender('uang'));
  useEffect(() => {
    const l = new THREE.TextureLoader(); const fs = ['uang.jpg', ...LEMBAR.flatMap(([k]) => [`uang_${k}.png`, `uang_${k}_s.png`])];
    Promise.all(fs.map((f) => l.loadAsync(staticFile(`v1/w/${f}`)))).then((t) => {t.forEach((q) => {q.colorSpace = THREE.SRGBColorSpace; q.anisotropy = 16;}); set(t);}).catch(cancelRender);
  }, []);
  useEffect(() => {if (tex) requestAnimationFrame(() => requestAnimationFrame(() => continueRender(h)));}, [tex, h]);
  const datar = useMemo(() => new THREE.PlaneGeometry(6, (6 * 1920) / 1080), []);
  const e = interpolate(n, [0, hit + 50], [0, 1], {...CL, easing: Easing.bezier(0.25, 0, 0.2, 1)});
  return (
    <ThreeCanvas width={1920} height={1080} flat camera={{position: [0, 0, 7], fov: 36}}>
      <group rotation={[-0.52 + e * 0.14, 0, -0.17 + e * 0.12]} scale={1.52 - e * 0.1}>
        <group position={[0, 1.15 - e * 1.0, 0]}>
          {tex ? <mesh geometry={datar} renderOrder={-1} position={[0.4, 0.3, 0]} rotation={[0, 0, Math.PI + 0.5]} scale={1.9}><meshBasicMaterial map={tex[0]} color="#4a4a4a" depthTest={false} depthWrite={false} /></mesh> : null}
          {tex ? <mesh geometry={datar} renderOrder={0}><meshBasicMaterial map={tex[0]} color="#a4a4a4" depthTest={false} depthWrite={false} /></mesh> : null}
          {tex ? LEMBAR.map(([k, b, d], i) => {
            const t0 = -8 + i * 6; const u = interpolate(n, [t0, t0 + 30], [0, 1], {...CL, easing: Easing.bezier(0.22, 0.7, 0.25, 1)}); const s = 1 - u; if (u <= 0) return null;
            // hembusan saat angka mencapai 180, lalu mengambang pelan
            const g = interpolate(n, [hit - 3 + i, hit + 16 + i], [0, 1], {...CL, easing: Easing.out(Easing.cubic)}) * (k === 'b' || k === 'a' ? 0.12 : 1); const ap = Math.sin(n / 17 + i * 1.7);
            const w = (b[2] - b[0]) * U, hh = (b[3] - b[1]) * U; const x = ((b[0] + b[2]) / 2 - 540) * U, y = (960 - (b[1] + b[3]) / 2) * U;
            const z = s * 3.4 + g * (0.2 + 0.05 * i + 0.05 * ap); const px = x + d[0] * s + d[0] * 0.05 * g, py = y + d[1] * s + d[1] * 0.05 * g; const rz = d[2] * s + d[2] * 0.035 * g; const lebar = 1 + z * 0.12;
            return (
              <group key={k}>
                <mesh position={[px + 0.03 + z * 0.24, py - 0.04 - z * 0.3, 0]} rotation={[0, 0, rz]} scale={lebar} renderOrder={i * 2 + 1}><planeGeometry args={[w + 2 * PAD * U, hh + 2 * PAD * U]} /><meshBasicMaterial map={tex[i * 2 + 2]} transparent opacity={0.72 * u} depthTest={false} depthWrite={false} /></mesh>
                <mesh geometry={lengkung(w, hh, s * 1.5 + g * (0.32 + 0.08 * ap), i * 1.9 + n * 0.03 * (s + 0.3 * g))} position={[px, py, z]} rotation={[d[1] * 0.3 * s, d[0] * 0.28 * s + g * 0.05 * ap, rz]} renderOrder={i * 2 + 2}><meshBasicMaterial map={tex[i * 2 + 1]} transparent side={THREE.DoubleSide} depthTest={false} depthWrite={false} /></mesh>
              </group>
            );
          }) : null}
        </group>
      </group>
    </ThreeCanvas>
  );
};
