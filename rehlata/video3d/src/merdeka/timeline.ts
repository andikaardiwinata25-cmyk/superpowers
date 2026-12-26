import {Vector3, CatmullRomCurve3} from 'three';

export type V3 = [number, number, number];
export const FPS = 30;
export const DURATION = 69.6;

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const prog = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const smooth = (k: number) => k * k * (3 - 2 * k);
const inOut = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const out = (k: number) => 1 - Math.pow(1 - k, 2.4);

/** The city clock stops while "waktu berhenti". */
export const FREEZE: [number, number] = [34.1, 38.5];
export const freezeAmount = (t: number) => smooth(prog(t, FREEZE[0], FREEZE[0] + 0.35)) * (1 - smooth(prog(t, FREEZE[1] - 0.2, FREEZE[1] + 0.3)));
export const worldTime = (t: number) => (t < FREEZE[0] ? t : t < FREEZE[1] ? FREEZE[0] : t - (FREEZE[1] - FREEZE[0]));

// ---- Courier ---------------------------------------------------------------
type Leg = {t0: number; t1: number; pts: [number, number][]; from: number; v: number};
const LEGS: Leg[] = [
  {t0: 7.4, t1: 14.2, pts: [[424, 91], [408, 36], [377, -68], [365, -106], [351, -156], [339, -193], [320, -259]], from: 40, v: 13},
  {t0: 19.0, t1: 21.2, pts: [[339, -290], [436, -341], [508, -375]], from: 40, v: 8},
  {t0: 26.2, t1: 29.6, pts: [[-150, -439], [-179, -439], [-379, -440]], from: 110, v: 9},
  {t0: 38.5, t1: 41.6, pts: [[-486, 60], [-487, 3], [-483, -227]], from: 5, v: 9},
];
export type Courier = {mode: 'ride' | 'stand'; p: V3; yaw: number; bike?: V3; bikeYaw?: number; moving: boolean};
export const courierAt = (t: number): Courier => {
  if (t < 7.4) return {mode: 'stand', p: [419, 0, 118], yaw: -1.75, bike: [420.2, 0, 120.4], bikeYaw: 0.5, moving: false};
  if (t >= 46) return {mode: 'stand', p: [0, 0, 118], yaw: Math.PI, bike: [-1.75, 0, 117.6], bikeYaw: 2.2, moving: false};
  if (t >= 29.6 && t < 38.5) return {mode: 'ride', p: [-503.5, 0, 87.6], yaw: 0.95, moving: false};
  const leg = LEGS.find((l) => t < l.t1) ?? LEGS[LEGS.length - 1];
  let d = leg.from + (t - leg.t0) * leg.v;
  for (let i = 0; i < leg.pts.length - 1; i++) {
    const [ax, az] = leg.pts[i], [bx, bz] = leg.pts[i + 1];
    const L = Math.hypot(bx - ax, bz - az);
    if (d <= L || i === leg.pts.length - 2) {
      const k = d / L;
      return {mode: 'ride', p: [lerp(ax, bx, k), 0, lerp(az, bz, k)], yaw: Math.atan2(-(bx - ax), -(bz - az)), moving: true};
    }
    d -= L;
  }
  throw new Error('unreachable');
};

