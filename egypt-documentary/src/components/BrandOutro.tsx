import React from 'react';
import {AbsoluteFill, Img, useCurrentFrame} from 'remotion';
import {ASSETS} from '../config/assets';
import {COLORS, FONTS} from '../config/theme';
import {EASE_OUT, pop, progress} from './anim';

/**
 * Rehlata Tour end card: paper panel rises and the official logo swings in in 3D.
 * Clean frame, no text (client revision). Falls back to a wordmark if no logo is set.
 */
export const BrandOutro: React.FC<{at: number}> = ({at}) => {
	const frame = useCurrentFrame();
	const bg = progress(frame, at, 20, EASE_OUT);
	const logo = pop(frame, at + 6, {damping: 16, mass: 0.9, stiffness: 90});
	const float = Math.sin((frame - at) / 22) * 3; // gentle idle sway

	return (
		<AbsoluteFill style={{pointerEvents: 'none', perspective: 1400}}>
			<AbsoluteFill
				style={{
					background: COLORS.paper,
					transform: `translateY(${(1 - bg) * 100}%) rotateX(${(1 - bg) * -25}deg)`,
					transformOrigin: '50% 100%',
				}}
			/>
			<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: bg, flexDirection: 'column', paddingBottom: 60}}>
				<div
					style={{
						opacity: Math.min(1, logo * 1.4),
						transform: `translateZ(${(1 - logo) * -400}px) rotateY(${(1 - logo) * 120 + float}deg) scale(${0.8 + 0.2 * logo})`,
						transformStyle: 'preserve-3d',
						filter: `drop-shadow(0 ${24 * logo}px ${30 * logo}px rgba(0,0,0,0.18))`,
					}}
				>
					{ASSETS.brand.hasLogo ? (
						<Img src={ASSETS.brand.logo} style={{width: 460, height: 'auto', display: 'block'}} />
					) : (
						<div style={{fontFamily: FONTS.display, fontWeight: 900, fontSize: 96, color: COLORS.black}}>REHLATA TOUR</div>
					)}
				</div>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};
