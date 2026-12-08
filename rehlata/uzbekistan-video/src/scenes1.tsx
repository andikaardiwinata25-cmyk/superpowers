import React from 'react';
import {AbsoluteFill, interpolate, interpolateColors, random, useCurrentFrame} from 'remotion';
import {Camera, CYAN, FONT, ORANGE, Pin, prog, s, Snow, Stars, usePop} from './ui';

/* ---------- building primitives ---------- */
const onion = (cx: number, base: number, r: number, h = 2) =>
  `M ${cx - r} ${base} C ${cx - r * 1.15} ${base - r * 1.1} ${cx - r * 0.25} ${base - r * 1.3} ${cx} ${base - r * h}
   C ${cx + r * 0.25} ${base - r * 1.3} ${cx + r * 1.15} ${base - r * 1.1} ${cx + r} ${base} Z`;

const Dome: React.FC<{cx: number; base: number; r: number; fill: string; snow: number; h?: number; ribs?: boolean}> = ({
  cx,
  base,
  r,
  fill,
  snow,
  h = 2,
  ribs,
}) => (
  <g>
    <path d={onion(cx, base, r, h)} fill={fill} />
    {ribs &&
      [-0.6, -0.3, 0, 0.3, 0.6].map((k) => (
        <path
          key={k}
          d={`M ${cx + k * r} ${base} Q ${cx + k * r * 0.9} ${base - r * 1.2} ${cx} ${base - r * h}`}
          stroke="rgba(0,0,0,0.18)"
          strokeWidth={r * 0.05}
          fill="none"
        />
      ))}
    {/* snow cap */}
    <path
      d={`M ${cx - r * 0.72} ${base - r * 1.0} C ${cx - r * 0.6} ${base - r * 1.35} ${cx - r * 0.2} ${base - r * 1.45} ${cx} ${base - r * h}
          C ${cx + r * 0.2} ${base - r * 1.45} ${cx + r * 0.6} ${base - r * 1.35} ${cx + r * 0.72} ${base - r * 1.0}
          Q ${cx} ${base - r * 1.25} ${cx - r * 0.72} ${base - r * 1.0} Z`}
      fill="white"
      opacity={snow}
    />
    <line x1={cx} y1={base - r * h} x2={cx} y2={base - r * h - r * 0.45} stroke="#e9c46a" strokeWidth={r * 0.07} />
    <circle cx={cx} cy={base - r * h - r * 0.5} r={r * 0.09} fill="#e9c46a" />
  </g>
);

const Minaret: React.FC<{x: number; base: number; w: number; h: number; fill: string; band: string; snow: number}> = ({
  x,
  base,
  w,
  h,
  fill,
  band,
  snow,
}) => (
  <g>
    <path d={`M ${x - w / 2} ${base} L ${x - w * 0.38} ${base - h} L ${x + w * 0.38} ${base - h} L ${x + w / 2} ${base} Z`} fill={fill} />
    {[0.3, 0.55, 0.8].map((k) => (
      <rect key={k} x={x - w * 0.47 + k * w * 0.06} y={base - h * k} width={w * 0.94 - k * w * 0.12} height={w * 0.16} fill={band} />
    ))}
    <rect x={x - w * 0.62} y={base - h - w * 0.2} width={w * 1.24} height={w * 0.22} fill={band} />
    <rect x={x - w * 0.36} y={base - h - w * 0.75} width={w * 0.72} height={w * 0.55} fill={fill} />
    <path d={onion(x, base - h - w * 0.75, w * 0.4, 1.7)} fill={band} />
    <rect x={x - w * 0.62} y={base - h - w * 0.26} width={w * 1.24} height={w * 0.08} fill="white" opacity={snow} />
  </g>
);

const Block: React.FC<{x: number; base: number; w: number; h: number; fill: string; lit: number; snow: number; seed: string}> = ({
  x,
  base,
  w,
  h,
  fill,
  lit,
  snow,
  seed,
}) => {
  const cols = Math.max(1, Math.floor(w / 46));
  return (
    <g>
      <rect x={x} y={base - h} width={w} height={h} fill={fill} />
      <rect x={x - 4} y={base - h - 8} width={w + 8} height={12} fill="white" opacity={snow} rx={6} />
      {new Array(cols).fill(0).map((_, i) => {
        const wx = x + (w / cols) * (i + 0.5);
        const on = random(seed + i) > 0.3;
        return (
          <path
            key={i}
            d={`M ${wx - 11} ${base - h * 0.35} v -${h * 0.25} a 11 11 0 0 1 22 0 v ${h * 0.25} Z`}
            fill={on ? '#ffcf6b' : 'rgba(0,0,0,0.35)'}
            opacity={on ? lit : 1}
          />
        );
      })}
    </g>
  );
};

