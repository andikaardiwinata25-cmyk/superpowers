import React, {useMemo} from 'react';
import {AbsoluteFill, Easing, Img, interpolate, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig, random} from 'remotion';
import {loadFont} from '@remotion/fonts';
import {ThreeCanvas} from '@remotion/three';
import {RoundedBox} from '@react-three/drei';
import * as THREE from 'three';
import words from './words1.json';

[500, 600, 700, 800].forEach((w) =>
  loadFont({family: 'Montserrat', url: staticFile(`v1/font/Montserrat-${w}.ttf`), weight: String(w)}),
);

const GREEN = '#9CF27A';
const FONT = 'Montserrat, sans-serif';
const f = (s: number) => Math.round(s * 30);
const CL = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
// batas adegan (detik)
const T = {b: 2.07, c: 4.37, d: 6.47, e: 8.24, end: 10.87, total: 12.3};

/* ---------- Subtitle ---------- */
type W = {text: string; start: number; end: number; key: boolean};
const chunks: W[][] = [];
(words as W[]).forEach((w, i, all) => {
  const last = chunks[chunks.length - 1];
  const p = all[i - 1];
  if (!last || last.length >= 4 || /[.,?]$/.test(p.text) || w.start - p.end > 0.25 ||
    last.reduce((n, x) => n + x.text.length + 1, 0) + w.text.length > 22) chunks.push([w]);
  else last.push(w);
});
const Subs: React.FC = () => {
  const t = useCurrentFrame() / 30;
  const i = chunks.findIndex((c, k) => t >= c[0].start - 0.05 && t < Math.min(c[c.length - 1].end + 0.35, chunks[k + 1]?.[0].start - 0.05 || 99));
  if (i < 0) return null;
  if ((t > 5.42 && t < 6.45) || t > 10.84) return null; // teks besar sudah menampilkan kata yang sama
  return (
    <div style={{position: 'absolute', top: 1240, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 46,
      textShadow: '0 2px 5px rgba(0,0,0,.95), 0 0 14px rgba(0,0,0,.8), 0 0 30px rgba(0,0,0,.55)'}}>
      {chunks[i].map((w, k) => {
        const p = interpolate(t, [w.start - 0.04, w.start + 0.08], [0, 1], CL);
        return <span key={k} style={{display: 'inline-block', margin: '0 7px', color: w.key ? GREEN : '#fff', opacity: 0.25 + 0.75 * p, transform: `translateY(${(1 - p) * 10}px)`}}>{w.text}</span>;
      })}
    </div>
  );
};

/* ---------- Pembicara dengan teks di belakang kepala ---------- */
const Face: React.FC<{from: number; seg: string; segCount: number; segStart: number; zoom: (n: number) => number; shake?: (n: number) => number; dim: (n: number) => number; children: React.ReactNode; front?: React.ReactNode}> = ({from, seg, segCount, segStart, zoom, shake, dim, children, front}) => {
  const n = useCurrentFrame();
  const s = shake ? shake(n) : 0;
  const tr = `translate(${(random(`x${n}`) - 0.5) * s}px, ${(random(`y${n}`) - 0.5) * s}px) scale(${zoom(n)})`;
  const st: React.CSSProperties = {transform: tr, transformOrigin: '48% 36%', width: 1080, height: 1920};
  const k = Math.max(0, Math.min(segCount - 1, n + from - segStart));
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <OffthreadVideo muted src={staticFile('v1/face.mp4')} trimBefore={from} style={st} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(4,30,20,.94), rgba(4,30,20,.72) 45%, rgba(0,0,0,.35))', opacity: dim(n)}} />
      <AbsoluteFill>{children}</AbsoluteFill>
      <AbsoluteFill><Img src={staticFile(`v1/seg/${seg}${String(k).padStart(3, '0')}.webp`)} style={st} /></AbsoluteFill>
      <AbsoluteFill style={{background: 'linear-gradient(0deg, rgba(0,0,0,.55), transparent 45%)'}} />
      {front}
    </AbsoluteFill>
  );
};

