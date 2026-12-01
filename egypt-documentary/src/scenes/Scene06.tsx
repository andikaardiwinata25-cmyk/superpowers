import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {AnimatedTitle} from '../components/AnimatedTitle';
import {EASE_IN_OUT, fadeInOut, pop, progress} from '../components/anim';
import {Callout, ChapterTag, Sfx, Tag} from '../components/Editorial';
import {GRADE, ImageParallax} from '../components/ImageParallax';
import {ASSETS} from '../config/assets';
import {COLORS, FONTS} from '../config/theme';
import {cues, scene} from '../config/timing';

/** Small schematic of one ramp hypothesis (render inside <svg>). */
const RampDiagram: React.FC<{x: number; y: number; kind: 'lurus' | 'spiral' | 'internal'; p: number}> = ({x, y, kind, p}) => {
	const w = 240;
	const h = 150;
	const apex = [x + w / 2, y];
	const L = [x, y + h];
	const R = [x + w, y + h];
	const ramp =
		kind === 'lurus'
			? `M ${x - 70} ${y + h} L ${apex[0] - 20} ${y + 26}`
			: kind === 'spiral'
				? `M ${x + 10} ${y + h} L ${x + w - 30} ${y + h - 34} L ${x + 52} ${y + h - 70} L ${x + w - 72} ${y + h - 102} L ${apex[0]} ${y + 18}`
				: `M ${x + 30} ${y + h - 8} L ${x + w - 40} ${y + h - 40} L ${x + 70} ${y + h - 78} L ${x + w - 84} ${y + h - 108}`;
	const dash =
		kind === 'internal'
			? {strokeDasharray: '2 14', opacity: p}
			: {pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - p};
	return (
		<g>
			<polygon points={`${L} ${apex} ${R}`} fill={COLORS.charcoal} stroke={COLORS.paper} strokeWidth={3} opacity={Math.min(1, p * 2)} />
			<path
				d={ramp}
				fill="none"
				stroke={COLORS.yellow}
				strokeWidth={8}
				strokeLinecap="round"
				strokeLinejoin="round"
				{...dash}
			/>
		</g>
	);
};

