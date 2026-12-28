// Versi elegan 16:9: Inter rapat, aksen emas, gerak lambat, tanpa efek kartun.
import React, {useMemo} from 'react';
import {AbsoluteFill, Easing, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame, random} from 'remotion';
import {loadFont} from '@remotion/fonts';
import {ThreeCanvas} from '@remotion/three';
import {RoundedBox} from '@react-three/drei';
import * as THREE from 'three';
import words from './words1.json';

[500, 600].forEach((w) => {
  loadFont({family: 'Montserrat', url: staticFile(`v1/font/Montserrat-${w}.ttf`), weight: String(w)});
  loadFont({family: 'Inter', url: staticFile(`v1/font/Inter-${w}.ttf`), weight: String(w)});
});

const IVORY = '#F6F1E6';
const GOLD = '#DDBf83';
const SANS = 'Montserrat, sans-serif';
const TITLE = 'Inter, sans-serif';
const TIGHT = '-0.06em';
const f = (s: number) => Math.round(s * 30);
const CL = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const OUT = {...CL, easing: Easing.bezier(0.16, 1, 0.3, 1)};
const T = {b: 2.07, c: 4.37, d: 6.47, e: 8.24, end: 10.87, total: 12.3};
const X = 7; // lama dissolve (frame)

/* teks naik halus dari balik garis */
const Rise: React.FC<{at: number; dur?: number; style?: React.CSSProperties; children: React.ReactNode}> = ({at, dur = 22, style, children}) => {
  const p = interpolate(useCurrentFrame(), [at, at + dur], [0, 1], OUT);
  return (
    <div style={{overflow: 'hidden', padding: '0.06em 0.05em 0.2em', margin: '-0.06em -0.05em -0.2em', ...style}}>
      <div style={{transform: `translateY(${(1 - p) * 105}%)`, opacity: p}}>{children}</div>
    </div>
  );
};
const Rule: React.FC<{at: number; w: number; style?: React.CSSProperties}> = ({at, w, style}) => (
  <div style={{height: 2, background: GOLD, width: interpolate(useCurrentFrame(), [at, at + 26], [0, w], OUT), ...style}} />
);
const Grade: React.FC = () => (
  <AbsoluteFill style={{background: 'radial-gradient(ellipse at 52% 45%, transparent 45%, rgba(4,10,8,.5) 100%), linear-gradient(0deg, rgba(4,10,8,.6), transparent 30%)'}} />
);

/* ---------- Subtitle ---------- */
type W = {text: string; start: number; end: number; key: boolean};
const chunks: W[][] = [];
(words as W[]).forEach((w, i, all) => {
  const last = chunks[chunks.length - 1];
  const p = all[i - 1];
  if (!last || last.length >= 7 || /[.,?]$/.test(p.text) || w.start - p.end > 0.25) chunks.push([w]);
  else last.push(w);
});
const Subs: React.FC = () => {
  const t = useCurrentFrame() / 30;
  const i = chunks.findIndex((c, k) => t >= c[0].start - 0.08 && t < Math.min(c[c.length - 1].end + 0.3, (chunks[k + 1]?.[0].start ?? 99) - 0.08));
  if (i < 0 || t > 10.88) return null;
  return (
    <div style={{position: 'absolute', bottom: 74, width: '100%', textAlign: 'center', fontFamily: SANS, fontWeight: 600, fontSize: 36, color: IVORY, textShadow: '0 1px 3px rgba(0,0,0,.9), 0 0 18px rgba(0,0,0,.65)'}}>
      {chunks[i].map((w, k) => (
        <span key={k} style={{margin: '0 5px', color: w.key ? GOLD : IVORY, opacity: interpolate(t, [w.start - 0.05, w.start + 0.13], [0.28, 1], CL)}}>{w.text}</span>
      ))}
    </div>
  );
};

/* ---------- Pembicara ---------- */
const Face: React.FC<{from: number; zoom: (n: number) => number; seg?: string; segStart?: number; segCount?: number; shade: React.CSSProperties['background']; dim?: (n: number) => number; children?: React.ReactNode}> = ({from, zoom, seg, segStart = 0, segCount = 0, shade, dim, children}) => {
  const n = useCurrentFrame();
  const k = Math.max(0, Math.min(segCount - 1, n + from - segStart));
  const st: React.CSSProperties = {position: 'absolute', width: 1920, height: 1080, transform: `scale(${zoom(n)})`, transformOrigin: '53.5% 42%'};
  return (
    <AbsoluteFill style={{background: '#0a100d', overflow: 'hidden'}}>
      <OffthreadVideo muted src={staticFile('v1/w/face.mp4')} trimBefore={from} style={st} />
      <AbsoluteFill style={{background: shade, opacity: dim ? dim(n) : 1}} />
      {seg ? <>{children}<div style={st}><Img src={staticFile(`v1/w/${seg}${String(k).padStart(3, '0')}.webp`)} style={{position: 'absolute', left: 728, top: 0, width: 608, height: 1080}} /></div><Grade /></> : <><Grade />{children}</>}
    </AbsoluteFill>
  );
};