/* ---------- A. TRAVEL UMROH 2026 ---------- */
const Digit: React.FC<{d: number; i: number}> = ({d, i}) => {
  const n = useCurrentFrame();
  const p = interpolate(n, [f(1.0), f(1.45) + i * 4], [0, 1], {...CL, easing: Easing.out(Easing.cubic)});
  const pos = p * (10 + d);
  return (
    <div style={{height: 400, width: 244, overflow: 'hidden', position: 'relative'}}>
      <div style={{position: 'absolute', width: '100%', top: 0, transform: `translateY(${-pos * 400}px)`}}>
        {Array.from({length: 21}, (_, k) => <div key={k} style={{height: 400, lineHeight: '400px', textAlign: 'center'}}>{k % 10}</div>)}
      </div>
    </div>
  );
};
const SceneA: React.FC = () => {
  const n = useCurrentFrame();
  const {fps} = useVideoConfig();
  const yr = spring({frame: n - f(0.95), fps, config: {damping: 14}});
  return (
    <Face from={0} seg="a" segCount={64} segStart={0} zoom={(k) => interpolate(k, [0, 62], [1.0, 1.1])} dim={(k) => interpolate(k, [0, 8], [0.75, 0.9], CL)}>
      <div style={{position: 'absolute', top: 160, width: '100%', display: 'flex', justifyContent: 'center', gap: 26, fontFamily: FONT, fontWeight: 800, fontSize: 104, color: '#fff'}}>
        {['TRAVEL', 'UMROH'].map((w, i) => {
          const s = spring({frame: n - [-4, f(0.38)][i], fps, config: {damping: 12, stiffness: 180}});
          return <span key={w} style={{display: 'inline-block', opacity: Math.min(1, s * 1.5), transform: `translateY(${(1 - s) * 90}px) rotate(${(1 - s) * -5}deg)`}}>{w}</span>;
        })}
      </div>
      <div style={{position: 'absolute', top: 255, width: '100%', display: 'flex', justifyContent: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 395, color: GREEN, opacity: yr, transform: `scale(${0.7 + 0.3 * yr})`}}>
        {[2, 0, 2, 6].map((d, i) => <Digit key={i} d={d} i={i} />)}
      </div>
    </Face>
  );
};

