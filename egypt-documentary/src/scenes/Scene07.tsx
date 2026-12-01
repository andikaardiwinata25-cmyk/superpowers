import React from 'react';
import {AbsoluteFill, Img, interpolate, useCurrentFrame} from 'remotion';
import {AnimatedTitle} from '../components/AnimatedTitle';
import {EASE_IN_OUT, EASE_OUT, progress} from '../components/anim';
import {BrandOutro} from '../components/BrandOutro';
import {ChapterTag, Sfx} from '../components/Editorial';
import {GRADE, ImageParallax} from '../components/ImageParallax';
import {ASSETS} from '../config/assets';
import {COLORS, FONTS} from '../config/theme';
import {cues, scene, sec} from '../config/timing';

/** Frame (scene-relative) where the logo end card starts: just after the last spoken word. */
export const outroStart = () => cues('s07')('dibahas?', 'end') + sec(0.25);

/** One photo of the closing montage: swings in on the Y axis, drifts in 3D, swings out. */
const MontagePhoto: React.FC<{src: string; from: number; to: number; dir: 1 | -1; position?: string}> = ({src, from, to, dir, position = '50% 45%'}) => {
	const frame = useCurrentFrame();
	if (frame < from - 2 || frame > to + 14) return null;
	const inP = progress(frame, from, 18, EASE_OUT);
	const outP = progress(frame, to, 14, EASE_IN_OUT);
	const life = interpolate(frame, [from, to + 14], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	return (
		<AbsoluteFill style={{perspective: 1500}}>
			<AbsoluteFill
				style={{
					opacity: Math.min(inP * 1.4, 1 - outP),
					transform: [
						`translateX(${(1 - inP) * dir * 60 + outP * -dir * 40}%)`,
						`rotateY(${(1 - inP) * dir * -55 + outP * dir * 35}deg)`,
						`translateZ(${(1 - inP) * -300 + outP * -200}px)`,
					].join(' '),
					transformOrigin: dir > 0 ? '0% 50%' : '100% 50%',
					overflow: 'hidden',
					boxShadow: '0 30px 80px rgba(0,0,0,0.6)',
				}}
			>
				<Img
					src={src}
					style={{
						width: '100%',
						height: '100%',
						objectFit: 'cover',
						objectPosition: position,
						transform: `scale(${1.14 - 0.08 * life}) rotateZ(${dir * (0.8 - 1.6 * life)}deg)`,
						filter: GRADE.warm,
					}}
				/>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

/** 07 — Conclusion: hazy Giza + headline, question montage (obelisk, stela, scribe), Rehlata logo only. */
export const Scene07: React.FC = () => {
	const frame = useCurrentFrame();
	const S = scene('s07');
	const c = cues('s07');
	const tProof = c('bukti');
	const tWonder = c('Dan ini baru');
	const tAsk = c('Jangan') - 8;
	const tYou = c('Menurut') - 6;
	const tHistory = c('sejarah') - 6;
	const tOutro = outroStart();

	const head = progress(frame, tWonder, 12);
	const headOut = progress(frame, tAsk - 4, 10);

	return (
		<AbsoluteFill style={{background: COLORS.black}}>
			<ImageParallax
				kind="video"
				src={ASSETS.pyramid.drone}
				startFromSec={30.5}
				playbackRate={0.75}
				from={{scale: 1.35, y: 40}}
				to={{scale: 1.0, y: 0}}
				range={[0, tAsk]}
				grade={`${GRADE.warm} brightness(${0.92 - 0.3 * head})`}
			/>
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(17,17,17,0.75) 0%, rgba(17,17,17,0) 38%, rgba(17,17,17,0) 60%, rgba(17,17,17,0.75) 100%)'}} />

			{/* "bukti" kicker */}
			<div
				style={{
					position: 'absolute',
					left: 72,
					top: 230,
					fontFamily: FONTS.body,
					fontWeight: 800,
					fontSize: 24,
					letterSpacing: '0.2em',
					color: COLORS.paper,
					opacity: progress(frame, tProof, 12) * (1 - head),
				}}
			>
				BUKAN SEKADAR TUMPUKAN BATU
			</div>

			{/* headline */}
			<div style={{position: 'absolute', left: 72, right: 72, top: 300, opacity: 1 - headOut}}>
				<AnimatedTitle lines={['[MESIR].']} at={tWonder} size={200} />
				<AnimatedTitle lines={['PERADABAN YANG', 'MELAMPAUI', '[ZAMANNYA].']} at={tWonder + 10} size={92} staggerFrames={3} style={{marginTop: 24}} />
			</div>

			{/* closing question: three archive-style images, 3D card swings */}
			<MontagePhoto src={ASSETS.historical.obelisk} from={tAsk} to={tYou} dir={1} position="50% 30%" />
			<MontagePhoto src={ASSETS.historical.stela} from={tYou} to={tHistory} dir={-1} position="50% 45%" />
			<MontagePhoto src={ASSETS.historical.scribe} from={tHistory} to={tOutro + 4} dir={1} position="55% 55%" />
			{/* keeps white subtitles legible over the bright obelisk sketch */}
			<AbsoluteFill
				style={{
					background: 'linear-gradient(180deg, rgba(17,17,17,0) 55%, rgba(17,17,17,0.55) 72%, rgba(17,17,17,0.7) 100%)',
					opacity: progress(frame, tAsk, 12) * (1 - progress(frame, tOutro, 10)),
				}}
			/>

			{/* end card: Rehlata Tour logo only, no text */}
			<BrandOutro at={tOutro} />

			{frame < tAsk ? <ChapterTag index={6} title={S.title} /> : null}
			<Sfx name="whoosh" at={tWonder - 4} volume={0.35} />
			<Sfx name="impact" at={tWonder} volume={0.55} />
			<Sfx name="whoosh" at={tAsk} />
			<Sfx name="whoosh" at={tYou} volume={0.35} />
			<Sfx name="whoosh" at={tHistory} volume={0.35} />
			{/* logo sting: chime as the star turns in, sparkle as "Tour" is drawn */}
			<Sfx name="logoReveal" at={tOutro} />
			<Sfx name="sparkle" at={tOutro + 34} />
		</AbsoluteFill>
	);
};