/* A: 2026 di belakang pembicara */
const SceneA: React.FC = () => {
  return (
    <Face from={0} seg="a" segCount={64} zoom={(k) => 1 + k * 0.0007} shade="linear-gradient(180deg, rgba(8,20,16,.86), rgba(8,20,16,.62) 60%, rgba(8,20,16,.3))" dim={(k) => interpolate(k, [0, 24], [0.35, 1], CL)}>
      <div style={{position: 'absolute', top: 52, left: 70, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        <Rise at={0}><div style={{fontFamily: TITLE, fontWeight: 600, fontSize: 62, lineHeight: 1.1, color: GOLD, letterSpacing: '-0.045em'}}>Travel Umroh</div></Rise>
      </div>
      <div style={{position: 'absolute', top: 118, left: 55, width: '100%', display: 'flex', justifyContent: 'center', gap: 0, fontFamily: TITLE, letterSpacing: TIGHT, fontWeight: 600, fontSize: 560, lineHeight: 1, color: IVORY, fontVariantNumeric: 'lining-nums'}}>
        {['20', '26'].map((d, i) => <Rise key={d} at={f(0.98) + i * 5} dur={28}>{d}</Rise>)}
      </div>
    </Face>
  );
};

/* B: 3D — bentang garis yang bergejolak */
const SceneB: React.FC = () => {
  const n = useCurrentFrame();
  const t = n / 30;
  const h = (x: number, z: number) => {
    const swell = 0.35 + 0.95 * Math.exp(-((x - 2.2) ** 2) / 16);
    return swell * (Math.sin(x * 0.9 + z * 0.55 + t * 1.5) * 0.62 + Math.sin(x * 2.1 - z * 0.8 + t * 2.1) * 0.3 + Math.sin(x * 4.3 + z * 1.7) * 0.1);
  };
  const strip = (z: number, w: number) => {
    const N = 220; const pos = new Float32Array(N * 6); const idx: number[] = [];
    for (let i = 0; i < N; i++) {
      const x = -13 + (i / (N - 1)) * 26; const y = h(x, z);
      pos.set([x, y + w, z, x, y - w, z], i * 6);
      if (i < N - 1) {const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);}
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx); return g;
  };
  const px = -3 + t * 3.6; const pz = 1.2;
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 62% 48%, #17362c, #08130f 72%)'}}>
      <ThreeCanvas width={1920} height={1080} camera={{position: [0, 3.1, 9.5], fov: 38, rotation: [-0.27, 0, 0]}}>
        <fog attach="fog" args={['#0a1813', 8, 21]} />
        <group rotation={[0, -0.14 + t * 0.05, 0]} position={[0, -0.75, 0]}>
          {Array.from({length: 38}, (_, i) => {
            const z = 4 - i * 0.42;
            return <mesh key={i} geometry={strip(z, 0.011)}><meshBasicMaterial color="#9fb8aa" transparent opacity={0.62} side={THREE.DoubleSide} /></mesh>;
          })}
          <mesh geometry={strip(pz, 0.028)}><meshBasicMaterial color={GOLD} side={THREE.DoubleSide} /></mesh>
          <mesh position={[px, h(px, pz), pz + 0.02]}><sphereGeometry args={[0.095, 32, 32]} /><meshBasicMaterial color="#fff3d6" /></mesh>
          <mesh position={[px, h(px, pz), pz]}><sphereGeometry args={[0.24, 32, 32]} /><meshBasicMaterial color={GOLD} transparent opacity={0.22} /></mesh>
        </group>
      </ThreeCanvas>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(8,19,15,.75), transparent 48%, rgba(8,19,15,.55))'}} />
      <div style={{position: 'absolute', left: 150, top: 150}}>
        <Rise at={f(2.6 - T.b)} dur={26}><div style={{fontFamily: TITLE, letterSpacing: TIGHT, fontWeight: 600, fontSize: 178, lineHeight: 1.05, color: IVORY}}>Dinamika</div></Rise>
        <Rule at={f(3.2 - T.b)} w={440} style={{margin: '26px 0 22px 10px'}} />
        <Rise at={f(3.35 - T.b)} dur={22}><div style={{fontFamily: TITLE, letterSpacing: TIGHT, fontWeight: 500, fontSize: 60, lineHeight: 1.1, color: GOLD, paddingLeft: 8}}>yang tidak biasa</div></Rise>
      </div>
    </AbsoluteFill>
  );
};

