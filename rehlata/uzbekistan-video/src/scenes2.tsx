import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {Camera, CYAN, FONT, GREEN, ORANGE, Pin, prog, s, Snow, usePop} from './ui';

/* ---------- Train window ---------- */
export const TrainWindowScene: React.FC = () => {
  const frame = useCurrentFrame();
  const hills = (speed: number, y: number, amp: number, color: string, seed: string, snowy = true) => {
    const off = (frame * speed) % 1200;
    let d = `M ${-off} 1920 L ${-off} ${y}`;
    for (let x = 0; x <= 2400; x += 200) {
      d += ` Q ${x - off + 100} ${y - amp * (0.5 + random(seed + (x % 1200)))} ${x - off + 200} ${y}`;
    }
    d += ` L ${2400 - off} 1920 Z`;
    return <path d={d} fill={color} stroke="none" />;
  };
  const trees = (speed: number, y: number, size: number) => {
    const off = (frame * speed) % 300;
    return new Array(6).fill(0).map((_, i) => {
      const x = i * 300 - off;
      return (
        <g key={i} transform={`translate(${x} ${y})`}>
          <rect x={-8} y={-10} width={16} height={50} fill="#4a3a2e" />
          <path d={`M 0 ${-size} L ${size * 0.4} -10 L ${-size * 0.4} -10 Z`} fill="#25493f" />
          <path d={`M 0 ${-size} L ${size * 0.22} ${-size * 0.5} L ${-size * 0.22} ${-size * 0.5} Z`} fill="white" />
        </g>
      );
    });
  };
  const steam = (i: number) => {
    const t = ((frame + i * 20) % 60) / 60;
    return (
      <path
        key={i}
        d={`M ${800 + i * 22} ${1430 - t * 140} q 15 -25 0 -50`}
        stroke="white"
        strokeWidth={6}
        fill="none"
        strokeLinecap="round"
        opacity={(1 - t) * 0.6}
      />
    );
  };
  return (
    <AbsoluteFill style={{background: '#e9e2d6'}}>
      <Camera dur={s(3.2)} from={[1.06, 0, 0]} to={[1.0, 0, 0]}>
        {/* outside view clipped to window */}
        <div
          style={{
            position: 'absolute',
            left: 110,
            top: 330,
            width: 860,
            height: 960,
            borderRadius: 90,
            overflow: 'hidden',
            boxShadow: 'inset 0 0 0 18px #cfc6b6',
          }}
        >
          <svg width={1080} height={1920} style={{position: 'absolute', left: -110, top: -330}}>
            <defs>
              <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#9fbcd6" />
                <stop offset="1" stopColor="#eaf1f7" />
              </linearGradient>
            </defs>
            <rect width={1080} height={1920} fill="url(#sky)" />
            {hills(0.6, 900, 300, '#c7d6e3', 'h1')}
            {hills(2.2, 1060, 160, '#e6edf3', 'h2')}
            {trees(9, 1150, 170)}
            {hills(14, 1250, 50, '#f4f7fa', 'h3', false)}
            {/* passing poles */}
            {new Array(3).fill(0).map((_, i) => {
              const x = ((i * 700 - frame * 34) % 2100 + 2100) % 2100 - 300;
              return <rect key={i} x={x} y={330} width={22} height={1000} fill="#3d4650" />;
            })}
          </svg>
          <Snow count={80} wind={-3} speed={0.9} seed="tw" />
        </div>
        {/* window frame */}
        <div style={{position: 'absolute', left: 110, top: 330, width: 860, height: 960, borderRadius: 90, border: '22px solid #bfb5a3', boxSizing: 'border-box'}} />
        <div style={{position: 'absolute', left: 90, top: 1300, width: 900, height: 40, borderRadius: 20, background: '#a99d88'}} />
        {/* table + tea */}
        <svg width={1080} height={1920} style={{position: 'absolute'}}>
          <rect x={560} y={1500} width={520} height={30} rx={10} fill="#6b5640" />
          <path d="M 770 1430 L 850 1430 L 842 1500 L 778 1500 Z" fill="white" />
          <path d="M 850 1445 q 30 10 0 40" stroke="white" strokeWidth={8} fill="none" />
          {[0, 1, 2].map(steam)}
          {/* seat headrest */}
          <path d="M -40 1100 Q 120 1060 180 1180 L 220 1920 L -40 1920 Z" fill="#7a2b34" />
          <path d="M -40 1120 Q 100 1090 150 1190 L 175 1300 L -40 1300 Z" fill="#f2ede4" opacity={0.9} />
        </svg>
      </Camera>
      <Pin x={540} y={250} at={s(0.4)} label="Tashkent → Samarkand ±2 jam" size={28} />
      <Pin x={700} y={560} tx={600} ty={760} at={s(2.1)} label="Salju dari jendela" dot={ORANGE} />
    </AbsoluteFill>
  );
};