// ---- Camera ----------------------------------------------------------------
type Key = {p: V3; l: V3; f?: number; r?: number};
type Shot = {t: number; k: Key[]; ease?: (k: number) => number; rel?: boolean; shake?: number};
// rel: positions are relative to the courier (x = right, z = behind)
const SHOTS: Shot[] = [
  {t: 0, ease: out, shake: 0.5, k: [
    {p: [20, 190, -120], l: [330, 10, 110], f: 60, r: -0.16},
    {p: [250, 105, -30], l: [385, 12, 125], f: 62, r: -0.1},
    {p: [462, 38, 10], l: [388, 13, 118], f: 60, r: 0.1},
    {p: [470, 9, 62], l: [392, 13, 126], f: 62, r: 0.03}]},
  {t: 3.7, k: [
    {p: [425.6, 1.15, 115.6], l: [417, 2.4, 119.4], f: 58},
    {p: [424.2, 1.45, 121.6], l: [417.6, 2.0, 118.6], f: 54},
    {p: [422.6, 1.6, 122.6], l: [418.6, 1.5, 118.0], f: 46}]},
  {t: 7.4, rel: true, shake: 1, k: [
    {p: [1.9, 0.9, 4.6], l: [0, 1.25, -2], f: 66, r: 0.05},
    {p: [-1.6, 1.3, 4.6], l: [0, 1.3, -4], f: 68, r: -0.07},
    {p: [-3.4, 4.5, 9], l: [0, 4, -20], f: 70, r: 0.04}]},
  {t: 10.3, ease: inOut, shake: 0.6, k: [
    {p: [352, 16, -85], l: [372, 14, -330], f: 72, r: 0.05},
    {p: [255, 95, -190], l: [400, 14, -560], f: 62, r: 0.18},
    {p: [270, 62, -400], l: [412, 16, -615], f: 60, r: 0.1},
    {p: [352, 15, -492], l: [414, 21, -620], f: 66, r: -0.04}]},
  {t: 14.2, shake: 0.4, k: [
    {p: [366, 5, -520], l: [418, 24, -622], f: 74, r: 0.05},
    {p: [394, 6, -540], l: [416, 24, -620], f: 78, r: -0.03},
    {p: [418, 12, -546], l: [416, 30, -620], f: 74, r: -0.12}]},
  {t: 16.4, shake: 0.5, k: [
    {p: [470, 62, -545], l: [418, 34, -622], f: 60, r: 0.14},
    {p: [482, 70, -630], l: [414, 34, -622], f: 60, r: 0.1},
    {p: [440, 82, -704], l: [408, 28, -610], f: 62, r: 0.05}]},
  {t: 19.0, rel: true, shake: 0.7, k: [
    {p: [2.6, 1.0, -5.4], l: [-0.2, 1.6, 1], f: 60, r: -0.05},
    {p: [3.0, 1.5, -6.6], l: [0.3, 1.5, 1], f: 58, r: 0.05}]},
  {t: 21.0, ease: inOut, shake: 0.6, k: [
    {p: [330, 60, -330], l: [-60, 0, -480], f: 72, r: 0.25},
    {p: [40, 120, -300], l: [-300, 6, -560], f: 62, r: 0.12},
    {p: [-215, 48, -390], l: [-322, 8, -565], f: 60, r: -0.08},
    {p: [-300, 9, -448], l: [-326, 9, -550], f: 62}]},
  {t: 23.9, shake: 0.3, k: [
    {p: [-326, 2.2, -460], l: [-326, 9, -550], f: 60, r: 0.02},
    {p: [-327, 2.6, -486], l: [-326, 10, -550], f: 66},
    {p: [-338, 5, -522], l: [-322, 10, -552], f: 76, r: -0.07}]},
  {t: 26.6, rel: true, shake: 0.5, k: [
    {p: [-5.2, 0.8, -4.4], l: [1, 1.3, 0], f: 62, r: 0.05},
    {p: [-6.4, 1.3, 0.8], l: [1, 1.5, -0.4], f: 60, r: -0.03}]},
  {t: 29.0, ease: inOut, shake: 0.6, k: [
    {p: [-392, 40, -400], l: [-480, 5, -160], f: 74, r: -0.22},
    {p: [-420, 78, -150], l: [-540, 5, 80], f: 64, r: -0.12},
    {p: [-470, 24, 40], l: [-548, 7, 86], f: 64, r: 0.08},
    {p: [-488, 5, 72], l: [-530, 7, 86], f: 66}]},
  {t: 31.4, shake: 0.2, k: [
    {p: [-499.5, 1.5, 78], l: [-514, 5.6, 86], f: 64, r: 0.03},
    {p: [-501.2, 1.7, 81], l: [-514, 5.4, 85.6], f: 60, r: -0.02}]},
  {t: 34.1, shake: 0, k: [
    {p: [-501, 1.7, 81.5], l: [-510.5, 4.2, 86], f: 62, r: -0.02},
    {p: [-497.2, 1.9, 85.5], l: [-508, 3.9, 86.2], f: 62, r: 0.03},
    {p: [-497.4, 2.4, 92.5], l: [-507, 2.5, 85.6], f: 62, r: 0.06},
    {p: [-500.6, 3.2, 97.5], l: [-507.5, 2.2, 85.4], f: 60, r: 0.02}]},
  {t: 38.7, ease: inOut, shake: 0.6, k: [
    {p: [-440, 24, 110], l: [-200, 40, 40], f: 72, r: 0.2},
    {p: [-300, 60, 130], l: [0, 55, 0], f: 62, r: 0.08},
    {p: [-140, 22, 96], l: [0, 58, 0], f: 72, r: -0.06},
    {p: [-52, 6, 62], l: [0, 48, 0], f: 84, r: -0.04}]},
  {t: 41.8, shake: 0.5, ease: (k) => Math.pow(k, 1.25), k: [
    {p: [-48, 5, 50], l: [0, 34, 0], f: 84, r: 0.05},
    {p: [30, 40, 40], l: [0, 62, 0], f: 74, r: 0.14},
    {p: [34, 88, -14], l: [0, 104, 0], f: 66, r: 0.1},
    {p: [-6, 122, -27], l: [1, 123, 0], f: 60, r: 0.02},
    {p: [-20, 131, 8], l: [1, 124.5, 1], f: 58, r: -0.08}]},
  {t: 46.2, ease: (k) => k * k * k * 0.92 + k * 0.08, shake: 0.4, k: [
    {p: [-16, 205, 60], l: [1, 0, 92], f: 70, r: 0.6},
    {p: [-3, 90, 112], l: [0, 0, 117], f: 74, r: 0.25},
    {p: [0, 6, 120], l: [0, 0, 118], f: 78}]},
  {t: 48.0, k: [
    {p: [1.1, 1.0, 122.4], l: [0, 2.5, 117], f: 56, r: 0.02},
    {p: [0.3, 1.3, 121.6], l: [0, 2.15, 117], f: 52}]},
  {t: 50.4, k: [
    {p: [-0.5, 1.45, 120.4], l: [0, 1.4, 118], f: 50},
    {p: [-0.2, 1.7, 120.1], l: [0, 1.45, 118], f: 46}]},
  {t: 52.8, shake: 0.4, ease: smooth, k: [
    {p: [-95, 5, 128], l: [10, 52, -14], f: 76, r: 0.03},
    {p: [-165, 40, 205], l: [60, 50, -90], f: 68, r: 0.05},
    {p: [-255, 105, 300], l: [90, 40, -170], f: 60, r: 0.02}]},
  {t: 55.7, shake: 0.4, ease: smooth, k: [
    {p: [-740, 78, 128], l: [-200, 26, 70], f: 66, r: -0.05},
    {p: [-880, 175, 150], l: [-150, 18, 74], f: 52, r: 0}]},
  {t: 58.7, shake: 0.3, ease: (k) => 1 - Math.pow(1 - k, 1.6), k: [
    {p: [150, 190, 560], l: [0, 40, -90], f: 62, r: 0.06},
    {p: [50, 700, 1040], l: [-60, 0, -110], f: 67, r: 0.03},
    {p: [-75, 1130, 1200], l: [-78, 0, -40], f: 71}]},
];
export const CUTS = SHOTS.map((s) => s.t);

