import React, {useMemo} from 'react';
import {AbsoluteFill, Img, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {Photo3D} from './Photo3D';
import {shotK, shotL} from './scenes3d';
import {CalendarScene, ChatScene, DiscountScene, SeatScene} from './scenes2';
import {CYAN, FONT, GREEN, ORANGE, Pin, prog, s, Snow, Stars, usePop} from './ui';

/* ---------- blurred photo background with slow zoom ---------- */
export const BlurBg: React.FC<{photo: string; dim?: number; children?: React.ReactNode}> = ({photo, children}) => {
  const frame = useCurrentFrame();
  const warm = photo === 'painting' || photo === 'registan-sunset';
  const a = warm ? ['#3a2418', '#7a4a2a', '#0e1420'] : ['#0b1430', '#1f3d6e', '#070b1a'];
  return (
    <AbsoluteFill style={{background: `radial-gradient(circle at 50% ${40 + Math.sin(frame / 40) * 5}%, ${a[1]} 0%, ${a[0]} 45%, ${a[2]} 100%)`, overflow: 'hidden'}}>
      <Stars count={60} opacity={0.6} />
      <Snow count={40} opacity={0.35} speed={0.4} seed={photo} />
      {children}
    </AbsoluteFill>
  );
};

/* ---------- 15.60–17.84 Imam Bukhari: floating 3D photo card ---------- */
export const BukhariCard: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const inP = spring({frame, fps, config: {damping: 14, stiffness: 90}});
  const ry = interpolate(frame, [0, 67], [26, -10]);
  const rx = interpolate(frame, [0, 67], [10, 3]);
  const floatY = Math.sin(frame / 14) * 10;
  const shine = interpolate(frame, [20, 50], [-120, 220], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: '#0b1824', overflow: 'hidden'}}>
      <Img
        src={staticFile('photos/bukhari-hd.jpg')}
        style={{position: 'absolute', width: '140%', left: '-20%', top: -100, filter: 'blur(26px) brightness(0.7)', transform: `scale(${1.1 + frame * 0.002})`}}
      />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(8,16,28,0.35), rgba(8,16,28,0.75))'}} />
      <AbsoluteFill style={{perspective: 1400}}>
        <div
          style={{
            position: 'absolute',
            left: 200,
            top: 300 + floatY + (1 - inP) * 700,
            width: 680,
            height: 880,
            background: 'white',
            padding: 22,
            paddingBottom: 110,
            boxSizing: 'border-box',
            transform: `rotateY(${ry}deg) rotateX(${rx}deg) rotateZ(${interpolate(frame, [0, 67], [-4, 2])}deg)`,
            boxShadow: '0 50px 90px rgba(0,0,0,0.6)',
            borderRadius: 6,
            overflow: 'hidden',
          }}
        >
          <Img src={staticFile('photos/bukhari-hd.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
          <div style={{position: 'absolute', left: 0, right: 0, bottom: 30, textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 34, color: '#16202b'}}>
            Makam Imam Bukhari
          </div>
          <div
            style={{
              position: 'absolute',
              top: -200,
              left: `${shine}%`,
              width: 140,
              height: 1400,
              background: 'linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.45), rgba(255,255,255,0))',
              transform: 'rotate(20deg)',
            }}
          />
        </div>
      </AbsoluteFill>
      <Snow count={70} speed={0.5} seed="bk3" />
      <Pin x={540} y={1440} at={s(1.3)} label="Samarkand, Uzbekistan" dot={ORANGE} />
    </AbsoluteFill>
  );
};