/* C: dar, der, dor — tenang dan tegas */
const SceneC: React.FC = () => {
  const hits = [5.46, 5.65, 5.82].map((s) => f(s - T.c) + X);
  const n = useCurrentFrame();
  return (
    <Face from={f(T.c) - X} zoom={(k) => 1.05 + k * 0.0005 + hits.reduce((a, h) => a + interpolate(k, [h, h + 9], [0, 0.028], OUT), 0)} shade="linear-gradient(90deg, rgba(7,17,13,.88), rgba(7,17,13,.62) 32%, transparent 56%)" dim={(k) => interpolate(k, [hits[0] - 14, hits[0]], [0.25, 1], CL)}>
      <div style={{position: 'absolute', left: 150, top: 215, fontFamily: TITLE, letterSpacing: TIGHT, fontWeight: 600, fontSize: 172, lineHeight: 1.06}}>
        {['Dar.', 'Der.', 'Dor.'].map((w, i) => <Rise key={w} at={hits[i] - 1} dur={12}><div style={{color: i === 2 ? GOLD : IVORY}}>{w}</div></Rise>)}
      </div>
      <Rule at={hits[0]} w={2} style={{position: 'absolute', left: 116, top: 240, height: interpolate(n, [hits[0], hits[0] + 24], [0, 560], OUT)}} />
    </Face>
  );
};

/* D: 3D — ponsel */
const makeScreen = () => {
  const c = document.createElement('canvas'); c.width = 900; c.height = 1880;
  const g = c.getContext('2d')!;
  const rr = (x: number, y: number, w: number, h: number, r: number, col: string | CanvasGradient) => {g.fillStyle = col; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill();};
  g.letterSpacing = '-4px';
  g.fillStyle = '#0f1614'; g.fillRect(0, 0, 900, 1880);
  rr(320, 36, 260, 62, 31, '#000');
  g.fillStyle = IVORY; g.font = '600 54px Inter'; g.fillText('Linimasa', 64, 214);
  g.fillStyle = 'rgba(246,241,230,.12)'; g.fillRect(0, 258, 900, 2);
  const post = (y: number, lines: number[], gold: boolean) => {
    g.fillStyle = gold ? GOLD : '#4d6a5d'; g.beginPath(); g.arc(112, y + 52, 46, 0, 7); g.fill();
    rr(186, y + 18, 250, 24, 12, 'rgba(246,241,230,.75)'); rr(186, y + 62, 150, 16, 8, 'rgba(246,241,230,.28)');
    lines.forEach((w, i) => rr(64, y + 138 + i * 48, w, 22, 11, 'rgba(246,241,230,.42)'));
  };
  post(300, [760, 620], true);
  const gr = g.createLinearGradient(0, 560, 900, 1040); gr.addColorStop(0, '#1d4738'); gr.addColorStop(1, '#0d241c');
  rr(64, 560, 772, 470, 26, gr);
  g.textAlign = 'center'; g.fillStyle = IVORY; g.font = '600 92px Inter'; g.fillText('Travel Umroh', 450, 790);
  g.fillStyle = GOLD; g.font = '600 92px Inter'; g.fillText('2026', 450, 900); g.textAlign = 'left';
  [64, 214, 364].forEach((x) => rr(x, 1066, 120, 16, 8, 'rgba(246,241,230,.3)'));
  g.fillStyle = 'rgba(246,241,230,.12)'; g.fillRect(0, 1130, 900, 2);
  post(1170, [740, 780, 420], false);
  g.fillRect(0, 1500, 900, 2);
  post(1540, [700, 540], true);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};