/* ---------- UZBEKISTAN title slam ---------- */
export const TitleScene: React.FC = () => {
  const frame = useCurrentFrame();
  const p = usePop(0, 10);
  const shake = frame < 8 ? Math.sin(frame * 3) * (8 - frame) * 2 : 0;
  const stripes = prog(frame, 0, 10);
  return (
    <AbsoluteFill style={{background: '#0b1824', overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 0, top: 640, width: 1080 * stripes, height: 210, background: '#0099B5'}} />
      <div style={{position: 'absolute', right: 0, top: 850, width: 1080 * stripes, height: 12, background: '#CE1126'}} />
      <div style={{position: 'absolute', left: 0, top: 862, width: 1080 * stripes, height: 210, background: '#ffffff'}} />
      <div style={{position: 'absolute', right: 0, top: 1072, width: 1080 * stripes, height: 12, background: '#CE1126'}} />
      <div style={{position: 'absolute', left: 0, top: 1084, width: 1080 * stripes, height: 210, background: '#1EB53A'}} />
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 900,
          width: 1080,
          textAlign: 'center',
          fontFamily: FONT,
          fontWeight: 800,
          fontSize: 132,
          letterSpacing: 6,
          color: '#0b1824',
          transform: `translateX(${shake}px) scale(${interpolate(p, [0, 1], [1.8, 1])})`,
          opacity: Math.min(1, p * 2),
        }}
      >
        UZBEKISTAN
      </div>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <circle cx={150} cy={745} r={55} fill="white" />
        <circle cx={172} cy={735} r={50} fill="#0099B5" />
        {new Array(6).fill(0).map((_, i) => (
          <circle key={i} cx={240 + (i % 3) * 40} cy={710 + Math.floor(i / 3) * 40} r={8} fill="white" />
        ))}
      </svg>
      <Snow count={50} speed={0.6} seed="ti" />
    </AbsoluteFill>
  );
};

/* ---------- Calendar 13 Januari ---------- */
export const CalendarScene: React.FC = () => {
  const frame = useCurrentFrame();
  const p = usePop(0, 12);
  const num = Math.round(interpolate(frame, [4, 18], [1, 13], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
  const ring = usePop(18, 8);
  const plane = prog(frame, s(1.0), s(2.1));
  return (
    <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 45%, #1f3d5c 0%, #0b1824 75%)'}}>
      <div
        style={{
          position: 'absolute',
          left: 290,
          top: 520,
          width: 500,
          height: 560,
          borderRadius: 40,
          background: 'white',
          overflow: 'hidden',
          transform: `scale(${p}) rotate(${(1 - p) * -8}deg)`,
          boxShadow: '0 30px 80px rgba(0,0,0,0.5)',
        }}
      >
        <div style={{height: 150, background: ORANGE, color: 'white', fontFamily: FONT, fontWeight: 800, fontSize: 60, display: 'flex', alignItems: 'center', justifyContent: 'center', letterSpacing: 4}}>
          JANUARI
        </div>
        <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 280, color: '#0b1824', textAlign: 'center', lineHeight: '400px'}}>{num}</div>
      </div>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <circle cx={540} cy={890} r={170 * ring} fill="none" stroke={GREEN} strokeWidth={14} opacity={ring} />
        {/* plane flying across */}
        <g transform={`translate(${-150 + plane * 1400} ${430 - plane * 160}) rotate(-12)`} opacity={plane > 0 && plane < 1 ? 1 : 0}>
          <path d="M -70 0 L 60 -8 Q 90 0 60 8 Z" fill="white" />
          <path d="M 0 -4 L -30 -60 L -10 -60 L 30 -4 Z" fill="white" />
          <path d="M 0 4 L -30 60 L -10 60 L 30 4 Z" fill="white" />
          <path d="M -60 -2 L -75 -28 L -65 -28 L -50 -2 Z" fill="white" />
          <path d="M -130 0 L -80 0" stroke="rgba(255,255,255,0.5)" strokeWidth={6} strokeLinecap="round" />
        </g>
      </svg>
      <Pin x={540} y={1400} at={s(1.6)} label="Kita berangkat!" dot={ORANGE} size={34} />
    </AbsoluteFill>
  );
};