/* ---------- B. 3D: pesawat menembus gelombang "dinamika" ---------- */
const wave = (x: number) => Math.sin(x * 0.75) * 1.5 + Math.sin(x * 1.9 + 1) * 0.55;
const Plane3D: React.FC = () => {
  const white = <meshStandardMaterial color="#f7faf8" roughness={0.35} metalness={0.1} />;
  const green = <meshStandardMaterial color="#1f9d63" roughness={0.4} side={THREE.DoubleSide} />;
  const wing = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0.45, 0); s.lineTo(-0.35, 2.3); s.lineTo(-0.75, 2.3); s.lineTo(-0.5, 0); s.closePath();
    return new THREE.ExtrudeGeometry(s, {depth: 0.07, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3});
  }, []);
  return (
    <group>
      <mesh rotation={[0, 0, Math.PI / 2]} castShadow><capsuleGeometry args={[0.33, 2.6, 12, 32]} />{white}</mesh>
      {[1, -1].map((s) => (
        <group key={s} scale={[1, 1, s]}>
          <mesh geometry={wing} rotation={[Math.PI / 2, 0, 0]} position={[0.1, -0.08, 0.2]} castShadow>{white}</mesh>
          <mesh geometry={wing} rotation={[Math.PI / 2, 0, 0]} position={[-1.45, 0.08, 0.1]} scale={0.42}>{green}</mesh>
          <mesh position={[0.25, -0.33, 0.95]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.15, 0.12, 0.5, 20]} />{green}</mesh>
        </group>
      ))}
      <mesh geometry={wing} position={[-1.35, 0.15, -0.03]} scale={[0.6, 0.42, 1]}>{green}</mesh>
      {Array.from({length: 9}, (_, i) => [1, -1].map((s) => (
        <mesh key={`${i}${s}`} position={[0.95 - i * 0.22, 0.1, s * 0.315]}><sphereGeometry args={[0.042, 10, 10]} /><meshStandardMaterial color="#16343f" /></mesh>
      )))}
    </group>
  );
};
const SceneB: React.FC = () => {
  const n = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = n / 30;
  const x = t * 5.2;
  const y = wave(x);
  const slope = Math.atan((wave(x + 0.05) - wave(x - 0.05)) / 0.1);
  const flash = [0.5, 1.25, 1.33].reduce((m, a) => Math.max(m, interpolate(t, [a, a + 0.03, a + 0.18], [0, 1, 0], CL)), 0);
  const trail = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({length: 140}, (_, i) => new THREE.Vector3(-14 + i * 0.25, wave(-14 + i * 0.25) - 0.9, 0))), 500, 0.09, 10), []);
  return (
    <AbsoluteFill style={{background: `linear-gradient(180deg,#0a2f2b,#1c6a58 55%,#5fb08c)`}}>
      <ThreeCanvas width={1080} height={1920} shadows camera={{position: [0, 0, 11], fov: 42}}>
        <fog attach="fog" args={['#1d5f50', 11, 27]} />
        <ambientLight intensity={0.95} />
        <directionalLight position={[5, 9, 7]} intensity={2.6} castShadow />
        <pointLight position={[0, 4, -3]} intensity={flash * 260} color="#dfffe9" />
        <group position={[0, -0.95, 0]} rotation={[0.1, -0.5 + t * 0.14, 0]} scale={0.98}>
          <group position={[0, y * 0.5 + 0.1, 0]} rotation={[Math.sin(t * 9) * 0.16, 0, slope * 0.5]}><Plane3D /></group>
          <group position={[-x, 0, 0]}>
            <group scale={[1, 0.5, 1]}><mesh geometry={trail}><meshStandardMaterial color={GREEN} emissive={GREEN} emissiveIntensity={0.7} /></mesh></group>
            {/* grafik naik-turun */}
            {Array.from({length: 46}, (_, i) => {
              const bx = -10 + i * 0.75;
              const h = 2.2 + wave(bx) * 0.75;
              return <RoundedBox key={i} args={[0.5, h, 0.7]} radius={0.07} position={[bx, -5.2 + h / 2, -0.4]}><meshStandardMaterial color={i % 4 ? '#e9f6ee' : GREEN} roughness={0.5} /></RoundedBox>;
            })}
            {/* awan */}
            {Array.from({length: 22}, (_, i) => (
              <group key={i} position={[-10 + random(`cx${i}`) * 36, 3.0 + random(`cy${i}`) * 4.2, -3 - random(`cz${i}`) * 6]} scale={0.6 + random(`cs${i}`) * 0.9}>
                {[[0, 0, 0, 0.9], [0.9, -0.12, 0.1, 0.65], [-0.9, -0.15, 0, 0.62], [0.35, 0.5, -0.1, 0.62]].map((c, k) => (
                  <mesh key={k} position={[c[0], c[1], c[2]]}><sphereGeometry args={[c[3], 20, 16]} /><meshStandardMaterial color="#d5e6de" roughness={1} emissive="#ffffff" emissiveIntensity={flash * 0.6} /></mesh>
                ))}
              </group>
            ))}
          </group>
        </group>
      </ThreeCanvas>
      <AbsoluteFill style={{background: '#fff', opacity: flash * 0.22}} />
      <div style={{position: 'absolute', top: 285, width: '100%', display: 'flex', justifyContent: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 158, color: '#fff', textShadow: '0 10px 0 rgba(6,50,38,.55), 0 20px 40px rgba(0,0,0,.35)'}}>
        {'DINAMIKA'.split('').map((ch, i) => {
          const s = spring({frame: n - f(2.6 - T.b) - i * 1.4, fps, config: {damping: 9, stiffness: 190}});
          return <span key={i} style={{display: 'inline-block', opacity: Math.min(1, s * 2), transform: `translateY(${(1 - s) * 200 + Math.sin(t * 9 - i * 0.8) * 24}px) rotate(${Math.cos(t * 9 - i * 0.8) * 5}deg)`}}>{ch}</span>;
        })}
      </div>
      {(() => {
        const s = spring({frame: n - f(3.5 - T.b), fps, config: {damping: 11, stiffness: 220}});
        return <div style={{position: 'absolute', top: 500, width: '100%', textAlign: 'center'}}><span style={{display: 'inline-block', fontFamily: FONT, fontWeight: 800, fontSize: 62, color: '#07301f', background: GREEN, padding: '12px 36px', borderRadius: 18, opacity: Math.min(1, s * 2), transform: `scale(${s}) rotate(-3deg)`}}>YANG TIDAK BIASA</span></div>;
      })()}
      <AbsoluteFill style={{background: 'linear-gradient(0deg, rgba(0,20,14,.6), transparent 50%)'}} />
    </AbsoluteFill>
  );
};

