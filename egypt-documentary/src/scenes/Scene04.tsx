import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {EASE_IN_OUT, EASE_OUT, progress} from '../components/anim';
import {DataCounter} from '../components/DataCounter';
import {ChapterTag, Sfx, Tag} from '../components/Editorial';
import {MeasurementLine} from '../components/MeasurementLine';
import {COLORS, FONTS} from '../config/theme';
import {cues, scene} from '../config/timing';

// Diagram geometry (true proportions: base 230.3 m, height 146.6 m)
const PX_PER_M = 2.86;
const GROUND = 1250;
const BASE_L = 118;
const BASE_W = 230.3 * PX_PER_M; // 659
const H = 146.6 * PX_PER_M; // 419
const APEX: [number, number] = [BASE_L + BASE_W / 2, GROUND - H];
const TOWER = {x: 832, w: 112, floors: 45};
const COURSES = 18;

/** 04 — The numbers: technical elevation, 146.6 m, 45 floors, 2.3 million blocks. */
export const Scene04: React.FC = () => {
	const frame = useCurrentFrame();
	const S = scene('s04');
	const c = cues('s04');
	const tHeight = c('Tinggi');
	const tMeasure = c('mencapai');
	const tValue = c('146,6');
	const tCompare = c('Untuk membayangkannya');
	const tFloors = c('45');
	const tBlocks = c('Bangunan ini');
	const tMillion = c('2,3 juta');

	const draw = progress(frame, tHeight, 26, EASE_IN_OUT);
	const tower = progress(frame, tCompare + 4, Math.max(20, tFloors - tCompare + 6), EASE_IN_OUT);
	const towerOut = progress(frame, tBlocks, 14);
	const headlineA = 1 - progress(frame, tBlocks - 4, 10);
	const headlineB = progress(frame, tBlocks + 6, 12, EASE_OUT);

	const outline = `M${BASE_L},${GROUND} L${APEX[0]},${APEX[1]} L${BASE_L + BASE_W},${GROUND} Z`;
	const outlineLen = 2 * Math.hypot(BASE_W / 2, H) + BASE_W;

	// stone blocks, course by course from the ground up
	const courseH = H / COURSES;
	const blocks: {x: number; y: number; w: number; delay: number}[] = [];
	let order = 0;
	for (let r = 0; r < COURSES; r++) {
		const yTop = GROUND - (r + 1) * courseH;
		const halfW = (BASE_W / 2) * (1 - (r + 1) / COURSES);
		const xL = APEX[0] - halfW;
		const n = Math.max(1, Math.round((halfW * 2) / 38));
		const bw = (halfW * 2) / n;
		for (let i = 0; i < n; i++) {
			blocks.push({x: xL + i * bw, y: yTop, w: bw, delay: order++});
		}
	}
	const blockSpan = Math.max(30, tMillion - tBlocks + 10);

	return (
		<AbsoluteFill style={{background: COLORS.paper}}>
			{/* blueprint grid */}
			<svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: 0.55 * progress(frame, 0, 20)}}>
				<defs>
					<pattern id="grid" width={54} height={54} patternUnits="userSpaceOnUse">
						<path d="M54 0 L0 0 0 54" fill="none" stroke={COLORS.line} strokeWidth={1} />
					</pattern>
				</defs>
				<rect width={1080} height={1920} fill="url(#grid)" />
			</svg>

			{/* headline A: 146.6 METERS */}
			<div style={{position: 'absolute', left: 72, top: 205, opacity: headlineA}}>
				<div style={{display: 'flex', alignItems: 'baseline', gap: 18}}>
					<DataCounter from={0} to={146.6} decimals={1} locale="en" at={tMeasure} duration={Math.max(24, tValue - tMeasure + 8)} size={200} />
					<div style={{fontFamily: FONTS.display, fontWeight: 900, fontSize: 42, letterSpacing: '-0.02em', color: COLORS.black, opacity: progress(frame, tValue, 10)}}>
						METERS
					</div>
				</div>
				<div style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 21, letterSpacing: '0.1em', color: COLORS.charcoal, marginTop: 8, opacity: progress(frame, tValue + 4, 10)}}>
					TINGGI AWAL · KINI ±138,5 M
				</div>
				<div style={{marginTop: 30, display: 'flex', alignItems: 'center', gap: 18, opacity: progress(frame, tFloors, 12)}}>
					<span style={{background: COLORS.yellow, padding: '9px 16px 11px', lineHeight: 1, display: 'inline-block', fontFamily: FONTS.display, fontWeight: 900, fontSize: 40, letterSpacing: '-0.02em', color: COLORS.black}}>
						≈ <DataCounter from={0} to={45} at={tCompare + 4} duration={Math.max(20, tFloors - tCompare)} size={59} style={{display: 'inline-block'}} /> LANTAI
					</span>
					<Tag kind="ilustrasi" />
				</div>
			</div>

			{/* headline B: 2.3 MILLION STONE BLOCKS */}
			<div style={{position: 'absolute', left: 72, top: 205, opacity: headlineB, transform: `translateY(${(1 - headlineB) * 30}px)`}}>
				<DataCounter from={0} to={2300000} locale="en" at={tBlocks + 6} duration={Math.max(30, tMillion - tBlocks)} size={190} finalText="2.3 MILLION" />
				<div style={{fontFamily: FONTS.display, fontWeight: 900, fontSize: 60, letterSpacing: '-0.025em', color: COLORS.black, lineHeight: 1, marginTop: 6}}>
					<span style={{background: COLORS.yellow, padding: '8px 16px 10px', display: 'inline-block', lineHeight: 1}}>STONE BLOCKS</span>
				</div>
				<div style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 21, letterSpacing: '0.08em', color: COLORS.charcoal, marginTop: 14}}>
					PERKIRAAN · ±2,3 JUTA BLOK BATU
				</div>
			</div>

			{/* the technical drawing slowly orbits in 3D, like a model on a turntable */}
			<svg
				width={1080}
				height={1920}
				style={{
					position: 'absolute',
					inset: 0,
					transform: `perspective(1600px) rotateX(${10 - 6 * progress(frame, 0, S.durationInFrames, EASE_IN_OUT)}deg) rotateY(${-14 + 26 * progress(frame, 0, S.durationInFrames, EASE_IN_OUT)}deg)`,
					transformOrigin: '50% 62%',
				}}
			>
				{/* ground */}
				<line x1={60} x2={60 + 960 * draw} y1={GROUND} y2={GROUND} stroke={COLORS.black} strokeWidth={4} />
				{/* blocks */}
				{blocks.map((b, i) => {
					const at = tBlocks + 4 + (b.delay / blocks.length) * blockSpan;
					const p = progress(frame, at, 10, EASE_OUT);
					if (p <= 0) return null;
					return (
						<rect
							key={i}
							x={b.x + 1.5}
							y={b.y + 1.5 - (1 - p) * 60}
							width={b.w - 3}
							height={courseH - 3}
							fill={i % 7 === 0 ? '#C9AE7C' : '#D8BF8E'}
							stroke="#9E8558"
							strokeWidth={1}
							opacity={p}
						/>
					);
				})}
				{/* pyramid outline */}
				<path d={outline} fill="none" stroke={COLORS.black} strokeWidth={5} strokeLinejoin="round" strokeDasharray={outlineLen} strokeDashoffset={outlineLen * (1 - draw)} />
				{/* hatching for the elevation before blocks arrive */}
				<line x1={APEX[0]} y1={APEX[1]} x2={APEX[0]} y2={GROUND} stroke={COLORS.grey} strokeWidth={2} strokeDasharray="8 8" opacity={draw * (1 - headlineB)} />
				<text x={APEX[0]} y={GROUND + 52} textAnchor="middle" fontFamily={FONTS.body} fontWeight={700} fontSize={24} letterSpacing="0.12em" fill={COLORS.charcoal} opacity={draw}>
					ALAS ±230 M
				</text>
				{/* angle mark */}
				<g opacity={progress(frame, tHeight + 20, 12)}>
					<path d={`M ${BASE_L + 70} ${GROUND} A 70 70 0 0 0 ${BASE_L + 70 * Math.cos((51.8 * Math.PI) / 180)} ${GROUND - 70 * Math.sin((51.8 * Math.PI) / 180)}`} fill="none" stroke={COLORS.black} strokeWidth={3} />
					<text x={BASE_L + 84} y={GROUND - 22} fontFamily={FONTS.body} fontWeight={700} fontSize={22} fill={COLORS.black}>
						51,8°
					</text>
				</g>

				<MeasurementLine x={APEX[0]} yTop={APEX[1]} yBottom={GROUND} at={tMeasure} duration={Math.max(24, tValue - tMeasure + 8)} label="146,6 M" labelSide="right" />

				{/* modern tower comparison */}
				<g opacity={1 - towerOut}>
					{Array.from({length: TOWER.floors}).map((_, i) => {
						const fh = H / TOWER.floors;
						const p = tower * TOWER.floors - i;
						if (p <= 0) return null;
						return (
							<rect
								key={i}
								x={TOWER.x}
								y={GROUND - (i + 1) * fh}
								width={TOWER.w}
								height={fh - 1.5}
								fill={i % 5 === 4 ? COLORS.charcoal : COLORS.black}
								opacity={Math.min(1, p)}
							/>
						);
					})}
					<rect x={TOWER.x + 10} y={GROUND - H * tower} width={TOWER.w - 20} height={H * tower} fill="url(#windows)" opacity={0.5} />
					<defs>
						<pattern id="windows" width={18} height={H / TOWER.floors} patternUnits="userSpaceOnUse">
							<rect x={4} y={2} width={10} height={H / TOWER.floors - 5} fill={COLORS.yellow} opacity={0.6} />
						</pattern>
					</defs>
					<line x1={APEX[0]} x2={TOWER.x + TOWER.w} y1={APEX[1]} y2={APEX[1]} stroke={COLORS.black} strokeWidth={2} strokeDasharray="6 8" opacity={progress(frame, tFloors, 12)} />
					<text x={TOWER.x + TOWER.w / 2} y={GROUND + 52} textAnchor="middle" fontFamily={FONTS.body} fontWeight={700} fontSize={24} letterSpacing="0.12em" fill={COLORS.charcoal} opacity={tower}>
						GEDUNG
					</text>
				</g>
			</svg>

			<ChapterTag index={3} title={S.title} dark />
			<Sfx name="whoosh" at={tHeight} />
			<Sfx name="counter" at={tMeasure} maxSec={Math.max(1, (tValue - tMeasure) / 30)} />
			<Sfx name="impact" at={tValue} volume={0.4} />
			<Sfx name="pop" at={tFloors} />
			{/* digital counting under the tower build + floor counter */}
			<Sfx name="counter" at={tCompare + 4} maxSec={Math.max(1, (tFloors - tCompare + 4) / 30)} />
			<Sfx name="stone" at={tBlocks + 4} />
			<Sfx name="stone" at={tBlocks + 4 + Math.round(blockSpan / 2)} volume={0.35} />
			<Sfx name="impact" at={tMillion} volume={0.4} />
			{/* digital counting under the block assembly + 2.3 million counter */}
			<Sfx name="counter" at={tBlocks + 4} maxSec={Math.max(1.5, (Math.max(blockSpan, tMillion - tBlocks) + 6) / 30)} />
		</AbsoluteFill>
	);
};