/* ---------- Seats filling ---------- */
export const SeatScene: React.FC = () => {
  const frame = useCurrentFrame();
  const rows = 5;
  const cols = 4;
  const mine = 9;
  return (
    <AbsoluteFill style={{background: '#0e2030'}}>
      <svg width={1080} height={1920}>
        {new Array(rows * cols).fill(0).map((_, i) => {
          const r = Math.floor(i / cols);
          const c = i % cols;
          const x = 220 + c * 170 + (c >= 2 ? 60 : 0);
          const y = 520 + r * 170;
          const order = random(`seat${i}`) * 18;
          const taken = i !== mine && frame > order;
          const isMine = i === mine;
          const pulse = isMine ? 1 + 0.08 * Math.sin(frame / 3) : 1;
          const fill = isMine ? (frame > 16 ? GREEN : '#2b4a63') : taken ? '#5b6b7a' : '#2b4a63';
          return (
            <g key={i} transform={`translate(${x + 60} ${y + 60}) scale(${pulse}) translate(${-x - 60} ${-y - 60})`}>
              <rect x={x} y={y} width={120} height={120} rx={22} fill={fill} />
              <rect x={x + 10} y={y - 14} width={100} height={30} rx={14} fill={fill} opacity={0.8} />
              {taken && <path d={`M ${x + 38} ${y + 62} l 16 16 l 30 -34`} stroke="#0e2030" strokeWidth={10} fill="none" strokeLinecap="round" />}
            </g>
          );
        })}
      </svg>
      <Pin x={540} y={360} at={2} label="Kursi terbatas" dot={ORANGE} size={34} />
      <Pin x={540} y={1440} tx={450} ty={920} at={14} label="Seatmu" dot={GREEN} />
    </AbsoluteFill>
  );
};