/* ---------- 17.84–20.68 hadith book in 3D ---------- */
export const Book3D: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const inP = spring({frame, fps, config: {damping: 15, stiffness: 100}});
  const flip = prog(frame, 22, 50);
  const lines = (seed: string) =>
    new Array(11).fill(0).map((_, i) => (
      <div
        key={i}
        style={{
          height: 12,
          borderRadius: 6,
          background: '#8a6a3c',
          opacity: 0.45,
          margin: '0 0 26px',
          marginLeft: i % 4 === 0 ? 40 : 0,
          width: `${(70 + random(seed + i) * 25) * prog(frame, 6 + i * 2, 18 + i * 2)}%`,
        }}
      />
    ));
  const page: React.CSSProperties = {position: 'absolute', top: 0, width: 400, height: 560, padding: '60px 44px', boxSizing: 'border-box'};
  return (
    <BlurBg photo="painting" dim={0.5}>
      <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 52%, rgba(255,200,110,0.35) 0%, rgba(0,0,0,0) 55%)'}} />
      <AbsoluteFill style={{perspective: 1500, perspectiveOrigin: '50% 20%'}}>
        <div
          style={{
            position: 'absolute',
            left: 140,
            top: 720 + (1 - inP) * 600,
            width: 800,
            height: 560,
            transformStyle: 'preserve-3d',
            transform: `rotateX(${interpolate(frame, [0, 85], [52, 40])}deg) rotateZ(${interpolate(frame, [0, 85], [-8, -2])}deg) scale(1.05)`,
          }}
        >
          {/* cover */}
          <div style={{position: 'absolute', left: -18, top: -18, width: 836, height: 596, background: '#1f5a45', borderRadius: 14, transform: 'translateZ(-14px)', boxShadow: '0 40px 80px rgba(0,0,0,0.7)'}} />
          <div style={{...page, left: 0, background: 'linear-gradient(90deg,#f3e7cc 85%,#d9c6a0)'}}>{lines('l')}</div>
          <div style={{...page, left: 400, background: 'linear-gradient(270deg,#f6ecd6 85%,#dccaa6)'}}>{lines('r')}</div>
          {/* turning page */}
          <div
            style={{
              ...page,
              left: 400,
              background: flip < 0.5 ? '#f8f0dc' : '#efe3c6',
              transformOrigin: '0% 50%',
              transform: `rotateY(${-180 * flip}deg) translateZ(${2 + Math.sin(flip * Math.PI) * 30}px)`,
              boxShadow: `${-30 * Math.sin(flip * Math.PI)}px 0 40px rgba(0,0,0,0.25)`,
              opacity: flip > 0 && flip < 1 ? 1 : 0,
            }}
          />
        </div>
      </AbsoluteFill>
      {/* floating gold dust */}
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {new Array(30).fill(0).map((_, i) => (
          <circle
            key={i}
            cx={200 + random('gx' + i) * 680}
            cy={1100 - ((frame * (0.8 + random('gv' + i)) + random('gy' + i) * 600) % 700)}
            r={2 + random('gr' + i) * 4}
            fill="#ffd98a"
            opacity={0.7}
          />
        ))}
      </svg>
      <Pin x={540} y={520} at={6} label="Shahih al-Bukhari" dot={ORANGE} size={36} />
      <Pin x={540} y={1480} at={33} label="Kitab hadis paling sahih" />
    </BlurBg>
  );
};

/* ---------- 23.48–26.66 3D snowy landscape seen from the train window ---------- */
const TrainCam: React.FC = () => {
  const frame = useCurrentFrame();
  const {camera} = useThree();
  const x = frame * 0.55;
  camera.position.set(x, 2.4 + Math.sin(frame / 3) * 0.015, 0);
  camera.lookAt(x + 3, 1.6, -20);
  (camera as THREE.PerspectiveCamera).fov = 55;
  camera.updateProjectionMatrix();
  return null;
};

