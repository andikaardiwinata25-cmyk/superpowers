import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {AnimatedTitle} from '../components/AnimatedTitle';
import {EASE_IN_OUT, EASE_OUT, fadeInOut, pop, progress} from '../components/anim';
import {ChapterTag, Sfx, Tag} from '../components/Editorial';
import {GRADE, ImageParallax} from '../components/ImageParallax';
import {ASSETS} from '../config/assets';
import {COLORS, FONTS} from '../config/theme';
import {cues, scene} from '../config/timing';

/** Small schematic of one ramp hypothesis (render inside <svg>). */
const RampDiagram: React.FC<{x: number; y: number; kind: 'lurus' | 'spiral' | 'internal'; p: number}> = ({x, y, kind, p}) => {
	const w = 190;
	const h = 120;
	const apex = [x + w / 2, y];
	const L = [x, y + h];
	const R = [x + w, y + h];
	const ramp =
		kind === 'lurus'
			? `M ${x - 50} ${y + h} L ${apex[0] - 16} ${y + 20}`
			: kind === 'spiral'
				? `M ${x + 8} ${y + h} L ${x + w - 24} ${y + h - 27} L ${x + 42} ${y + h - 56} L ${x + w - 58} ${y + h - 82} L ${apex[0]} ${y + 14}`
				: `M ${x + 24} ${y + h - 6} L ${x + w - 32} ${y + h - 32} L ${x + 56} ${y + h - 62} L ${x + w - 66} ${y + h - 86}`;
	const dash =
		kind === 'internal'
			? {strokeDasharray: '2 12', opacity: p}
			: {pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - p};
	return (
		<g>
			<polygon points={`${L} ${apex} ${R}`} fill={COLORS.charcoal} stroke={COLORS.paper} strokeWidth={3} opacity={Math.min(1, p * 2)} />
			<path d={ramp} fill="none" stroke={COLORS.yellow} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" {...dash} />
		</g>
	);
};

/** Short label shown under a full-image card. */
const BeatLabel: React.FC<{at: number; out: number; tag: React.ComponentProps<typeof Tag>['kind']; text: string; y?: number}> = ({at, out, tag, text, y = 1140}) => {
	const frame = useCurrentFrame();
	const o = fadeInOut(frame, at, out, 8);
	const p = progress(frame, at, 18, EASE_OUT);
	return (
		<div
			style={{
				position: 'absolute',
				left: 72,
				right: 72,
				top: y,
				display: 'flex',
				alignItems: 'center',
				gap: 14,
				opacity: o,
				transform: `perspective(900px) rotateX(${(1 - p) * -60}deg)`,
				transformOrigin: '50% 100%',
			}}
		>
			<Tag kind={tag} />
			<span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 25, color: COLORS.paper, lineHeight: 1.2}}>{text}</span>
		</div>
	);
};

