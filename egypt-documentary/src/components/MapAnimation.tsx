import React, {useMemo} from 'react';
import {geoGraticule10, geoOrthographic, geoPath} from 'd3-geo';
import {feature} from 'topojson-client';
import type {FeatureCollection, Geometry} from 'geojson';
import world from 'world-atlas/countries-110m.json';
import {interpolate, useCurrentFrame} from 'remotion';
import {COLORS, FONTS} from '../config/theme';
import {EASE_IN_OUT, EASE_OUT, progress} from './anim';

export type MapKey = {at: number; lon: number; lat: number; scale: number};

type Props = {
	keys: MapKey[]; // camera keyframes (frames relative to Sequence)
	width?: number;
	height?: number;
	cx?: number;
	cy?: number;
	highlight?: {id: string; at: number; label: string; labelLonLat: [number, number]};
	marker?: {lon: number; lat: number; at: number; label: string; sub?: string};
	nileAt?: number;
};

const countries = feature(
	world as never,
	(world as unknown as {objects: {countries: never}}).objects.countries,
) as unknown as FeatureCollection<Geometry, {name: string}>;

// Approximate course of the Nile (lon, lat) from Lake Nasser to the Delta (illustrative).
const NILE: [number, number][] = [
	[31.35, 21.8], [32.4, 22.8], [32.9, 24.1], [32.75, 25.3], [32.64, 25.7], [32.73, 26.16],
	[31.9, 26.5], [31.18, 27.18], [30.75, 28.1], [31.1, 29.07], [31.23, 30.04], [31.05, 30.45],
];
const NILE_W: [number, number][] = [[31.05, 30.45], [30.75, 30.9], [30.42, 31.42]];
const NILE_E: [number, number][] = [[31.05, 30.45], [31.4, 31.0], [31.81, 31.48]];

const lerpLog = (a: number, b: number, t: number) => Math.exp(Math.log(a) + (Math.log(b) - Math.log(a)) * t);

/**
 * Orthographic world → Africa → Egypt → Giza zoom, all computed per frame
 * with d3-geo (deterministic, no tiles, no network).
 */
export const MapAnimation: React.FC<Props> = ({
	keys,
	width = 1080,
	height = 1920,
	cx = 540,
	cy = 860,
	highlight,
	marker,
	nileAt,
}) => {
	const frame = useCurrentFrame();

	// camera interpolation between keyframes
	let k0 = keys[0];
	let k1 = keys[0];
	for (let i = 0; i < keys.length - 1; i++) {
		if (frame >= keys[i].at) {
			k0 = keys[i];
			k1 = keys[i + 1];
		}
	}
	if (frame >= keys[keys.length - 1].at) k0 = k1 = keys[keys.length - 1];
	const t = k0 === k1 ? 1 : interpolate(frame, [k0.at, k1.at], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE_IN_OUT});
	const lon = k0.lon + (k1.lon - k0.lon) * t;
	const lat = k0.lat + (k1.lat - k0.lat) * t;
	const scale = lerpLog(k0.scale, k1.scale, t);

	const projection = useMemo(
		() => geoOrthographic().rotate([-lon, -lat]).scale(scale).translate([cx, cy]).clipAngle(90),
		[lon, lat, scale, cx, cy],
	);
	const path = geoPath(projection);
	const graticule = geoGraticule10();

	const hl = highlight ? progress(frame, highlight.at, 14) : 0;
	const nile = nileAt === undefined ? 0 : progress(frame, nileAt, 30, EASE_IN_OUT);
	const nileLine = (pts: [number, number][]) => ({type: 'LineString' as const, coordinates: pts});

	const mp = marker ? progress(frame, marker.at, 16, EASE_OUT) : 0;
	const mpos = marker ? projection([marker.lon, marker.lat]) : null;
	const pulse = marker ? ((frame - marker.at) % 36) / 36 : 0;
	const lpos = highlight ? projection(highlight.labelLonLat) : null;
	const strokeW = Math.max(0.8, Math.min(3, scale / 900));

	return (
		<svg width={width} height={height} style={{position: 'absolute', inset: 0}}>
			<defs>
				<radialGradient id="globeShade" cx="40%" cy="35%" r="75%">
					<stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.35} />
					<stop offset="100%" stopColor="#000000" stopOpacity={0.08} />
				</radialGradient>
			</defs>
			<path d={path({type: 'Sphere'}) ?? ''} fill={COLORS.paperDark} />
			<path d={path(graticule) ?? ''} fill="none" stroke={COLORS.line} strokeWidth={1} opacity={0.7} />
			{countries.features.map((f, i) => {
				const isHl = highlight && String((f as {id?: string | number}).id) === highlight.id;
				return (
					<path
						key={i}
						d={path(f) ?? ''}
						fill={isHl ? interpolateColor(COLORS.land, COLORS.yellow, hl) : COLORS.land}
						stroke={isHl && hl > 0.5 ? COLORS.black : COLORS.paper}
						strokeWidth={isHl && hl > 0.5 ? strokeW * 1.6 : strokeW}
					/>
				);
			})}
			{nile > 0 ? (
				<g fill="none" stroke="#3F7FA6" strokeLinecap="round" strokeLinejoin="round" strokeWidth={Math.max(2, scale / 700)}>
					{[NILE, NILE_W, NILE_E].map((pts, i) => (
						<path key={i} d={path(nileLine(pts)) ?? ''} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - nile} />
					))}
				</g>
			) : null}
			<path d={path({type: 'Sphere'}) ?? ''} fill="url(#globeShade)" stroke={COLORS.charcoal} strokeWidth={2} opacity={0.9} />
			{lpos && hl > 0 ? (
				<g opacity={hl}>
					<text
						x={lpos[0]}
						y={lpos[1]}
						fontFamily={FONTS.display}
						fontWeight={900}
						fontSize={Math.min(64, Math.max(30, scale / 40))}
						letterSpacing="0.06em"
						fill={COLORS.black}
						textAnchor="middle"
					>
						{highlight!.label}
					</text>
				</g>
			) : null}
			{mpos && mp > 0 ? (
				<g transform={`translate(${mpos[0]} ${mpos[1]})`} opacity={mp}>
					<circle r={18 + pulse * 46} fill="none" stroke={COLORS.black} strokeWidth={3} opacity={1 - pulse} />
					<circle r={14 * mp} fill={COLORS.black} />
					<circle r={6 * mp} fill={COLORS.yellow} />
					<line x1={0} y1={0} x2={-150 * mp} y2={-150 * mp} stroke={COLORS.black} strokeWidth={3} />
					<g transform={`translate(${-150 * mp} ${-150 * mp})`}>
						<rect x={-260} y={-74} width={260} height={74} fill={COLORS.black} />
						<text x={-238} y={-26} fill={COLORS.yellow} fontFamily={FONTS.display} fontWeight={900} fontSize={42} letterSpacing="0.04em">
							{marker!.label}
						</text>
						{marker!.sub ? (
							<text x={-260} y={34} fill={COLORS.black} fontFamily={FONTS.body} fontWeight={700} fontSize={24}>
								{marker!.sub}
							</text>
						) : null}
					</g>
				</g>
			) : null}
		</svg>
	);
};

const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const interpolateColor = (a: string, b: string, t: number) => {
	const A = hex(a);
	const B = hex(b);
	return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',')})`;
};