const Landscape: React.FC = () => {
  const frame = useCurrentFrame();
  const {trees, trunks, mountains} = useMemo(() => {
    const tg = new THREE.ConeGeometry(1, 3.2, 7);
    const tm = new THREE.MeshLambertMaterial({color: '#2c5a4a'});
    const trees = new THREE.InstancedMesh(tg, tm, 420);
    const trunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.18, 0.18, 1, 6), new THREE.MeshLambertMaterial({color: '#4a3a2e'}), 420);
    const m = new THREE.Matrix4();
    for (let i = 0; i < 420; i++) {
      const x = -20 + random('tx' + i) * 120;
      const z = -16 - random('tz' + i) * 70;
      const sc = 0.7 + random('ts' + i) * 0.9;
      m.compose(new THREE.Vector3(x, 1.6 * sc + 0.5, z), new THREE.Quaternion(), new THREE.Vector3(sc, sc, sc));
      trees.setMatrixAt(i, m);
      m.compose(new THREE.Vector3(x, 0.5, z), new THREE.Quaternion(), new THREE.Vector3(1, 1, 1));
      trunks.setMatrixAt(i, m);
    }
    const mountains = new THREE.InstancedMesh(new THREE.ConeGeometry(30, 34, 5), new THREE.MeshLambertMaterial({color: '#f4f7fb'}), 14);
    for (let i = 0; i < 14; i++) {
      const sc = 0.7 + random('ms' + i) * 0.8;
      m.compose(new THREE.Vector3(-60 + i * 22, 12 * sc, -150 - random('mz' + i) * 40), new THREE.Quaternion(), new THREE.Vector3(sc, sc, sc));
      mountains.setMatrixAt(i, m);
    }
    return {trees, trunks, mountains};
  }, []);
  // snow flakes near the camera
  const geo = useMemo(() => new THREE.BufferGeometry(), []);
  const n = 900;
  const pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    pos[i * 3] = frame * 0.55 - 6 + random('fx' + i) * 30 - frame * 0.25 * random('fw' + i);
    pos[i * 3 + 1] = (((random('fy' + i) * 10 - frame * 0.04) % 10) + 10) % 10 - 1;
    pos[i * 3 + 2] = -2 - random('fz' + i) * 14;
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const poles = new Array(6).fill(0).map((_, i) => i * 12);
  return (
    <>
      <color attach="background" args={['#c9d9e6']} />
      <fog attach="fog" args={['#dbe5ee', 20, 160]} />
      <hemisphereLight args={['#ffffff', '#b8c8d8', 1.6]} />
      <directionalLight position={[10, 20, 10]} intensity={1.2} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[50, 0, -80]}>
        <planeGeometry args={[400, 300]} />
        <meshLambertMaterial color="#f2f6fa" />
      </mesh>
      <primitive object={mountains} />
      <primitive object={trees} />
      <primitive object={trunks} />
      {poles.map((x) => (
        <mesh key={x} position={[x, 2.5, -4]}>
          <boxGeometry args={[0.15, 5, 0.15]} />
          <meshLambertMaterial color="#3d4650" />
        </mesh>
      ))}
      <points geometry={geo}>
        <pointsMaterial size={0.06} color="white" />
      </points>
    </>
  );
};

export const Train3D: React.FC = () => {
  const frame = useCurrentFrame();
  const steam = (i: number) => {
    const t = ((frame + i * 20) % 60) / 60;
    return <path key={i} d={`M ${805 + i * 22} ${1500 - t * 140} q 15 -25 0 -50`} stroke="white" strokeWidth={6} fill="none" strokeLinecap="round" opacity={(1 - t) * 0.6} />;
  };
  return (
    <AbsoluteFill>
      <ThreeCanvas width={1080} height={1920} camera={{fov: 55, near: 0.1, far: 400}}>
        <TrainCam />
        <Landscape />
      </ThreeCanvas>
      {/* train interior with window cut-out */}
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <defs>
          <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#efe8dc" />
            <stop offset="1" stopColor="#d9cfbf" />
          </linearGradient>
        </defs>
        <path fillRule="evenodd" fill="url(#wall)" d="M0 0 H1080 V1920 H0 Z M200 380 h680 a90 90 0 0 1 90 90 v780 a90 90 0 0 1 -90 90 h-680 a90 90 0 0 1 -90 -90 v-780 a90 90 0 0 1 90 -90 Z" />
        <rect x={104} y={374} width={872} height={972} rx={96} fill="none" stroke="#b9ae9b" strokeWidth={24} />
        <rect x={90} y={1360} width={900} height={40} rx={20} fill="#a99d88" />
        <rect x={560} y={1570} width={520} height={30} rx={10} fill="#6b5640" />
        <path d="M 775 1500 L 855 1500 L 847 1570 L 783 1570 Z" fill="white" />
        <path d="M 855 1515 q 30 10 0 40" stroke="white" strokeWidth={8} fill="none" />
        {[0, 1, 2].map(steam)}
        <path d="M -40 1160 Q 120 1120 180 1240 L 220 1920 L -40 1920 Z" fill="#7a2b34" />
        <path d="M -40 1180 Q 100 1150 150 1250 L 175 1360 L -40 1360 Z" fill="#f2ede4" opacity={0.9} />
      </svg>
      <Pin x={540} y={260} at={s(0.4)} label="Tashkent → Samarkand ±2 jam" />
      <Pin x={700} y={600} tx={560} ty={860} at={s(2.1)} label="Salju dari jendela" dot={ORANGE} />
    </AbsoluteFill>
  );
};

