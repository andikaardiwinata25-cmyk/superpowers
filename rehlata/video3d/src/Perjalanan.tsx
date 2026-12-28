// Perjalanan Rehlata 2026, video 2-4. Susunan adegan ada di scenes.json (waktu dalam detik).
import React, {useEffect, useMemo, useState} from 'react';
import {AbsoluteFill, cancelRender, continueRender, delayRender, Easing, Img, interpolate, interpolateColors, OffthreadVideo, random, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {loadFont} from '@remotion/fonts';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {Asap, CamSync, Gunung, Kawasan, LatarMedan, ll, Pt, Rute, useAset} from './Medan';
import {Kalender} from './Kalender';
import {Dunia} from './dunia';
import {Uang} from './Uang';
import {ANGKA, JUDUL, KECIL, PETA, RAPAT, RAPAT_KECIL, SAMPING, TAHUN} from './huruf';
import data from './scenes.json';
import w2 from './words2.json';
import w3 from './words3.json';
import w4 from './words4.json';

[500, 600].forEach((w) => ['Inter', 'Montserrat'].forEach((n) => loadFont({family: n, url: staticFile(`v1/font/${n}-${w}.ttf`), weight: String(w)})));

const IVORY = '#F6F1E6', GOLD = '#DDBF83', COPPER = '#C9765A', DEEP = '#08130f';
const TITLE = 'Inter, sans-serif', SANS = 'Montserrat, sans-serif', TIGHT = RAPAT;
const f = (s: number) => Math.round(s * 30);
const CL = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const OUT = {...CL, easing: Easing.bezier(0.16, 1, 0.3, 1)};
const X = 7;
const A = (n: string) => staticFile(`v1/w/${n}`);

type Scene = {penuh?: boolean; t: number; k: string; z?: number; x?: string[]; at?: number[] | number; src?: string | string[]; trim?: number; pan?: number; pos?: string[]; role?: string; label?: string; n?: string | string[]; m?: string; tag?: [string, number][]; sub?: string; subAt?: number; head?: string; title?: string; rows?: string[]; from?: string; to?: string; ok?: boolean; geser?: number[]; y?: number; dok?: Dok};
// L(detik absolut) -> frame lokal adegan
type P = {s: Scene; v: number; L: (sec: number) => number; start: number; len: number};
const arr = (a: Scene['at']) => (Array.isArray(a) ? a : [a ?? 0]);

/* ---------- Dasar ---------- */
const Rise: React.FC<{at: number; dur?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({at, dur = 22, children, style}) => {
  const p = interpolate(useCurrentFrame(), [at, at + dur], [0, 1], OUT);
  // clipPath diberi ruang supaya kaki huruf (g, y, p) tidak terpotong walau baris rapat
  return <div style={{clipPath: 'inset(-14px -60px -34px -60px)', ...style}}><div style={{transform: `translateY(${(1 - p) * 118}%)`, opacity: Math.min(1, p * 1.6)}}>{children}</div></div>;
};
const Grade: React.FC = () => <AbsoluteFill style={{background: 'radial-gradient(ellipse at 52% 45%, transparent 45%, rgba(4,10,8,.5) 100%), linear-gradient(0deg, rgba(4,10,8,.6), transparent 30%)'}} />;
const Foot: React.FC = () => <AbsoluteFill style={{background: 'linear-gradient(0deg, rgba(8,19,15,.9), transparent 26%)'}} />;
const BAWAH = 712; // letak judul saat isi adegan ada di separuh atas
const bigText: React.CSSProperties = {fontFamily: TITLE, letterSpacing: TIGHT, fontWeight: 600, color: IVORY, whiteSpace: 'nowrap'};

/* judul di kiri, khusus saat orang bicara: baris terakhir emas */
const HeadKiri: React.FC<{p: P; top?: number; left?: number; accent?: string}> = ({p: {s, L}, top, left = 120, accent = GOLD}) => {
  const x = s.x ?? []; const at = arr(s.at); const size = SAMPING;
  return (
    <div style={{position: 'absolute', left, ...(top === undefined ? {top: 0, height: 1000, display: 'flex', flexDirection: 'column', justifyContent: 'center'} : {top})}}>
      {x.map((q, i) => q === '@egyptair' ? <Rise key={i} at={L(at[i] ?? at[0])}><Img src={A('egyptair.png')} style={{width: 620, display: 'block', margin: i ? '30px 0 10px' : '0 0 26px'}} /></Rise> : <Rise key={i} at={L(at[i] ?? at[0])}><div style={{...bigText, fontSize: size, lineHeight: 0.93, color: x.length > 1 && i === x.length - 1 ? accent : x.length === 1 && accent !== GOLD ? accent : IVORY}}>{q}</div></Rise>)}
      {s.sub ? <Rise at={L(s.subAt ?? at[0] + 0.3)} style={{marginTop: 20}}><div style={{...bigText, fontWeight: 500, letterSpacing: RAPAT_KECIL, fontSize: KECIL, lineHeight: 1, paddingLeft: 4, whiteSpace: 'normal', maxWidth: 720}}>{s.sub}</div></Rise> : null}
    </div>
  );
};

/* judul di tengah (semua adegan selain orang bicara): baris terakhir emas */
const Head: React.FC<{p: P; y?: number; accent?: string}> = ({p: {s, L}, y = 520, accent = GOLD}) => {
  const x = s.x ?? []; const at = arr(s.at); const size = JUDUL;
  return (
    <div style={{position: 'absolute', left: 0, width: '100%', top: (s.y ?? y) - 400, height: 800, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center'}}>
      {x.map((q, i) => q === '@egyptair' ? <Rise key={i} at={L(at[i] ?? at[0])}><Img src={A('egyptair.png')} style={{width: 760, display: 'block', margin: i ? '34px 0 10px' : '0 0 30px'}} /></Rise> : <Rise key={i} at={L(at[i] ?? at[0])}><div style={{...bigText, fontSize: size, lineHeight: 0.93, textShadow: '0 4px 40px rgba(0,0,0,.45)', color: x.length > 1 && i === x.length - 1 ? accent : x.length === 1 && accent !== GOLD ? accent : IVORY}}>{q}</div></Rise>)}
      {s.sub ? <Rise at={L(s.subAt ?? at[0] + 0.3)} style={{marginTop: 22}}><div style={{...bigText, fontWeight: 500, letterSpacing: RAPAT_KECIL, fontSize: KECIL, lineHeight: 1, textShadow: '0 2px 20px rgba(0,0,0,.6)'}}>{s.sub}</div></Rise> : null}
    </div>
  );
};
// peredup di belakang judul tengah
const Redup: React.FC<{a: number; o?: number}> = ({a, o = 0.72}) => <AbsoluteFill style={{background: `radial-gradient(ellipse 60% 52% at 50% 49%, rgba(6,16,12,${o}), rgba(6,16,12,${o * 0.62}) 55%, transparent 100%)`, opacity: interpolate(useCurrentFrame(), [a - 12, a + 8], [0, 1], CL)}} />;
// lantai gelap: isi adegan di separuh atas, judul di bawahnya tetap di tengah
const Lantai: React.FC<{o?: number; from?: number}> = ({o = 0.95, from = 34}) => <AbsoluteFill style={{background: `linear-gradient(180deg, transparent ${from}%, rgba(6,16,12,${o * 0.82}) ${from + 14}%, rgba(6,16,12,${o}) ${from + 26}%)`}} />;

/* ---------- Pembicara ---------- */
const FaceScene: React.FC<P> = (p) => {
  const {s, v, start, L} = p; const n = useCurrentFrame(); const z = (s.z ?? 1) + n * 0.00035;
  const t0 = s.x ? L(arr(s.at)[0]) : 0;
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <OffthreadVideo muted src={A(`face${v}.mp4`)} trimBefore={start} style={{width: 1920, height: 1080, transform: `scale(${z})`, transformOrigin: '53% 40%'}} />
      {s.x ? <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(7,17,13,.92), rgba(7,17,13,.68) 32%, transparent 58%)', opacity: interpolate(n, [t0 - 14, t0 + 4], [0, 1], CL)}} /> : null}
      <Grade />
      {s.x ? <HeadKiri p={p} /> : null}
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
      <div style={{position: 'absolute', top: 40, left: 50, width: '100%', display: 'flex', justifyContent: 'center'}}><Rise at={at - 14}><div style={{...bigText, fontWeight: 500, fontSize: KECIL, letterSpacing: RAPAT_KECIL, color: GOLD, lineHeight: 0.94}}>{s.label}</div></Rise></div>
      <div style={{position: 'absolute', top: 92, left: 40, width: '100%', display: 'flex', justifyContent: 'center', ...bigText, fontSize: TAHUN, lineHeight: 1}}>
        {(s.n as string[]).map((d, i) => <Rise key={i} at={at + i * 5} dur={28}>{d}</Rise>)}
      </div>
      <div style={st}><Img src={A(`s${v}_${String(start + n).padStart(5, '0')}.webp`)} style={{position: 'absolute', left: 640, top: 0, width: 720, height: 1080}} /></div>
      <Grade />
    </AbsoluteFill>
  );
};

/* ---------- B-roll ---------- */
const Lower: React.FC<{p: P}> = ({p}) => p.s.x ? <><Redup a={p.L(arr(p.s.at)[0])} o={0.66} /><Head p={p} /></> : null;
const ClipScene: React.FC<P> = (p) => (
  <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
    <OffthreadVideo muted src={A(p.s.src as string)} trimBefore={f(p.s.trim ?? 0)} style={{width: 1920, height: 1080, transform: `scale(${1.02 + useCurrentFrame() * 0.0005})`}} />
    <Grade /><AbsoluteFill style={{background: 'linear-gradient(0deg, rgba(4,10,8,.86), rgba(4,10,8,.5) 14%, transparent 34%)'}} /><Lower p={p} />
  </AbsoluteFill>
);
const PhotoScene: React.FC<P> = (p) => {
  const n = useCurrentFrame(); const d = p.s.pan ?? 1;
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <Img src={A(p.s.src as string)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: p.s.pos?.[0] ?? '50% 55%', filter: 'saturate(.9)', transform: `scale(${1.07 + n * 0.0006}) translateX(${d * (22 - n * 0.42)}px)`}} />
      <Grade /><AbsoluteFill style={{background: 'linear-gradient(0deg, rgba(4,10,8,.82), rgba(4,10,8,.42) 14%, transparent 32%)'}} /><Lower p={p} />
    </AbsoluteFill>
  );
};

/* ---------- Kartu tokoh ---------- */
const WhoScene: React.FC<P> = ({s, L, len}) => {
  const n = useCurrentFrame(); const at = arr(s.at); const src = s.src as string[]; const x = s.x!;
  const half = src.length > 1 ? Math.round(len * 0.52) : len + 9;
  const media = (i: number, from: number, latar: boolean) => {
    const st: React.CSSProperties = {width: '100%', height: '100%', objectFit: 'cover', objectPosition: s.pos?.[i], filter: latar ? 'blur(38px) brightness(.42) saturate(.8)' : 'saturate(.92)', transform: `scale(${(latar ? 1.2 : 1.03) + (n - from) * 0.0007})`};
    return src[i].endsWith('.mp4') ? <Sequence from={from} layout="none"><OffthreadVideo muted src={A(src[i])} style={st} /></Sequence> : <Img src={A(src[i])} style={st} />;
  };
  const tepi = 'linear-gradient(90deg, transparent, #000 15%, #000 85%, transparent)';
  const lapis = (i: number, from: number) => <div style={{position: 'absolute', inset: 0, opacity: from ? interpolate(n, [from, from + X], [0, 1], CL) : 1}}>{s.penuh ? media(i, from, false) : <>{media(i, from, true)}<div style={{position: 'absolute', left: 410, top: 0, width: 1100, height: 1080, overflow: 'hidden', maskImage: tepi, WebkitMaskImage: tepi}}>{media(i, from, false)}</div></>}</div>;
  return (
    <AbsoluteFill style={{background: '#08130f', overflow: 'hidden'}}>
      {lapis(0, 0)}{src.length > 1 ? lapis(1, half) : null}
      <AbsoluteFill style={{background: 'linear-gradient(180deg, transparent 38%, rgba(6,16,12,.74) 62%, rgba(6,16,12,.95) 88%)'}} />
      <div style={{position: 'absolute', left: 0, width: '100%', bottom: 158, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center'}}>
        <Rise at={L(s.subAt ?? at[0]) - 6}><div style={{...bigText, fontWeight: 500, letterSpacing: RAPAT_KECIL, fontSize: KECIL, color: GOLD, lineHeight: 1.05}}>{s.role}</div></Rise>
        <div style={{height: 10}} />
        {x.map((q, i) => <Rise key={i} at={L(at[i])}><div style={{...bigText, fontSize: JUDUL, lineHeight: 0.93, color: s.subAt && i ? GOLD : IVORY, textShadow: '0 4px 40px rgba(0,0,0,.5)'}}>{q}</div></Rise>)}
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
  return <AbsoluteFill style={{background: BG}}><Ridge h={h} gold={1.2} rot={-0.14 + t * 0.05} /><Redup a={p.L(arr(p.s.at)[0])} o={0.8} /><Foot /><Head p={p} /></AbsoluteFill>;
};

/* ---------- Latar medan gelap ---------- */
const Latar: React.FC<{pilih: number}> = ({pilih}) => <LatarMedan pilih={pilih}>{(el, z) => <ThreeCanvas width={1920} height={1080} camera={{position: [0, 0, z], fov: 40}}>{el}</ThreeCanvas>}</LatarMedan>;

/* ---------- Logo maskapai ---------- */
const LEMBUT = Easing.bezier(0.16, 0.84, 0.26, 1);
const Kartu: React.FC<{src: string; at: number; w: number; h: number; isi?: number; i?: number; kilau?: boolean}> = ({src, at, w, h, isi = 0.72, i = 0, kilau}) => {
  const n = useCurrentFrame(); const q = interpolate(n, [at, at + 34], [0, 1], {...CL, easing: LEMBUT}); const t = n / 30;
  const y = (1 - q) * 110 + Math.sin(t * 1.5 + i * 0.9) * 5; const ry = (1 - q) * -46 + Math.sin(t * 1.1 + i * 0.8) * 2.2; const rx = (1 - q) * 16 + Math.cos(t * 1.2 + i) * 1.4;
  const k = interpolate(n, [at + 16, at + 52], [-60, 160], {...CL, easing: Easing.inOut(Easing.sin)});
  return (
    <div style={{width: w, height: h, opacity: Math.min(1, q * 1.5), filter: q < 1 ? `blur(${(1 - q) * 9}px)` : undefined, transform: `perspective(1500px) translate3d(0, ${y}px, 0) rotateY(${ry}deg) rotateX(${rx}deg) scale(${0.9 + 0.1 * q})`, borderRadius: w * 0.065, background: 'linear-gradient(165deg, #ffffff, #f4f1ea 70%, #e7e2d6)', boxShadow: '0 34px 70px rgba(0,0,0,.45), 0 6px 16px rgba(0,0,0,.28)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', position: 'relative'}}>
      <Img src={A(src)} style={{width: w * isi, height: h * 0.66, objectFit: 'contain'}} />
      {kilau ? <div style={{position: 'absolute', top: '-30%', bottom: '-30%', left: `${k}%`, width: '34%', transform: 'rotate(16deg)', background: 'linear-gradient(90deg, transparent, rgba(214,178,98,.3), transparent)'}} /> : null}
    </div>
  );
};
const LogoScene: React.FC<P> = ({s, L, len}) => {
  const n = useCurrentFrame(); const at = arr(s.at); const src = s.src as string[]; const z = 1 + 0.025 * (n / len);
  return (
    <AbsoluteFill style={{background: '#0b1a15'}}>
      <Latar pilih={1} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 56%, rgba(26,66,52,.55), rgba(6,16,12,.6) 70%)'}} />
      <AbsoluteFill style={{transform: `scale(${z})`}}>
        <div style={{position: 'absolute', left: 0, width: '100%', top: 214, display: 'flex', justifyContent: 'center', gap: 38, ...bigText, fontSize: JUDUL, lineHeight: 0.93}}>{s.x!.map((q, i) => <Rise key={i} at={L(at[i])}><span style={{color: i ? GOLD : IVORY}}>{q}</span></Rise>)}</div>
        <div style={{position: 'absolute', left: 0, width: '100%', top: 490, display: 'flex', justifyContent: 'center', gap: 30}}>{src.map((q, i) => <Kartu key={q} src={q} at={L(at[2]) + i * 8} w={400} h={260} isi={[0.58, 0.74, 0.84, 0.62][i]} i={i} kilau />)}</div>
      </AbsoluteFill>
      <Foot />
    </AbsoluteFill>
  );
};

/* ---------- Dunia 3D: drone ---------- */
const DuniaScene: React.FC<P> = (p) => {
  const {s, L} = p; const n = useCurrentFrame(); const at = arr(s.at); const buruk = s.ok === false;
  return <AbsoluteFill style={{background: '#0b1512'}}><Dunia m={s.m!} t={(n - L(0)) / 30} />{s.x ? <Redup a={L(at[0])} o={0.4} /> : null}<div style={{position: 'absolute', inset: 0, opacity: s.x ? interpolate(n, [L(at[0]) - 22, L(at[0]) + 10], [0, 1], CL) : 0}}><Lantai o={0.62} from={48} /></div><Foot />{s.x ? <Head p={p} y={BAWAH} accent={buruk ? COPPER : GOLD} /> : null}</AbsoluteFill>;
};

/* ---------- Kartu tanggal ---------- */
const DateScene: React.FC<P> = ({s, L}) => {
  const at = arr(s.at); const x = s.x!;
  return (
    <AbsoluteFill style={{background: BG}}>
      <Latar pilih={x[0].length} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(8,19,15,.55), rgba(8,19,15,.35) 60%, rgba(8,19,15,.75))'}} />
      <div style={{position: 'absolute', top: 0, width: '100%', height: 960, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 40, ...bigText}}>
        {s.n ? <><Rise at={L(at[0])} dur={26}><div style={{letterSpacing: '-0.068em', fontSize: ANGKA, lineHeight: 0.96}}>{s.n}</div></Rise></> : null}
        <div style={{textAlign: s.n ? 'left' : 'center'}}>
          <Rise at={L(at[1])}><div style={{letterSpacing: TIGHT, fontSize: JUDUL, lineHeight: 0.93}}>{x[0]}</div></Rise>
          <Rise at={L(at[2])}><div style={{letterSpacing: TIGHT, fontSize: JUDUL, lineHeight: 0.93, color: GOLD}}>{x[1]}</div></Rise>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------- 3D: peta ---------- */
const C = {Kairo: [31.4, 30.1], Jeddah: [39.2, 21.5], Madinah: [39.6, 24.5], Dubai: [55.4, 25.2], 'Abu Dhabi': [54.6, 24.4], Iran: [54, 32.6], Israel: [34.9, 31.4], Saudi: [45, 23.6], Mesir: [29, 26.9]} as const;
// pandangan kamera [bujur, lintang, jarak, putar] dari -> ke
const PANDANG: Record<string, number[][]> = {closed: [[46, 21, 5.4, 0.1], [44.5, 23.5, 4.3, -0.04]], egypt: [[37, 21, 5.4, 0.16], [39.3, 25.8, 4.5, 0.02]], stop: [[40, 24, 4.9, -0.06], [38.6, 25.4, 4.4, 0.03]], search: [[45, 21, 5.6, -0.12], [46.5, 25, 4.8, 0.03]], transit: [[53, 19.5, 5.2, 0.14], [51.4, 23.6, 4.5, 0]]};
const MapScene: React.FC<P> = (p) => {
  const {s, L, len} = p; const n = useCurrentFrame(); const m = s.m!; const at = arr(s.at); const aset = useAset('medan', ['medan.jpg', 'topeng1.png', 'topeng2.png']);
  const e = Easing.bezier(0.3, 0, 0.25, 1)(Math.min(1, n / Math.max(70, len * 0.8))); const [v0, v1] = PANDANG[m]; const v = v0.map((q, i) => q + (v1[i] - q) * e); const dist = v[2] - n * 0.0014;
  const [cx, cy] = ll(v[0], v[1]);
  const group = new THREE.Matrix4().makeTranslation(0, 0.62, 0).multiply(new THREE.Matrix4().makeRotationX(-0.86)).multiply(new THREE.Matrix4().makeRotationZ(v[3])).multiply(new THREE.Matrix4().makeTranslation(-cx, -cy, 0));
  const camera = new THREE.PerspectiveCamera(40, 1920 / 1080, 0.1, 100); camera.position.set(0, 0, dist); camera.updateMatrixWorld(); camera.updateProjectionMatrix();
  const proj = (c: Pt, z = 0.09) => {const q = new THREE.Vector3(...ll(c[0], c[1]), z).applyMatrix4(group).project(camera); return [(q.x + 1) * 960, (1 - q.y) * 540];};
  const pr = (a: number, d = 34) => interpolate(n, [a, a + d], [0, 1], {...CL, easing: Easing.inOut(Easing.cubic)});
  const pulse = 0.8 + 0.2 * Math.sin(n / 9); const stopT = L(at[at.length - 1]);
  const closed = m === 'closed' ? interpolate(n, [L(at[0]) - 4, L(at[0]) + 14], [0, 1], CL) : 0; const henti = m === 'stop' ? interpolate(n, [stopT - 4, stopT + 20], [0, 1], CL) : 0;
  const w = {iran: m === 'egypt' || m === 'closed' ? pulse : 0, israel: m === 'egypt' || m === 'closed' ? pulse : 0, saudi: closed, mesir: m === 'egypt' ? 0.75 : m === 'stop' ? 0.75 * (1 - henti) : 0, uea: m === 'transit' ? 0.9 : 0, batas: 0.34, terang: 0.86 - 0.28 * henti};
  const Tag: React.FC<{c: Pt; t: string; a?: number; col?: string; dy?: number; dx?: number}> = ({c, t, a = 4, col = IVORY, dy = -26, dx = 0}) => {
    const [x, y] = proj(c); return <div style={{position: 'absolute', left: x + dx, top: y + dy, transform: 'translate(-50%,-50%)', ...bigText, letterSpacing: RAPAT_KECIL, fontSize: PETA, color: col, opacity: interpolate(n, [a, a + 12], [0, 1], CL), textShadow: '0 2px 5px rgba(0,0,0,.75), 0 0 22px rgba(0,0,0,.8)'}}>{t}</div>;
  };
  const from: Pt[] = [[29, 41], [55.4, 25.2], [51.5, 25.3], [70, 19], [68, 30], [33, 12]];
  return (
    <AbsoluteFill style={{background: '#091310'}}>
      <ThreeCanvas width={1920} height={1080} camera={{position: [0, 0, dist], fov: 40}} key={m}>
        <CamSync z={dist} /><ambientLight intensity={1.3} /><directionalLight position={[-4, 5, 6]} intensity={2.4} color="#fff1d6" />
        <group matrixAutoUpdate={false} matrix={group}>
          <Kawasan a={aset} w={w} near={dist + 0.7} far={dist + 4.6} />
          {m === 'closed' ? from.map((a, i) => <Rute key={i} a={a} b={i % 2 ? C.Madinah : C.Jeddah} p={pr(6 + i * 7, 60) * (0.55 + 0.05 * i)} color={closed > 0.5 ? COPPER : '#f3ead6'} o={1 - closed * 0.45} up={0.55} w={0.008} plane={0.2} ekor="#77808a" />) : null}
          {m === 'egypt' ? [C.Jeddah, C.Madinah].map((b, i) => {const a = pr(14 + i * 16, 46); return <Rute key={i} a={C.Kairo} b={b} p={a} dot={a < 1 ? undefined : ((n - 60 - i * 34) % 88) / 88} up={0.42} w={0.012} plane={0.27} />;}) : null}
          {m === 'stop' ? [C.Jeddah, C.Madinah].map((b, i) => <Rute key={i} a={C.Kairo} b={b} p={1} dot={Math.min(0.32 + i * 0.22, 0.05 + n / 110)} up={0.42} w={0.012} plane={0.27} color={henti > 0.5 ? COPPER : GOLD} o={1 - henti * 0.6} />) : null}
          {m === 'search' ? ([[C.Dubai, C.Jeddah], [[29, 41], C.Madinah], [[51.5, 25.3], C.Jeddah], [[36, 34], C.Madinah], [[70, 14], C.Dubai], [[70, 24], [51.5, 25.3]], [[58, 23], C.Jeddah]] as [Pt, Pt][]).map(([a, b], i) => <Rute key={i} a={a} b={b} p={pr(4 + i * 9, 44)} o={0.45 + 0.55 * Math.max(0, Math.sin((n - i * 14) / 13))} up={0.5} w={0.008} plane={0.18} ekor="#77808a" />) : null}
          {m === 'transit' ? ([[C.Dubai, s.tag![0][1]], [C['Abu Dhabi'], s.tag![1][1]]] as [Pt, number][]).map(([c, a], i) => <React.Fragment key={i}><Rute a={[72, 9 + i * 3]} b={c} p={pr(8 + i * 8, 44)} up={0.4} color="#f3ead6" w={0.009} plane={0.2} ekor="#77808a" /><Rute a={c} b={C.Jeddah} p={pr(L(a) - 30, 46)} up={0.45 + i * 0.25} w={0.012} plane={0.25} ekor={i ? '#a88647' : '#a3322c'} /></React.Fragment>) : null}
        </group>
      </ThreeCanvas>
      <Lantai o={0.9} from={42} />
      {m === 'closed' ? <Tag c={C.Saudi} t="Arab Saudi" dy={10} dx={60} /> : null}
      {m === 'egypt' || m === 'stop' ? <><Tag c={[32.4, 26.2]} t="Mesir" dy={0} /><Tag c={[43.5, 24.8]} t="Arab Saudi" dy={0} /><Tag c={C.Kairo} t="Kairo" a={12} dy={-34} dx={-20} /></> : null}
      {m === 'egypt' ? <Tag c={[48.2, 33.2]} t="Zona konflik" a={L(s.subAt!)} col="#ffc2ab" dy={0} /> : null}
      {['egypt', 'stop', 'transit'].includes(m) ? <Tag c={C.Jeddah} t="Jeddah" a={24} dy={m === 'egypt' ? -14 : 40} dx={m === 'egypt' ? 92 : 0} /> : null}
      {m === 'transit' ? ([[C.Dubai, 'Dubai', 'logo_emirates.png', 0.56, -62, 210, -122], [C['Abu Dhabi'], 'Abu Dhabi', 'logo_etihad.png', 0.74, 48, 210, 92]] as [Pt, string, string, number, number, number, number][]).map(([c, t, src, isi, dy, kx, ky], i) => {
        const [x, y] = proj(c); const a = L(s.tag![i][1]);
        return <React.Fragment key={t}><Tag c={c} t={t} a={a - 10} col="#f0d49a" dx={-96} dy={dy * 0.5} /><div style={{position: 'absolute', left: x + kx - 130, top: y + ky - 80}}><Kartu src={src} at={a - 6} w={260} h={160} isi={isi} i={i} kilau /></div></React.Fragment>;
      }) : null}
      <Head p={p} y={BAWAH} accent={m === 'closed' || m === 'stop' ? COPPER : GOLD} />
    </AbsoluteFill>
  );
};

/* ---------- Gambar ilustrasi ---------- */
const ImgScene: React.FC<P> = (p) => {
  const n = useCurrentFrame(); const x = p.s.x; const at = arr(p.s.at); const g = p.s.geser; const u = interpolate(n, [0, p.len], [0, 1], {easing: Easing.bezier(0.35, 0.1, 0.65, 0.9)});
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      {g ? (
        // gambar persegi: melayang turun sambil mendekat pelan, muncul dan meredup halus
        <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1920, willChange: 'transform', transformOrigin: '50% 45%', transform: `translate3d(0, ${-interpolate(u, [0, 1], g) * 8.4}px, 0) scale(${1.04 + 0.09 * u})`, opacity: interpolate(n, [0, 34], [0, 1], {...CL, easing: Easing.inOut(Easing.sin)}) * interpolate(n, [p.len - 26, p.len - 1], [1, 0.12], {...CL, easing: Easing.inOut(Easing.sin)})}}><Img src={A(p.s.src as string)} style={{width: '100%', height: '100%', filter: 'saturate(.9) contrast(1.04)'}} /></div>
      ) : <Img src={A(p.s.src as string)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: p.s.pos?.[0] ?? '50% 50%', filter: 'saturate(.88) contrast(1.04)', transform: `scale(${1.05 + n * 0.0014}) translateY(${(p.s.pan ?? 0) * n * 0.25}px)`}} />}
      {Array.from({length: 46}, (_, i) => {const u = (n / 80 + random(`e${i}`)) % 1; return <div key={i} style={{position: 'absolute', left: `${random(`x${i}`) * 100 + u * 5}%`, top: `${104 - u * 96}%`, width: 3 + random(`w${i}`) * 5, height: 3 + random(`w${i}`) * 5, borderRadius: 9, background: '#ffb26b', boxShadow: '0 0 12px 3px rgba(255,120,40,.6)', opacity: Math.sin(Math.PI * u) * 0.75}} />;})}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 42%, transparent 45%, rgba(4,8,6,.6) 100%), linear-gradient(0deg, rgba(4,8,6,.92), transparent 46%)'}} />{x ? <Redup a={p.L(at[0])} o={0.55} /> : null}
      <Head p={p} />
    </AbsoluteFill>
  );
};

