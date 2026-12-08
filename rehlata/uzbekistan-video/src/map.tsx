import React, {useMemo} from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {geoMercator, geoPath, geoGraticule10} from 'd3-geo';
import {feature} from 'topojson-client';
import world from 'world-atlas/countries-50m.json';
import {CYAN, FONT, GREEN, ORANGE, Pin, prog, s, Snow, usePop} from './ui';

const countries = (feature(world as any, (world as any).objects.countries) as any).features as any[];
const UZ_ID = '860';
const EUROPE = new Set(['250', '276', '380', '724', '826', '056', '528', '756', '040', '616', '203', '208', '620', '372', '348', '642', '100', '300']);

type Cam = {lon: number; lat: number; scale: number};

const lerpCam = (a: Cam, b: Cam, t: number): Cam => ({
  lon: a.lon + (b.lon - a.lon) * t,
  lat: a.lat + (b.lat - a.lat) * t,
  scale: Math.exp(Math.log(a.scale) + (Math.log(b.scale) - Math.log(a.scale)) * t),
});

const Compass: React.FC = () => (
  <svg width={60} height={60} style={{position: 'absolute', right: 70, top: 60}}>
    <circle cx={30} cy={30} r={26} fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth={2} />
    <path d="M 30 8 L 36 30 L 30 26 L 24 30 Z" fill={ORANGE} />
    <path d="M 30 52 L 36 30 L 30 34 L 24 30 Z" fill="rgba(255,255,255,0.7)" />
  </svg>
);

const BaseMap: React.FC<{cam: Cam; uzGlow: number; euro: number; children?: (proj: any) => React.ReactNode}> = ({
  cam,
  uzGlow,
  euro,
  children,
}) => {
  const proj = geoMercator().center([cam.lon, cam.lat]).scale(cam.scale).translate([540, 900]);
  const path = geoPath(proj);
  const grat = useMemo(() => geoGraticule10(), []);
  return (
    <svg width={1080} height={1920} style={{position: 'absolute'}}>
      <rect width={1080} height={1920} fill="#0b1824" />
      <path d={path(grat) ?? ''} fill="none" stroke="rgba(120,180,200,0.08)" strokeWidth={1.5} />
      {countries.map((c) => {
        const isUz = c.id === UZ_ID;
        const isEu = EUROPE.has(c.id);
        let fill = '#1c3a33';
        if (isEu) fill = euro > 0 ? `rgba(70,110,160,${0.35 + 0.4 * euro})` : fill;
        if (isUz) fill = 'none';
        return (
          <path
            key={c.id ?? c.properties.name}
            d={path(c) ?? ''}
            fill={fill}
            stroke={isUz ? GREEN : '#335f54'}
            strokeWidth={isUz ? 2 + 3 * uzGlow : 1.2}
          />
        );
      })}
      {(() => {
        const uz = countries.find((c) => c.id === UZ_ID);
        const d = path(uz) ?? '';
        const h = 4 + 10 * uzGlow;
        return (
          <g>
            {new Array(8).fill(0).map((_, i) => (
              <path key={i} d={d} transform={`translate(0 ${h - (i * h) / 8})`} fill="#1f5c43" stroke="none" />
            ))}
            <path d={d} fill={`rgba(70,175,120,${0.4 + 0.6 * uzGlow})`} stroke={GREEN} strokeWidth={2 + 3 * uzGlow} />
          </g>
        );
      })()}
      {children?.(proj)}
    </svg>
  );
};

/** tilted 3D map plane like the reference videos */
const Tilt: React.FC<{children: React.ReactNode; tilt?: number}> = ({children, tilt = 38}) => (
  <AbsoluteFill style={{perspective: 1500, perspectiveOrigin: '50% 30%', background: '#0b1824'}}>
    <AbsoluteFill style={{transform: `rotateX(${tilt}deg) scale(1.55)`, transformOrigin: '50% 47%'}}>{children}</AbsoluteFill>
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #0b1824 0%, rgba(11,24,36,0.85) 14%, rgba(11,24,36,0) 34%)'}} />
  </AbsoluteFill>
);

/* Scene: "Ini bukan Eropa" -> pan to Uzbekistan */
export const NotEuropeScene: React.FC = () => {
  const frame = useCurrentFrame();
  const t = prog(frame, s(0.95), s(1.9));
  const cam = lerpCam({lon: 10, lat: 50, scale: 1000}, {lon: 63, lat: 41.5, scale: 2300}, t);
  const xPop = usePop(s(0.75), 9);
  const xOut = prog(frame, s(0.95), s(1.15));
  return (
    <AbsoluteFill>
      <Tilt tilt={30 + 12 * t}>
      <BaseMap cam={cam} uzGlow={prog(frame, s(1.6), s(2.1))} euro={1 - t}>
        {(proj) => {
          const [ex, ey] = proj([10, 50]);
          const [ux, uy] = proj([64.5, 41.4]);
          return (
            <>
              <g opacity={1 - xOut} transform={`translate(${ex} ${ey}) scale(${xPop})`}>
                <circle r={130} fill="none" stroke="#ff4d4d" strokeWidth={14} />
                <path d="M -80 -80 L 80 80 M 80 -80 L -80 80" stroke="#ff4d4d" strokeWidth={22} strokeLinecap="round" />
              </g>
              <text
                x={ux}
                y={uy + 10}
                textAnchor="middle"
                fontFamily={FONT}
                fontWeight={800}
                fontSize={44}
                fill="white"
                letterSpacing={4}
                opacity={prog(frame, s(1.7), s(2.1))}
              >
                UZBEKISTAN
              </text>
            </>
          );
        }}
      </BaseMap>
      </Tilt>
      <Compass />
      {frame < s(1.0) && <Pin x={540} y={560} at={s(0.1)} label="Eropa?" dot={ORANGE} size={34} />}
      <Pin x={540} y={1420} at={s(1.95)} label="Asia Tengah, bukan Eropa" dot={ORANGE} />
    </AbsoluteFill>
  );
};