/* ---------- C. DAR DER DOR ---------- */
const HITS = [5.46, 5.65, 5.82].map((s) => f(s - T.c));
const SceneC: React.FC = () => {
  const n = useCurrentFrame();
  const active = HITS.filter((h) => n >= h).length;
  const last = active ? n - HITS[active - 1] : 99;
  return (
    <Face from={f(T.c)} seg="c" segCount={70} segStart={129}
      zoom={(k) => 1.06 + active * 0.07 + (active ? 0.06 * Math.exp(-last / 2.5) : 0) + k * 0.0006}
      shake={() => (active ? 46 * Math.exp(-last / 3.2) : 0)} dim={(k) => interpolate(k, [f(0.75), f(1.05)], [0.15, 1], CL)}
      front={active ? (
        <>
          {active === 3 ? (
            <div style={{position: 'absolute', top: 1090, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 330, lineHeight: 1, color: GREEN, opacity: interpolate(last, [0, 2], [0, 1], CL), transform: `rotate(-5deg) scale(${interpolate(last, [0, 3, 6, 20], [2.1, 0.93, 1, 1.05], CL)})`, textShadow: '0 14px 0 rgba(3,40,25,.75), 0 24px 60px rgba(0,0,0,.6)'}}>DOR!</div>
          ) : null}
          <AbsoluteFill style={{background: '#fff', opacity: 0.4 * Math.exp(-last / 1.3)}} />
        </>
      ) : null}>
      {active ? (
        <svg width={1080} height={1920} style={{position: 'absolute'}}>
          {Array.from({length: 30}, (_, i) => {
            const a = (i / 30) * Math.PI * 2 + random(`a${i}${active}`) * 0.2;
            const r0 = 330 + last * 34; const L = (180 + random(`l${i}${active}`) * 420) * Math.max(0, 1 - last / 13);
            return <line key={i} x1={520 + Math.cos(a) * r0} y1={760 + Math.sin(a) * r0} x2={520 + Math.cos(a) * (r0 + L)} y2={760 + Math.sin(a) * (r0 + L)} stroke={i % 3 ? '#fff' : GREEN} strokeWidth={9} strokeLinecap="round" opacity={L > 0 ? 0.85 : 0} />;
          })}
        </svg>
      ) : null}
      {['DAR!', 'DER!'].map((w, i) => {
        const k = n - HITS[i];
        if (k < 0) return null;
        const sc = interpolate(k, [0, 3, 6], [2.1, 0.94, 1], CL);
        const pos = [{left: 90, top: 190, r: -10}, {left: 610, top: 230, r: 9}][i];
        return <div key={w} style={{position: 'absolute', left: pos.left, top: pos.top, fontFamily: FONT, fontWeight: 800, fontSize: 170, lineHeight: 1, color: i === 1 ? GREEN : '#fff', opacity: interpolate(k, [0, 2], [0, 1], CL), transform: `rotate(${pos.r}deg) scale(${sc})`, textShadow: '0 10px 0 rgba(0,0,0,.45)'}}>{w}</div>;
      })}
    </Face>
  );
};