/* ---------- Scene 1+2: fairy-tale city -> winter ---------- */
export const CityScene: React.FC = () => {
  const frame = useCurrentFrame();
  const W = s(3.74); // winter starts
  const winter = prog(frame, W - 4, W + 24);
  const snowCaps = prog(frame, W + 10, W + 70);
  const sky1 = interpolateColors(winter, [0, 1], ['#1a1446', '#294b70']);
  const sky2 = interpolateColors(winter, [0, 1], ['#e9824f', '#b9d3e6']);
  const far = interpolateColors(winter, [0, 1], ['#3b2552', '#5b7690']);
  const mid = interpolateColors(winter, [0, 1], ['#8a4b3b', '#8a96a6']);
  const near = interpolateColors(winter, [0, 1], ['#c47a4a', '#c9b49a']);
  const ground = interpolateColors(snowCaps, [0, 1], ['#6b3a2a', '#eef3f8']);
  const lit = interpolate(winter, [0, 1], [1, 0.75]);
  const base = 1420;
  return (
    <AbsoluteFill style={{background: `linear-gradient(180deg, ${sky1} 0%, ${sky2} 75%)`}}>
      <Stars opacity={1 - winter} />
      {/* moon / sun */}
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <g opacity={1 - winter}>
          <circle cx={800} cy={420} r={70} fill="#fff1c1" />
          <circle cx={830} cy={400} r={64} fill={sky1} />
        </g>
        <circle cx={260} cy={380} r={60} fill="#fffaf0" opacity={winter * 0.55} />
      </svg>
      <Camera dur={s(7.1)} from={[1.18, 0, 120]} to={[1.0, 0, 0]} origin="50% 70%">
        <svg width={1080} height={1920}>
          {/* far layer */}
          <g>
            <Dome cx={150} base={base - 260} r={90} fill={far} snow={snowCaps} />
            <Minaret x={330} base={base - 200} w={48} h={420} fill={far} band={far} snow={snowCaps} />
            <Dome cx={560} base={base - 280} r={130} fill={far} snow={snowCaps} />
            <Minaret x={790} base={base - 200} w={52} h={470} fill={far} band={far} snow={snowCaps} />
            <Dome cx={960} base={base - 250} r={95} fill={far} snow={snowCaps} />
            <rect x={0} y={base - 280} width={1080} height={300} fill={far} />
          </g>
          {/* mid layer */}
          <g>
            <Block x={-20} base={base - 60} w={300} h={260} fill={mid} lit={lit} snow={snowCaps} seed="m1" />
            <Dome cx={130} base={base - 320} r={80} fill="#2a8fa8" snow={snowCaps} ribs />
            <Block x={300} base={base - 60} w={240} h={200} fill={mid} lit={lit} snow={snowCaps} seed="m2" />
            <Block x={700} base={base - 60} w={400} h={240} fill={mid} lit={lit} snow={snowCaps} seed="m3" />
            <Dome cx={900} base={base - 300} r={95} fill="#2a8fa8" snow={snowCaps} ribs />
          </g>
          {/* near: palace centerpiece */}
          <g>
            <rect x={330} y={base - 330} width={420} height={330} fill={near} />
            <path d={`M 480 ${base} v -170 a 60 70 0 0 1 120 0 v 170 Z`} fill="#3a1f1a" />
            <path d={`M 492 ${base} v -160 a 48 58 0 0 1 96 0 v 160 Z`} fill="#ffcf6b" opacity={lit * 0.85} />
            <Dome cx={540} base={base - 330} r={150} fill="#1f9fbf" snow={snowCaps} ribs />
            <Minaret x={300} base={base} w={70} h={560} fill={near} band="#1f9fbf" snow={snowCaps} />
            <Minaret x={780} base={base} w={70} h={560} fill={near} band="#1f9fbf" snow={snowCaps} />
            <Block x={-30} base={base} w={260} h={170} fill={near} lit={lit} snow={snowCaps} seed="n1" />
            <Block x={850} base={base} w={260} h={190} fill={near} lit={lit} snow={snowCaps} seed="n2" />
          </g>
          <rect x={-200} y={base} width={1480} height={700} fill={ground} />
          {/* snowman */}
          <g opacity={prog(frame, s(6.1), s(6.5))} transform={`translate(840 ${base + 150})`}>
            <circle cx={0} cy={0} r={70} fill="white" />
            <circle cx={0} cy={-100} r={48} fill="white" />
            <circle cx={-15} cy={-110} r={6} fill="#222" />
            <circle cx={15} cy={-110} r={6} fill="#222" />
            <path d="M 0 -98 l 30 6 l -30 6 Z" fill={ORANGE} />
            <rect x={-40} y={-75} width={80} height={14} fill="#d8344a" rx={6} />
          </g>
        </svg>
      </Camera>
      <Snow opacity={winter} count={140} />
      <Pin x={540} y={560} tx={540} ty={880} at={s(1.9)} label="Kota ala dongeng 1001 malam" dot={ORANGE} />
      <Pin x={330} y={760} tx={540} ty={960} at={W + 18} label="Musim dingin · Des–Feb" />
      <Pin x={760} y={1420} tx={840} ty={1500} at={s(6.2)} label="Main salju!" />
    </AbsoluteFill>
  );
};

