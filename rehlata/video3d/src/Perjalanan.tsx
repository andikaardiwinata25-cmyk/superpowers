// Perjalanan Rehlata 2026, video 2-4. Susunan adegan ada di scenes.json (waktu dalam detik).
import React, {useMemo} from 'react';
import {AbsoluteFill, Easing, Img, interpolate, interpolateColors, OffthreadVideo, random, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {loadFont} from '@remotion/fonts';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {RoundedBox} from '@react-three/drei';
import * as THREE from 'three';
import data from './scenes.json';
import geo from './mideast.json';
import w2 from './words2.json';
import w3 from './words3.json';
import w4 from './words4.json';

[500, 600].forEach((w) => ['Inter', 'Montserrat'].forEach((n) => loadFont({family: n, url: staticFile(`v1/font/${n}-${w}.ttf`), weight: String(w)})));

const IVORY = '#F6F1E6', GOLD = '#DDBF83', COPPER = '#C9765A', DEEP = '#08130f';
const TITLE = 'Inter, sans-serif', SANS = 'Montserrat, sans-serif', TIGHT = '-0.06em';
const f = (s: number) => Math.round(s * 30);
const CL = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const OUT = {...CL, easing: Easing.bezier(0.16, 1, 0.3, 1)};
const X = 7;
const A = (n: string) => staticFile(`v1/w/${n}`);

type Scene = {t: number; k: string; z?: number; x?: string[]; at?: number[] | number; src?: string | string[]; trim?: number; pan?: number; pos?: string[]; role?: string; label?: string; n?: string | string[]; m?: string; tag?: [string, number][]; sub?: string; subAt?: number; head?: string; title?: string; rows?: string[]; from?: string; to?: string; ok?: boolean};
// L(detik absolut) -> frame lokal adegan
type P = {s: Scene; v: number; L: (sec: number) => number; start: number; len: number};
const arr = (a: Scene['at']) => (Array.isArray(a) ? a : [a ?? 0]);

/* ---------- Dasar ---------- */
const Rise: React.FC<{at: number; dur?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({at, dur = 22, children, style}) => {
  const p = interpolate(useCurrentFrame(), [at, at + dur], [0, 1], OUT);
  return <div style={{overflow: 'hidden', padding: '0.05em 0.07em 0.2em', margin: '-0.05em -0.07em -0.2em', ...style}}><div style={{transform: `translateY(${(1 - p) * 105}%)`, opacity: p}}>{children}</div></div>;
};
const Rule: React.FC<{at: number; w: number; style?: React.CSSProperties; color?: string}> = ({at, w, style, color = GOLD}) => (
  <div style={{height: 2, background: color, width: interpolate(useCurrentFrame(), [at, at + 26], [0, w], OUT), ...style}} />
);
const Grade: React.FC = () => <AbsoluteFill style={{background: 'radial-gradient(ellipse at 52% 45%, transparent 45%, rgba(4,10,8,.5) 100%), linear-gradient(0deg, rgba(4,10,8,.6), transparent 30%)'}} />;
const Foot: React.FC = () => <AbsoluteFill style={{background: 'linear-gradient(0deg, rgba(8,19,15,.9), transparent 26%)'}} />;
const bigText: React.CSSProperties = {fontFamily: TITLE, letterSpacing: TIGHT, fontWeight: 600, color: IVORY, whiteSpace: 'nowrap'};
const fit = (x: string[], w: number, max: number) => Math.min(max, w / (Math.max(...x.map((q) => q.length)) * 0.53));

/* judul di kiri: baris terakhir emas */
const Head: React.FC<{p: P; w?: number; max?: number; top?: number; left?: number; accent?: string}> = ({p: {s, L}, w = 820, max = 150, top, left = 150, accent = GOLD}) => {
  const x = s.x ?? []; const at = arr(s.at); const size = fit(x, w, max);
  return (
    <div style={{position: 'absolute', left, ...(top === undefined ? {top: 0, height: 1000, display: 'flex', flexDirection: 'column', justifyContent: 'center'} : {top})}}>
      {x.map((q, i) => <Rise key={i} at={L(at[i] ?? at[0])}><div style={{...bigText, fontSize: size, lineHeight: 1.08, color: x.length > 1 && i === x.length - 1 ? accent : x.length === 1 && accent !== GOLD ? accent : IVORY}}>{q}</div></Rise>)}
      <Rule at={L(at[x.length - 1] ?? at[0]) + 8} w={Math.min(320, w * 0.5)} color={accent} style={{margin: '26px 0 0 6px'}} />
      {s.sub ? <Rise at={L(s.subAt ?? at[0] + 0.3)} style={{marginTop: 20}}><div style={{...bigText, fontWeight: 500, letterSpacing: '-0.04em', fontSize: 44, lineHeight: 1.2, paddingLeft: 4, whiteSpace: 'normal', maxWidth: 640}}>{s.sub}</div></Rise> : null}
    </div>
  );
};

/* ---------- Pembicara ---------- */
const FaceScene: React.FC<P> = (p) => {
  const {s, v, start, L} = p; const n = useCurrentFrame(); const z = (s.z ?? 1) + n * 0.00035;
  const t0 = s.x ? L(arr(s.at)[0]) : 0;
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <OffthreadVideo muted src={A(`face${v}.mp4`)} trimBefore={start} style={{width: 1920, height: 1080, transform: `scale(${z})`, transformOrigin: '53% 40%'}} />
      {s.x ? <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(7,17,13,.92), rgba(7,17,13,.68) 32%, transparent 58%)', opacity: interpolate(n, [t0 - 14, t0 + 4], [0, 1], CL)}} /> : null}
      <Grade />
      {s.x ? <Head p={p} left={120} w={s.x[0].length > 9 ? 580 : 540} max={134} /> : null}
    </AbsoluteFill>
  );
};
const BehindScene: React.FC<P> = ({s, v, start, L}) => {
  const n = useCurrentFrame(); const at = L(arr(s.at)[0]);
  const st: React.CSSProperties = {position: 'absolute', width: 1920, height: 1080, transform: `scale(${1 + n * 0.0005})`, transformOrigin: '53% 40%'};
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <OffthreadVideo muted src={A(`face${v}.mp4`)} trimBefore={start} style={st} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(8,20,16,.88), rgba(8,20,16,.64) 60%, rgba(8,20,16,.3))', opacity: interpolate(n, [at - 26, at], [0, 1], CL)}} />
      <div style={{position: 'absolute', top: 40, left: 50, width: '100%', display: 'flex', justifyContent: 'center'}}><Rise at={at - 14}><div style={{...bigText, fontSize: 58, letterSpacing: '-0.045em', color: GOLD, lineHeight: 1.1}}>{s.label}</div></Rise></div>
      <div style={{position: 'absolute', top: 92, left: 40, width: '100%', display: 'flex', justifyContent: 'center', ...bigText, fontSize: 560, lineHeight: 1}}>
        {(s.n as string[]).map((d, i) => <Rise key={i} at={at + i * 5} dur={28}>{d}</Rise>)}
      </div>
      <div style={st}><Img src={A(`s${v}_${String(start + n).padStart(5, '0')}.webp`)} style={{position: 'absolute', left: 640, top: 0, width: 720, height: 1080}} /></div>
      <Grade />
    </AbsoluteFill>
  );
};

