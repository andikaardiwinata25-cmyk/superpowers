import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {CamFn, move, orbit, Pin3, projectWith, Snowfall, Stage} from './kit';
import {BukhariMausoleum, Kalyan, MinorMosque, Registan, Snowman, TVTower} from './world';
import {FONT, ORANGE, Pin, prog, Stars} from '../ui';
import {CalendarScene} from '../scenes2';

const DayLights: React.FC<{warm?: boolean; k?: number}> = ({warm, k = 1}) => (
  <>
    <hemisphereLight args={[warm ? '#ffe9cc' : '#ffffff', '#9fb0c0', 1.7 * k]} />
    <directionalLight position={[40, 60, 50]} intensity={(warm ? 2.2 : 1.6) * k} color={warm ? '#ffd2a0' : '#ffffff'} />
    <directionalLight position={[-40, 20, -30]} intensity={0.4 * k} color="#bcd0ff" />
  </>
);

const WINTER_SKY = 'linear-gradient(180deg, #7fa2c2 0%, #c9d9e7 55%, #e8eff5 100%)';

/* 0–3.74  Registan at night: "kota kayak di film Aladin" */
const camA: CamFn = move(112, [[0, 9, 96], [0, 7, 58]], [[0, 11, -20], [0, 10, -20]], 50);
export const RegistanNight: React.FC = () => (
  <Stage
    cam={camA}
    sky="linear-gradient(180deg, #070b24 0%, #1b2a66 55%, #5b4f86 80%, #9a6f7a 100%)"
    overlay={
      <>
        <Pin x={540} y={300} at={6} label="Kota ala dongeng 1001 malam" dot={ORANGE} />
        <Pin3 cam={camA} at={45} label="Registan, Samarkand" target={[0, 9, -27]} offset={[0, -330]} />
      </>
    }
  >
    <ambientLight intensity={0.5} color="#6677bb" />
    <hemisphereLight args={['#3a4c99', '#2a1e16', 0.9]} />
    <directionalLight position={[-30, 40, 30]} intensity={0.5} color="#a8b8ff" />
    <Registan night={1} />
  </Stage>
);
export const RegistanNightWithStars: React.FC = () => (
  <AbsoluteFill>
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #070b24 0%, #1b2a66 55%, #5b4f86 80%, #9a6f7a 100%)'}} />
    <Stars count={90} />
    <AbsoluteFill>
      <RegistanNightInner />
    </AbsoluteFill>
  </AbsoluteFill>
);
const RegistanNightInner: React.FC = () => (
  <Stage
    cam={camA}
    sky="transparent"
    overlay={
      <>
        <Pin x={540} y={300} at={6} label="Kota ala dongeng 1001 malam" dot={ORANGE} />
        <Pin3 cam={camA} at={45} label="Registan, Samarkand" target={[0, 9, -27]} offset={[0, -330]} />
      </>
    }
  >
    <ambientLight intensity={0.5} color="#6677bb" />
    <hemisphereLight args={['#3a4c99', '#2a1e16', 0.9]} />
    <directionalLight position={[-30, 40, 30]} intensity={0.5} color="#a8b8ff" />
    <Registan night={1} />
  </Stage>
);

/* 3.74–7.10  same square in winter: "musim dingin, enaknya main salju" */
const camB: CamFn = orbit(101, [0, 8, -8], [84, 60], [20, 11], [-34, 12], 48, [10, 8]);
export const RegistanWinter: React.FC = () => (
  <Stage
    cam={camB}
    sky={WINTER_SKY}
    fog={['#dfe8f1', 70, 280]}
    overlay={
      <>
        <Pin3 cam={camB} at={10} label="Musim dingin · Des–Feb" target={[-15, 22, -38]} offset={[120, -260]} />
        <Pin3 cam={camB} at={74} label="Main salju!" target={[12, 4, 24]} offset={[-60, 300]} dot={ORANGE} />
      </>
    }
  >
    <DayLights />
    <Registan snow={1} />
    <Snowman position={[12, 0.3, 24]} scale={1.1} />
    <Snowfall center={[0, 18, 0]} size={[140, 40, 140]} count={4500} flake={0.45} />
  </Stage>
);

/* 7.10–8.65  "Masjid biru," — Minor mosque, crane down */
const camC: CamFn = move(47, [[22, 70, 115], [10, 22, 72]], [[0, 10, 0], [0, 10, 6]], 45);
export const MinorCrane: React.FC = () => (
  <Stage
    cam={camC}
    sky={WINTER_SKY}
    fog={['#dfe8f1', 90, 420]}
    overlay={<Pin3 cam={camC} at={4} label="Masjid biru · Tashkent" target={[0, 19, -5]} offset={[0, -300]} />}
  >
    <DayLights />
    <MinorMosque snow={0.7} />
    <Snowfall center={[0, 25, 30]} size={[160, 60, 160]} count={3500} flake={0.5} seed="mc" />
  </Stage>
);

/* 8.65–11.14  "menara kuno, salju turun pelan" — Kalyan minaret tilt-up */
const camD: CamFn = move(74, [[18, 3, 46], [12, 8, 36]], [[0, 10, 0], [0, 46, 0]], 52);
export const KalyanTilt: React.FC = () => (
  <Stage
    cam={camD}
    sky="linear-gradient(180deg, #9db3c8 0%, #d3dee8 60%, #eef3f7 100%)"
    fog={['#e3eaf1', 60, 260]}
    overlay={<Pin3 cam={camD} at={6} label="Menara kuno · Bukhara, 1127" target={[0, 49, 0]} offset={[0, -160]} dot={ORANGE} />}
  >
    <DayLights k={0.9} />
    <Kalyan snow={1} />
    <Snowfall center={[6, 25, 20]} size={[90, 70, 70]} count={5000} flake={0.4} speed={0.08} seed="kl" />
  </Stage>
);

