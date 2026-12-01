import React from 'react';
import {AbsoluteFill, Img, useCurrentFrame} from 'remotion';
import {ASSETS} from '../config/assets';
import {COLORS, FONTS} from '../config/theme';
import {EASE_OUT, pop, progress} from './anim';

/**
 * Rehlata Tour end card. Uses the official logo if `ASSETS.brand.hasLogo`,
 * otherwise a typographic wordmark.
 */
export const BrandOutro: React.FC<{at: number; ctaAt: number}> = ({at, ctaAt}) => {
	const frame = useCurrentFrame();
	const bg = progress(frame, at, 16, EASE_OUT);
	const mark = pop(frame, at + 6);
	const word = progress(frame, at + 10, 18, EASE_OUT);
	const bar = progress(frame, ctaAt, 16, EASE_OUT);
	const cta = progress(frame, ctaAt + 6, 16, EASE_OUT);

	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			{/* paper panel rises from the bottom */}
			<AbsoluteFill style={{background: COLORS.paper, transform: `translateY(${(1 - bg) * 100}%)`}} />
			<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: bg, flexDirection: 'column'}}>
				<div style={{transform: `scale(${0.7 + 0.3 * mark})`, opacity: mark, marginBottom: 42}}>
					{ASSETS.brand.hasLogo ? (
						<Img src={ASSETS.brand.logo} style={{width: 360, height: 'auto'}} />
					) : (
						<svg width={170} height={150} viewBox="0 0 170 150">
							<polygon points="85,6 164,144 6,144" fill={COLORS.yellow} stroke={COLORS.black} strokeWidth={8} strokeLinejoin="round" />
							<polyline points="85,6 104,144" fill="none" stroke={COLORS.black} strokeWidth={6} />
							<line x1={6} y1={144} x2={164} y2={144} stroke={COLORS.black} strokeWidth={8} />
						</svg>
					)}
				</div>
				{ASSETS.brand.hasLogo ? null : (
					<div style={{overflow: 'hidden', textAlign: 'center'}}>
						<div
							style={{
								fontFamily: FONTS.display,
								fontWeight: 900,
								fontSize: 132,
								letterSpacing: '-0.02em',
								color: COLORS.black,
								lineHeight: 0.9,
								transform: `translateY(${(1 - word) * 100}%)`,
							}}
						>
							REHLATA
						</div>
						<div
							style={{
								fontFamily: FONTS.body,
								fontWeight: 800,
								fontSize: 40,
								letterSpacing: '0.62em',
								color: COLORS.black,
								marginTop: 14,
								paddingLeft: '0.62em',
								opacity: word,
							}}
						>
							TOUR
						</div>
					</div>
				)}
				<div style={{marginTop: 90, position: 'relative', padding: '22px 34px', overflow: 'hidden'}}>
					<div style={{position: 'absolute', inset: 0, background: COLORS.black, transform: `scaleX(${bar})`, transformOrigin: 'left center'}} />
					<div
						style={{
							position: 'relative',
							fontFamily: FONTS.display,
							fontWeight: 800,
							fontSize: 40,
							letterSpacing: '0.06em',
							color: COLORS.paper,
							opacity: cta,
							whiteSpace: 'nowrap',
						}}
					>
						EXPLORE EGYPT WITH <span style={{color: COLORS.yellow}}>REHLATA TOUR</span>
					</div>
				</div>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};
