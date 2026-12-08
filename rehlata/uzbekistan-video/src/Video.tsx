import React from 'react';
import {AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig, spring} from 'remotion';
import words from './words.json';
import {FONT, FontFaces, GREEN, Vignette, Watermark} from './ui';
import {BukhariOrbit, KalyanTilt, MinorAzan, MinorCrane, RegistanNightWithStars, RegistanWinter, TowerCalendar, TowerTitle} from './three/scenes';
import {NotEuropeScene, RouteScene} from './map';
import {Book3D, Chat3D, Discount3D, Seat3D, Train3D} from './scenes3d_b';

export const DURATION = 1080; // 36 s

const SCENES: [number, number, React.FC][] = [
  [0, 112, RegistanNightWithStars],
  [112, 213, RegistanWinter],
  [213, 260, MinorCrane],
  [260, 334, KalyanTilt],
  [334, 405, NotEuropeScene],
  [405, 468, MinorAzan],
  [468, 535, BukhariOrbit],
  [535, 620, Book3D],
  [620, 704, RouteScene],
  [704, 800, Train3D],
  [800, 831, TowerTitle],
  [831, 893, TowerCalendar],
  [893, 929, Seat3D],
  [929, 993, Discount3D],
  [993, DURATION, Chat3D],
];

/* ---------- captions ---------- */
const KEYWORDS = new Set(
  ['muslim', 'Aladin', 'salju', 'Masjid', 'biru', 'Eropa', 'azan', 'Imam', 'Bukhari', 'hadisnya', 'Afrosiyob', 'jendela', '13', 'Januari', 'seatmu', 'diskon', 'khusus', 'admin'],
);
type W = {text: string; start: number; end: number; sentenceStart?: boolean};
const phrases: W[][] = (() => {
  const out: W[][] = [];
  let cur: W[] = [];
  (words as W[]).forEach((w, i) => {
    const prev = cur[cur.length - 1];
    if (cur.length && (w.sentenceStart || cur.length >= 4 || /[,.!?]$/.test(prev.text) || w.start - prev.end > 0.25)) {
      out.push(cur);
      cur = [];
    }
    cur.push(w);
  });
  if (cur.length) out.push(cur);
  return out;
})();

const captionY = (t: number) => {
  if (t >= 29.76 && t < 30.98) return 1590;
  if (t >= 30.98 && t < 33.1) return 1330;
  if (t >= 33.1) return 1590;
  return 1215;
};

const Captions: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  if (t >= 26.6 && t < 27.75) return null; // the title card already says it
  const idx = phrases.findIndex((p, i) => t >= p[0].start - 0.05 && (i === phrases.length - 1 ? t < p[p.length - 1].end + 0.4 : t < phrases[i + 1][0].start - 0.05));
  if (idx < 0) return null;
  const p = phrases[idx];
  const pf = Math.round(p[0].start * fps);
  const appear = spring({frame: frame - pf, fps, config: {damping: 16, stiffness: 220}});
  return (
    <div
      style={{
        position: 'absolute',
        left: 130,
        width: 820,
        top: captionY(t),
        textAlign: 'center',
        fontFamily: FONT,
        fontWeight: 700,
        fontSize: 46,
        lineHeight: 1.25,
        color: 'white',
        transform: `translateY(${(1 - appear) * 14}px)`,
        opacity: appear,
        textShadow: '0 0 3px rgba(0,0,0,0.9), 0 2px 6px rgba(0,0,0,0.9), 0 0 26px rgba(0,0,0,0.65)', WebkitTextStroke: '1.5px rgba(0,0,0,0.55)', paintOrder: 'stroke fill',
      }}
    >
      {p.map((w, i) => {
        const spoken = t >= w.start - 0.03;
        const clean = w.text.replace(/[,.!?]/g, '');
        const key = KEYWORDS.has(clean);
        const wp = spring({frame: frame - Math.round(w.start * fps), fps, config: {damping: 12, stiffness: 260}});
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              margin: '0 7px',
              color: key && spoken ? GREEN : 'white',
              opacity: spoken ? 1 : 0.5,
              transform: `scale(${spoken ? interpolate(wp, [0, 1], [1.12, 1]) : 1})`,
            }}
          >
            {w.text}
          </span>
        );
      })}
    </div>
  );
};

/* ---------- sound design ---------- */
type Sfx = [string, number, number]; // file, frame, volume
const cuts = [213, 334, 405, 468, 535, 620, 704, 831, 893, 929, 993];
const pops = [57, 130, 186, 219, 261, 337, 392, 420, 504, 513, 543, 565, 629, 685, 716, 767, 879, 895, 907];
const typing = [4, 7, 10, 13, 16, 19, 22].map((f) => 993 + f);
const SFX: Sfx[] = [
  ...cuts.map((f): Sfx => ['whoosh', f - 4, 0.45]),
  ...pops.map((f): Sfx => ['pop', f, 0.3]),
  ['chime', 112, 0.35],
  ['chime', 405, 0.2],
  ['switch', 356, 0.6],
  ['boom', 356, 0.35],
  ['page-turn', 555, 0.6],
  ['page-turn', 831, 0.5],
  ['riser', 764, 0.35],
  ['boom', 800, 0.8],
  ['whip', 800, 0.35],
  ['ding', 849, 0.3],
  ['mouse-click', 909, 0.7],
  ['whip', 965, 0.45],
  ['ding', 969, 0.3],
  ...typing.map((f): Sfx => ['mouse-click', f, 0.15]),
  ['snapchat-notification', 1019, 0.45],
  ['chime', 1045, 0.3],
];

const fadeVol = (from: number, to: number, max: number, fade = 15) => (f: number) =>
  interpolate(f, [0, fade, to - from - fade, to - from], [0, max, max, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

export const Video: React.FC = () => (
  <AbsoluteFill style={{background: '#0b1824'}}>
    <FontFaces />
    {SCENES.map(([from, to, Comp]) => (
      <Sequence key={from} from={from} durationInFrames={to - from}>
        <Comp />
      </Sequence>
    ))}
    <Vignette />
    <Watermark />
    <Captions />

    <Audio src={staticFile('vo.mp3')} volume={1} />
    <Audio src={staticFile('sfx/pad.wav')} volume={fadeVol(0, DURATION, 0.09, 30)} />
    <Sequence from={100} durationInFrames={700}>
      <Audio src={staticFile('sfx/wind.wav')} volume={fadeVol(100, 800, 0.16, 25)} />
    </Sequence>
    <Sequence from={620} durationInFrames={180}>
      <Audio src={staticFile('sfx/train.wav')} volume={0.3} />
    </Sequence>
    {SFX.map(([file, f, v], i) => (
      <Sequence key={i} from={f} durationInFrames={90}>
        <Audio src={staticFile(`sfx/${file}.wav`)} volume={v} />
      </Sequence>
    ))}
  </AbsoluteFill>
);
