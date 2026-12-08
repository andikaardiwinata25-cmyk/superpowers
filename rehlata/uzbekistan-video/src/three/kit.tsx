import React, {useMemo} from 'react';
import {AbsoluteFill, Easing, interpolate, random, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {CYAN, FONT} from '../ui';

export type V3 = [number, number, number];
export type CamFn = (f: number) => {pos: V3; look: V3; fov?: number};

export const C = {
  sand: '#c9a26b',
  sandDark: '#a9844f',
  brick: '#bf9460',
  tile: '#1d4e9e',
  tileLight: '#2f86c6',
  turq: '#1ea5c4',
  turqDark: '#147f99',
  white: '#efe9dd',
  marble: '#f3f1ec',
  gold: '#e9c46a',
  snow: '#f6f9fc',
  green: '#3c7a4f',
  dark: '#2a1d16',
};

const ASPECT = 1080 / 1920;
const camEase = Easing.bezier(0.33, 0, 0.3, 1);
const lerp3 = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

/** simple from->to camera move */
export const move =
  (dur: number, pos: [V3, V3], look: [V3, V3], fov = 45): CamFn =>
  (f) => {
    const t = interpolate(f, [0, dur], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: camEase});
    return {pos: lerp3(pos[0], pos[1], t), look: lerp3(look[0], look[1], t), fov};
  };

/** orbit around a target */
export const orbit =
  (dur: number, target: V3, radius: [number, number], height: [number, number], angle: [number, number], fov = 45, lookY?: [number, number]): CamFn =>
  (f) => {
    const t = interpolate(f, [0, dur], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: camEase});
    const r = radius[0] + (radius[1] - radius[0]) * t;
    const a = ((angle[0] + (angle[1] - angle[0]) * t) * Math.PI) / 180;
    const h = height[0] + (height[1] - height[0]) * t;
    const ly = lookY ? lookY[0] + (lookY[1] - lookY[0]) * t : target[1];
    return {pos: [target[0] + Math.sin(a) * r, h, target[2] + Math.cos(a) * r], look: [target[0], ly, target[2]], fov};
  };

export const projectWith = (cam: CamFn, frame: number, p: V3): [number, number, boolean] => {
  const c = cam(frame);
  const pc = new THREE.PerspectiveCamera(c.fov ?? 45, ASPECT, 0.1, 2000);
  pc.position.set(...c.pos);
  pc.lookAt(...c.look);
  pc.updateMatrixWorld();
  pc.updateProjectionMatrix();
  const v = new THREE.Vector3(...p).project(pc);
  return [(v.x * 0.5 + 0.5) * 1080, (-v.y * 0.5 + 0.5) * 1920, v.z < 1];
};

const Rig: React.FC<{cam: CamFn}> = ({cam}) => {
  const frame = useCurrentFrame();
  const {camera} = useThree();
  const c = cam(frame);
  camera.position.set(...c.pos);
  camera.lookAt(...c.look);
  (camera as THREE.PerspectiveCamera).fov = c.fov ?? 45;
  camera.updateProjectionMatrix();
  return null;
};

export const Stage: React.FC<{
  cam: CamFn;
  sky: string; // css background
  fog?: [string, number, number];
  children: React.ReactNode;
  overlay?: React.ReactNode;
}> = ({cam, sky, fog, children, overlay}) => (
  <AbsoluteFill style={{background: sky}}>
    <ThreeCanvas width={1080} height={1920} camera={{fov: 45, near: 0.5, far: 3000}} gl={{antialias: true, alpha: true}}>
      <Rig cam={cam} />
      {fog && <fog attach="fog" args={fog} />}
      {children}
    </ThreeCanvas>
    {overlay}
  </AbsoluteFill>
);

/* ---------- materials ---------- */
const matCache = new Map<string, THREE.Material>();
export const mat = (color: string, opts: {emissive?: string; ei?: number; flat?: boolean; rough?: number; metal?: number} = {}) => {
  const key = JSON.stringify([color, opts]);
  if (!matCache.has(key)) {
    matCache.set(
      key,
      new THREE.MeshStandardMaterial({
        color,
        emissive: opts.emissive ?? '#000000',
        emissiveIntensity: opts.ei ?? 1,
        flatShading: opts.flat ?? true,
        roughness: opts.rough ?? 0.85,
        metalness: opts.metal ?? 0,
      }),
    );
  }
  return matCache.get(key)!;
};

type P = {position?: V3; rotation?: V3; scale?: number | V3};