/* ---------- B-roll ---------- */
const Lower: React.FC<{p: P}> = ({p: {s, L}}) => s.x ? (
  <>
    <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(7,17,13,.78), transparent 62%)', opacity: interpolate(useCurrentFrame(), [L(arr(s.at)[0]) - 10, L(arr(s.at)[0]) + 6], [0, 1], CL)}} />
    <div style={{position: 'absolute', left: 120, top: 0, height: 1000, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
      {s.x.map((q, i) => <Rise key={q} at={L(arr(s.at)[i])}><div style={{...bigText, fontSize: fit(s.x!, s.x!.length > 1 ? 450 : 1150, 124), lineHeight: 1.1, color: i ? GOLD : IVORY}}>{q}</div></Rise>)}
      <Rule at={L(arr(s.at)[0]) + 6} w={320} style={{margin: '24px 0 0 6px'}} />
    </div>
  </>
) : null;
const ClipScene: React.FC<P> = (p) => (
  <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
    <OffthreadVideo muted src={A(p.s.src as string)} trimBefore={f(p.s.trim ?? 0)} style={{width: 1920, height: 1080, transform: `scale(${1.02 + useCurrentFrame() * 0.0005})`}} />
    <Grade /><Lower p={p} />
  </AbsoluteFill>
);
const PhotoScene: React.FC<P> = (p) => {
  const n = useCurrentFrame(); const d = p.s.pan ?? 1;
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <Img src={A(p.s.src as string)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 55%', filter: 'saturate(.9)', transform: `scale(${1.07 + n * 0.0006}) translateX(${d * (22 - n * 0.42)}px)`}} />
      <Grade />
    </AbsoluteFill>
  );
};

/* ---------- Kartu tokoh ---------- */
const WhoScene: React.FC<P> = ({s, L, len}) => {
  const n = useCurrentFrame(); const at = arr(s.at); const src = s.src as string[]; const x = s.x!;
  const half = src.length > 1 ? Math.round(len * 0.52) : len + 9;
  const p = interpolate(n, [0, 30], [0, 1], OUT);
  const media = (i: number, from: number) => {
    const st: React.CSSProperties = {width: '100%', height: '100%', objectFit: 'cover', objectPosition: s.pos?.[i], filter: 'saturate(.92)', transform: `scale(${1.05 + (n - from) * 0.0008})`};
    return src[i].endsWith('.mp4') ? <Sequence from={from} layout="none"><OffthreadVideo muted src={A(src[i])} style={st} /></Sequence> : <Img src={A(src[i])} style={st} />;
  };
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 30% 45%, #17362c, #08130f 75%)'}}>
      <div style={{position: 'absolute', right: 0, top: 0, width: 930, height: 1080, overflow: 'hidden', clipPath: `inset(0 0 0 ${(1 - p) * 100}%)`}}>
        <div style={{position: 'absolute', inset: 0}}>{media(0, 0)}</div>
        {src.length > 1 ? <div style={{position: 'absolute', inset: 0, opacity: interpolate(n, [half, half + X], [0, 1], CL)}}>{media(1, half)}</div> : null}
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(0deg, rgba(8,19,15,.72), transparent 24%), linear-gradient(90deg, rgba(8,19,15,.35), transparent 22%)'}} />
      </div>
      <div style={{position: 'absolute', left: 120, top: 0, height: 960, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
        <Rise at={L(at[0]) - 6}><div style={{...bigText, fontWeight: 500, letterSpacing: '-0.04em', fontSize: 44, color: GOLD, lineHeight: 1.3}}>{s.role}</div></Rise>
        <div style={{height: 14}} />
        {x.map((q, i) => <Rise key={i} at={L(at[i])}><div style={{...bigText, fontSize: fit(x, 780, 128), lineHeight: 1.08}}>{q}</div></Rise>)}
        <Rule at={L(at[1]) + 8} w={280} style={{margin: '28px 0 0 5px'}} />
      </div>
    </AbsoluteFill>
  );
};

/* ---------- 3D: bentang garis ---------- */
const stripGeo = (h: (x: number, z: number) => number, z: number, w: number, N = 200) => {
  const pos = new Float32Array(N * 6); const idx: number[] = [];
  for (let i = 0; i < N; i++) {
    const x = -13 + (i / (N - 1)) * 26; const y = h(x, z); pos.set([x, y + w, z, x, y - w, z], i * 6);
    if (i < N - 1) {const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);}
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx); return g;
};
const Ridge: React.FC<{h: (x: number, z: number) => number; gold?: number; tint?: string; rot?: number; children?: React.ReactNode; count?: number}> = ({h, gold, tint = '#9fb8aa', rot = 0, children, count = 38}) => (
  <ThreeCanvas width={1920} height={1080} camera={{position: [0, 3.1, 9.5], fov: 38, rotation: [-0.27, 0, 0]}}>
    <fog attach="fog" args={['#0a1813', 8, 21]} />
    <group rotation={[0, rot, 0]} position={[0, -0.75, 0]}>
      {Array.from({length: count}, (_, i) => <mesh key={i} geometry={stripGeo(h, 4 - i * 0.42, 0.011)}><meshBasicMaterial color={tint} transparent opacity={0.6} side={THREE.DoubleSide} /></mesh>)}
      {gold !== undefined ? <mesh geometry={stripGeo(h, gold, 0.028)}><meshBasicMaterial color={GOLD} side={THREE.DoubleSide} /></mesh> : null}
      {children}
    </group>
  </ThreeCanvas>
);
const BG = 'radial-gradient(ellipse at 62% 48%, #17362c, #08130f 72%)';
const RidgeScene: React.FC<P> = (p) => {
  const t = useCurrentFrame() / 30;
  const h = (x: number, z: number) => (0.35 + 0.95 * Math.exp(-((x - 2.2) ** 2) / 16)) * (Math.sin(x * 0.9 + z * 0.55 + t * 1.5) * 0.62 + Math.sin(x * 2.1 - z * 0.8 + t * 2.1) * 0.3 + Math.sin(x * 4.3 + z * 1.7) * 0.1);
  return <AbsoluteFill style={{background: BG}}><Ridge h={h} gold={1.2} rot={-0.14 + t * 0.05} /><AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(8,19,15,.75), transparent 48%, rgba(8,19,15,.55))'}} /><Head p={p} top={130} max={150} /></AbsoluteFill>;
};

