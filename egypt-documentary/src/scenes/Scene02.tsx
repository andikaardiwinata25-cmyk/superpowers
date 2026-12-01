import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {AnimatedTitle} from '../components/AnimatedTitle';
import {EASE_IN_OUT, EASE_OUT, progress} from '../components/anim';
import {ChapterTag, Sfx} from '../components/Editorial';
import {GRADE, ImageParallax} from '../components/ImageParallax';
import {SceneTransition} from '../components/SceneTransition';
import {ASSETS} from '../config/assets';
import {COLORS, FONTS} from '../config/theme';
import {FPS, cues, scene} from '../config/timing';

// Outline of Khufu's pyramid in the freeze frame (giza-hero-still.jpg, 1080x1920 space)
const KHUFU = {apex: [582, 722], left: [36, 1222], front: [604, 1784], right: [1078, 1296]};
const KHAFRE = {apex: [516, 530], left: [306, 752], right: [726, 770]};
const FREEZE_SRC_SEC = 1.0; // drone timestamp the still was taken from
const RATE = 0.5;

/** 02 — The reveal: full-colour aerial, title, freeze-frame + outline annotation. */
export const Scene02: React.FC = () => {
	const frame = useCurrentFrame();
	const S = scene('s02');
	const c = cues('s02');
	const tTitle = c('Piramida Agung Giza');
	const tFreeze = c('salah satu');
	const tMesir = c('Mesir Kuno');
	const end = S.durationInFrames;

	// play the aerial so it lands exactly on the freeze-frame timestamp
	const startFromSec = Math.max(0, FREEZE_SRC_SEC - (RATE * tFreeze) / FPS);

	const outline = progress(frame, tFreeze + 6, 28, EASE_IN_OUT);
	const khafre = progress(frame, tMesir, 20, EASE_IN_OUT);
	const labels = progress(frame, tFreeze + 22, 14, EASE_OUT);
	const len = (a: number[], b: number[]) => Math.hypot(a[0] - b[0], a[1] - b[1]);
	const khufuPath = `M${KHUFU.left} L${KHUFU.apex} L${KHUFU.right} L${KHUFU.front} Z M${KHUFU.apex} L${KHUFU.front}`;
	const khufuLen = len(KHUFU.left, KHUFU.apex) + len(KHUFU.apex, KHUFU.right) + len(KHUFU.right, KHUFU.front) + len(KHUFU.front, KHUFU.left) + len(KHUFU.apex, KHUFU.front);

	return (
		<AbsoluteFill style={{background: COLORS.black}}>
			<Sequence durationInFrames={tFreeze} layout="none">
				<ImageParallax
					kind="video"
					src={ASSETS.pyramid.drone}
					startFromSec={startFromSec}
					playbackRate={RATE}
					from={{scale: 1.12}}
					to={{scale: 1.0}}
					grade={GRADE.warm}
				/>
			</Sequence>
			<Sequence from={tFreeze} layout="none">
				<ImageParallax src={ASSETS.pyramid.heroStill} from={{scale: 1.0}} to={{scale: 1.05, y: 10}} range={[0, end - tFreeze]} grade={`${GRADE.warm} brightness(${1 - 0.18 * outline})`}>
					<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
						<path
							d={khufuPath}
							fill={COLORS.yellow}
							fillOpacity={0.12 * outline}
							stroke={COLORS.yellow}
							strokeWidth={6}
							strokeLinejoin="round"
							strokeDasharray={khufuLen}
							strokeDashoffset={khufuLen * (1 - outline)}
						/>
						<polyline
							points={`${KHAFRE.left} ${KHAFRE.apex} ${KHAFRE.right}`}
							fill="none"
							stroke={COLORS.paper}
							strokeWidth={3}
							strokeDasharray="10 10"
							opacity={khafre * 0.9}
						/>
						{/* labels pinned to the image */}
						<g opacity={labels}>
							<line x1={KHUFU.apex[0]} y1={KHUFU.apex[1]} x2={KHUFU.apex[0] - 90} y2={KHUFU.apex[1] + 150} stroke={COLORS.yellow} strokeWidth={4} />
							<circle cx={KHUFU.apex[0]} cy={KHUFU.apex[1]} r={9} fill={COLORS.yellow} />
							<rect x={KHUFU.apex[0] - 470} y={KHUFU.apex[1] + 150} width={420} height={104} fill={COLORS.yellow} />
							<text x={KHUFU.apex[0] - 450} y={KHUFU.apex[1] + 196} fontFamily={FONTS.display} fontWeight={900} fontSize={40} fill={COLORS.black}>
								PIRAMIDA KHUFU
							</text>
							<text x={KHUFU.apex[0] - 450} y={KHUFU.apex[1] + 232} fontFamily={FONTS.body} fontWeight={700} fontSize={24} fill={COLORS.black}>
								Piramida Agung · Giza
							</text>
						</g>
						<g opacity={khafre}>
							<text x={KHAFRE.apex[0] + 60} y={KHAFRE.apex[1] + 10} textAnchor="start" fontFamily={FONTS.body} fontWeight={700} fontSize={24} letterSpacing="0.1em" fill={COLORS.paper}>
								PIRAMIDA KHAFRE
							</text>
						</g>
					</svg>
				</ImageParallax>
			</Sequence>

			{/* top gradient for legibility */}
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(17,17,17,0.82) 0%, rgba(17,17,17,0) 32%, rgba(17,17,17,0) 62%, rgba(17,17,17,0.7) 100%)'}} />

			<div style={{position: 'absolute', left: 72, right: 72, top: 200}}>
				<div
					style={{
						fontFamily: FONTS.body,
						fontWeight: 700,
						fontSize: 28,
						letterSpacing: '0.2em',
						color: COLORS.yellow,
						opacity: progress(frame, tTitle - 4, 10),
						marginBottom: 14,
					}}
				>
					PIRAMIDA AGUNG GIZA
				</div>
				<AnimatedTitle lines={['THE GREAT', 'PYRAMID OF [GIZA]']} at={tTitle} size={104} staggerFrames={3} />
			</div>

			{/* coordinates annotation */}
			<div
				style={{
					position: 'absolute',
					left: 72,
					top: 1290,
					fontFamily: FONTS.body,
					fontWeight: 700,
					fontSize: 24,
					letterSpacing: '0.1em',
					color: COLORS.paper,
					opacity: progress(frame, tMesir, 12),
					display: 'flex',
					gap: 18,
					alignItems: 'center',
				}}
			>
				<span style={{width: 14, height: 14, background: COLORS.yellow, display: 'inline-block'}} />
				29°58′45″ LU · 31°08′03″ BT · DATARAN TINGGI GIZA
			</div>

			<Sequence from={tFreeze - 4} durationInFrames={8} layout="none">
				<SceneTransition kind="flash" half={4} />
			</Sequence>

			<ChapterTag index={1} title={S.title} />
			<Sfx name="impact" at={0} volume={0.9} />
			<Sfx name="pop" at={tTitle} />
			<Sfx name="mapScan" at={tFreeze + 4} />
		</AbsoluteFill>
	);
};
