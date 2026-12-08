import React from 'react';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  random,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

export const FONT = 'Montserrat, sans-serif';
export const GREEN = '#9CF27A';
export const CYAN = '#3fd0e0';
export const ORANGE = '#f0603f';

export const FontFaces: React.FC = () => (
  <style>
    {[500, 600, 700, 800]
      .map(
        (w) =>
          `@font-face{font-family:Montserrat;font-weight:${w};src:url(${staticFile(
            `fonts/Montserrat-${w}.ttf`,
          )}) format('truetype');}`,
      )
      .join('\n')}
  </style>
);

/** seconds -> frames */
export const s = (sec: number) => Math.round(sec * 30);

export const ease = Easing.bezier(0.45, 0, 0.2, 1);

export const prog = (frame: number, from: number, to: number, e = ease) =>
  interpolate(frame, [from, to], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: e,
  });

export const usePop = (at: number, damping = 12) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: frame - at, fps, config: {damping, stiffness: 180, mass: 0.6}});
};

/** Pin label in the style of the references: white pill + colored dot + leader line to a point. */
export const Pin: React.FC<{
  x: number; // pill center
  y: number;
  tx?: number; // target point of leader line
  ty?: number;
  at: number; // frame it appears (relative)
  label: string;
  dot?: string;
  size?: number;
}> = ({x, y, tx, ty, at, label, dot = CYAN, size = 30}) => {
  const frame = useCurrentFrame();
  const p = usePop(at);
  const line = prog(frame, at, at + 10);
  if (frame < at) return null;
  const hasLine = tx !== undefined && ty !== undefined;
  return (
    <>
      {hasLine && (
        <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
          <line
            x1={x}
            y1={y}
            x2={x + (tx! - x) * line}
            y2={y + (ty! - y) * line}
            stroke={CYAN}
            strokeWidth={3.5}
          />
          <circle cx={tx} cy={ty} r={9 * line} fill="none" stroke={CYAN} strokeWidth={3} />
          <circle cx={tx} cy={ty} r={4 * line} fill={CYAN} />
        </svg>
      )}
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

export const Snow: React.FC<{count?: number; opacity?: number; seed?: string; wind?: number; speed?: number}> = ({
  count = 120,
  opacity = 1,
  seed = 'snow',
  wind = 0.4,
  speed = 1,
}) => {
  const frame = useCurrentFrame();
  if (opacity <= 0) return null;
  return (
    <AbsoluteFill style={{opacity, pointerEvents: 'none'}}>
      <svg width={1080} height={1920}>
        {new Array(count).fill(0).map((_, i) => {
          const r = 2 + random(`${seed}r${i}`) * 6;
          const v = (1.2 + r * 0.45) * speed;
          const y = ((random(`${seed}y${i}`) * 2100 + frame * v) % 2100) - 90;
          const x0 = random(`${seed}x${i}`) * 1200 - 60;
          const x = x0 + Math.sin(frame / 25 + i) * 18 + frame * wind * (r / 4);
          return <circle key={i} cx={((x % 1200) + 1200) % 1200 - 60} cy={y} r={r} fill="white" opacity={0.55 + r / 16} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

export const Stars: React.FC<{count?: number; opacity?: number}> = ({count = 70, opacity = 1}) => {
  const frame = useCurrentFrame();
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', opacity}}>
      {new Array(count).fill(0).map((_, i) => (
        <circle
          key={i}
          cx={random(`sx${i}`) * 1080}
          cy={random(`sy${i}`) * 1000}
          r={1 + random(`sr${i}`) * 2.4}
          fill="#fff6d8"
          opacity={0.35 + 0.65 * Math.abs(Math.sin(frame / 14 + i * 1.7))}
        />
      ))}
    </svg>
  );
};

/** Slow continuous camera move wrapper: scale + translate over the scene. */
export const Camera: React.FC<{
  dur: number;
  from?: [number, number, number]; // scale, x, y
  to?: [number, number, number];
  children: React.ReactNode;
  origin?: string;
}> = ({dur, from = [1, 0, 0], to = [1.08, 0, 0], children, origin = '50% 50%'}) => {
  const frame = useCurrentFrame();
  const t = prog(frame, 0, dur, Easing.bezier(0.33, 0, 0.67, 1));
  const sc = from[0] + (to[0] - from[0]) * t;
  const x = from[1] + (to[1] - from[1]) * t;
  const y = from[2] + (to[2] - from[2]) * t;
  return (
    <AbsoluteFill style={{transform: `translate(${x}px,${y}px) scale(${sc})`, transformOrigin: origin}}>
      {children}
    </AbsoluteFill>
  );
};

/** Quick fade-in at scene start so hard cuts feel clean. */
export const FadeIn: React.FC<{frames?: number; children: React.ReactNode}> = ({frames = 6, children}) => {
  const frame = useCurrentFrame();
  return <AbsoluteFill style={{opacity: prog(frame, 0, frames)}}>{children}</AbsoluteFill>;
};

export const Watermark: React.FC = () => (
  <div
    style={{
      position: 'absolute',
      left: 54,
      top: 70,
      fontFamily: FONT,
      fontWeight: 600,
      fontSize: 26,
      color: 'rgba(255,255,255,0.8)',
      letterSpacing: 0.5,
      textShadow: '0 2px 6px rgba(0,0,0,0.5)',
    }}
  >
    @rehlata
  </div>
);

export const Vignette: React.FC = () => (
  <AbsoluteFill
    style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)'}}
  />
);