export const Box: React.FC<P & {size: V3; color: string; m?: THREE.Material}> = ({size, color, m, ...p}) => (
  <mesh {...(p as any)} material={m ?? mat(color)}>
    <boxGeometry args={size} />
  </mesh>
);

export const Cyl: React.FC<P & {rt: number; rb: number; h: number; color: string; seg?: number; m?: THREE.Material}> = ({rt, rb, h, color, seg = 20, m, ...p}) => (
  <mesh {...(p as any)} material={m ?? mat(color)}>
    <cylinderGeometry args={[rt, rb, h, seg]} />
  </mesh>
);

/* ---------- onion / ribbed dome ---------- */
const domeGeo = (R: number, seg: number, from = 0) => {
  const prof = [
    [R * 0.98, 0],
    [R * 1.06, R * 0.22],
    [R * 1.08, R * 0.45],
    [R * 1.0, R * 0.75],
    [R * 0.8, R * 1.05],
    [R * 0.5, R * 1.35],
    [R * 0.2, R * 1.6],
    [0.001, R * 1.75],
  ].slice(from);
  return new THREE.LatheGeometry(prof.map(([x, y]) => new THREE.Vector2(x, y)), seg);
};

export const Dome: React.FC<P & {r: number; color: string; seg?: number; snow?: number; drum?: number; drumColor?: string}> = ({
  r,
  color,
  seg = 22,
  snow = 0,
  drum = 0,
  drumColor = C.sand,
  ...p
}) => {
  const g = useMemo(() => domeGeo(r, seg), [r, seg]);
  const gs = useMemo(() => {
    const s = domeGeo(r * 1.015, seg, 4);
    return s;
  }, [r, seg]);
  return (
    <group {...(p as any)}>
      {drum > 0 && (
        <>
          <Cyl rt={r * 0.95} rb={r * 0.95} h={drum} color={drumColor} position={[0, drum / 2, 0]} seg={seg} />
          <Cyl rt={r * 0.99} rb={r * 0.99} h={drum * 0.22} color={C.tile} position={[0, drum * 0.7, 0]} seg={seg} />
        </>
      )}
      <mesh geometry={g} material={mat(color, {rough: 0.5})} position={[0, drum, 0]} />
      {snow > 0 && <mesh geometry={gs} material={mat(C.snow)} position={[0, drum, 0]} scale={[1, 1, 1]} visible={snow > 0.05} />}
      <Cyl rt={r * 0.04} rb={r * 0.05} h={r * 0.5} color={C.gold} position={[0, drum + r * 1.95, 0]} seg={8} />
      <mesh position={[0, drum + r * 2.2, 0]} material={mat(C.gold, {metal: 0.6, rough: 0.3})}>
        <sphereGeometry args={[r * 0.08, 10, 8]} />
      </mesh>
    </group>
  );
};

/* ---------- arch shapes ---------- */
const archPath = (s: THREE.Path | THREE.Shape, cx: number, w: number, h: number, y0 = 0) => {
  // pointed arch opening (Timurid style)
  const sp = w / 2;
  const spring = y0 + h - sp * 1.1;
  s.moveTo(cx - sp, y0);
  s.lineTo(cx - sp, spring);
  s.quadraticCurveTo(cx - sp, spring + sp * 0.9, cx, y0 + h);
  s.quadraticCurveTo(cx + sp, spring + sp * 0.9, cx + sp, spring);
  s.lineTo(cx + sp, y0);
  s.lineTo(cx - sp, y0);
};

/** wall panel with arched openings (extruded). openings: [cx, y0, w, h] */
export const ArchWall: React.FC<P & {w: number; h: number; d: number; openings: [number, number, number, number][]; color: string; inner?: string; innerEmissive?: string; ei?: number}> = ({
  w,
  h,
  d,
  openings,
  color,
  inner = '#24364f',
  innerEmissive,
  ei = 1,
  ...p
}) => {
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-w / 2, 0);
    s.lineTo(w / 2, 0);
    s.lineTo(w / 2, h);
    s.lineTo(-w / 2, h);
    s.lineTo(-w / 2, 0);
    openings.forEach(([cx, y0, ow, oh]) => {
      const hole = new THREE.Path();
      archPath(hole, cx, ow, oh, y0);
      s.holes.push(hole);
    });
    return new THREE.ExtrudeGeometry(s, {depth: d, bevelEnabled: false});
  }, [w, h, d, JSON.stringify(openings)]);
  const back = useMemo(() => {
    const s = new THREE.Shape();
    openings.forEach(([cx, y0, ow, oh]) => archPath(s, cx, ow * 1.02, oh * 1.01, y0));
    return new THREE.ShapeGeometry(s);
  }, [JSON.stringify(openings)]);
  return (
    <group {...(p as any)}>
      <mesh geometry={geo} material={mat(color)} />
      <mesh geometry={back} position={[0, 0, 0.05]} material={mat(inner, {emissive: innerEmissive ?? '#000000', ei, flat: true})} />
    </group>
  );
};