const curves = SHOTS.map((s) => {
  const mk = (sel: (k: Key) => V3) => new CatmullRomCurve3(s.k.map((k) => new Vector3(...sel(k))), false, 'centripetal');
  return {p: mk((k) => k.p), l: mk((k) => k.l)};
});
const along = (vals: number[], k: number) => {
  const x = k * (vals.length - 1), i = Math.min(vals.length - 2, Math.floor(x));
  return vals.length === 1 ? vals[0] : lerp(vals[i], vals[i + 1], smooth(x - i));
};
const wob = (t: number, s: number) => Math.sin(t * 1.9 + s) * 0.5 + Math.sin(t * 4.3 + s * 2.1) * 0.3 + Math.sin(t * 9.7 + s * 3.7) * 0.2;

export type Cam = {p: Vector3; l: Vector3; fov: number; roll: number; shot: number};
export const cameraAt = (t: number, forceShot?: number): Cam => {
  let i = forceShot ?? SHOTS.findIndex((s, k) => t >= s.t && (k === SHOTS.length - 1 || t < SHOTS[k + 1].t));
  if (i < 0) i = 0;
  const s = SHOTS[i], end = SHOTS[i + 1]?.t ?? DURATION;
  const k = (s.ease ?? ((x: number) => x))((t - s.t) / (end - s.t) < 0 ? 0 : clamp((t - s.t) / (end - s.t)));
  const p = curves[i].p.getPoint(k), l = curves[i].l.getPoint(k);
  if (s.rel) {
    const c = courierAt(clamp(t, s.t, end - 1e-3)), o = new Vector3(...c.p), up = new Vector3(0, 1, 0);
    p.applyAxisAngle(up, c.yaw).add(o);
    l.applyAxisAngle(up, c.yaw).add(o);
  }
  const sh = (s.shake ?? 0) * Math.min(1, p.distanceTo(l) / 60 + 0.05);
  p.x += wob(t, 1) * sh * 0.5; p.y += wob(t, 2) * sh * 0.3; l.x += wob(t, 3) * sh; l.y += wob(t, 4) * sh;
  return {p, l, fov: along(s.k.map((q) => q.f ?? 60), k), roll: along(s.k.map((q) => q.r ?? 0), k) + wob(t, 5) * 0.006 * (s.shake ?? 0), shot: i};
};

