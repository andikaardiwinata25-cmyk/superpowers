import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {Photo3D, Pin3D, project, Shot, uvToWorld} from './Photo3D';
import {ORANGE, Pin, prog} from './ui';

/* 0.00–3.74  "Ada negara muslim yang kotanya kayak di film Aladin" */
export const shotA: Shot = {
  photo: 'registan-night',
  aspect: 996 / 1328,
  dur: 112,
  pos: [[0.0, -0.6, 10.2], [0.35, -0.2, 7.6]],
  look: [[0.0, -0.4, 0], [0.15, 0.05, 0]],
  strength: 2.6,
  grade: 'night',
};
export const SceneA: React.FC = () => (
  <Photo3D shot={shotA}>
    <Pin x={540} y={330} at={6} label="Kota ala dongeng 1001 malam" dot={ORANGE} />
    <Pin3D shot={shotA} at={45} label="Registan, Samarkand" target={uvToWorld(shotA, 0.51, 0.5, 0.25)} offset={[0, -330]} />
  </Photo3D>
);

/* 3.74–7.10  "Dan pas musim dingin, enaknya main salju" */
export const shotB: Shot = {
  photo: 'registan-sunset',
  aspect: 1199 / 799,
  dur: 101,
  pos: [[-3.3, -0.8, 9.6], [-0.4, -0.6, 8.2]],
  look: [[-3.3, -0.5, 0], [-0.4, -0.3, 0]],
  strength: 2.4,
  grade: 'winter',
  snow: 1,
  snowFrom: 0,
};
export const SceneB: React.FC = () => {
  const frame = useCurrentFrame();
  const g = prog(frame, 0, 18);
  return (
    <Photo3D shot={shotB} gradeAmt={g}>
      <Pin3D shot={shotB} at={12} label="Musim dingin · Des–Feb" target={uvToWorld(shotB, 0.325, 0.68, 0.3)} offset={[60, -380]} />
      <Pin x={540} y={1460} at={78} label="Waktunya main salju!" dot={ORANGE} />
    </Photo3D>
  );
};

/* 7.10–8.65  "Masjid biru," */
export const shotC: Shot = {
  photo: 'minor',
  aspect: 1200 / 2133,
  dur: 47,
  pos: [[0.0, 0.5, 9.4], [0.3, -0.7, 7.4]],
  look: [[0.0, 0.4, 0], [0.3, -0.9, 0]],
  strength: 2.2,
  grade: 'winter',
  snow: 0.6,
};
export const SceneC: React.FC = () => (
  <Photo3D shot={shotC} gradeAmt={0.55}>
    <Pin3D shot={shotC} at={3} label="Masjid biru · Tashkent" target={uvToWorld(shotC, 0.62, 0.535, 0.35)} offset={[-60, -300]} />
  </Photo3D>
);

/* 8.65–11.14  "menara kuno, salju turun pelan" */
export const shotD: Shot = {
  photo: 'painting',
  aspect: 900 / 600,
  dur: 74,
  pos: [[-4.4, -1.2, 8.6], [-4.0, 0.9, 7.6]],
  look: [[-4.6, -1.0, 0], [-4.2, 1.1, 0]],
  strength: 2.4,
  grade: 'none',
  snow: 1,
  snowFrom: 30,
};
export const SceneD: React.FC = () => (
  <Photo3D shot={shotD} gradeAmt={0.6}>
    <Pin3D shot={shotD} at={4} label="Menara kuno" target={uvToWorld(shotD, 0.085, 0.42, 0.6)} offset={[320, -120]} dot={ORANGE} />
  </Photo3D>
);

/* 13.50–15.60  "azan tetap berkumandang" */
export const shotF: Shot = {
  photo: 'minor',
  aspect: 1200 / 2133,
  dur: 63,
  pos: [[-0.85, 0.45, 6.2], [-1.0, 0.7, 4.6]],
  look: [[-0.98, 0.5, 0], [-0.98, 0.65, 0]],
  strength: 2.2,
  grade: 'warm',
};
export const SceneF: React.FC = () => {
  const frame = useCurrentFrame();
  const top = uvToWorld(shotF, 0.325, 0.452, 0.33);
  const [cx, cy] = project(shotF, frame, top);
  return (
    <Photo3D shot={shotF} gradeAmt={0.6}>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {[0, 1, 2, 3].map((i) => {
          const t = ((frame + i * 14) % 56) / 56;
          return (
            <circle
              key={i}
              cx={cx}
              cy={cy}
              r={40 + t * 480}
              fill="none"
              stroke="#fff6d8"
              strokeWidth={7 * (1 - t)}
              opacity={(1 - t) * prog(frame, 3, 10) * 0.9}
            />
          );
        })}
      </svg>
      <Pin3D shot={shotF} at={8} label="Azan tetap berkumandang" target={top} offset={[260, -260]} dot={ORANGE} />
    </Photo3D>
  );
};

/* 26.66–27.70  "Uzbekistan" */
export const shotK: Shot = {
  photo: 'tower-aerial',
  aspect: 736 / 1308,
  dur: 31,
  pos: [[0, 0.3, 10.0], [0, 0.7, 7.0]],
  look: [[0, 0.3, 0], [0, 0.9, 0]],
  strength: 2.6,
  grade: 'warm',
};

/* 27.70–29.76  "13 Januari kita berangkat" */
export const shotL: Shot = {
  photo: 'tower-low',
  aspect: 1200 / 1600,
  dur: 62,
  pos: [[0, -1.5, 9.0], [0, 0.9, 8.6]],
  look: [[0, -1.8, 0], [0, 1.2, 0]],
  strength: 3.0,
  grade: 'none',
};