/* ---------- minaret ---------- */
export const Minaret: React.FC<P & {h: number; r: number; color: string; band?: string; cap?: string; snow?: number; lantern?: boolean}> = ({
  h,
  r,
  color,
  band = C.tile,
  cap = C.turq,
  snow = 0,
  lantern = true,
  ...p
}) => (
  <group {...(p as any)}>
    <Cyl rt={r * 0.78} rb={r} h={h} color={color} position={[0, h / 2, 0]} seg={16} />
    {[0.25, 0.45, 0.65, 0.85].map((k) => (
      <Cyl key={k} rt={r * (1 - 0.22 * k) * 1.04} rb={r * (1 - 0.22 * k) * 1.04} h={h * 0.035} color={band} position={[0, h * k, 0]} seg={16} />
    ))}
    {lantern && (
      <>
        <Cyl rt={r * 1.05} rb={r * 0.8} h={h * 0.04} color={color} position={[0, h + h * 0.02, 0]} seg={16} />
        <Cyl rt={r * 0.72} rb={r * 0.72} h={h * 0.07} color={band} position={[0, h + h * 0.075, 0]} seg={16} />
        <Dome r={r * 0.72} color={cap} position={[0, h + h * 0.11, 0]} seg={16} snow={snow} />
      </>
    )}
    {snow > 0 && <Cyl rt={r * 1.06} rb={r * 1.06} h={0.15} color={C.snow} position={[0, h + h * 0.042, 0]} seg={16} />}
  </group>
);

/* ---------- madrasa facade (Registan style) ---------- */
export const Madrasa: React.FC<
  P & {w: number; h: number; night?: number; snow?: number; dome?: 'ribbed' | 'plain' | null; domeSide?: number; minarets?: boolean}
> = ({w, h, night = 0, snow = 0, dome = null, domeSide = 0, minarets = true, ...p}) => {
  const glow = night > 0 ? '#ffb347' : undefined;
  const wingW = (w - h * 0.75) / 2;
  const arcH = h * 0.55;
  const n = Math.max(2, Math.floor(wingW / (arcH * 0.42)));
  const step = wingW / n;
  const arches = (y0: number, hh: number): [number, number, number, number][] =>
    new Array(n).fill(0).map((_, i) => [-wingW / 2 + step * (i + 0.5), y0, step * 0.62, hh]);
  return (
    <group {...(p as any)}>
      {/* wings with two arcade rows */}
      {[-1, 1].map((side) => (
        <group key={side} position={[side * (h * 0.375 + wingW / 2), 0, 0]}>
          <ArchWall w={wingW} h={arcH} d={1.2} color={C.sand} openings={[...arches(arcH * 0.08, arcH * 0.38), ...arches(arcH * 0.53, arcH * 0.38)]} innerEmissive={glow} ei={night * 1.4} inner="#3a2a20" />
          <Box size={[wingW, arcH * 0.05, 1.5]} color={C.tile} position={[0, arcH * 0.98, 0.6]} />
          <Box size={[wingW, 0.3, 1.6]} color={C.snow} position={[0, arcH * 1.02, 0.6]} visible={snow > 0.05} />
          <Box size={[wingW, arcH, 10]} color={C.sandDark} position={[0, arcH / 2, -5.5]} />
        </group>
      ))}
      {/* central pishtaq */}
      <ArchWall w={h * 0.75} h={h} d={2.2} color={C.sand} openings={[[0, 0, h * 0.42, h * 0.78]]} innerEmissive={glow} ei={night * 1.8} inner="#21406e" position={[0, 0, 0.4]} />
      {/* tile frame around the arch */}
      <ArchWall w={h * 0.56} h={h * 0.88} d={0.3} color={C.tile} openings={[[0, 0, h * 0.44, h * 0.8]]} position={[0, 0, 2.5]} />
      <Box size={[h * 0.75, h * 0.06, 2.6]} color={C.tile} position={[0, h * 0.95, 1.5]} />
      <Box size={[h * 0.76, 0.35, 2.7]} color={C.snow} position={[0, h * 1.0, 1.5]} visible={snow > 0.05} />
      {/* back wall behind portal */}
      <Box size={[h * 0.75, h, 6]} color={C.sandDark} position={[0, h / 2, -2.8]} />
      {minarets && [-1, 1].map((side) => <Minaret key={side} h={h * 1.12} r={h * 0.07} color={C.sand} position={[side * (w / 2 - h * 0.05), 0, 0.6]} snow={snow} lantern={false} />)}
      {minarets &&
        [-1, 1].map((side) => (
          <group key={'c' + side} position={[side * (w / 2 - h * 0.05), h * 1.12, 0.6]}>
            <Cyl rt={h * 0.085} rb={h * 0.06} h={h * 0.05} color={C.tile} position={[0, h * 0.025, 0]} seg={16} />
            <Box size={[h * 0.17, 0.25, h * 0.17]} color={C.snow} position={[0, h * 0.055, 0]} visible={snow > 0.05} />
          </group>
        ))}
      {dome && <Dome r={h * 0.32} color={C.turq} drum={h * 0.35} drumColor={C.sand} position={[domeSide, h * 0.55, -8]} snow={snow} seg={dome === 'ribbed' ? 24 : 40} />}
    </group>
  );
};