/* ---------- Kartu tanggal ---------- */
const DateScene: React.FC<P> = ({s, L}) => {
  const t = useCurrentFrame() / 30; const at = arr(s.at); const x = s.x!;
  const h = (a: number, z: number) => Math.sin(a * 0.5 + z * 0.4 + t * 0.7) * 0.32 + Math.sin(a * 1.3 - z * 0.6 + t * 0.9) * 0.12 - 0.5;
  return (
    <AbsoluteFill style={{background: BG}}>
      <Ridge h={h} rot={0.08} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(8,19,15,.72), rgba(8,19,15,.3) 60%, rgba(8,19,15,.7))'}} />
      <div style={{position: 'absolute', top: 0, width: '100%', height: 960, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 56, ...bigText}}>
        {s.n ? <><Rise at={L(at[0])} dur={26}><div style={{fontSize: 470, lineHeight: 1.02}}>{s.n}</div></Rise>
          <div style={{width: 2, background: GOLD, height: interpolate(t * 30, [L(at[0]) + 4, L(at[0]) + 30], [0, 330], OUT)}} /></> : null}
        <div>
          <Rise at={L(at[1])}><div style={{fontSize: s.n ? 150 : 250, lineHeight: 1.1}}>{x[0]}</div></Rise>
          <Rise at={L(at[2])}><div style={{fontSize: s.n ? 150 : 250, lineHeight: 1.1, color: GOLD}}>{x[1]}</div></Rise>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------- 3D: peta ---------- */
const KX = 0.2 * Math.cos((26 * Math.PI) / 180), KY = 0.2;
const ll = (lon: number, lat: number) => [(lon - 42) * KX, (lat - 26) * KY] as const;
const C = {Kairo: [31.4, 30.1], Jeddah: [39.2, 21.5], Madinah: [39.6, 24.5], Dubai: [55.4, 25.2], 'Abu Dhabi': [54.6, 24.4], Iran: [54, 33.2], Israel: [34.9, 31.4], Saudi: [45, 23.6], Mesir: [29, 26.6]} as const;
const shapes = (geo as {n: string; r: number[][][]}[]).map((c) => ({n: c.n, g: new THREE.ExtrudeGeometry(c.r.map((r) => new THREE.Shape(r.map((q) => new THREE.Vector2(...ll(q[0], q[1]))))), {depth: 0.07, bevelEnabled: false}), e: c.r.map((r) => new THREE.BufferGeometry().setFromPoints(r.map((q) => new THREE.Vector3(...ll(q[0], q[1]), 0.075))))}));
type Pt = readonly number[];
const arcPt = (a: Pt, b: Pt, u: number, up: number) => {const [x0, y0] = ll(a[0], a[1]); const [x1, y1] = ll(b[0], b[1]); return new THREE.Vector3(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, 0.09 + Math.sin(Math.PI * u) * up);};
const Arc: React.FC<{a: Pt; b: Pt; p: number; color?: string; o?: number; up?: number; w?: number; dot?: number}> = ({a, b, p, color = GOLD, o = 1, up = 0.7, w = 0.016, dot}) => {
  if (p <= 0.01 || o <= 0.01) return null;
  const pts = Array.from({length: 40}, (_, i) => arcPt(a, b, (i / 39) * p, up));
  const head = dot === undefined ? pts[39] : arcPt(a, b, dot, up);
  return (
    <group>
      <mesh geometry={new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, w, 8)}><meshBasicMaterial color={color} transparent opacity={o} /></mesh>
      <mesh position={head}><sphereGeometry args={[0.045, 20, 20]} /><meshBasicMaterial color="#fff3d6" transparent opacity={o} /></mesh>
      <mesh position={head}><sphereGeometry args={[0.1, 20, 20]} /><meshBasicMaterial color={color} transparent opacity={o * 0.25} /></mesh>
    </group>
  );
};
const MapScene: React.FC<P> = (p) => {
  const {s, L} = p; const n = useCurrentFrame(); const m = s.m!; const at = arr(s.at);
  const cam = {war: [0.85, 0.8, 5.7], closed: [0.05, -0.35, 5.6], egypt: [-0.55, 0.0, 5.0], stop: [-0.55, 0.0, 5.0], search: [0.4, -0.1, 6.0], transit: [1.25, -0.3, 5.4]}[m]!;
  const tilt = -0.62, dist = cam[2] - n * 0.0022;
  const group = new THREE.Matrix4().makeTranslation(1.35, 0.1, 0).multiply(new THREE.Matrix4().makeRotationX(tilt)).multiply(new THREE.Matrix4().makeTranslation(-cam[0], -cam[1], 0));
  const camera = new THREE.PerspectiveCamera(40, 1920 / 1080, 0.1, 100); camera.position.set(0, 0, dist); camera.updateMatrixWorld(); camera.updateProjectionMatrix();
  const proj = (c: Pt, z = 0.09) => {const q = new THREE.Vector3(...ll(c[0], c[1]), z).applyMatrix4(group).project(camera); return [(q.x + 1) * 960, (1 - q.y) * 540];};
  const hot = m === 'war' ? interpolate(n, [L(at[0]) - 6, L(at[0]) + 18], [0, 1], CL) : m === 'egypt' || m === 'closed' ? 0.75 : 0;
  const pulse = 0.85 + 0.15 * Math.sin(n / 9);
  const color = (name: string) => {
    if ((name === 'Iran' || name === 'Israel') && hot) return interpolateColors(hot * pulse, [0, 1], ['#1c3b31', '#a4583f']);
    if (name === 'Egypt' && m !== 'war' && m !== 'closed') return m === 'stop' ? interpolateColors(n, [L(at[0]), L(at[0]) + 20], ['#4d6b4f', '#3a4a42']) : '#4d6b4f';
    if (name === 'Saudi Arabia') return m === 'closed' ? interpolateColors(n, [L(at[0]) - 4, L(at[0]) + 16], ['#35604e', '#6b4436']) : '#35604e';
    if (name === 'United Arab Emirates' && m === 'transit') return '#7d6b3f';
    return '#1c3b31';
  };
  const pr = (a: number, d = 34) => interpolate(n, [a, a + d], [0, 1], {...CL, easing: Easing.inOut(Easing.cubic)});
  const Tag: React.FC<{c: Pt; t: string; a?: number; col?: string; dy?: number; dx?: number; big?: boolean}> = ({c, t, a = 4, col = IVORY, dy = -26, dx = 0, big}) => {
    const [x, y] = proj(c); return <div style={{position: 'absolute', left: x + dx, top: y + dy, transform: 'translate(-50%,-50%)', ...bigText, letterSpacing: '-0.035em', fontSize: big ? 46 : 32, color: col, opacity: interpolate(n, [a, a + 12], [0, 1], CL), textShadow: '0 2px 12px rgba(0,0,0,.75)'}}>{t}</div>;
  };
  const from: Pt[] = [[29, 41], [55.4, 25.2], [51.5, 25.3], [72, 19], [70, 30], [31, 12]];
  const closed = m === 'closed' ? interpolate(n, [L(at[0]) - 4, L(at[0]) + 14], [0, 1], CL) : 0;
  const stopT = L(at[0]);
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 66% 45%, #12291f, #070f0c 75%)'}}>
      <ThreeCanvas width={1920} height={1080} camera={{position: [0, 0, dist], fov: 40}} key={m}>
        <CamSync z={dist} />
        <ambientLight intensity={1.35} /><directionalLight position={[-3, 5, 6]} intensity={1.9} color="#fff1d6" />
        <fog attach="fog" args={['#0a1511', dist + 1.5, dist + 6]} />
        <group matrixAutoUpdate={false} matrix={group}>
          {shapes.map((c) => <group key={c.n}><mesh geometry={c.g}><meshStandardMaterial color={color(c.n)} roughness={0.85} /></mesh>{c.e.map((g, i) => <lineLoop key={i} geometry={g}><lineBasicMaterial color="#7f9c8d" transparent opacity={0.38} /></lineLoop>)}</group>)}
          {m === 'closed' ? from.map((a, i) => <Arc key={i} a={a} b={i % 2 ? C.Madinah : C.Jeddah} p={pr(6 + i * 7, 40)} color={closed > 0.5 ? COPPER : '#cfd9cf'} o={0.9 - closed * 0.6} up={0.8} w={0.011} />) : null}
          {m === 'egypt' ? [C.Jeddah, C.Madinah].map((b, i) => {const a = pr(14 + i * 16, 42); return <Arc key={i} a={C.Kairo} b={b} p={a} dot={a < 1 ? undefined : ((n - 56 - i * 16) % 80) / 80} up={0.55} w={0.02} />;}) : null}
          {m === 'stop' ? [C.Jeddah, C.Madinah].map((b, i) => <Arc key={i} a={C.Kairo} b={b} p={1} dot={Math.min(0.5, n / 60)} up={0.55} w={0.018} color={n > stopT ? '#8b938e' : GOLD} o={interpolate(n, [stopT, stopT + 22], [1, 0.28], CL)} />) : null}
          {m === 'search' ? ([[C.Dubai, C.Jeddah], [[29, 41], C.Madinah], [[51.5, 25.3], C.Jeddah], [[36, 34], C.Madinah], [[72, 14], C.Dubai], [[72, 24], [51.5, 25.3]], [[58, 23], C.Jeddah]] as [Pt, Pt][]).map(([a, b], i) => <Arc key={i} a={a} b={b} p={pr(4 + i * 9, 30)} o={0.35 + 0.65 * Math.max(0, Math.sin((n - i * 14) / 13))} up={0.6} w={0.011} />) : null}
          {m === 'transit' ? ([[C.Dubai, s.tag![0][1]], [C['Abu Dhabi'], s.tag![1][1]]] as [Pt, number][]).map(([c, a], i) => <React.Fragment key={i}><Arc a={[72, 9 + i * 3]} b={c} p={pr(8 + i * 8, 40)} up={0.5} color="#d9d2bd" w={0.013} /><Arc a={c} b={C.Jeddah} p={pr(L(a) - 34, 40)} up={0.55 + i * 0.25} w={0.019} /></React.Fragment>) : null}
        </group>
      </ThreeCanvas>
      {m === 'war' ? <><Tag c={C.Iran} t="Iran" big a={L(s.tag![2][1])} dy={0} /><Tag c={C.Israel} t="Israel" a={L(s.tag![1][1])} dx={-70} dy={-20} /></> : null}
      {m === 'closed' ? <Tag c={C.Saudi} t="Arab Saudi" big dy={10} /> : null}
      {m === 'egypt' || m === 'stop' ? <><Tag c={C.Mesir} t="Mesir" big dy={20} dx={-20} /><Tag c={[42.6, 25.6]} t="Arab Saudi" dy={0} /><Tag c={C.Kairo} t="Kairo" a={12} /></> : null}
      {m === 'egypt' ? <Tag c={C.Iran} t="Zona konflik" a={L(s.subAt!)} col="#eab59f" dy={0} /> : null}
      {['egypt', 'stop', 'transit'].includes(m) ? <Tag c={C.Jeddah} t="Jeddah" a={24} dy={34} /> : null}
      {m === 'transit' ? <><Tag c={C.Dubai} t="Emirates · Dubai" a={L(s.tag![0][1])} col={GOLD} dx={40} dy={-50} /><Tag c={C['Abu Dhabi']} t="Etihad · Abu Dhabi" a={L(s.tag![1][1])} col={GOLD} dx={10} dy={56} /></> : null}
      <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(7,15,12,.95), rgba(7,15,12,.62) 32%, transparent 52%)'}} /><Foot />
      <Head p={p} left={120} w={700} max={128} accent={m === 'closed' || m === 'stop' || m === 'war' ? COPPER : GOLD} />
      {m === 'war' ? <div style={{position: 'absolute', left: 126, top: 640, display: 'flex', gap: 34, ...bigText, fontWeight: 500, letterSpacing: '-0.04em', fontSize: 46}}>{s.tag!.map(([t, a]) => <Rise key={t} at={L(a)}>{t}</Rise>)}</div> : null}
    </AbsoluteFill>
  );
};
const CamSync: React.FC<{z: number}> = ({z}) => {const c = useThree((q) => q.camera); c.position.set(0, 0, z); c.rotation.set(0, 0, 0); c.updateMatrixWorld(); return null;};