/* ---------- D. 3D: HP + komentar ---------- */
const makeScreen = () => {
  const c = document.createElement('canvas'); c.width = 720; c.height = 1500;
  const g = c.getContext('2d')!;
  const rr = (x: number, y: number, w: number, h: number, r: number, col: string) => {g.fillStyle = col; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill();};
  g.fillStyle = '#f4f8f5'; g.fillRect(0, 0, 720, 1500);
  rr(0, 0, 720, 170, 0, '#0f5a3c');
  g.fillStyle = '#fff'; g.font = '800 50px Montserrat'; g.fillText('Media Sosial', 44, 125);
  rr(230, 22, 260, 40, 20, '#04150e');
  rr(36, 210, 648, 720, 36, '#fff');
  g.fillStyle = GREEN; g.beginPath(); g.arc(100, 280, 38, 0, 7); g.fill();
  rr(160, 252, 250, 22, 11, '#c8d6ce'); rr(160, 290, 160, 18, 9, '#dfe8e3');
  const gr = g.createLinearGradient(36, 350, 684, 800); gr.addColorStop(0, '#0f5a3c'); gr.addColorStop(1, '#2fa36c');
  g.fillStyle = gr; g.fillRect(36, 350, 648, 450);
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '800 78px Montserrat'; g.fillText('TRAVEL', 360, 540); g.fillText('UMROH', 360, 625);
  g.fillStyle = GREEN; g.fillText('2026?', 360, 712); g.textAlign = 'left';
  rr(66, 832, 120, 60, 30, '#ffe3e6'); rr(206, 832, 120, 60, 30, '#e4eee8'); rr(346, 832, 120, 60, 30, '#e4eee8');
  for (let i = 0; i < 4; i++) {g.fillStyle = ['#b9dcc8', '#9CF27A', '#8fc7aa', '#d4e7db'][i]; g.beginPath(); g.arc(92, 1010 + i * 125, 34, 0, 7); g.fill(); rr(150, 975 + i * 125, 420 - i * 45, 70, 30, '#e4eee8');}
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};
const SceneD: React.FC = () => {
  const n = useCurrentFrame();
  const {fps} = useVideoConfig();
  const tex = useMemo(makeScreen, []);
  const s = spring({frame: n, fps, config: {damping: 15, stiffness: 110}});
  const out = interpolate(n, [f(1.55), f(1.77)], [0, 1], {...CL, easing: Easing.in(Easing.cubic)});
  const B = [
    {t: 7.06, x: 50, y: 560, r: -5, txt: '😮 😮 😮', g: false},
    {t: 7.5, x: 520, y: 790, r: 4, txt: 'Gimana nih?', g: true},
    {t: 7.86, x: 70, y: 1010, r: -3, txt: '🤔 🤔', g: false},
  ];
  return (
    <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 42%, #2a8c66, #0a3328 72%)'}}>
      <ThreeCanvas width={1080} height={1920} camera={{position: [0, 0, 11], fov: 42}}>
        <ambientLight intensity={1.5} />
        <directionalLight position={[4, 6, 8]} intensity={2.2} />
        <pointLight position={[-5, 2, 3]} intensity={60} color={GREEN} />
        {Array.from({length: 26}, (_, i) => (
          <mesh key={i} position={[(random(`px${i}`) - 0.5) * 9, ((random(`py${i}`) * 12 + n * 0.05 * (0.5 + random(`pv${i}`))) % 12) - 6, -3 + random(`pz${i}`) * 2]}>
            <sphereGeometry args={[0.05 + random(`ps${i}`) * 0.13, 14, 14]} /><meshStandardMaterial color={i % 3 ? '#d9f5e4' : GREEN} />
          </mesh>
        ))}
        <group position={[0, 0.55 - (1 - s) * 9, out * 5]} rotation={[-0.08 + (1 - s) * 0.7, (1 - s) * 3.6 - 0.34 + n * 0.011, 0.05 * Math.sin(n / 12)]} scale={1.12}>
          <RoundedBox args={[2.7, 5.5, 0.28]} radius={0.13} smoothness={6}><meshStandardMaterial color="#14211c" metalness={0.65} roughness={0.28} /></RoundedBox>
          <mesh position={[0, 0, 0.146]}><planeGeometry args={[2.5, 5.2]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
        </group>
      </ThreeCanvas>
      <AbsoluteFill style={{background: 'linear-gradient(0deg, rgba(4,30,20,.92), rgba(4,30,20,.7) 34%, transparent 62%)', opacity: s * (1 - out)}} />
      {B.map((b, i) => {
        const k = spring({frame: n - f(b.t - T.d), fps, config: {damping: 11, stiffness: 210}});
        return <div key={i} style={{position: 'absolute', left: b.x, top: b.y - 40 + Math.sin(n / 8 + i) * 7, fontFamily: `Montserrat, "Noto Color Emoji"`, fontWeight: 800, fontSize: 56, padding: '26px 40px', borderRadius: 44, borderBottomLeftRadius: i % 2 ? 44 : 8, borderBottomRightRadius: i % 2 ? 8 : 44, background: b.g ? GREEN : '#fff', color: '#0b2e20', boxShadow: '0 22px 50px rgba(0,0,0,.35)', opacity: Math.min(1, k * 2) * (1 - out), transform: `scale(${k}) rotate(${b.r}deg)`}}>{b.txt}</div>;
      })}
      <AbsoluteFill style={{background: '#fff', opacity: interpolate(out, [0.6, 1], [0, 0.8], CL)}} />
    </AbsoluteFill>
  );
};

/* ---------- E. B-roll rombongan ---------- */
const SceneE: React.FC = () => {
  const n = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <OffthreadVideo muted src={staticFile('v1/group.mp4')} trimBefore={36} style={{transform: `scale(${interpolate(n, [0, 9, 80], [1.3, 1.04, 1.12], {...CL, easing: Easing.out(Easing.quad)})})`}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(3,30,20,.6), transparent 36%), linear-gradient(0deg, rgba(0,20,12,.25), rgba(0,20,12,.3) 30%, rgba(0,20,12,.34) 35%, transparent 46%)'}} />
      <AbsoluteFill style={{background: '#fff', opacity: interpolate(n, [0, 6], [0.8, 0], CL)}} />
      <div style={{position: 'absolute', top: 210, left: 80, fontFamily: FONT, fontWeight: 800, lineHeight: 1.06}}>
        {([['PENGELOLA', 8.62, 122, '#fff'], ['TRAVEL UMROH', 9.0, 104, GREEN]] as const).map(([w, at, size, col], i) => {
          const p = interpolate(n, [f(at - T.e), f(at - T.e) + 9], [0, 1], {...CL, easing: Easing.out(Easing.cubic)});
          return <div key={i} style={{overflow: 'hidden', paddingBottom: 10}}><div style={{fontSize: size, color: col, transform: `translateY(${(1 - p) * 115}%)`, textShadow: '0 6px 24px rgba(0,0,0,.35)'}}>{w}</div></div>;
        })}
        <div style={{height: 12, borderRadius: 6, background: '#fff', width: interpolate(n, [f(1.1), f(1.6)], [0, 780], {...CL, easing: Easing.inOut(Easing.cubic)})}} />
      </div>
    </AbsoluteFill>
  );
};