/* ---------- Scene 3: blue mosque + ancient minaret ---------- */
const TileBand: React.FC<{x: number; y: number; w: number; h: number}> = ({x, y, w, h}) => (
  <g>
    <rect x={x} y={y} width={w} height={h} fill="#1d4e9e" />
    {new Array(Math.floor(w / h)).fill(0).map((_, i) => (
      <path
        key={i}
        d={`M ${x + i * h + h / 2} ${y + 4} L ${x + i * h + h - 4} ${y + h / 2} L ${x + i * h + h / 2} ${y + h - 4} L ${x + i * h + 4} ${y + h / 2} Z`}
        fill="#2fb7d0"
      />
    ))}
  </g>
);

export const MosqueScene: React.FC = () => {
  const frame = useCurrentFrame();
  const snowMore = prog(frame, s(9.86 - 7.1), s(10.6 - 7.1));
  const base = 1500;
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #4d6f91 0%, #c4d6e4 80%)'}}>
      <Camera dur={s(4.1)} from={[1.25, 80, -150]} to={[1.02, -40, 60]} origin="50% 40%">
        <svg width={1080} height={1920}>
          {/* drum + ribbed dome */}
          <rect x={300} y={base - 760} width={480} height={170} fill="#c9a46a" />
          <TileBand x={300} y={base - 700} w={480} h={46} />
          <path d={onion(540, base - 760, 260, 1.9)} fill="#17a3c2" />
          {new Array(13).fill(0).map((_, i) => {
            const k = -1 + (i / 12) * 2;
            return (
              <path
                key={i}
                d={`M ${540 + k * 255} ${base - 760} Q ${540 + k * 230} ${base - 1060} 540 ${base - 760 - 260 * 1.9}`}
                stroke="rgba(10,60,90,0.35)"
                strokeWidth={6}
                fill="none"
              />
            );
          })}
          <path
            d={`M ${540 - 190} ${base - 1010} C ${540 - 150} ${base - 1120} ${540 - 60} ${base - 1180} 540 ${base - 1254} C ${540 + 60} ${base - 1180} ${540 + 150} ${base - 1120} ${540 + 190} ${base - 1010} Q 540 ${base - 1090} ${540 - 190} ${base - 1010} Z`}
            fill="white"
            opacity={0.55 + snowMore * 0.4}
          />
          {/* portal (pishtaq) */}
          <rect x={250} y={base - 600} width={580} height={600} fill="#c9a46a" />
          <rect x={270} y={base - 580} width={540} height={580} fill="none" stroke="#1d4e9e" strokeWidth={26} />
          <path d={`M 380 ${base} v -330 a 160 180 0 0 1 320 0 v 330 Z`} fill="#123a6e" />
          <path d={`M 410 ${base} v -310 a 130 150 0 0 1 260 0 v 310 Z`} fill="#1f6fb0" />
          {new Array(6).fill(0).map((_, r) =>
            new Array(4).fill(0).map((__, c) => (
              <path
                key={`${r}-${c}`}
                d={`M ${450 + c * 60} ${base - 420 + r * 60} l 20 -20 l 20 20 l -20 20 Z`}
                fill="#7fdcef"
                opacity={0.8}
              />
            )),
          )}
          <TileBand x={250} y={base - 640} w={580} h={46} />
          <rect x={240} y={base - 648} width={600} height={14} fill="white" opacity={0.5 + snowMore * 0.5} rx={7} />
          {/* ancient minaret */}
          <Minaret x={930} base={base} w={130} h={980} fill="#b88f58" band="#1d4e9e" snow={0.6 + snowMore * 0.4} />
          {/* side wall */}
          <rect x={-40} y={base - 300} width={300} height={300} fill="#b88f58" />
          <TileBand x={-40} y={base - 300} w={300} h={36} />
          <rect x={-200} y={base} width={1480} height={500} fill="#eef3f8" />
          <path d={`M -100 ${base + 10} Q 540 ${base - 40} 1180 ${base + 10} V ${base + 40} H -100 Z`} fill="#dfe8f0" />
        </svg>
      </Camera>
      <Snow count={90 + Math.round(snowMore * 120)} speed={0.6} wind={0.15} seed="m" />
      <Pin x={330} y={430} tx={500} ty={640} at={s(0.2)} label="Masjid kubah biru" />
      <Pin x={780} y={360} tx={930} ty={620} at={s(1.6)} label="Menara kuno, abad ke-12" dot={ORANGE} />
    </AbsoluteFill>
  );
};