/* ---------- 3D: surat ---------- */
const paperTex = (head: string) => {
  const c = document.createElement('canvas'); c.width = 1000; c.height = 1360; const g = c.getContext('2d')!;
  g.fillStyle = '#f3eee2'; g.fillRect(0, 0, 1000, 1360);
  g.fillStyle = '#1d4738'; g.beginPath(); g.arc(130, 140, 40, 0, 7); g.fill();
  g.fillStyle = '#b9b2a0'; g.fillRect(196, 118, 300, 14); g.fillRect(196, 148, 200, 14);
  g.fillStyle = '#c9a566'; g.fillRect(90, 226, 820, 4);
  g.fillStyle = '#16241e'; g.letterSpacing = '-4px'; g.font = '600 84px Inter'; g.fillText(head, 88, 380);
  g.fillStyle = '#cbc4b3'; [780, 820, 700, 800, 520, 0, 810, 760, 820, 430].forEach((w, i) => g.fillRect(90, 470 + i * 56, w, 16));
  g.fillStyle = '#8d8674'; g.fillRect(90, 1130, 240, 14); g.fillRect(90, 1164, 170, 14);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};
const LetterScene: React.FC<P> = (p) => {
  const n = useCurrentFrame(); const tex = useMemo(() => paperTex(p.s.head!), [p.s.head]); const q = interpolate(n, [0, 46], [0, 1], OUT);
  const sheet = (() => {const g = new THREE.PlaneGeometry(3, 4.08, 30, 40); const a = g.attributes.position; for (let i = 0; i < a.count; i++) {const x = a.getX(i), y = a.getY(i); a.setZ(i, 0.13 * Math.sin(x * 0.9 + 0.6) + 0.1 * (1 - q) * Math.sin(y * 2.4 + n * 0.1) + 0.05 * Math.cos(y * 0.9));} g.computeVertexNormals(); return g;})();
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 70% 48%, #1b3d32, #08130f 68%)'}}>
      <ThreeCanvas width={1920} height={1080} shadows camera={{position: [0, 0, 10], fov: 34}}>
        <ambientLight intensity={0.95} /><directionalLight position={[4, 5, 7]} intensity={1.9} color="#fff2d8" castShadow />
        <group position={[2.45, 0.1 - (1 - q) * 4.6, 0]} rotation={[-0.16 - (1 - q) * 0.7, -0.4 + n * 0.0024, 0.045 + (1 - q) * 0.2]} scale={1.14}>
          <mesh geometry={sheet} castShadow><meshStandardMaterial map={tex} side={THREE.DoubleSide} roughness={0.9} /></mesh>
          <mesh position={[0.12, -0.1, -0.35]} rotation={[0, 0, 0.05]}><planeGeometry args={[3, 4.08]} /><meshStandardMaterial color="#c9c0ab" roughness={1} /></mesh>
        </group>
      </ThreeCanvas><Foot /><Head p={p} left={120} w={820} max={134} />
    </AbsoluteFill>
  );
};