// ---- Scan: hologram <-> night city ------------------------------------------
type Scan = {at: [number, number]; a: number; b: number; c?: number; d?: number; max?: number};
const SCANS: Scan[] = [
  {at: [410, 122], a: 1.2, b: 3.4, c: 9.8, d: 10.9},
  {at: [416, -600], a: 12.7, b: 14.1, c: 20.5, d: 21.4},
  {at: [-326, -560], a: 22.6, b: 24.0, c: 28.6, d: 29.4},
  {at: [-530, 85], a: 30.2, b: 31.4, c: 38.5, d: 39.4},
  {at: [0, 0], a: 40.1, b: 41.8, c: 58.7, d: 60.3},
];
export const scanAt = (t: number): [number, number, number] => {
  for (const s of SCANS) {
    if (t >= s.a && t < (s.d ?? 1e9)) {
      const up = Math.pow(prog(t, s.a, s.b), 2.2), down = Math.pow(1 - prog(t, s.c ?? 1e9, s.d ?? 1e9), 1.6);
      const wide = t < (s.c ?? 1e9) ? prog(t, s.b, s.b + 0.5) : Math.pow(1 - prog(t, s.c!, s.c! + 0.35), 2);
      return [s.at[0], s.at[1], 3600 * up * down * (up < 1 ? 0.28 + 0.72 * up : 1) + 9000 * wide];
    }
  }
  return [0, 0, 0];
};