/* ---------- 3D: dokumen asli ---------- */
type Dok = {ar: number; dari: number[]; ke: number[]; hl?: number[][]; hlAt?: number[]; dim?: number[]};
const useTex = (src: string) => {
  const [t, set] = useState<THREE.Texture | null>(null); const [h] = useState(() => delayRender(src));
  useEffect(() => {new THREE.TextureLoader().loadAsync(A(src)).then((q) => {q.colorSpace = THREE.SRGBColorSpace; q.anisotropy = 16; set(q);}).catch(cancelRender);}, [src]);
  useEffect(() => {if (t) requestAnimationFrame(() => requestAnimationFrame(() => continueRender(h)));}, [t, h]); return t;
};
const DocScene: React.FC<P> = (p) => {
  const {s, L} = p; const n = useCurrentFrame(); const d = s.dok!; const tex = useTex(s.src as string); const W = 3, H = 3 / d.ar;
  const q = interpolate(n, [0, 44], [0, 1], OUT); const e = interpolate(n, [0, p.len], [0, 1], {...CL, easing: Easing.bezier(0.35, 0, 0.2, 1)}); const v = d.dari.map((a, i) => a + (d.ke[i] - a) * e);
  const geo = useMemo(() => {const g = new THREE.PlaneGeometry(W, H, 40, 40); const a = g.attributes.position; for (let i = 0; i < a.count; i++) a.setZ(i, 0.05 * Math.sin(a.getX(i) * 1.1 + 0.5) + 0.04 * Math.cos(a.getY(i) * 1.3)); g.computeVertexNormals(); return g;}, [H]);
  const zat = (x: number, y: number) => 0.05 * Math.sin(x * 1.1 + 0.5) + 0.04 * Math.cos(y * 1.3);
  const Kotak: React.FC<{r: number[]; k: number; c: string; o: number; mul?: boolean}> = ({r, k, c, o, mul}) => {const w = (r[2] - r[0]) * W * k, h = (r[3] - r[1]) * H; const x = (r[0] - 0.5) * W + w / 2, y = (0.5 - (r[1] + r[3]) / 2) * H; if (w < 0.001) return null; return <mesh position={[x, y, zat(x, y) + 0.022]}><planeGeometry args={[w, h]} /><meshBasicMaterial color={c} transparent opacity={o} blending={mul ? THREE.MultiplyBlending : THREE.NormalBlending} premultipliedAlpha={mul} depthTest={false} /></mesh>;};
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 42%, #1b3d32, #08130f 68%)'}}>
      <ThreeCanvas width={1920} height={1080} camera={{position: [0, 0, 10], fov: 34}}>
        <ambientLight intensity={1.75} /><directionalLight position={[3, 4, 8]} intensity={1.35} color="#fff6e6" />
        <group position={[0, 1.45 - (1 - q) * 6, 0]} rotation={[-0.12 - (1 - q) * 0.6, -0.1 + e * 0.14, 0.015 + (1 - q) * 0.14]} scale={v[2]}>
          <group position={[-(v[0] - 0.5) * W, (v[1] - 0.5) * H, 0]}>
            <mesh position={[0.05, -0.05, -0.16]}><planeGeometry args={[W, H]} /><meshBasicMaterial color="#04100b" transparent opacity={0.5} /></mesh>
            {tex ? <mesh geometry={geo}><meshStandardMaterial map={tex} side={THREE.DoubleSide} roughness={0.95} /></mesh> : null}
            {d.dim ? <Kotak r={d.dim} k={1} c="#0a1a14" o={0.72 * interpolate(n, [L(d.hlAt![0]) - 4, L(d.hlAt![0]) + 16], [0, 1], CL)} /> : null}
            {(d.hl ?? []).map((r, i) => <Kotak key={i} r={r} k={interpolate(n, [L(d.hlAt![i]), L(d.hlAt![i]) + 20], [0, 1], OUT)} c="#f2c65f" o={1} mul />)}
          </group>
        </group>
      </ThreeCanvas>
      <Lantai from={36} o={0.98} /><Head p={p} y={BAWAH} accent={s.ok === false ? COPPER : GOLD} />
    </AbsoluteFill>
  );
};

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
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 42%, #1b3d32, #08130f 68%)'}}>
      <ThreeCanvas width={1920} height={1080} shadows camera={{position: [0, 0, 10], fov: 34}}>
        <ambientLight intensity={0.95} /><directionalLight position={[4, 5, 7]} intensity={1.9} color="#fff2d8" castShadow />
        <group position={[0, -0.75 - (1 - q) * 4.6, 0]} rotation={[-0.16 - (1 - q) * 0.7, -0.16 + n * 0.0024, 0.03 + (1 - q) * 0.2]} scale={1.5}>
          <mesh geometry={sheet} castShadow><meshStandardMaterial map={tex} side={THREE.DoubleSide} roughness={0.9} /></mesh>
          <mesh position={[0.12, -0.1, -0.35]} rotation={[0, 0, 0.05]}><planeGeometry args={[3, 4.08]} /><meshStandardMaterial color="#c9c0ab" roughness={1} /></mesh>
        </group>
      </ThreeCanvas><Lantai from={36} o={0.96} /><Head p={p} y={BAWAH} />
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
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 42%, #1b3d32, #08130f 70%)'}}>
      <ThreeCanvas width={1920} height={1080} camera={{position: [0, 0, 10], fov: 34}}>
        <group position={[0, -2.3, 0]} rotation={[0.08, -0.16 + n * 0.0014, 0]} scale={[1.75, 1.42, 1]}>
          <mesh><shapeGeometry args={[area]} /><meshBasicMaterial color={GOLD} transparent opacity={0.13} side={THREE.DoubleSide} /></mesh>
          <mesh geometry={new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 160, 0.035, 10)}><meshBasicMaterial color={GOLD} /></mesh>
          <mesh position={e}><sphereGeometry args={[0.09, 24, 24]} /><meshBasicMaterial color="#fff3d6" /></mesh><mesh position={e}><sphereGeometry args={[0.22, 24, 24]} /><meshBasicMaterial color={GOLD} transparent opacity={0.22} /></mesh>
        </group>
      </ThreeCanvas><Foot /><Redup a={p.L(arr(p.s.at)[0])} o={0.62} /><Head p={p} />
    </AbsoluteFill>
  );
};