const SceneD: React.FC = () => {
  const n = useCurrentFrame();
  const tex = useMemo(makeScreen, []);
  const p = interpolate(n, [0, 40], [0, 1], OUT);
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 74% 50%, #1b3d32, #08130f 68%)'}}>
      <ThreeCanvas width={1920} height={1080} camera={{position: [0, 0, 10], fov: 34}}>
        <ambientLight intensity={0.7} />
        <directionalLight position={[5, 5, 6]} intensity={2.2} color="#fff2d8" />
        <pointLight position={[0.5, 2.5, -1.5]} intensity={70} color={GOLD} />
        <pointLight position={[6, -2, 2]} intensity={30} color="#bfe0d0" />
        <group position={[2.95, -0.25 - (1 - p) * 1.1, 0.6 + n * 0.006]} rotation={[-0.1, -0.62 + p * 0.2 + n * 0.0022, 0.05]}>
          <RoundedBox args={[2.62, 5.4, 0.2]} radius={0.095} smoothness={8}><meshStandardMaterial color="#8d8168" metalness={0.85} roughness={0.3} /></RoundedBox>
          <mesh position={[0, 0, 0.102]}><planeGeometry args={[2.53, 5.31]} /><meshBasicMaterial color="#030504" /></mesh>
          <mesh position={[0, 0, 0.105]}><planeGeometry args={[2.42, 5.06]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
        </group>
        {Array.from({length: 34}, (_, i) => (
          <mesh key={i} position={[(random(`a${i}`) - 0.5) * 12, (random(`b${i}`) - 0.5) * 6 + n * 0.003, -3 + random(`c${i}`) * 4]}>
            <sphereGeometry args={[0.012 + random(`d${i}`) * 0.018, 10, 10]} /><meshBasicMaterial color={GOLD} transparent opacity={0.55} />
          </mesh>
        ))}
      </ThreeCanvas>
      <div style={{position: 'absolute', left: 150, top: 330}}>
        <Rise at={f(6.68 - T.d) + X} dur={24}><div style={{fontFamily: TITLE, letterSpacing: TIGHT, fontWeight: 600, fontSize: 144, lineHeight: 1.03, color: IVORY}}>Di media<br />sosial</div></Rise>
        <Rule at={f(7.1 - T.d) + X} w={360} style={{margin: '30px 0 0 8px'}} />
      </div>
      <AbsoluteFill style={{background: 'linear-gradient(0deg, rgba(8,19,15,.85), transparent 26%)'}} />
    </AbsoluteFill>
  );
};

/* E: rombongan */
const SceneE: React.FC = () => {
  const n = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <OffthreadVideo muted src={staticFile('v1/w/b4301.mp4')} trimBefore={6} style={{width: 1920, height: 1080, transform: `scale(${1.02 + n * 0.0007})`}} />
      <Grade />
    </AbsoluteFill>
  );
};

/* F: Masih kuatkah? */
const SceneF: React.FC = () => (
  <Face from={f(T.end) - X} seg="f" segCount={45} segStart={324} zoom={(k) => 1.06 + k * 0.0011} shade="linear-gradient(90deg, rgba(7,17,13,.94), rgba(7,17,13,.8) 45%, rgba(7,17,13,.62))" dim={(k) => interpolate(k, [0, 22], [0.4, 1], CL)}>
    <div style={{position: 'absolute', left: 130, top: 300, fontFamily: TITLE, letterSpacing: TIGHT, fontWeight: 600, lineHeight: 1}}>
      <Rise at={f(10.96 - T.end) + X} dur={18}><div style={{fontSize: 140, letterSpacing: TIGHT, color: IVORY}}>Masih</div></Rise>
      <Rise at={f(11.4 - T.end) + X} dur={18}><div style={{fontSize: 140, letterSpacing: TIGHT, color: GOLD}}>kuatkah?</div></Rise>
      <Rule at={f(11.6 - T.end) + X} w={300} style={{margin: '26px 0 0 8px'}} />
    </div>
  </Face>
);

const Fade: React.FC<{on: boolean; children: React.ReactNode}> = ({on, children}) => (
  <AbsoluteFill style={{opacity: on ? interpolate(useCurrentFrame(), [0, X], [0, 1], CL) : 1}}>{children}</AbsoluteFill>
);
export const Video1Wide: React.FC = () => {
  const S = [[0, T.b, SceneA], [T.b, T.c, SceneB], [T.c, T.d, SceneC], [T.d, T.e, SceneD], [T.e, T.end, SceneE], [T.end, T.total, SceneF]] as const;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {S.map(([a, b, C], i) => {
        const s = i ? f(a) - X : 0;
        return <Sequence key={i} from={s} durationInFrames={f(b) - s}><Fade on={i > 0}><C /></Fade></Sequence>;
      })}
      <Subs />
    </AbsoluteFill>
  );
};