/* ---------- snow ---------- */
const dotTex = (() => {
  let t: THREE.Texture | null = null;
  return () => {
    if (t) return t;
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d')!;
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(0.45, 'rgba(255,255,255,0.85)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 64, 64);
    t = new THREE.CanvasTexture(c);
    return t;
  };
})();

export const Snowfall: React.FC<{center: V3; size: V3; count?: number; speed?: number; flake?: number; seed?: string}> = ({
  center,
  size,
  count = 2500,
  speed = 0.12,
  flake = 0.35,
  seed = 'sn',
}) => {
  const frame = useCurrentFrame();
  const geo = useMemo(() => new THREE.BufferGeometry(), []);
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const v = speed * (0.6 + random(seed + 'v' + i) * 0.8);
    const y = (((random(seed + 'y' + i) * size[1] - frame * v) % size[1]) + size[1]) % size[1];
    pos[i * 3] = center[0] + (random(seed + 'x' + i) - 0.5) * size[0] + Math.sin(frame / 25 + i) * 0.4;
    pos[i * 3 + 1] = center[1] + y - size[1] / 2;
    pos[i * 3 + 2] = center[2] + (random(seed + 'z' + i) - 0.5) * size[2];
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  return (
    <points geometry={geo}>
      <pointsMaterial map={dotTex()} size={flake} transparent depthWrite={false} color="white" sizeAttenuation />
    </points>
  );
};

/* ---------- trees, people, cars ---------- */
export const Trees: React.FC<{area: [number, number, number, number]; n: number; seed: string; snow?: number; color?: string; avoid?: (x: number, z: number) => boolean}> = ({
  area,
  n,
  seed,
  snow = 0,
  color = '#2f5d48',
  avoid,
}) => {
  const {cones, trunks, caps} = useMemo(() => {
    const cones = new THREE.InstancedMesh(new THREE.ConeGeometry(1, 3, 7), mat(color), n);
    const caps = new THREE.InstancedMesh(new THREE.ConeGeometry(0.55, 1.2, 7), mat(C.snow), n);
    const trunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.15, 0.2, 1, 6), mat('#4a3a2e'), n);
    const m = new THREE.Matrix4();
    let k = 0;
    for (let i = 0; k < n && i < n * 4; i++) {
      const x = area[0] + random(seed + 'x' + i) * (area[1] - area[0]);
      const z = area[2] + random(seed + 'z' + i) * (area[3] - area[2]);
      if (avoid && avoid(x, z)) continue;
      const s = 0.8 + random(seed + 's' + i) * 0.9;
      m.compose(new THREE.Vector3(x, 2.2 * s, z), new THREE.Quaternion(), new THREE.Vector3(s, s, s));
      cones.setMatrixAt(k, m);
      m.compose(new THREE.Vector3(x, 3.1 * s, z), new THREE.Quaternion(), new THREE.Vector3(s, s, s));
      caps.setMatrixAt(k, m);
      m.compose(new THREE.Vector3(x, 0.5 * s, z), new THREE.Quaternion(), new THREE.Vector3(s, s, s));
      trunks.setMatrixAt(k, m);
      k++;
    }
    cones.count = caps.count = trunks.count = k;
    return {cones, trunks, caps};
  }, []);
  return (
    <>
      <primitive object={cones} />
      <primitive object={trunks} />
      {snow > 0 && <primitive object={caps} />}
    </>
  );
};