/* ---------- Azan: minaret + sound rings ---------- */
export const AzanScene: React.FC = () => {
  const frame = useCurrentFrame();
  const top = 640;
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #13284a 0%, #f2a65a 100%)'}}>
      <Camera dur={s(2.2)} from={[1.0, 0, 0]} to={[1.1, 0, 40]}>
        <svg width={1080} height={1920}>
          {[0, 1, 2, 3].map((i) => {
            const t = ((frame + i * 14) % 56) / 56;
            return (
              <circle
                key={i}
                cx={540}
                cy={top}
                r={60 + t * 520}
                fill="none"
                stroke="#fff1c1"
                strokeWidth={6 * (1 - t)}
                opacity={(1 - t) * prog(frame, 4, 12)}
              />
            );
          })}
          <Minaret x={540} base={1700} w={150} h={980} fill="#2a2036" band="#3c2f4f" snow={0.8} />
          <rect x={-100} y={1700} width={1300} height={300} fill="#e7edf3" />
          <circle cx={860} cy={300} r={46} fill="#fff1c1" />
          <circle cx={882} cy={286} r={42} fill="#2a3e5e" />
        </svg>
      </Camera>
      <Snow count={60} speed={0.5} seed="az" />
      <Pin x={540} y={420} at={s(0.5)} label="Azan tetap berkumandang" dot={ORANGE} />
    </AbsoluteFill>
  );
};

