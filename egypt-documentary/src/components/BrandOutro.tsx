import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {COLORS} from '../config/theme';
import {EASE_IN_OUT, EASE_OUT, progress} from './anim';

// The official logo, split into its three parts (same 797 px wide source).
const PARTS = {
	emblem: staticFile('brand/logo-emblem.png'), // 797x681, y=0
	word: staticFile('brand/logo-wordmark.png'), // 797x113, y=704
	tour: staticFile('brand/logo-tour.png'), // 797x180, y=817
};
const W = 460;
const K = W / 797;

/**
 * Rehlata Tour end card — simple, elegant reveal, no text added:
 *  1. paper fades up
 *  2. the 8-point star turns 45° into place (it is symmetric, so the turn
 *     lands seamlessly) while sharpening from a soft blur
 *  3. a light sweep glides across the emblem
 *  4. "REHLATA" rises in, "Tour" is drawn left→right like handwriting
 *  5. the mark breathes gently until the end
 * Sound cues (logo-reveal chime + sparkle) are placed by the scene.
 */
export const BrandOutro: React.FC<{at: number}> = ({at}) => {
	const frame = useCurrentFrame();
	const f = frame - at;
	if (f < 0) return null;

	const bg = progress(f, 0, 16, EASE_IN_OUT);
	const star = progress(f, 4, 30, EASE_OUT);
	const sweep = progress(f, 30, 26, EASE_IN_OUT);
	const word = progress(f, 20, 20, EASE_OUT);
	const tour = progress(f, 34, 26, EASE_IN_OUT);
	const breathe = 1 + 0.012 * Math.sin(Math.max(0, f - 60) / 24);

	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			<AbsoluteFill style={{background: COLORS.paper, opacity: bg}} />
			{/* soft warm glow behind the mark */}
			<AbsoluteFill
				style={{
					opacity: bg * 0.9,
					background: 'radial-gradient(circle at 50% 46%, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0) 38%)',
				}}
			/>
			<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', paddingBottom: 80}}>
				<div style={{position: 'relative', width: W, height: 997 * K, transform: `scale(${breathe})`}}>
					{/* emblem */}
					<div
						style={{
							position: 'absolute',
							left: 0,
							top: 0,
							width: W,
							height: 681 * K,
							opacity: star,
							transform: `scale(${0.82 + 0.18 * star}) rotate(${(1 - star) * -45}deg)`,
							filter: star < 1 ? `blur(${(1 - star) * 10}px)` : undefined,
						}}
					>
						<Img src={PARTS.emblem} style={{width: W, height: 681 * K, display: 'block'}} />
						{/* light sweep, masked to the emblem shape */}
						<div
							style={{
								position: 'absolute',
								inset: 0,
								WebkitMaskImage: `url(${PARTS.emblem})`,
								maskImage: `url(${PARTS.emblem})`,
								WebkitMaskSize: '100% 100%',
								maskSize: '100% 100%',
								background: `linear-gradient(115deg, rgba(255,255,255,0) ${sweep * 140 - 40}%, rgba(255,255,255,0.75) ${sweep * 140 - 25}%, rgba(255,255,255,0) ${sweep * 140 - 10}%)`,
								opacity: sweep > 0 && sweep < 1 ? 1 : 0,
								mixBlendMode: 'screen',
							}}
						/>
					</div>
					{/* REHLATA rises in */}
					<div style={{position: 'absolute', left: 0, top: 704 * K, width: W, height: 113 * K, overflow: 'hidden'}}>
						<Img
							src={PARTS.word}
							style={{
								width: W,
								height: 113 * K,
								display: 'block',
								opacity: word,
								transform: `translateY(${(1 - word) * 100}%)`,
							}}
						/>
					</div>
					{/* "Tour" drawn left → right */}
					<Img
						src={PARTS.tour}
						style={{
							position: 'absolute',
							left: 0,
							top: 817 * K,
							width: W,
							height: 180 * K,
							clipPath: `inset(0 ${(1 - tour) * 100}% 0 0)`,
							opacity: Math.min(1, tour * 3),
						}}
					/>
				</div>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};