/* ---------- Grafik avtur ---------- */
const GraphScene: React.FC<P> = (p) => {
  const n = useCurrentFrame(); const pr = interpolate(n, [6, 74], [0.02, 1], {...CL, easing: Easing.inOut(Easing.cubic)});
  const y = (u: number) => 0.25 + 0.35 * u + 2.7 * u ** 3.2 + Math.sin(u * 17) * 0.07;
  const pts = Array.from({length: 80}, (_, i) => {const u = (i / 79) * pr; return new THREE.Vector3(-2.6 + u * 5.2, y(u), 0);}); const e = pts[79];
  const area = new THREE.Shape([new THREE.Vector2(-2.6, 0), ...pts.map((q) => new THREE.Vector2(q.x, q.y)), new THREE.Vector2(e.x, 0)]);
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 70% 48%, #1b3d32, #08130f 70%)'}}>
      <ThreeCanvas width={1920} height={1080} camera={{position: [0, 0, 10], fov: 34}}>
        <group position={[2.0, -1.75, 0]} rotation={[0.1, -0.42 + n * 0.0014, 0]}>
          {Array.from({length: 7}, (_, i) => <mesh key={i} position={[0, i * 0.55, -0.02]}><planeGeometry args={[5.4, 0.008]} /><meshBasicMaterial color="#9fb8aa" transparent opacity={0.3} /></mesh>)}
          {Array.from({length: 11}, (_, i) => <mesh key={i} position={[-2.6 + i * 0.52, 0, 0.9]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.008, 1.9]} /><meshBasicMaterial color="#9fb8aa" transparent opacity={0.22} /></mesh>)}
          <mesh><shapeGeometry args={[area]} /><meshBasicMaterial color={GOLD} transparent opacity={0.13} side={THREE.DoubleSide} /></mesh>
          <mesh geometry={new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 160, 0.035, 10)}><meshBasicMaterial color={GOLD} /></mesh>
          <mesh position={e}><sphereGeometry args={[0.09, 24, 24]} /><meshBasicMaterial color="#fff3d6" /></mesh><mesh position={e}><sphereGeometry args={[0.22, 24, 24]} /><meshBasicMaterial color={GOLD} transparent opacity={0.22} /></mesh>
        </group>
      </ThreeCanvas><Foot /><Head p={p} left={120} w={700} max={134} />
    </AbsoluteFill>
  );
};

