import {Matrix4, PerspectiveCamera, Vector3} from 'three';
import {AbsoluteFill, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {
  ARRIVE, BEAMS, STOPS, V3, cameraAt, clamp, courierAt, freezeAmount, glitchAt, prog, scanAt, smooth, stopIndex, weightAt, worldTime,
} from './timeline';
import lines from './words.json';

const MONO = "'JetBrains Mono', monospace";
const GREEN = '#35e08c';
const RED = '#ff4a3d';
const KEYWORDS = /^(merdeka|gambir|istiqlal|berat|monas|gajah|berhenti|emas|benar|satu-satu|nama|persis)[.,:?]*$/i;
const CHARS = 'ABCDEFGHKLMNPRSTUVXYZ0123456789#/%';

const scramble = (text: string, k: number, frame: number) =>
  [...text].map((c, i) => (c === ' ' || i < k * text.length ? c : i < k * text.length + 4 ? CHARS[Math.floor(random(`${i}-${Math.floor(frame / 2)}`) * CHARS.length)] : ' ')).join('');

const project = (t: number, w: number, h: number) => {
  const c = cameraAt(t);
  const cam = new PerspectiveCamera(c.fov, w / h, 0.2, 6000);
  cam.position.copy(c.p); cam.lookAt(c.l); cam.rotateZ(c.roll); cam.updateMatrixWorld(true);
  const m = new Matrix4().copy(cam.projectionMatrix).multiply(cam.matrixWorldInverse);
  return (p: V3) => {
    const v = new Vector3(...p), d = v.distanceTo(c.p);
    const front = v.clone().sub(c.p).dot(c.l.clone().sub(c.p)) > 0;
    v.applyMatrix4(m);
    return {x: (v.x * 0.5 + 0.5) * w, y: (0.5 - v.y * 0.5) * h, d, ok: front && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.05};
  };
};

// The clock runs fast while flying through the hologram and stops with the city.
const clock = (t: number) => {
  let s = 22 * 3600 + 41 * 60 + worldTime(t);
  for (const [a, b, add] of [[10.4, 13.6, 420], [21, 23.4, 380], [29, 31, 300], [38.7, 41, 260]]) s += add * smooth(prog(t, a, b));
  const p = (v: number) => String(Math.floor(v)).padStart(2, '0');
  return `${p(s / 3600)}:${p((s / 60) % 60)}:${p(s % 60)}`;
};

const STATUS: [number, string][] = [
  [0, 'MENCARI LOKASI'], [1.3, 'LOKASI DIPINDAI'], [3.7, 'PAKET DIAMBIL'], [7.4, 'PAKET DIANTAR'], [10.3, 'MENUJU'], [13.2, 'LOKASI DIPINDAI'], [14.2, 'MASUK'],
  [16.4, 'MENYERAP CAHAYA'], [19, 'PAKET MAKIN BERAT'], [21, 'MENUJU'], [23.2, 'LOKASI DIPINDAI'], [24.4, 'NAMA COCOK'], [26.6, 'PENERIMA TIDAK ADA'], [29, 'MENUJU'], [30.6, 'LOKASI DIPINDAI'],
  [31.4, 'PATUNG GAJAH'], [34.1, 'WAKTU BERHENTI'], [36.2, 'MENYERAP CAHAYA'], [38.7, 'MENUJU'], [40.6, 'LOKASI DIPINDAI'], [41.8, 'MENDAKI TUGU'], [46.2, 'MENCARI PENERIMA'],
  [48, 'ALAMAT BENAR'], [50.9, 'PAKET DIBUKA'], [52.8, 'PENERIMA DITEMUKAN'], [58.7, 'PENGANTARAN SELESAI'],
];

const Title: React.FC<{text: string; size: number; color: string; k: number; frame: number}> = ({text, size, color, k, frame}) => (
  <div style={{fontSize: size, color, fontWeight: 800, letterSpacing: size * 0.02, whiteSpace: 'pre', textShadow: `0 0 34px ${color}66, 0 4px 18px #000a`}}>{scramble(text, k, frame)}</div>
);

export const Hud: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = frame / fps;
  const accent = t > 51.75 ? RED : GREEN;
  const at = project(t, width, height), cam = cameraAt(t), prev = cameraAt(t - 1 / 15, cam.shot);
  const speed = cam.p.distanceTo(prev.p) * 15 * 3.6;
  const i = stopIndex(t), stop = STOPS[i], since = t - Math.max(0.2, stop.from);
  const status = [...STATUS].reverse().find((s) => t >= s[0])!;
  const dist = Math.hypot(cam.p.x - stop.at[0], cam.p.z - stop.at[2]);
  const holo = scanAt(t)[2] < 700;
  const heading = ((Math.atan2(cam.l.x - cam.p.x, -(cam.l.z - cam.p.z)) * 180) / Math.PI + 360) % 360;
  const finale = smooth(prog(t, 61.8, 62.6));
  const ui = smooth(prog(t, 0.1, 0.8)) * (1 - glitchAt(t) * 0.5 * random(Math.floor(frame / 2)));
  const fz = freezeAmount(t);
  const co = courierAt(t);
  const tag = at([co.p[0], 1.2, co.p[2]]);
  const showTag = tag.ok && tag.d < 40 && ((t > 4.2 && t < 9.6) || (t > 19.1 && t < 21) || (t > 26.8 && t < 28.9) || (t > 35.6 && t < 38.6) || (t > 48.7 && t < 50.3));
  const box = clamp(1750 / Math.max(tag.d, 1.5) / (cam.fov / 60), 60, 520);
  const lat = -6.17539 - cam.p.z / 111320, lon = 106.82715 + cam.p.x / 110673;
  const corner = (s: React.CSSProperties) => <div style={{position: 'absolute', width: 34, height: 34, borderColor: '#dfeee6aa', borderStyle: 'solid', borderWidth: 0, ...s}} />;
  const dim = '#c9d8d0';

  return (
    <AbsoluteFill style={{fontFamily: MONO, color: '#eef6f1', opacity: ui, textShadow: '0 1px 8px #000c'}}>
      {corner({left: 36, top: 100, borderLeftWidth: 2, borderTopWidth: 2})}
      {corner({right: 36, top: 100, borderRightWidth: 2, borderTopWidth: 2})}
      {corner({left: 36, bottom: 250, borderLeftWidth: 2, borderBottomWidth: 2})}
      {corner({right: 36, bottom: 250, borderRightWidth: 2, borderBottomWidth: 2})}

      <AbsoluteFill style={{zIndex: -1, background: 'linear-gradient(#02050899, #02050855 14%, transparent 22%, transparent 68%, #020508a0 80%, #02050870 88%, transparent)'}} />
      {/* compass */}
      <div style={{position: 'absolute', top: 96, left: width / 2 - 190, width: 380, height: 44, overflow: 'hidden', opacity: 0.8, maskImage: 'linear-gradient(90deg,transparent,#000 25%,#000 75%,transparent)'}}>
        {Array.from({length: 48}, (_, k) => {
          const d = ((k * 7.5 - heading + 540) % 360) - 180;
          const n = ({0: 'U', 45: 'TL', 90: 'T', 135: 'TG', 180: 'S', 225: 'BD', 270: 'B', 315: 'BL'} as Record<number, string>)[k * 7.5];
          return Math.abs(d) < 48 ? (
            <div key={k} style={{position: 'absolute', left: 190 + d * 4, top: 0, transform: 'translateX(-50%)', fontSize: 17, textAlign: 'center'}}>
              {n ?? ''}<div style={{position: 'absolute', left: '50%', top: 26, width: 1.5, height: n ? 14 : 7, background: '#dfeee6'}} />
            </div>
          ) : null;
        })}
      </div>

      {/* title block */}
      <div style={{position: 'absolute', left: 60, top: 168}}>
        <div style={{fontSize: 21, letterSpacing: 3, color: dim}}>TEMPAT {i + 1}/5</div>
        <Title text={stop.name} size={56} color="#f4faf6" k={since / 0.7} frame={frame} />
        <div style={{fontSize: 25, fontWeight: 700, color: fz > 0.5 ? '#fff' : accent, marginTop: 4, letterSpacing: 1}}>
          <span style={{display: 'inline-block', width: 14, height: 14, background: 'currentColor', marginRight: 12, opacity: Math.floor(frame / 8) % 2 ? 1 : 0.25}} />
          {scramble(status[1], (t - status[0]) / 0.4, frame)}{status[1] === 'MENUJU' ? `  ${Math.round(dist)} M` : ''}
        </div>
      </div>
      <div style={{position: 'absolute', right: 60, top: 168, textAlign: 'right', fontSize: 19, lineHeight: 1.45, color: dim}}>
        <div style={{fontSize: 29, fontWeight: 700, color: fz > 0.5 && Math.floor(frame / 6) % 2 ? '#ffffff55' : '#fff'}}>{clock(t)}</div>
        <div>{Math.abs(lat).toFixed(4)}°S</div><div>{lon.toFixed(4)}°T</div>
        <div>ALT {Math.max(1, Math.round(cam.p.y))} M</div>
        <div style={{color: '#fff', fontWeight: 700}}>DRON {fz > 0.5 ? 0 : Math.round(speed)} KM/J</div>
      </div>

      {/* route list */}
      <div style={{position: 'absolute', left: 60, bottom: 292, fontSize: 19, lineHeight: 1.55, opacity: 0.95}}>
        <div style={{color: dim, letterSpacing: 3}}>RUTE</div>
        {STOPS.map((s, k) => {
          const done = k < i || (k === i && t > 52.8) || (k === 0 && t > 7.4), now = k === i && !done;
          return (
            <div key={s.id} style={{color: now ? '#fff' : done ? '#dbe8e0' : '#93a59b', fontWeight: now ? 800 : 500, whiteSpace: 'pre'}}>
              <span style={{color: accent}}>{done ? '■' : now && Math.floor(frame / 8) % 2 ? '▣' : '□'}</span> {s.name.padEnd(17)}
              <span style={{color: done || now ? accent : '#93a59b'}}>{done ? 'SELESAI' : now ? (t < ARRIVE[k] ? 'MENUJU' : 'DIPERIKSA') : 'MENUNGGU'}</span>
            </div>
          );
        })}
      </div>
      <div style={{position: 'absolute', right: 150, bottom: 292, textAlign: 'right', opacity: 1 - finale}}>
        <div style={{fontSize: 19, color: dim, letterSpacing: 2}}>BERAT PAKET</div>
        <div style={{fontSize: 46, fontWeight: 800, color: accent}}>{weightAt(t).toFixed(1)}<span style={{fontSize: 24}}> KG</span></div>
      </div>
      <div style={{position: 'absolute', left: 60, bottom: 258, fontSize: 14, color: '#b9c8c0', opacity: 0.85}}>Data peta © OpenStreetMap contributors · OpenMapTiles · OpenFreeMap</div>

      {/* hologram labels */}
      {STOPS.map((s, k) => {
        const p = at(s.at);
        const beam = t > 52.8 && t < 58.7, end = t >= 59.2;
        const on = end ? smooth(prog(t, 59.3 + k * 0.18, 59.8 + k * 0.18)) : beam ? smooth(prog(t, BEAMS[k] + 0.25, BEAMS[k] + 0.6)) : holo && p.d < 1100 && t > 0.4 ? 1 : 0;
        if (!p.ok || on === 0 || (beam && p.d < 60)) return null;
        const now = k === i || beam || end;
        const x = clamp(p.x, 195, width - 195), lift = beam || end ? 74 : 56;
        return (
          <div key={s.id} style={{position: 'absolute', left: x, top: p.y > 1150 && p.y < 1400 ? 1150 : Math.max(p.y, 420), opacity: on * (now ? 1 : 0.6)}}>
            <div style={{position: 'absolute', left: p.x - x, bottom: 0, width: 2, height: lift, background: now ? accent : '#dfeee6'}} />
            <div style={{position: 'absolute', bottom: lift + 4, transform: 'translateX(-50%)', textAlign: 'center', whiteSpace: 'nowrap', background: '#050a0fa8', padding: '5px 12px', border: `1px solid ${now ? accent : '#dfeee6'}55`}}>
              <div style={{fontSize: now ? 24 : 19, fontWeight: 800}}>{k + 1} {s.name}</div>
              {beam || end ? <div style={{fontSize: 18, fontWeight: 700, color: accent}}>{s.note}</div> : k === i ? <div style={{fontSize: 17, color: accent}}>DITUJU · {Math.round(p.d)} M</div> : null}
            </div>
          </div>
        );
      })}

      {/* parcel tracker */}
      {showTag ? (
        <div style={{position: 'absolute', left: tag.x - box / 2, top: tag.y - box / 2, width: box, height: box}}>
          {[[0, 0], [1, 0], [0, 1], [1, 1]].map(([a, b]) => (
            <div key={`${a}${b}`} style={{position: 'absolute', [a ? 'right' : 'left']: 0, [b ? 'bottom' : 'top']: 0, width: 24, height: 24, borderColor: accent, borderStyle: 'solid', borderWidth: 0, [a ? 'borderRightWidth' : 'borderLeftWidth']: 3, [b ? 'borderBottomWidth' : 'borderTopWidth']: 3}} />
          ))}
          <div style={{position: 'absolute', ...(tag.x + box / 2 > width - 330 ? {right: '100%', marginRight: 12} : {left: '100%', marginLeft: 12}), top: 0, background: '#050a0fb8', padding: '8px 14px', fontSize: 18, lineHeight: 1.4, whiteSpace: 'nowrap'}}>
            <div style={{color: accent, fontWeight: 800, fontSize: 21}}>PAKET 01</div>
            <div>BERAT {weightAt(t).toFixed(1)} KG</div><div>ALAMAT: MERDEKA</div>
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

export const Subtitles: React.FC = () => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  if (t > 62.2 || (t > 51.6 && t < 53)) return null;
  // One short phrase at a time: split lines after sentence punctuation or six words.
  const phrases = lines.flatMap((l) => {
    const out: (typeof l)[] = [[]];
    for (const w of l) {
      out[out.length - 1].push(w);
      if (/[.?]$/.test(w.w) || (/,$/.test(w.w) && out[out.length - 1].length > 2) || out[out.length - 1].length >= 6) out.push([]);
    }
    return out.filter((p) => p.length);
  });
  const i = phrases.findIndex((p, k) => t >= p[0].s - 0.05 && t < Math.min(p[p.length - 1].e + 0.55, phrases[k + 1]?.[0].s - 0.05 || 1e9));
  if (i < 0) return null;
  return (
    <div style={{position: 'absolute', top: 1225, left: 150, right: 150, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 700, fontSize: 45, lineHeight: 1.25, color: '#fff', textShadow: '0 0 5px #000, 0 2px 14px #000e, 0 0 32px #000a'}}>
      {phrases[i].map((w, k) => (
        <span key={k} style={{color: KEYWORDS.test(w.w) ? '#9CF27A' : '#fff', opacity: t >= w.s - 0.05 ? 1 : 0}}>{w.w}{' '}</span>
      ))}
    </div>
  );
};

export const BigText: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / useVideoConfig().fps;
  const pop = t >= 51.72 && t < 53.0;
  const k = prog(t, 51.72, 51.95), pk = smooth(k);
  const word = (s: string, at: number, size: number, color: string) => (t >= at ? <Title text={s} size={size} color={color} k={(t - at) / 0.45} frame={frame} /> : <div style={{height: size * 1.32}} />);
  return (
    <>
      {pop ? (
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: 1 - smooth(prog(t, 52.75, 53.0))}}>
          <div style={{fontFamily: 'Montserrat', fontWeight: 800, fontSize: 158, letterSpacing: 2, transform: `translateY(-330px) scale(${1.5 - 0.5 * pk + (t - 51.9) * 0.03})`, background: 'linear-gradient(#ff2d20 50%, #ffffff 50%)', WebkitBackgroundClip: 'text', color: 'transparent', filter: 'drop-shadow(0 6px 22px #000b)'}}>MERDEKA</div>
        </AbsoluteFill>
      ) : null}
      {t > 62.3 ? (
        <AbsoluteFill style={{background: `linear-gradient(transparent 53%, #03060ac0 62%, #03060a90 78%, transparent)`, opacity: smooth(prog(t, 62.2, 62.9))}}>
          <div style={{position: 'absolute', top: 1120, width: '100%', textAlign: 'center', fontFamily: MONO, lineHeight: 1.32}}>
            {word('SATU PAKET.', 62.5, 54, '#f4faf6')}
            {word('LIMA TEMPAT.', 64.22, 54, '#f4faf6')}
            {word('SATU MERDEKA.', 65.94, 104, RED)}
          </div>
        </AbsoluteFill>
      ) : null}
      <AbsoluteFill style={{background: '#000', opacity: 1 - prog(t, 0, 0.25) + smooth(prog(t, 68.7, 69.5))}} />
    </>
  );
};
