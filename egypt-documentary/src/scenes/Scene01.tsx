import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {AnimatedTitle} from '../components/AnimatedTitle';
import {EASE_IN_OUT, EASE_OUT, progress} from '../components/anim';
import {DataCounter} from '../components/DataCounter';
import {ChapterTag, Sfx} from '../components/Editorial';
import {GRADE, ImageParallax} from '../components/ImageParallax';
import {ASSETS} from '../config/assets';
import {COLORS, FONTS} from '../config/theme';
import {cues, scene} from '../config/timing';

/** 01 — Hook. Black → "4.500 TAHUN LALU" → dark aerial footage → "TANPA …" list. */
export const Scene01: React.FC = () => {
	const frame = useCurrentFrame();
	const S = scene('s01');
	const c = cues('s01');

	const tNumber = c('4.500');
	const tFootage = c('manusia');
	const tTanpa = [c('Tanpa crane'), c('tanpa alat'), c('tanpa teknologi')];
	const end = S.durationInFrames;

	// number block travels up once the footage appears
	const lift = progress(frame, tFootage, 26, EASE_IN_OUT);
	const footage = progress(frame, tFootage, 30);

	return (
		<AbsoluteFill style={{background: COLORS.black}}>
			{/* Footage 1: slow push over the mastaba fields — the pyramid itself is withheld for suspense */}
			<Sequence from={tFootage} durationInFrames={tTanpa[0] - tFootage + 12} layout="none">
				<AbsoluteFill style={{opacity: footage}}>
					<ImageParallax
						kind="video"
						src={ASSETS.pyramid.drone}
						startFromSec={12.6}
						playbackRate={0.6}
						from={{scale: 1.05}}
						to={{scale: 1.2, y: -40}}
						grade={GRADE.dark}
					/>
				</AbsoluteFill>
			</Sequence>
			{/* Footage 2: extreme close-up of the stone courses, very dark */}
			<Sequence from={tTanpa[0]} durationInFrames={end - tTanpa[0]} layout="none">
				<AbsoluteFill style={{opacity: progress(frame, tTanpa[0], 12)}}>
					<ImageParallax
						kind="video"
						src={ASSETS.pyramid.drone}
						startFromSec={6.4}
						playbackRate={0.45}
						from={{scale: 1.15}}
						to={{scale: 1.3}}
						grade="brightness(0.3) saturate(0.7) contrast(1.15)"
					/>
				</AbsoluteFill>
			</Sequence>
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(17,17,17,0.85) 0%, rgba(17,17,17,0.15) 45%, rgba(17,17,17,0.75) 100%)'}} />

			{/* "4.500 TAHUN LALU" */}
			<div
				style={{
					position: 'absolute',
					left: 72,
					right: 72,
					top: 640 - lift * 400,
					transform: `scale(${1 - lift * 0.32})`,
					transformOrigin: 'left top',
				}}
			>
				<DataCounter from={0} to={4500} at={tNumber} duration={22} size={300} color={COLORS.yellow} locale="id" />
				<AnimatedTitle lines={['TAHUN LALU']} at={tNumber + 10} size={124} color={COLORS.paper} style={{marginTop: 6}} />
				<div
					style={{
						marginTop: 20,
						height: 6,
						width: 240 * progress(frame, tNumber + 18, 18, EASE_OUT),
						background: COLORS.yellow,
					}}
				/>
			</div>

			{/* "TANPA …" stack */}
			<div style={{position: 'absolute', left: 72, right: 100, top: 860, display: 'flex', flexDirection: 'column', gap: 22}}>
				{['TANPA [CRANE]', 'TANPA [ALAT] [BERAT]', 'TANPA [TEKNOLOGI] [MODERN]'].map((line, i) => {
					const p = progress(frame, tTanpa[i] - 2, 12, EASE_OUT);
					const strike = progress(frame, tTanpa[i] + 10, 10, EASE_OUT);
					return (
						<div key={i} style={{display: 'flex', alignItems: 'center', gap: 20, opacity: p}}>
							<div
								style={{
									width: 56,
									height: 56,
									flexShrink: 0,
									border: `4px solid ${COLORS.yellow}`,
									display: 'flex',
									alignItems: 'center',
									justifyContent: 'center',
									transform: `perspective(600px) rotateY(${(1 - p) * 180}deg) scale(${0.6 + 0.4 * p})`,
								}}
							>
								<svg width={32} height={32} viewBox="0 0 44 44">
									<path d="M6 6 L38 38" stroke={COLORS.yellow} strokeWidth={7} strokeLinecap="square" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - strike} />
									<path d="M38 6 L6 38" stroke={COLORS.yellow} strokeWidth={7} strokeLinecap="square" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - progress(frame, tTanpa[i] + 14, 10)} />
								</svg>
							</div>
							<AnimatedTitle lines={[line]} at={tTanpa[i]} size={i === 2 ? 70 : 84} staggerFrames={2} />
						</div>
					);
				})}
			</div>

			<div
				style={{
					position: 'absolute',
					left: 72,
					top: 1250,
					fontFamily: FONTS.body,
					fontWeight: 600,
					fontSize: 21,
					letterSpacing: '0.14em',
					color: COLORS.grey,
					opacity: progress(frame, tTanpa[2] + 20, 14),
				}}
			>
				GIZA, MESIR · ± 2560 SM
			</div>

			{frame > tFootage ? <ChapterTag index={0} title={S.title} /> : null}

			<Sfx name="impact" at={tNumber} volume={0.8} />
			<Sfx name="counter" at={tNumber} maxSec={0.8} />
			<Sfx name="whoosh" at={tFootage - 4} />
			{tTanpa.map((t, i) => (
				<Sfx key={i} name="pop" at={t} />
			))}
			<Sfx name="riser" at={end - 120} maxSec={4.2} />
		</AbsoluteFill>
	);
};