const CITIES: {name: string; ll: [number, number]}[] = [
  {name: 'Tashkent', ll: [69.24, 41.31]},
  {name: 'Samarkand', ll: [66.97, 39.65]},
  {name: 'Bukhara', ll: [64.42, 39.77]},
];

/* Scene: Afrosiyob high-speed train route */
export const RouteScene: React.FC = () => {
  const frame = useCurrentFrame();
  const cam = lerpCam({lon: 66.5, lat: 40.6, scale: 5200}, {lon: 66.8, lat: 40.4, scale: 6200}, prog(frame, 0, s(2.8)));
  const draw = prog(frame, s(0.4), s(2.6));
  return (
    <AbsoluteFill>
      <Tilt tilt={40}>
      <BaseMap cam={cam} uzGlow={1} euro={0}>
        {(proj) => {
          const pts = CITIES.map((c) => proj(c.ll) as [number, number]);
          // polyline length
          const segs = [Math.hypot(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]), Math.hypot(pts[2][0] - pts[1][0], pts[2][1] - pts[1][1])];
          const total = segs[0] + segs[1];
          const d = `M ${pts[0][0]} ${pts[0][1]} L ${pts[1][0]} ${pts[1][1]} L ${pts[2][0]} ${pts[2][1]}`;
          const at = draw * total;
          let tx: number, ty: number, ang: number;
          if (at <= segs[0]) {
            const k = at / segs[0];
            tx = pts[0][0] + (pts[1][0] - pts[0][0]) * k;
            ty = pts[0][1] + (pts[1][1] - pts[0][1]) * k;
            ang = Math.atan2(pts[1][1] - pts[0][1], pts[1][0] - pts[0][0]);
          } else {
            const k = (at - segs[0]) / segs[1];
            tx = pts[1][0] + (pts[2][0] - pts[1][0]) * k;
            ty = pts[1][1] + (pts[2][1] - pts[1][1]) * k;
            ang = Math.atan2(pts[2][1] - pts[1][1], pts[2][0] - pts[1][0]);
          }
          return (
            <>
              <path d={d} fill="none" stroke="rgba(63,208,224,0.25)" strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" />
              <path
                d={d}
                fill="none"
                stroke={CYAN}
                strokeWidth={9}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray={total}
                strokeDashoffset={total * (1 - draw)}
              />
              {pts.map((p, i) => {
                const show = interpolate(draw, [i === 0 ? 0 : (i === 1 ? segs[0] : total) / total - 0.02, (i === 0 ? 0.02 : (i === 1 ? segs[0] : total) / total)], [0, 1], {
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                });
                return (
                  <g key={i} opacity={i === 0 ? 1 : show}>
                    <circle cx={p[0]} cy={p[1]} r={20} fill={ORANGE} stroke="white" strokeWidth={5} />
                    <text
                      x={p[0] + (i === 0 ? 0 : 0)}
                      y={p[1] - 40}
                      textAnchor="middle"
                      fontFamily={FONT}
                      fontWeight={700}
                      fontSize={36}
                      fill="white"
                      style={{paintOrder: 'stroke'}}
                      stroke="#0b1824"
                      strokeWidth={8}
                    >
                      {CITIES[i].name}
                    </text>
                  </g>
                );
              })}
              {/* train */}
              <g transform={`translate(${tx} ${ty}) rotate(${(ang * 180) / Math.PI})`}>
                <rect x={-58} y={-17} width={116} height={34} rx={17} fill="white" />
                <path d="M 40 -17 Q 70 -17 70 0 Q 70 17 40 17 Z" fill="white" />
                <rect x={-50} y={-8} width={90} height={10} rx={5} fill="#1d4e9e" />
              </g>
            </>
          );
        }}
      </BaseMap>
      </Tilt>
      <Compass />
      <Snow count={40} opacity={0.5} speed={0.5} seed="rt" />
      <Pin x={540} y={1420} at={s(2.15)} label="Kereta cepat Afrosiyob · ±250 km/jam" size={30} dot={ORANGE} />
      <Pin x={540} y={420} at={s(0.3)} label="Pindah kota" />
    </AbsoluteFill>
  );
};