/* ---------- 180 dolar ---------- */
const NumScene: React.FC<P> = ({s, L}) => {
  const n = useCurrentFrame(); const t = n / 30; const a = L(arr(s.at)[0]);
  const h = (x: number, z: number) => Math.sin(x * 0.5 + z * 0.4 + t) * 0.4 + Math.sin(x * 1.5 - z * 0.6 + t) * 0.14 - 0.5;
  const v = Math.round(interpolate(n, [a - 40, a + 8], [0, 180], {...CL, easing: Easing.out(Easing.cubic)}));
  return (
    <AbsoluteFill style={{background: BG}}><Ridge h={h} rot={-0.08} /><AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(8,19,15,.72), rgba(8,19,15,.3) 60%, rgba(8,19,15,.7))'}} />
      <div style={{position: 'absolute', top: 0, width: '100%', height: 960, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', ...bigText}}>
        <Rise at={8}><div style={{fontSize: 48, fontWeight: 500, letterSpacing: '-0.04em', color: GOLD, lineHeight: 1.3}}>Kenaikan mencapai</div></Rise>
        <div style={{display: 'flex', alignItems: 'baseline', gap: 34, opacity: interpolate(n, [a - 42, a - 30], [0, 1], CL)}}><div style={{fontSize: 430, lineHeight: 1.05, fontVariantNumeric: 'tabular-nums'}}>{v}</div><div style={{fontSize: 130, color: GOLD}}>dolar</div></div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------- 3D: gunung ---------- */
const VolcanoScene: React.FC<P> = (p) => {
  const n = useCurrentFrame(); const t = n / 30; const go = interpolate(n, [L0(p), L0(p) + 20], [0, 1], CL); const cx = 2.7, cz = -2.4;
  const h = (x: number, z: number) => {const r = Math.hypot(x - cx, (z - cz) * 1.15); const c = 4.1 * Math.exp(-r / 1.55) ; const top = Math.min(c, 2.75 - 0.25 * Math.exp(-r * r * 6)); return top + (Math.sin(x * 3.1 + z * 2) * 0.05 + Math.sin(x * 7 - z * 3) * 0.025) * Math.min(1.4, r) - 0.55;};
  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 65% 34%, ${interpolateColors(go, [0, 1], ['#17362c', '#4a2e22'])}, #08130f 62%)`}}>
      <Ridge h={h} rot={-0.05 + t * 0.02} count={34}>
        {Array.from({length: 420}, (_, i) => {
          const life = 2.6 + random(`l${i}`) * 1.6; const u = ((t * 1.0 + random(`o${i}`) * life) % life) / life; const an = random(`a${i}`) * 6.283; const sp = 0.12 + u * (0.5 + 1.15 * random(`s${i}`));
          return <mesh key={i} position={[cx + Math.cos(an) * sp + u * u * 0.9, 1.95 + u * 3.1, cz + Math.sin(an) * sp]}><sphereGeometry args={[0.018 + u * 0.035, 6, 6]} /><meshBasicMaterial color={u < 0.22 ? '#f0b07a' : u < 0.5 ? COPPER : '#8f9c94'} transparent opacity={go * (1 - u) * 0.85} /></mesh>;
        })}
      </Ridge>
      <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(8,19,15,.85), transparent 48%), linear-gradient(0deg, rgba(8,19,15,.8), transparent 30%)'}} />
      <Head p={p} left={120} w={760} max={170} accent={COPPER} />
    </AbsoluteFill>
  );
};
const L0 = (p: P) => p.L(arr(p.s.at)[0]);

/* ---------- Papan penerbangan ---------- */
const BoardScene: React.FC<P> = ({s, L}) => {
  const n = useCurrentFrame(); const at = arr(s.at); const col = s.ok ? GOLD : COPPER;
  return (
    <AbsoluteFill style={{background: BG, perspective: 2200}}>
      <div style={{position: 'absolute', left: 250, top: [380, 300, 240][s.rows!.length - 1], width: 1420, transform: `rotateX(6deg) rotateY(${-7 + n * 0.035}deg) scale(${0.98 + n * 0.0003})`, background: 'linear-gradient(180deg,#0e1b16,#0a1411)', border: '1px solid rgba(221,191,131,.35)', borderRadius: 20, padding: '44px 60px 30px', boxShadow: '0 50px 120px rgba(0,0,0,.55)', ...bigText}}>
        <Rise at={4}><div style={{fontSize: 66, lineHeight: 1.15}}>{s.title}</div></Rise>
        <Rule at={8} w={1300} style={{margin: '24px 0 6px'}} />
        {s.rows!.map((r, i) => {
          const a = L(at[i]); const k = interpolate(n, [a, a + 5, a + 10], [0, 1, 0], CL); const on = n >= a + 5;
          return (
            <div key={r} style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', height: 134, borderBottom: '1px solid rgba(246,241,230,.1)', opacity: interpolate(n, [8 + i * 4, 20 + i * 4], [0, 1], CL), letterSpacing: '-0.045em'}}>
              <div style={{fontSize: 52, fontWeight: 500}}>{r}</div>
              <div style={{fontSize: 48, display: 'flex', alignItems: 'center', gap: 22, color: on ? col : 'rgba(246,241,230,.6)', transform: `scaleY(${1 - k})`}}><span style={{width: 14, height: 14, borderRadius: 9, background: on ? col : 'rgba(246,241,230,.4)'}} />{on ? s.to : s.from}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ---------- 5 -> 9 September ---------- */
const SpanScene: React.FC<P> = ({s, L}) => {
  const n = useCurrentFrame(); const at = arr(s.at).map(L); const p = interpolate(n, [at[1], at[2] + 14], [0, 1], {...CL, easing: Easing.inOut(Easing.cubic)});
  const Day: React.FC<{d: string; a: number; b: number; t: string; c: string; x: number}> = ({d, a, b, t, c, x}) => (
    <div style={{position: 'absolute', left: x, top: 190, width: 500, marginLeft: -250, display: 'flex', flexDirection: 'column', alignItems: 'center', ...bigText}}>
      <Rise at={a}><div style={{fontSize: 330, lineHeight: 1.02}}>{d}</div></Rise>
      <div style={{height: 128}} /><Rise at={b}><div style={{fontSize: 66, color: c, lineHeight: 1.2}}>{t}</div></Rise>
    </div>
  );
  return (
    <AbsoluteFill style={{background: BG}}>
      <div style={{position: 'absolute', left: 480, top: 610, width: 960, height: 2, background: 'rgba(246,241,230,.18)'}} /><div style={{position: 'absolute', left: 480, top: 609, width: 960 * p, height: 4, background: GOLD}} />
      {[0, 1, 2, 3, 4].map((i) => <div key={i} style={{position: 'absolute', left: 480 + i * 240 - 11, top: 600, width: 22, height: 22, borderRadius: 11, background: i === 0 ? COPPER : p >= i / 4 - 0.02 ? GOLD : '#33473e'}} />)}
      <Day d="5" a={at[0]} b={at[1]} t="Ditutup" c={COPPER} x={480} /><Day d="9" a={at[2]} b={at[3]} t="Keberangkatan" c={GOLD} x={1440} />
      <div style={{position: 'absolute', top: 90, width: '100%', display: 'flex', justifyContent: 'center'}}><Rise at={2}><div style={{...bigText, fontSize: 50, fontWeight: 500, letterSpacing: '-0.04em', color: GOLD, lineHeight: 1.3}}>September 2026</div></Rise></div>
    </AbsoluteFill>
  );
};

/* ---------- 3D: kalender 4x ---------- */
const CalScene: React.FC<P> = ({s, L}) => {
  const n = useCurrentFrame(); const a = L(arr(s.at)[0]); const picks = [3, 10, 17, 24];
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 68% 48%, #1b3d32, #08130f 70%)'}}>
      <ThreeCanvas width={1920} height={1080} shadows camera={{position: [0, 0, 10], fov: 34}}>
        <ambientLight intensity={1} /><directionalLight position={[3, 6, 7]} intensity={2.1} color="#fff2d8" castShadow />
        <group position={[2.0, 0.25, 0]} rotation={[-0.62, 0.0, 0.3 + n * 0.0012]}>
          {Array.from({length: 35}, (_, i) => {
            const k = picks.indexOf(i); const up = k < 0 ? 0 : interpolate(n, [a - 14 + k * 9, a + 10 + k * 9], [0, 1], OUT); const ap = interpolate(n, [i * 0.5, 20 + i * 0.5], [0, 1], OUT);
            return <RoundedBox key={i} args={[0.66, 0.66, 0.12]} radius={0.05} position={[(i % 7 - 3) * 0.76, (2 - Math.floor(i / 7)) * 0.76, up * 0.42 - (1 - ap) * 1.2]} castShadow receiveShadow><meshStandardMaterial color={interpolateColors(up, [0, 1], ['#28493d', GOLD])} roughness={0.55} metalness={0.15} transparent opacity={ap} /></RoundedBox>;
          })}
        </group>
      </ThreeCanvas><Foot />
      <div style={{position: 'absolute', left: 120, top: 210, ...bigText}}>
        <Rise at={a} dur={26}><div style={{fontSize: 330, lineHeight: 1.02}}>4<span style={{color: GOLD}}>×</span></div></Rise>
        <Rise at={a + 12}><div style={{fontSize: 70, lineHeight: 1.12}}>keberangkatan</div></Rise><Rise at={a + 20}><div style={{fontSize: 70, lineHeight: 1.12, color: GOLD}}>dalam sebulan</div></Rise>
      </div>
    </AbsoluteFill>
  );
};

/* ---------- 3D: 2.000 travel berizin ---------- */
const Dots: React.FC<{n: number; one: number}> = ({n, one}) => {
  const mesh = useMemo(() => new THREE.InstancedMesh(new THREE.SphereGeometry(0.045, 10, 8), new THREE.MeshBasicMaterial({transparent: true}), 2000), []);
  const d = new THREE.Object3D(); const c = new THREE.Color();
  for (let i = 0; i < 2000; i++) {
    const gx = i % 50, gz = Math.floor(i / 50); const x = (gx - 24.5) * 0.235, z = (gz - 19.5) * 0.235; const r = Math.hypot(x, z); const me = gx === 30 && gz === 21;
    const s = interpolate(n, [r * 7, r * 7 + 12], [0.001, 1], CL); d.position.set(x, me ? one * 1.35 : Math.sin(r * 1.6 - n * 0.06) * 0.07, z); d.scale.setScalar(s * (me ? 1 + one * 1.9 : 1)); d.updateMatrix(); mesh.setMatrixAt(i, d.matrix);
    c.set('#a9c2b4').lerp(new THREE.Color('#33564a'), one * 0.8); if (me) c.set('#a9c2b4').lerp(new THREE.Color('#ffe2a6'), one); mesh.setColorAt(i, c);
  }
  mesh.instanceMatrix.needsUpdate = true; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  return <><primitive object={mesh} />{one > 0.02 ? <mesh position={[5.5 * 0.235, one * 0.67, 1.5 * 0.235]}><cylinderGeometry args={[0.008, 0.008, one * 1.3, 8]} /><meshBasicMaterial color={GOLD} /></mesh> : null}</>;
};
const DotsScene: React.FC<P> = ({s, L}) => {
  const n = useCurrentFrame(); const at = arr(s.at).map(L); const one = interpolate(n, [at[2] - 8, at[2] + 24], [0, 1], OUT);
  const v = Math.round(interpolate(n, [at[0] - 12, at[0] + 24], [0, 2000], {...CL, easing: Easing.out(Easing.cubic)})).toLocaleString('id-ID');
  const show = (a: number, b: number) => interpolate(n, [a, a + 1, b - 8, b], [1, 1, 1, 0], CL);
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 66% 50%, #17362c, #08130f 72%)'}}>
      <ThreeCanvas width={1920} height={1080} camera={{position: [0, 0, 11], fov: 34}}><fog attach="fog" args={['#0a1813', 9, 17]} /><group position={[2.6, -0.9, 0]} rotation={[0.52, -0.42 + n * 0.0011, 0]}><Dots n={n} one={one} /></group></ThreeCanvas>
      <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(8,19,15,.94), rgba(8,19,15,.6) 34%, transparent 56%)'}} /><Foot />
      <div style={{position: 'absolute', left: 120, top: 330, ...bigText, opacity: show(at[0], at[1])}}><Rise at={at[0] - 12}><div style={{fontSize: 230, lineHeight: 1.05, fontVariantNumeric: 'tabular-nums'}}><span style={{color: GOLD, fontSize: 150}}>± </span>{v}</div></Rise><Rise at={at[0] + 18}><div style={{fontSize: 66, lineHeight: 1.2, color: GOLD}}>travel umroh berizin</div></Rise></div>
      <div style={{position: 'absolute', left: 120, top: 360, ...bigText, opacity: show(at[1], at[2] - 4)}}>{['Tanpa catatan', 'negatif'].map((q, i) => <Rise key={q} at={at[1] + i * 14}><div style={{fontSize: 118, lineHeight: 1.1, color: i ? GOLD : IVORY}}>{q}</div></Rise>)}</div>
      <div style={{position: 'absolute', left: 120, top: 340, ...bigText}}><Rise at={at[2]}><div style={{fontSize: 168, lineHeight: 1.08, color: GOLD}}>Rehlata</div></Rise><Rise at={at[2] + 16}><div style={{fontSize: 72, lineHeight: 1.2}}>termasuk di dalamnya</div></Rise></div>
    </AbsoluteFill>
  );
};

/* ---------- Subtitle ---------- */
type W = {text: string; start: number; end: number; key: boolean};
const chunkUp = (ws: W[]) => {
  const out: W[][] = [];
  ws.forEach((w, i) => {
    const c = out[out.length - 1]; const p = ws[i - 1]; const len = c?.reduce((a, q) => a + q.text.length + 1, 0) ?? 0;
    const dot = p && /[.,?]$/.test(p.text) && !/^(Dr|KH)\.$/.test(p.text);
    if (!c || c.length >= 8 || len + w.text.length > 44 || (dot && (c.length > 2 || /[.?]$/.test(p.text))) || w.start - p.end > 0.55) out.push([w]); else c.push(w);
  });
  // jangan biarkan satu kata berdiri sendiri
  for (let i = 1; i < out.length; i++) {
    const a = out[i - 1], b = out[i];
    if (b.length > 1 || b[0].start - a[a.length - 1].end > 0.55 || /[.?]$/.test(a[a.length - 1].text)) continue;
    if (a.length > 4) b.unshift(...a.splice(-2)); else {a.push(...b); out.splice(i--, 1);}
  }
  return out;
};
const CH: Record<number, W[][]> = {2: chunkUp(w2), 3: chunkUp(w3), 4: chunkUp(w4)};
const Subs: React.FC<{v: number}> = ({v}) => {
  const t = useCurrentFrame() / 30; const cs = CH[v];
  const i = cs.findIndex((c, k) => t >= c[0].start - 0.08 && t < Math.min(c[c.length - 1].end + 0.45, (cs[k + 1]?.[0].start ?? 999) - 0.08));
  if (i < 0) return null;
  return <div style={{position: 'absolute', bottom: 74, width: '100%', textAlign: 'center', fontFamily: SANS, fontWeight: 600, fontSize: 36, textShadow: '0 1px 3px rgba(0,0,0,.9), 0 0 18px rgba(0,0,0,.65)'}}>{cs[i].map((w, k) => <span key={k} style={{margin: '0 5px', color: w.key ? GOLD : IVORY, opacity: interpolate(t, [w.start - 0.05, w.start + 0.13], [0.28, 1], CL)}}>{w.text}</span>)}</div>;
};

/* ---------- Rangkai ---------- */
const K: Record<string, React.FC<P>> = {face: FaceScene, behind: BehindScene, clip: ClipScene, photo: PhotoScene, who: WhoScene, ridge: RidgeScene, date: DateScene, map: MapScene, letter: LetterScene, graph: GraphScene, num: NumScene, volcano: VolcanoScene, board: BoardScene, span: SpanScene, cal: CalScene, dots: DotsScene};
const all = data as unknown as Record<string, {end: number; s: Scene[]}>;
export const durasi = (v: number) => f(all[v].end);
const Fade: React.FC<{on: boolean; children: React.ReactNode}> = ({on, children}) => <AbsoluteFill style={{opacity: on ? interpolate(useCurrentFrame(), [0, X], [0, 1], CL) : 1}}>{children}</AbsoluteFill>;
export const Perjalanan: React.FC<{v: number}> = ({v}) => {
  const n = useCurrentFrame(); const {s, end} = all[v]; const D = f(end);
  return (
    <AbsoluteFill style={{background: DEEP}}>
      {s.map((q, i) => {
        const cut = i === 0 || (q.k === 'face' && s[i - 1].k === 'face'); const start = cut ? f(q.t) : f(q.t) - X; const stop = i + 1 < s.length ? f(s[i + 1].t) : D; const Cc = K[q.k];
        return <Sequence key={i} from={start} durationInFrames={stop - start}><Fade on={!cut}><Cc s={q} v={v} L={(sec) => f(sec) - start} start={start} len={stop - start} /></Fade></Sequence>;
      })}
      <Subs v={v} />
      <AbsoluteFill style={{background: '#000', opacity: interpolate(n, [0, 6, D - 12, D - 1], [v === 2 ? 0 : 1, 0, 0, v === 2 ? 0 : 1], CL)}} />
    </AbsoluteFill>
  );
};