/** 06 — The mystery: limestone close-up, "?", three quick beats, hypotheses vs. evidence, research continues. */
export const Scene06: React.FC = () => {
	const frame = useCurrentFrame();
	const S = scene('s06');
	const c = cues('s06');
	const tQuestion = c('pertanyaan besar');
	const tHow = c('Bagaimana');
	const tMove = c('memindahkan');
	const tPrecise = c('menyusunnya');
	const tBuild = c('dan membangun');
	const tPanel = c('Hingga sekarang');
	const tResearch = c('mempelajari');
	const end = S.durationInFrames;

	const q = pop(frame, tQuestion, {damping: 14, mass: 0.9, stiffness: 100});
	const qOut = progress(frame, tMove - 8, 10);
	const qSpin = (1 - q) * 180 + Math.sin(frame / 18) * 8; // 3D spin-in, then slow sway

	return (
		<AbsoluteFill style={{background: COLORS.black}}>
			{/* limestone close-up footage */}
			<Sequence durationInFrames={tMove + 8} layout="none">
				<ImageParallax kind="video" src={ASSETS.pyramid.drone} startFromSec={9.2} playbackRate={0.35} from={{scale: 1.2}} to={{scale: 1.38}} grade="brightness(0.45) saturate(0.75) contrast(1.2)" />
			</Sequence>

			{/* beat 1: transport — full sledge illustration, never cropped */}
			<Sequence from={tMove} durationInFrames={tPrecise - tMove + 8} layout="none">
				<AbsoluteFill style={{opacity: progress(frame, tMove, 8)}}>
					<ImageParallax src={ASSETS.infographic.sledge} fit="fit" cardWidth={980} cardCenterY={790} from={{scale: 1, ry: -8, rx: 4}} to={{scale: 1.04, ry: 6, rx: -2}} grade={GRADE.paper} />
				</AbsoluteFill>
			</Sequence>

			{/* beat 2: precision — cutaway */}
			<Sequence from={tPrecise} durationInFrames={tBuild - tPrecise + 8} layout="none">
				<AbsoluteFill style={{opacity: progress(frame, tPrecise, 8)}}>
					<ImageParallax src={ASSETS.infographic.cutawayCore} fit="fit" cardWidth={570} cardCenterY={755} from={{scale: 1, ry: 8, rx: 3}} to={{scale: 1.05, ry: -6, rx: -2}} grade={GRADE.paper} />
				</AbsoluteFill>
			</Sequence>

			{/* beat 3 + hypotheses panel: construction ramp illustration */}
			<Sequence from={tBuild} durationInFrames={tResearch - tBuild + 8} layout="none">
				<AbsoluteFill style={{opacity: progress(frame, tBuild, 8)}}>
					<ImageParallax
						src={ASSETS.infographic.ramp}
						fit="fit"
						cardWidth={860}
						cardCenterY={770}
						from={{scale: 1, ry: -6, rx: 3}}
						to={{scale: 1.04, ry: 5, rx: -2}}
						range={[0, tResearch - tBuild]}
						grade={`${GRADE.paper} brightness(${1 - 0.55 * progress(frame, tPanel, 14)})`}
					/>
				</AbsoluteFill>
			</Sequence>

			{/* research continues: archival photograph */}
			<Sequence from={tResearch} layout="none">
				<AbsoluteFill style={{opacity: progress(frame, tResearch, 10)}}>
					<ImageParallax src={ASSETS.historical.scholar} from={{scale: 1.0, ry: 6}} to={{scale: 1.12, y: -40, ry: -4}} range={[0, end - tResearch]} grade={`${GRADE.mono} brightness(0.62)`} />
				</AbsoluteFill>
			</Sequence>

			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(17,17,17,0.85) 0%, rgba(17,17,17,0) 24%, rgba(17,17,17,0) 70%, rgba(17,17,17,0.8) 100%)'}} />

			{/* giant question mark, spins in on the Y axis */}
			<div style={{position: 'absolute', left: 0, right: 0, top: 430, perspective: 1200}}>
				<div
					style={{
						textAlign: 'center',
						fontFamily: FONTS.display,
						fontWeight: 900,
						fontSize: 520,
						lineHeight: 1,
						color: COLORS.yellow,
						opacity: Math.min(1, q * 1.5) * (1 - qOut),
						transform: `rotateY(${qSpin}deg) scale(${0.7 + 0.3 * q})`,
						textShadow: '0 1px 0 #d9b21f, 0 2px 0 #c9a41b, 0 3px 0 #b89516, 0 4px 0 #a68612, 0 22px 60px rgba(0,0,0,0.6)',
					}}
				>
					?
				</div>
			</div>
			<div style={{position: 'absolute', left: 72, right: 72, top: 200, opacity: 1 - qOut}}>
				<AnimatedTitle lines={['PERTANYAAN', '[BESAR]']} at={tQuestion} size={110} />
			</div>
			<div style={{position: 'absolute', left: 72, right: 72, top: 1130, opacity: 1 - qOut}}>
				<AnimatedTitle lines={['BAGAIMANA?']} at={tHow} size={130} color={COLORS.paper} />
			</div>

			{/* quick beats */}
			<div style={{position: 'absolute', left: 72, right: 72, top: 200, opacity: fadeInOut(frame, tMove, tPrecise + 4)}}>
				<AnimatedTitle lines={['MEMINDAHKAN', 'JUTAAN [BALOK]']} at={tMove} size={100} />
			</div>
			<BeatLabel at={tMove + 8} out={tPrecise + 2} tag="hipotesis" text="Kereta luncur di atas pasir basah" />

			<div style={{position: 'absolute', left: 72, right: 72, top: 200, opacity: fadeInOut(frame, tPrecise, tBuild + 4)}}>
				<AnimatedTitle lines={['DENGAN', '[PRESISI]']} at={tPrecise} size={110} />
			</div>
			<BeatLabel at={tPrecise + 8} out={tBuild + 2} tag="fakta" text="Alasnya rata dengan selisih hanya ±15 mm" y={1175} />

			<div style={{position: 'absolute', left: 72, right: 72, top: 200, opacity: fadeInOut(frame, tBuild, tPanel + 6)}}>
				<AnimatedTitle lines={['SEBESAR', '[INI]?']} at={tBuild} size={110} />
			</div>

			{/* hypotheses vs. evidence panel */}
			<div style={{position: 'absolute', left: 72, right: 72, top: 200, opacity: fadeInOut(frame, tPanel, tResearch + 4)}}>
				<AnimatedTitle lines={['BAGAIMANA', 'CARA [MEMBANGUNNYA]?']} at={tPanel} size={90} />
				<div style={{marginTop: 18, display: 'flex', gap: 12, alignItems: 'center'}}>
					<Tag kind="hipotesis" />
					<span style={{fontFamily: FONTS.body, fontWeight: 600, fontSize: 22, color: COLORS.paper, opacity: 0.85}}>belum ada satu jawaban pasti</span>
				</div>
			</div>
			<svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: fadeInOut(frame, tPanel + 4, tResearch + 4)}}>
				{(['lurus', 'spiral', 'internal'] as const).map((k, i) => {
					const p = progress(frame, tPanel + 8 + i * 10, 24, EASE_IN_OUT);
					const enter = progress(frame, tPanel + 6 + i * 10, 18, EASE_OUT);
					const y = 520 + i * 180;
					return (
						<g key={k} opacity={enter} transform={`translate(${(1 - enter) * 80} 0)`}>
							<rect x={60} y={y - 24} width={960} height={160} fill="rgba(17,17,17,0.78)" />
							<rect x={60} y={y - 24} width={6} height={160} fill={COLORS.yellow} />
							<RampDiagram x={i === 0 ? 150 : 110} y={y} kind={k} p={p} />
							<text x={380} y={y + 46} fontFamily={FONTS.display} fontWeight={900} fontSize={34} letterSpacing="-0.01em" fill={COLORS.paper}>
								{k === 'lurus' ? 'RAMP LURUS' : k === 'spiral' ? 'RAMP MELINGKAR' : 'RAMP INTERNAL'}
							</text>
							<text x={380} y={y + 82} fontFamily={FONTS.body} fontWeight={600} fontSize={21} fill={COLORS.paper} opacity={0.8}>
								{k === 'lurus' ? 'Satu jalur panjang tegak lurus sisi' : k === 'spiral' ? 'Jalur melilit di sisi luar piramida' : 'Jalur di dalam badan piramida'}
							</text>
							<text x={380} y={y + 116} fontFamily={FONTS.body} fontWeight={800} fontSize={17} letterSpacing="0.16em" fill={COLORS.yellow}>
								HIPOTESIS {String.fromCharCode(65 + i)}
							</text>
						</g>
					);
				})}
			</svg>
			<div
				style={{
					position: 'absolute',
					left: 72,
					right: 72,
					top: 1090,
					opacity: fadeInOut(frame, tPanel + 40, tResearch + 4),
					transform: `perspective(1000px) rotateX(${(1 - progress(frame, tPanel + 40, 18, EASE_OUT)) * -50}deg)`,
					transformOrigin: '50% 100%',
				}}
			>
				<div style={{background: COLORS.yellow, padding: '14px 18px'}}>
					<Tag kind="bukti" style={{background: COLORS.black, color: COLORS.yellow, borderColor: COLORS.black, marginBottom: 8}} />
					<div style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 22, lineHeight: 1.28, color: COLORS.black}}>
						Papirus Wadi al-Jarf (era Khufu) mencatat pengangkutan batu kapur Tura ke Giza lewat Sungai Nil.
					</div>
				</div>
			</div>

			{/* research continues */}
			<div style={{position: 'absolute', left: 72, right: 72, top: 200, opacity: progress(frame, tResearch, 12) * (1 - progress(frame, end - 14, 12))}}>
				<AnimatedTitle lines={['MASIH', '[DITELITI]', 'HINGGA KINI']} at={tResearch} size={110} />
				<div style={{fontFamily: FONTS.body, fontWeight: 600, fontSize: 20, letterSpacing: '0.08em', color: COLORS.paper, opacity: 0.7 * progress(frame, tResearch + 20, 12), marginTop: 18}}>
					FOTO: PENELITI DI DINDING BERHIEROGLIF
				</div>
			</div>

			<ChapterTag index={5} title={S.title} />
			<Sfx name="impact" at={tQuestion} volume={0.8} />
			<Sfx name="whoosh" at={tMove - 6} />
			<Sfx name="pop" at={tMove + 8} />
			<Sfx name="whoosh" at={tPrecise - 6} volume={0.35} />
			<Sfx name="pop" at={tPrecise + 8} />
			<Sfx name="whoosh" at={tBuild - 6} volume={0.35} />
			{[0, 1, 2].map((i) => (
				<Sfx key={i} name="mapScan" at={tPanel + 8 + i * 10} volume={0.25} maxSec={1.2} />
			))}
			<Sfx name="pop" at={tPanel + 40} />
			<Sfx name="whoosh" at={tResearch - 6} volume={0.35} />
			<Sfx name="shimmer" at={tResearch + 4} volume={0.25} />
		</AbsoluteFill>
	);
};