/* 13.50–15.60  azan from the Minor mosque minaret at dusk */
const camF: CamFn = move(63, [[-2, 35, 52], [-9, 38, 38]], [[-21, 36, 11], [-21, 37.5, 11]], 42);
export const MinorAzan: React.FC = () => {
  const frame = useCurrentFrame();
  const [cx, cy] = projectWith(camF, frame, [-21, 36.8, 11]);
  return (
    <Stage
      cam={camF}
      sky="linear-gradient(180deg, #23345e 0%, #6a6a96 45%, #f0a774 85%, #f6c79a 100%)"
      fog={['#d9b9a6', 90, 420]}
      overlay={
        <>
          <svg width={1080} height={1920} style={{position: 'absolute'}}>
            {[0, 1, 2, 3].map((i) => {
              const t = ((frame + i * 14) % 56) / 56;
              return <circle key={i} cx={cx} cy={cy} r={40 + t * 520} fill="none" stroke="#fff2d6" strokeWidth={7 * (1 - t)} opacity={(1 - t) * prog(frame, 3, 10)} />;
            })}
          </svg>
          <Pin3 cam={camF} at={8} label="Azan tetap berkumandang" target={[-21, 36.8, 11]} offset={[250, -280]} dot={ORANGE} />
        </>
      }
    >
      <DayLights warm k={0.85} />
      <MinorMosque snow={0.7} />
      <Snowfall center={[-15, 35, 25]} size={[60, 40, 60]} count={1500} flake={0.3} seed="az" />
    </Stage>
  );
};

/* 15.60–17.84  Imam Bukhari mausoleum orbit */
const camG: CamFn = orbit(67, [0, 10, 0], [78, 62], [20, 13], [22, 58], 45, [12, 13]);
export const BukhariOrbit: React.FC = () => (
  <Stage
    cam={camG}
    sky="linear-gradient(180deg, #6d93bd 0%, #bcd0e2 60%, #e6edf3 100%)"
    fog={['#e0e8ef', 80, 300]}
    overlay={<Pin3 cam={camG} at={36} label="Makam Imam Bukhari · Samarkand" target={[0, 25, 0]} offset={[0, -280]} dot={ORANGE} />}
  >
    <DayLights />
    <BukhariMausoleum snow={0.6} />
    <Snowfall center={[0, 18, 0]} size={[120, 40, 120]} count={2500} flake={0.4} seed="bk" />
  </Stage>
);

/* 26.66–27.70  UZBEKISTAN over Tashkent TV tower */
const camK: CamFn = move(31, [[80, 60, 130], [48, 62, 84]], [[0, 52, 0], [0, 56, 0]], 45);
const SUNSET = 'linear-gradient(180deg, #5d77a3 0%, #c7a5a1 45%, #f3c48e 75%, #f8dcb5 100%)';
export const TowerTitle: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = spring({frame, fps, config: {damping: 11, stiffness: 140}});
  const shake = frame < 8 ? Math.sin(frame * 3) * (8 - frame) * 2 : 0;
  const ext = new Array(10)
    .fill(0)
    .map((_, i) => `0 ${i + 1}px 0 rgb(${20 + i * 2},${60 - i * 3},${90 - i * 4})`)
    .join(',');
  return (
    <Stage
      cam={camK}
      sky={SUNSET}
      fog={['#f2d2b0', 150, 700]}
      overlay={
        <AbsoluteFill style={{perspective: 1200}}>
          <div
            style={{
              position: 'absolute',
              top: 300,
              width: 1080,
              textAlign: 'center',
              fontFamily: FONT,
              fontWeight: 800,
              fontSize: 128,
              letterSpacing: 6,
              color: 'white',
              textShadow: `${ext}, 0 20px 40px rgba(0,0,0,0.45)`,
              transform: `translateX(${shake}px) rotateX(${(1 - p) * 75}deg) scale(${interpolate(p, [0, 1], [1.5, 1])})`,
              opacity: Math.min(1, p * 2),
            }}
          >
            UZBEKISTAN
          </div>
          <div style={{position: 'absolute', top: 470, left: 540 - 300 * p, width: 600 * p, height: 54, display: 'flex', flexDirection: 'column', borderRadius: 6, overflow: 'hidden'}}>
            <div style={{flex: 1, background: '#0099B5'}} />
            <div style={{height: 3, background: '#CE1126'}} />
            <div style={{flex: 1, background: '#ffffff'}} />
            <div style={{height: 3, background: '#CE1126'}} />
            <div style={{flex: 1, background: '#1EB53A'}} />
          </div>
        </AbsoluteFill>
      }
    >
      <DayLights warm />
      <TVTower />
    </Stage>
  );
};

/* 27.70–29.76  calendar with the tower seen from below */
const camL: CamFn = orbit(62, [0, 0, 0], [40, 34], [3, 2], [200, 240], 55, [30, 55]);
export const TowerCalendar: React.FC = () => (
  <Stage cam={camL} sky={SUNSET} fog={['#f2d2b0', 150, 700]} overlay={<><AbsoluteFill style={{background: 'rgba(8,16,28,0.3)'}} /><CalendarScene /></>}>
    <DayLights warm />
    <TVTower />
  </Stage>
);
