import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {AnimatedTitle} from '../components/AnimatedTitle';
import {progress} from '../components/anim';
import {BrandOutro} from '../components/BrandOutro';
import {ChapterTag, Sfx} from '../components/Editorial';
import {GRADE, ImageParallax} from '../components/ImageParallax';
import {ASSETS} from '../config/assets';
import {COLORS, FONTS} from '../config/theme';
import {cues, scene} from '../config/timing';

/** Frame (scene-relative) where the branded outro starts — exported so subtitles can switch colour. */
export const outroStart = () => cues('s07')('Jelajahi') - 6;

/** 07 — Conclusion: wide hazy Giza, slow zoom out, headline, Rehlata Tour end card. */
export const Scene07: React.FC = () => {
	const frame = useCurrentFrame();
	const S = scene('s07');
	const c = cues('s07');
	const tProof = c('bukti');
	const tWonder = c('Dan ini baru');
	const tOutro = outroStart();
	const tCta = c('Rehlata Tour');

	const head = progress(frame, tWonder, 12);
	const headOut = progress(frame, tOutro - 4, 10);

	return (
		<AbsoluteFill style={{background: COLORS.black}}>
			<ImageParallax
				kind="video"
				src={ASSETS.pyramid.drone}
				startFromSec={30.5}
				playbackRate={0.75}
				from={{scale: 1.35, y: 40}}
				to={{scale: 1.0, y: 0}}
				range={[0, tOutro]}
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
					fontSize: 30,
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
				<AnimatedTitle
					lines={['PERADABAN YANG', 'MELAMPAUI', '[ZAMANNYA].']}
					at={tWonder + 10}
					size={92}
					staggerFrames={3}
					style={{marginTop: 24}}
				/>
			</div>

			<BrandOutro at={tOutro} ctaAt={tCta} />

			{frame < tOutro ? <ChapterTag index={6} title={S.title} /> : null}
			<Sfx name="whoosh" at={tWonder - 4} volume={0.35} />
			<Sfx name="impact" at={tWonder} volume={0.55} />
			<Sfx name="whoosh" at={tOutro} />
			<Sfx name="shimmer" at={tOutro + 6} />
			<Sfx name="pop" at={tCta} />
		</AbsoluteFill>
	);
};