export const People: React.FC<{area: [number, number, number, number]; n: number; seed: string; walk?: number}> = ({area, n, seed, walk = 0.04}) => {
  const frame = useCurrentFrame();
  return (
    <>
      {new Array(n).fill(0).map((_, i) => {
        const dir = random(seed + 'd' + i) > 0.5 ? 1 : -1;
        const x = area[0] + random(seed + 'x' + i) * (area[1] - area[0]) + dir * frame * walk;
        const z = area[2] + random(seed + 'z' + i) * (area[3] - area[2]);
        const coat = ['#7a2b34', '#2b3f5c', '#3a3a3a', '#6b5640', '#1f5a45'][i % 5];
        return (
          <group key={i} position={[x, 0, z]}>
            <Cyl rt={0.28} rb={0.38} h={1.3} color={coat} position={[0, 0.75, 0]} seg={8} />
            <mesh position={[0, 1.65, 0]} material={mat('#e0b48a')}>
              <sphereGeometry args={[0.22, 8, 6]} />
            </mesh>
          </group>
        );
      })}
    </>
  );
};

export const Cars: React.FC<{z: number; lanes: number[]; n: number; seed: string; range: [number, number]; speed?: number}> = ({z, lanes, n, seed, range, speed = 0.5}) => {
  const frame = useCurrentFrame();
  const len = range[1] - range[0];
  return (
    <>
      {new Array(n).fill(0).map((_, i) => {
        const lane = lanes[i % lanes.length];
        const dir = i % 2 ? 1 : -1;
        const x0 = random(seed + i) * len;
        const x = range[0] + ((((x0 + dir * frame * speed * (0.8 + random(seed + 'v' + i) * 0.4)) % len) + len) % len);
        const col = random(seed + 'c' + i) > 0.25 ? '#f4f4f4' : ['#2b3f5c', '#7a2b34', '#3a3a3a'][i % 3];
        return (
          <group key={i} position={[x, 0, z + lane]}>
            <Box size={[2.2, 0.7, 1.1]} color={col} position={[0, 0.5, 0]} />
            <Box size={[1.2, 0.5, 1.0]} color="#9fb3c8" position={[-0.1, 1.05, 0]} />
          </group>
        );
      })}
    </>
  );
};

/* ---------- pin that follows a 3D point ---------- */
export const Pin3: React.FC<{cam: CamFn; at: number; label: string; target: V3; offset: [number, number]; dot?: string; size?: number; until?: number}> = ({
  cam,
  at,
  label,
  target,
  offset,
  dot = CYAN,
  size = 30,
  until,
}) => {
  const frame = useCurrentFrame();
  if (frame < at || (until !== undefined && frame > until)) return null;
  const [tx, ty] = projectWith(cam, frame, target);
  const half = (label.length * size * 0.6 + size * 2) / 2;
  const x = Math.min(1080 - half - 30, Math.max(half + 30, tx + offset[0]));
  const y = Math.min(1560, Math.max(170, ty + offset[1]));
  const p = interpolate(frame, [at, at + 8], [0, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.back(2))});
  const line = interpolate(frame, [at, at + 10], [0, 1], {extrapolateRight: 'clamp'});
  return (
    <>
      <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
        <line x1={x} y1={y} x2={x + (tx - x) * line} y2={y + (ty - y) * line} stroke={CYAN} strokeWidth={3.5} />
        <circle cx={tx} cy={ty} r={10 * line} fill="none" stroke={CYAN} strokeWidth={3} />
        <circle cx={tx} cy={ty} r={4.5 * line} fill={CYAN} />
      </svg>
      <div
        style={{
          position: 'absolute',
          left: x,
          top: y,
          transform: `translate(-50%,-50%) scale(${p})`,
          background: 'white',
          borderRadius: 999,
          padding: `${size * 0.38}px ${size * 0.75}px`,
          display: 'flex',
          alignItems: 'center',
          gap: size * 0.4,
          fontFamily: FONT,
          fontWeight: 600,
          fontSize: size,
          color: '#101820',
          whiteSpace: 'nowrap',
          boxShadow: '0 6px 24px rgba(0,0,0,0.35)',
        }}
      >
        <div style={{width: size * 0.42, height: size * 0.42, borderRadius: 99, background: dot}} />
        {label}
      </div>
    </>
  );
};