/* ---------- Imam Bukhari complex ---------- */
export const BukhariScene: React.FC = () => {
  const base = 1450;
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #3e5f82 0%, #cfdde8 85%)'}}>
      <Camera dur={s(2.3)} from={[1.18, 0, 80]} to={[1.0, 0, 0]} origin="50% 60%">
        <svg width={1080} height={1920}>
          {/* garden path */}
          <path d={`M 470 1920 L 520 ${base} L 560 ${base} L 610 1920 Z`} fill="#c7ccd2" />
          <rect x={-100} y={base} width={1300} height={480} fill="#eef3f8" />
          {/* trees */}
          {[120, 250, 830, 960].map((x, i) => (
            <g key={i}>
              <rect x={x - 8} y={base - 120} width={16} height={130} fill="#5a4636" />
              <path d={`M ${x} ${base - 330} L ${x + 70} ${base - 110} L ${x - 70} ${base - 110} Z`} fill="#2f5d4c" />
              <path d={`M ${x} ${base - 330} L ${x + 40} ${base - 230} L ${x - 40} ${base - 230} Z`} fill="white" opacity={0.9} />
            </g>
          ))}
          {/* mausoleum body */}
          <rect x={300} y={base - 420} width={480} height={420} fill="#d8b98a" />
          <rect x={300} y={base - 420} width={480} height={34} fill="#1d4e9e" />
          <path d={`M 440 ${base} v -230 a 100 120 0 0 1 200 0 v 230 Z`} fill="#1a4a86" />
          <path d={`M 465 ${base} v -215 a 75 95 0 0 1 150 0 v 215 Z`} fill="#2f8ac6" />
          <rect x={300} y={base - 386} width={480} height={10} fill="white" opacity={0.9} />
          <rect x={380} y={base - 560} width={320} height={140} fill="#d8b98a" />
          <path d={onion(540, base - 560, 160, 1.6)} fill="#1aa0c0" />
          <path d={`M 420 ${base - 700} Q 540 ${base - 800} 660 ${base - 700} Q 540 ${base - 740} 420 ${base - 700} Z`} fill="white" />
          {[340, 740].map((x) => (
            <g key={x}>
              <rect x={x - 22} y={base - 520} width={44} height={110} fill="#d8b98a" />
              <path d={onion(x, base - 520, 34, 1.6)} fill="#1aa0c0" />
            </g>
          ))}
        </svg>
      </Camera>
      <Snow count={70} speed={0.5} seed="bk" />
      <Pin x={540} y={560} tx={540} ty={760} at={s(1.2)} label="Makam Imam Bukhari" dot={ORANGE} />
      <Pin x={540} y={1520} at={s(1.5)} label="Samarkand" size={24} />
    </AbsoluteFill>
  );
};

/* ---------- Book: hadith ---------- */
export const BookScene: React.FC = () => {
  const frame = useCurrentFrame();
  const open = usePop(2, 14);
  const flip = prog(frame, 20, 46);
  const glow = 0.4 + 0.2 * Math.sin(frame / 8);
  const Lines: React.FC<{x: number}> = ({x}) => (
    <g>
      {new Array(9).fill(0).map((_, i) => (
        <rect
          key={i}
          x={x + 40 + (i % 3 === 0 ? 30 : 0)}
          y={880 + i * 52}
          width={(i % 3 === 0 ? 220 : 270) * prog(frame, 10 + i * 3, 22 + i * 3)}
          height={12}
          rx={6}
          fill="#7a5a32"
          opacity={0.55}
        />
      ))}
    </g>
  );
  return (
    <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 50%, #2c3e5a 0%, #0e1726 75%)'}}>
      <svg width={1080} height={1920}>
        <circle cx={540} cy={1000} r={460} fill="#ffcf6b" opacity={glow * 0.25} />
        <g transform={`translate(540 1000) scale(${0.7 + open * 0.3}) translate(-540 -1000)`}>
          <path d="M 160 820 Q 350 780 540 830 L 540 1400 Q 350 1350 160 1390 Z" fill="#f6ecd6" />
          <path d="M 920 820 Q 730 780 540 830 L 540 1400 Q 730 1350 920 1390 Z" fill="#efe2c4" />
          <path d="M 140 1400 Q 350 1360 540 1420 Q 730 1360 940 1400 L 940 1430 Q 730 1390 540 1450 Q 350 1390 140 1430 Z" fill="#1f5a45" />
          <Lines x={170} />
          <Lines x={560} />
          {/* turning page */}
          <path
            d={`M 540 830 Q ${540 + 190 * (1 - 2 * flip)} ${790 - 40 * Math.sin(flip * Math.PI)} ${540 + 380 * (1 - 2 * flip)} 820 L ${540 + 380 * (1 - 2 * flip)} 1390 Q ${540 + 190 * (1 - 2 * flip)} 1350 540 1400 Z`}
            fill="#fbf5e6"
            stroke="#d9c9a5"
            strokeWidth={2}
            opacity={flip > 0 && flip < 1 ? 1 : 0}
          />
        </g>
      </svg>
      <Pin x={540} y={640} at={8} label="Shahih al-Bukhari" dot={ORANGE} size={34} />
      <Pin x={540} y={1560} at={30} label="Kitab hadis paling sahih" size={26} />
    </AbsoluteFill>
  );
};

export {onion};