/* ---------- 26.66–27.70 UZBEKISTAN over the TV tower ---------- */
export const TitleTower: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = spring({frame, fps, config: {damping: 11, stiffness: 140}});
  const shake = frame < 8 ? Math.sin(frame * 3) * (8 - frame) * 2 : 0;
  const ext = new Array(10)
    .fill(0)
    .map((_, i) => `0 ${i + 1}px 0 rgb(${20 + i * 2},${60 - i * 3},${90 - i * 4})`)
    .join(',');
  return (
    <Photo3D shot={shotK}>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(8,16,28,0.55) 0%, rgba(8,16,28,0) 45%)'}} />
      <AbsoluteFill style={{perspective: 1200}}>
        <div
          style={{
            position: 'absolute',
            top: 330,
            width: 1080,
            textAlign: 'center',
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: 128,
            letterSpacing: 6,
            color: 'white',
            textShadow: `${ext}, 0 20px 40px rgba(0,0,0,0.5)`,
            transform: `translateX(${shake}px) rotateX(${(1 - p) * 75}deg) scale(${interpolate(p, [0, 1], [1.5, 1])})`,
            opacity: Math.min(1, p * 2),
          }}
        >
          UZBEKISTAN
        </div>
        <div style={{position: 'absolute', top: 500, left: 540 - 300 * p, width: 600 * p, height: 54, display: 'flex', flexDirection: 'column', borderRadius: 6, overflow: 'hidden'}}>
          <div style={{flex: 1, background: '#0099B5'}} />
          <div style={{height: 3, background: '#CE1126'}} />
          <div style={{flex: 1, background: '#ffffff'}} />
          <div style={{height: 3, background: '#CE1126'}} />
          <div style={{flex: 1, background: '#1EB53A'}} />
        </div>
      </AbsoluteFill>
    </Photo3D>
  );
};

/* ---------- 27.70–29.76 calendar over the tower (low angle) ---------- */
export const CalendarTower: React.FC = () => (
  <Photo3D shot={shotL}>
    <AbsoluteFill style={{background: 'rgba(8,16,28,0.35)'}} />
    <CalendarScene />
  </Photo3D>
);

const Tilted: React.FC<{children: React.ReactNode; deg?: number}> = ({children, deg = 28}) => (
  <AbsoluteFill style={{perspective: 1600}}>
    <AbsoluteFill style={{transform: `rotateX(${deg}deg)`, transformOrigin: '50% 60%'}}>{children}</AbsoluteFill>
  </AbsoluteFill>
);

export const Seat3D: React.FC = () => (
  <BlurBg photo="registan-night" dim={0.6}>
    <Tilted deg={30}>
      <SeatScene />
    </Tilted>
  </BlurBg>
);

export const Discount3D: React.FC = () => (
  <BlurBg photo="registan-sunset" dim={0.55}>
    <DiscountScene />
  </BlurBg>
);

export const Chat3D: React.FC = () => (
  <BlurBg photo="registan-night" dim={0.6}>
    <ChatScene />
  </BlurBg>
);