export const FLASHES: [number, number, string][] = [
  // time, decay, colour
  [3.7, 0.18, '#dfffee'], [14.2, 0.16, '#dfffee'], [19.0, 0.12, '#dfffee'], [23.9, 0.12, '#fff3da'],
  [31.4, 0.14, '#dfffee'], [48.0, 0.4, '#f2fff8'], [55.7, 0.12, '#fff1ee'], [51.75, 0.85, '#fff1ee'],
];
export const flashAt = (t: number) => {
  let best = {a: 0, c: '#ffffff'};
  for (const [at, d, c] of FLASHES) {
    const a = t >= at ? Math.exp(-((t - at) / d) * 2.2) : t > at - 0.12 ? prog(t, at - 0.12, at) : 0;
    if (a > best.a) best = {a: a * 0.9, c};
  }
  return best;
};
export const glitchAt = (t: number) => {
  let g = 0;
  for (const at of [10.35, 21.0, 29.0, 34.1, 38.6, 58.75]) g = Math.max(g, t >= at - 0.1 && t < at + 0.35 ? 1 - Math.abs(t - at) / 0.4 : 0);
  return g;
};

/** Beam start times: Gambir, Istiqlal, Istana, Museum, Monas. */
export const BEAMS = [55.95, 53.1, 58.0, 56.55, 52.85];

export const STOPS = [
  {id: 'gambir', name: 'STASIUN GAMBIR', at: [390, 34, 132] as V3, from: 0, note: 'JL. MEDAN MERDEKA TIMUR'},
  {id: 'istiqlal', name: 'MASJID ISTIQLAL', at: [416, 58, -623] as V3, from: 10.6, note: 'ISTIQLAL = MERDEKA'},
  {id: 'istana', name: 'ISTANA MERDEKA', at: [-326, 26, -575] as V3, from: 21.0, note: 'JL. MEDAN MERDEKA UTARA'},
  {id: 'museum', name: 'MUSEUM NASIONAL', at: [-545, 22, 85] as V3, from: 29.0, note: 'JL. MEDAN MERDEKA BARAT'},
  {id: 'monas', name: 'MONAS', at: [0, 136, 0] as V3, from: 38.7, note: 'TUGU KEMERDEKAAN'},
];
export const stopIndex = (t: number) => STOPS.reduce((a, s, i) => (t >= s.from ? i : a), 0);
export const ARRIVE = [3.2, 13.9, 23.9, 31.4, 41.6];

export const weightAt = (t: number) =>
  0.4 + 1.6 * smooth(prog(t, 17.6, 20.6)) + 2.4 * smooth(prog(t, 27, 29)) + 3.6 * smooth(prog(t, 36.2, 38.2)) + 5.2 * smooth(prog(t, 46.4, 48));

export const ROUTE: [number, number][] = [
  [419, 118], [430, 118], [410, 36], [379, -68], [353, -156], [322, -259], [321, -271], [339, -292], [380, -312], [400, -430], [402, -500],
  [396, -430], [339, -292], [283, -291], [266, -300], [262, -386], [245, -419], [207, -448], [30, -465], [-160, -467], [-326, -452],
  [-440, -428], [-445, -350], [-453, 31], [-453, 76], [-487, 85], [-453, 86], [-300, 60], [-120, 60], [-20, 100], [0, 118],
];
/** Route progress (0..1 along the points) per stop. */
export const routeAt = (t: number) => {
  const cum = [0];
  for (let i = 1; i < ROUTE.length; i++) cum.push(cum[i - 1] + Math.hypot(ROUTE[i][0] - ROUTE[i - 1][0], ROUTE[i][1] - ROUTE[i - 1][1]));
  const at = (i: number) => cum[i] / cum[cum.length - 1];
  const legs: [number, number, number, number][] = [[7.4, 13.6, 0, 10], [21, 23.6, 10, 20], [29, 31, 20, 25], [38.7, 41.4, 25, 30]];
  let v = 0;
  for (const [a, b, i, j] of legs) if (t >= a) v = lerp(at(i), at(j), smooth(prog(t, a, b)));
  return v;
};

/** Shots whose line of sight must stay clear of ordinary buildings. */
export const SHOTS_SIGHT = [0, 1, 4, 5, 6, 8, 9, 11, 12, 14, 16, 17, 18];