/* ---------- Psst + diskon ---------- */
export const DiscountScene: React.FC = () => {
  const frame = useCurrentFrame();
  const bubble = usePop(0, 12);
  const tag = usePop(s(1.2), 7);
  const swing = Math.sin(frame / 6) * 10 * Math.max(0, 1 - (frame - s(1.2)) / 40);
  return (
    <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 45%, #2a1f3d 0%, #0b1824 75%)'}}>
      <div
        style={{
          position: 'absolute',
          left: 120,
          top: 380,
          padding: '28px 46px',
          background: 'white',
          borderRadius: 50,
          fontFamily: FONT,
          fontWeight: 800,
          fontSize: 64,
          color: '#0b1824',
          transform: `scale(${bubble}) rotate(-6deg)`,
          transformOrigin: '0% 100%',
        }}
      >
        Psst... 🤫
      </div>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <g transform={`translate(540 640) rotate(${swing}) scale(${tag})`}>
          <line x1={0} y1={-40} x2={0} y2={80} stroke="#d9c9a5" strokeWidth={5} />
          <path d="M -230 120 L 230 120 L 230 560 L -230 560 Z" fill={ORANGE} />
          <path d="M -230 120 L 0 40 L 230 120 Z" fill={ORANGE} />
          <circle cx={0} cy={100} r={22} fill="#0b1824" />
          <text x={0} y={300} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={96} fill="white">
            DISKON
          </text>
          <text x={0} y={420} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={74} fill="#0b1824">
            KHUSUS
          </text>
          <rect x={-170} y={460} width={340} height={8} rx={4} fill="white" opacity={0.6} />
        </g>
        {new Array(10).fill(0).map((_, i) => {
          const t = prog(frame, s(1.2) + i, s(1.2) + 18 + i);
          const a = (i / 10) * Math.PI * 2;
          return (
            <path
              key={i}
              d="M 0 -18 L 5 -5 L 18 0 L 5 5 L 0 18 L -5 5 L -18 0 L -5 -5 Z"
              fill={i % 2 ? GREEN : '#ffd166'}
              opacity={t > 0 && t < 1 ? 1 : 0}
              transform={`translate(${540 + Math.cos(a) * (200 + t * 260)} ${980 + Math.sin(a) * (200 + t * 330)}) scale(${1.4 * (1 - t)})`}
            />
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

/* ---------- Chat admin + end card ---------- */
export const ChatScene: React.FC = () => {
  const frame = useCurrentFrame();
  const phone = usePop(0, 13);
  const msg = 'Halo admin, mau ikut trip Uzbekistan 13 Januari 🙌';
  const typed = Math.floor(interpolate(frame, [4, 22], [0, msg.length], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
  const sent = usePop(26, 12);
  const end = prog(frame, 52, 64);
  const btn = 1 + 0.05 * Math.sin(frame / 4);
  return (
    <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 45%, #1f3d5c 0%, #0b1824 75%)'}}>
      <div
        style={{
          position: 'absolute',
          left: 240,
          top: 300,
          width: 600,
          height: 1180,
          borderRadius: 70,
          background: '#111',
          padding: 18,
          boxSizing: 'border-box',
          transform: `translateY(${(1 - phone) * 900}px) scale(${1 - end * 0.15})`,
          opacity: 1 - end,
          boxShadow: '0 40px 100px rgba(0,0,0,0.6)',
        }}
      >
        <div style={{width: '100%', height: '100%', borderRadius: 54, background: '#e8e1d6', overflow: 'hidden', fontFamily: FONT, position: 'relative'}}>
          <div style={{height: 150, background: '#1f6f5c', display: 'flex', alignItems: 'flex-end', padding: '0 28px 24px', gap: 18}}>
            <div style={{width: 64, height: 64, borderRadius: 99, background: GREEN, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 30, color: '#0b1824'}}>R</div>
            <div style={{color: 'white'}}>
              <div style={{fontWeight: 700, fontSize: 30}}>Admin Rehlata</div>
              <div style={{fontWeight: 500, fontSize: 20, opacity: 0.85}}>{frame > 34 ? 'mengetik...' : 'online'}</div>
            </div>
          </div>
          {sent > 0 && (
            <div
              style={{
                position: 'absolute',
                right: 24,
                top: 200,
                maxWidth: 420,
                background: '#d4f8c4',
                borderRadius: 26,
                padding: '20px 24px',
                fontSize: 27,
                fontWeight: 600,
                color: '#0b1824',
                transform: `scale(${sent})`,
                transformOrigin: '100% 0%',
              }}
            >
              {msg}
              <div style={{textAlign: 'right', fontSize: 18, opacity: 0.6, marginTop: 6}}>✓✓</div>
            </div>
          )}
          {/* input bar */}
          <div style={{position: 'absolute', left: 20, right: 20, bottom: 24, display: 'flex', gap: 14}}>
            <div style={{flex: 1, background: 'white', borderRadius: 40, padding: '20px 24px', fontSize: 24, fontWeight: 500, color: '#0b1824', minHeight: 34}}>
              {sent > 0 ? '' : msg.slice(0, typed)}
              {sent > 0 ? '' : <span style={{opacity: frame % 16 < 8 ? 1 : 0}}>|</span>}
            </div>
            <div style={{width: 76, height: 76, borderRadius: 99, background: '#1f6f5c', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <svg width={34} height={34} viewBox="0 0 24 24"><path d="M2 21 L23 12 L2 3 L2 10 L17 12 L2 14 Z" fill="white" /></svg>
            </div>
          </div>
        </div>
      </div>
      {/* end card */}
      <AbsoluteFill style={{opacity: end, alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 40}}>
        <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 120, color: 'white', letterSpacing: 2}}>
          Rehlata<span style={{color: GREEN}}>.</span>
        </div>
        <div style={{fontFamily: FONT, fontWeight: 600, fontSize: 40, color: 'rgba(255,255,255,0.85)'}}>Trip Uzbekistan · 13 Januari</div>
        <div
          style={{
            marginTop: 30,
            background: GREEN,
            color: '#0b1824',
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: 44,
            padding: '26px 60px',
            borderRadius: 999,
            transform: `scale(${btn})`,
          }}
        >
          Chat admin sekarang
        </div>
      </AbsoluteFill>
      <Snow count={40} opacity={0.4} speed={0.5} seed="ch" />
    </AbsoluteFill>
  );
};