/** 06 — The mystery: limestone close-up, "?", hypotheses vs. evidence, research continues. */
export const Scene06: React.FC = () => {
	const frame = useCurrentFrame();
	const S = scene('s06');
	const c = cues('s06');
	const tQuestion = c('pertanyaan besar');
	const tHow = c('Bagaimana');
	const tMove = c('memindahkan');
	const tPrecise = c('menyusunnya');
	const tBuild = c('dan membangun');
	const tResearch = c('mempelajari');
	const end = S.durationInFrames;

	const q = pop(frame, tQuestion, {damping: 12, mass: 0.8, stiffness: 110});
	const qOut = progress(frame, tMove - 8, 10);

	return (
		<AbsoluteFill style={{background: COLORS.black}}>
			{/* limestone close-up footage */}
			<Sequence durationInFrames={tMove + 6} layout="none">
				<ImageParallax kind="video" src={ASSETS.pyramid.drone} startFromSec={9.2} playbackRate={0.35} from={{scale: 1.2}} to={{scale: 1.38}} grade="brightness(0.45) saturate(0.75) contrast(1.2)" />
			</Sequence>

			{/* hypothesis 1: transport — sledge on wetted sand */}
			<Sequence from={tMove} durationInFrames={tPrecise - tMove + 8} layout="none">
				<AbsoluteFill style={{opacity: progress(frame, tMove, 8)}}>
					<ImageParallax src={ASSETS.infographic.sledge} from={{scale: 1.0, x: 120}} to={{scale: 1.08, x: -60}} objectPosition="45% 50%" grade={`${GRADE.paper} brightness(0.62)`} />
				</AbsoluteFill>
			</Sequence>

			{/* precision: cutaway */}
			<Sequence from={tPrecise} durationInFrames={tBuild - tPrecise + 8} layout="none">
				<AbsoluteFill style={{opacity: progress(frame, tPrecise, 8)}}>
					<ImageParallax src={ASSETS.infographic.cutawayCore} from={{scale: 1.0}} to={{scale: 1.1, y: -30}} grade={`${GRADE.paper} brightness(0.6)`} />
				</AbsoluteFill>
			</Sequence>

			{/* construction ramps */}
			<Sequence from={tBuild} durationInFrames={tResearch - tBuild + 8} layout="none">
				<AbsoluteFill style={{opacity: progress(frame, tBuild, 8)}}>
					<ImageParallax src={ASSETS.infographic.ramp} from={{scale: 1.05}} to={{scale: 1.15, x: -40}} grade={`${GRADE.paper} brightness(0.42)`} />
				</AbsoluteFill>
			</Sequence>

			{/* research continues: archival photograph */}
			<Sequence from={tResearch} layout="none">
				<AbsoluteFill style={{opacity: progress(frame, tResearch, 10)}}>
					<ImageParallax src={ASSETS.historical.scholar} from={{scale: 1.0}} to={{scale: 1.12, y: -40}} range={[0, end - tResearch]} grade={`${GRADE.mono} brightness(0.62)`} />
				</AbsoluteFill>
			</Sequence>

			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(17,17,17,0.85) 0%, rgba(17,17,17,0.1) 40%, rgba(17,17,17,0.2) 62%, rgba(17,17,17,0.85) 100%)'}} />

			{/* giant question mark */}
			<div
				style={{
					position: 'absolute',
					left: 0,
					right: 0,
					top: 380,
					textAlign: 'center',
					fontFamily: FONTS.display,
					fontWeight: 900,
					fontSize: 720,
					lineHeight: 1,
					color: COLORS.yellow,
					opacity: Math.min(1, q * 1.5) * (1 - qOut),
					transform: `scale(${0.6 + 0.4 * q}) rotate(${(1 - q) * -10}deg)`,
					textShadow: '0 20px 80px rgba(0,0,0,0.6)',
				}}
			>
				?
			</div>
			<div style={{position: 'absolute', left: 72, right: 72, top: 220, opacity: 1 - qOut}}>
				<AnimatedTitle lines={['PERTANYAAN', '[BESAR]']} at={tQuestion} size={96} />
			</div>
			<div style={{position: 'absolute', left: 72, right: 72, top: 1150, opacity: 1 - qOut}}>
				<AnimatedTitle lines={['BAGAIMANA?']} at={tHow} size={120} color={COLORS.paper} />
			</div>

			{/* transport */}
			<div style={{position: 'absolute', left: 72, right: 72, top: 200, opacity: fadeInOut(frame, tMove, tPrecise + 4)}}>
				<AnimatedTitle lines={['MEMINDAHKAN', 'JUTAAN [BALOK]']} at={tMove} size={88} />
			</div>
			<Callout
				at={tMove + 10}
				x={72}
				y={470}
				px={600}
				py={1060}
				width={620}
				tag="hipotesis"
				title="Kereta luncur di atas pasir basah"
				body="Pasir yang dibasahi mengurangi gesekan. Teknik serupa tergambar di makam Djehutihotep (abad ke-19 SM)."
				exitAt={tPrecise - 6}
			/>
			<div style={{position: 'absolute', left: 72, right: 72, top: 1040, opacity: fadeInOut(frame, tMove + 30, tPrecise + 2)}}>
				<div style={{background: COLORS.yellow, padding: '18px 22px', maxWidth: 820}}>
					<Tag kind="bukti" style={{background: COLORS.black, color: COLORS.yellow, borderColor: COLORS.black, marginBottom: 10}} />
					<div style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 27, lineHeight: 1.3, color: COLORS.black}}>
						Papirus Wadi al-Jarf (era Khufu) mencatat pengangkutan batu kapur Tura ke Giza lewat Sungai Nil.
					</div>
				</div>
			</div>

			{/* precision */}
			<div style={{position: 'absolute', left: 72, right: 72, top: 200, opacity: fadeInOut(frame, tPrecise, tBuild + 4)}}>
				<AnimatedTitle lines={['DENGAN', '[PRESISI]']} at={tPrecise} size={110} />
			</div>
			<Callout
				at={tPrecise + 10}
				x={72}
				y={1010}
				px={540}
				py={900}
				width={700}
				tag="fakta"
				title="Hampir sempurna"
				body="Alasnya rata hingga selisih ±15 mm, dan sisi-sisinya menghadap empat arah mata angin."
				exitAt={tBuild - 6}
			/>

			{/* ramps: three hypotheses */}
			<div style={{position: 'absolute', left: 72, right: 72, top: 200, opacity: fadeInOut(frame, tBuild, tResearch + 4)}}>
				<AnimatedTitle lines={['BAGAIMANA', 'CARA [MEMBANGUNNYA]?']} at={tBuild} size={80} />
				<div style={{marginTop: 22, display: 'flex', gap: 14, alignItems: 'center'}}>
					<Tag kind="hipotesis" />
					<span style={{fontFamily: FONTS.body, fontWeight: 600, fontSize: 26, color: COLORS.paper, opacity: 0.85}}>
						belum ada satu jawaban pasti
					</span>
				</div>
			</div>
			<svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: fadeInOut(frame, tBuild + 6, tResearch + 4)}}>
				{(['lurus', 'spiral', 'internal'] as const).map((k, i) => {
					const p = progress(frame, tBuild + 10 + i * 14, 26, EASE_IN_OUT);
					const y = 640 + i * 230;
					return (
						<g key={k} opacity={progress(frame, tBuild + 8 + i * 14, 10)}>
							<rect x={60} y={y - 30} width={960} height={210} fill="rgba(17,17,17,0.72)" />
							<RampDiagram x={i === 0 ? 170 : 110} y={y} kind={k} p={p} />
							<text x={430} y={y + 62} fontFamily={FONTS.display} fontWeight={900} fontSize={46} fill={COLORS.paper}>
								{k === 'lurus' ? 'RAMP LURUS' : k === 'spiral' ? 'RAMP MELINGKAR' : 'RAMP INTERNAL'}
							</text>
							<text x={430} y={y + 104} fontFamily={FONTS.body} fontWeight={600} fontSize={25} fill={COLORS.paper} opacity={0.8}>
								{k === 'lurus'
									? 'Satu jalur panjang tegak lurus sisi'
									: k === 'spiral'
										? 'Jalur melilit di sisi luar piramida'
										: 'Jalur di dalam badan piramida'}
							</text>
							<text x={430} y={y + 146} fontFamily={FONTS.body} fontWeight={800} fontSize={20} letterSpacing="0.16em" fill={COLORS.yellow}>
								HIPOTESIS {String.fromCharCode(65 + i)}
							</text>
						</g>
					);
				})}
			</svg>

			{/* research continues */}
			<div style={{position: 'absolute', left: 72, right: 72, top: 200, opacity: progress(frame, tResearch, 12) * (1 - progress(frame, end - 14, 12))}}>
				<AnimatedTitle lines={['MASIH', '[DITELITI]', 'HINGGA KINI']} at={tResearch} size={100} />
				<div style={{fontFamily: FONTS.body, fontWeight: 600, fontSize: 24, letterSpacing: '0.08em', color: COLORS.paper, opacity: 0.7 * progress(frame, tResearch + 20, 12), marginTop: 22}}>
					FOTO: PENELITI DI DINDING BERHIEROGLIF
				</div>
			</div>

			<ChapterTag index={5} title={S.title} />
			<Sfx name="impact" at={tQuestion} volume={0.8} />
			<Sfx name="whoosh" at={tMove - 6} />
			<Sfx name="pop" at={tMove + 10} />
			<Sfx name="whoosh" at={tPrecise - 6} volume={0.35} />
			<Sfx name="pop" at={tPrecise + 10} />
			<Sfx name="whoosh" at={tBuild - 6} volume={0.35} />
			{[0, 1, 2].map((i) => (
				<Sfx key={i} name="mapScan" at={tBuild + 10 + i * 14} volume={0.25} maxSec={1.2} />
			))}
			<Sfx name="whoosh" at={tResearch - 6} volume={0.35} />
			<Sfx name="shimmer" at={tResearch + 4} volume={0.25} />
		</AbsoluteFill>
	);
};