/* ---------- 180 dolar ---------- */
const NumScene: React.FC<P> = ({s, L}) => {
  const n = useCurrentFrame(); const a = L(arr(s.at)[0]);
  const v = Math.round(interpolate(n, [a - 40, a + 8], [0, 180], {...CL, easing: Easing.out(Easing.cubic)}));
  return (
    <AbsoluteFill style={{background: BG}}><Uang hit={a} /><AbsoluteFill style={{background: 'rgba(8,24,18,.1)'}} /><AbsoluteFill style={{background: 'radial-gradient(ellipse 62% 56% at 50% 45%, rgba(6,18,13,.8), rgba(6,18,13,.6) 50%, transparent 100%), linear-gradient(0deg, rgba(6,14,11,.94), transparent 32%)', opacity: interpolate(n, [6, 34], [0.25, 1], CL)}} />
      <div style={{position: 'absolute', top: 0, width: '100%', height: 960, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', ...bigText}}>
        <Rise at={8}><div style={{fontSize: KECIL, fontWeight: 500, letterSpacing: RAPAT_KECIL, color: GOLD, lineHeight: 1.05}}>Kenaikan mencapai</div></Rise>
        <div style={{display: 'flex', alignItems: 'baseline', gap: 34, opacity: interpolate(n, [a - 42, a - 30], [0, 1], CL)}}><div style={{letterSpacing: '-0.068em', fontSize: ANGKA, lineHeight: 0.95, textShadow: '0 6px 50px rgba(0,0,0,.65)'}}>{v}</div><div style={{letterSpacing: TIGHT, fontSize: JUDUL, color: GOLD}}>dolar</div></div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------- 3D: gunung ---------- */
const VolcanoScene: React.FC<P> = (p) => {
  const n = useCurrentFrame(); const t = n / 30; const go = interpolate(n, [L0(p) - 6, L0(p) + 22], [0, 1], CL); const a = useAset('gunung', ['gunung.jpg']); const z = 8.6 - n * 0.008;
  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 24%, ${interpolateColors(go, [0, 1], ['#2b4a40', '#6a4231'])}, #0a1512 66%)`}}>
      <ThreeCanvas width={1920} height={1080} camera={{position: [0, 0, z], fov: 38}} gl={{alpha: true}}>
        <CamSync z={z} />
<group position={[0, 0.1, 0]} rotation={[-1.3, 0, 0]}><group rotation={[0, 0, Math.PI - 0.12 + n * 0.0011]} scale={2.5}><Gunung a={a} t={t} glow={go * (0.85 + 0.15 * Math.sin(n / 4))} near={9} far={18} /></group><Asap t={t} go={go} z={1.3} /></group>
      </ThreeCanvas>
      <Lantai from={48} o={0.8} />
      <Head p={p} y={BAWAH} accent="#e08a68" />
    </AbsoluteFill>
  );
};
const L0 = (p: P) => p.L(arr(p.s.at)[0]);

/* ---------- Papan penerbangan ---------- */
const BoardScene: React.FC<P> = ({s, L}) => {
  const n = useCurrentFrame(); const at = arr(s.at); const col = s.ok ? GOLD : COPPER;
  return (
    <AbsoluteFill style={{background: BG, perspective: 2200}}>
      <div style={{position: 'absolute', left: 250, top: [380, 300, 240][s.rows!.length - 1], width: 1420, transform: `rotateX(6deg) rotateY(${-7 + n * 0.035}deg) scale(${0.98 + n * 0.0003})`, background: 'linear-gradient(180deg,#0e1b16,#0a1411)', borderRadius: 20, padding: '44px 60px 30px', boxShadow: '0 50px 120px rgba(0,0,0,.55)', ...bigText}}>
        <Rise at={4}><div style={{letterSpacing: TIGHT, fontSize: 80, lineHeight: 1, marginBottom: 26}}>{s.title}</div></Rise>
        {s.rows!.map((r, i) => {
          const a = L(at[i]); const k = interpolate(n, [a, a + 5, a + 10], [0, 1, 0], CL); const on = n >= a + 5;
          return (
            <div key={r} style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', height: 104, opacity: interpolate(n, [8 + i * 4, 20 + i * 4], [0, 1], CL), letterSpacing: RAPAT_KECIL}}>
              <div style={{letterSpacing: RAPAT_KECIL, fontSize: KECIL, fontWeight: 500}}>{r}</div>
              <div style={{letterSpacing: RAPAT_KECIL, fontSize: KECIL, fontWeight: 500, display: 'flex', alignItems: 'center', gap: 22, color: on ? col : 'rgba(246,241,230,.6)', transform: `scaleY(${1 - k})`}}><span style={{width: 14, height: 14, borderRadius: 9, background: on ? col : 'rgba(246,241,230,.4)'}} />{on ? s.to : s.from}</div>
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
      <Rise at={a}><div style={{letterSpacing: TIGHT, fontSize: ANGKA, lineHeight: 0.96}}>{d}</div></Rise>
      <div style={{height: 128}} /><Rise at={b}><div style={{letterSpacing: RAPAT_KECIL, fontWeight: 500, fontSize: KECIL, color: c, lineHeight: 0.98}}>{t}</div></Rise>
    </div>
  );
  return (
    <AbsoluteFill style={{background: BG}}>
      {[0, 1, 2, 3, 4].map((i) => <div key={i} style={{position: 'absolute', left: 480 + i * 240 - 11, top: 600, width: 22, height: 22, borderRadius: 11, background: i === 0 ? COPPER : p >= i / 4 - 0.02 ? GOLD : '#33473e'}} />)}
      <Day d="5" a={at[0]} b={at[1]} t="Ditutup" c={COPPER} x={480} /><Day d="9" a={at[2]} b={at[3]} t="Keberangkatan" c={GOLD} x={1440} />
      <div style={{position: 'absolute', top: 90, width: '100%', display: 'flex', justifyContent: 'center'}}><Rise at={2}><div style={{...bigText, fontSize: KECIL, fontWeight: 500, letterSpacing: RAPAT_KECIL, color: GOLD, lineHeight: 1.05}}>September 2026</div></Rise></div>
    </AbsoluteFill>
  );
};

/* ---------- 3D: kalender 4x ---------- */
const CalScene: React.FC<P> = ({s, L}) => {
  const n = useCurrentFrame(); const a = L(arr(s.at)[0]);
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 55%, #1b3d32, #08130f 70%)'}}>
      <Kalender lingkar={a} /><Foot />
      <div style={{position: 'absolute', left: 0, width: '100%', top: 40, display: 'flex', flexDirection: 'column', alignItems: 'center', ...bigText, fontSize: JUDUL, lineHeight: 0.93}}>
        <Rise at={a}>4<span style={{color: GOLD}}>×</span> keberangkatan</Rise><Rise at={a + 14}><span style={{color: GOLD}}>dalam sebulan</span></Rise>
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
  const n = useCurrentFrame(); const at = arr(s.at).map(L); const one = 0;
  const v = Math.round(interpolate(n, [at[0] - 12, at[0] + 24], [0, 2135], {...CL, easing: Easing.out(Easing.cubic)})).toLocaleString('id-ID');
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, #17362c, #08130f 72%)'}}>
      <ThreeCanvas width={1920} height={1080} camera={{position: [0, 0, 11], fov: 34}}><fog attach="fog" args={['#0a1813', 9, 17]} /><group position={[0, -0.6, 0]} rotation={[0.55, -0.12 + n * 0.0011, 0]}><Dots n={n} one={one} /></group></ThreeCanvas>
      <Redup a={at[0]} o={0.9} /><Lantai from={62} o={0.97} />
      <div style={{position: 'absolute', left: 0, width: '100%', top: 300, textAlign: 'center', ...bigText}}><Rise at={at[0] - 12}><div style={{letterSpacing: '-0.068em', fontSize: ANGKA, lineHeight: 0.95}}>{v}</div></Rise><Rise at={at[0] + 18}><div style={{letterSpacing: RAPAT_KECIL, fontWeight: 500, fontSize: KECIL, lineHeight: 0.98}}>travel umroh berizin</div></Rise></div>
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
  return <div style={{position: 'absolute', bottom: 74, width: '100%', textAlign: 'center', fontFamily: SANS, fontWeight: 600, letterSpacing: '-0.035em', fontSize: 36, textShadow: '0 1px 3px rgba(0,0,0,.9), 0 0 18px rgba(0,0,0,.65)'}}>{cs[i].map((w, k) => <span key={k} style={{margin: '0 4px', color: w.key ? GOLD : IVORY, opacity: interpolate(t, [w.start - 0.05, w.start + 0.13], [0.28, 1], CL)}}>{w.text}</span>)}</div>;
};

/* ---------- Rangkai ---------- */
const K: Record<string, React.FC<P>> = {face: FaceScene, behind: BehindScene, clip: ClipScene, photo: PhotoScene, who: WhoScene, ridge: RidgeScene, date: DateScene, map: MapScene, letter: LetterScene, img: ImgScene, logo: LogoScene, dunia: DuniaScene, doc: DocScene, graph: GraphScene, num: NumScene, volcano: VolcanoScene, board: BoardScene, span: SpanScene, cal: CalScene, dots: DotsScene};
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