/* ---------- F. MASIH KUATKAH? ---------- */
const SceneF: React.FC = () => {
  const n = useCurrentFrame();
  const k = n - f(11.42 - T.end);
  const m = interpolate(n, [2, 8], [0, 1], {...CL, easing: Easing.out(Easing.cubic)});
  return (
    <Face from={f(T.end)} seg="f" segCount={45} segStart={324}
      zoom={(q) => 1.05 + q * 0.002 + (k >= 0 ? 0.08 - 0.05 * Math.exp(-k / 2) : 0)} shake={() => (k >= 0 ? 34 * Math.exp(-k / 4) : 0)} dim={(q) => interpolate(q, [0, 6], [0.6, 1], CL)}>
      <div style={{position: 'absolute', top: 160, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 130, lineHeight: 1, color: '#fff', opacity: m, letterSpacing: `${(1 - m) * 60}px`}}>MASIH</div>
      {k >= 0 ? <div style={{position: 'absolute', top: 300, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 158, lineHeight: 1, color: GREEN, whiteSpace: 'nowrap', transform: `scale(${interpolate(k, [0, 4, 7, 26], [1.9, 0.96, 1, 1.03], CL)})`, opacity: interpolate(k, [0, 2], [0, 1], CL), textShadow: `0 0 ${60 * Math.exp(-k / 8)}px ${GREEN}`}}>KUATKAH?</div> : null}
    </Face>
  );
};

export const VIDEO1_FRAMES = f(T.total);
export const Video1: React.FC = () => {
  const S = [[0, T.b, SceneA], [T.b, T.c, SceneB], [T.c, T.d, SceneC], [T.d, T.e, SceneD], [T.e, T.end, SceneE], [T.end, T.total, SceneF]] as const;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {S.map(([a, b, C], i) => <Sequence key={i} from={f(a)} durationInFrames={f(b) - f(a)}><C /></Sequence>)}
      <Subs />
    </AbsoluteFill>
  );
};
