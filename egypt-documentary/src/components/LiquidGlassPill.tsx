import React from 'react';
import {interpolate, spring, useCurrentFrame} from 'remotion';
import {COLORS, FONTS} from '../config/theme';
import {FPS} from '../config/timing';
import {EASE_IN_OUT, EASE_OUT, progress} from './anim';

type Props = {
	text: string;
	/** Small secondary line inside the pill (optional). */
	sub?: string;
	at: number; // frame the pill starts forming
	size?: number; // main font size in px
	/** 'dark' = glass over dark footage (white text), 'light' = glass over paper/photos (black text). */
	tone?: 'dark' | 'light';
	/** Show the small yellow dot before the text. */
	dot?: boolean;
	exitAt?: number;
	style?: React.CSSProperties;
};

/**
 * "Liquid glass" oval for dates and years.
 * The capsule forms like a drop of liquid (stretch → squash → settle), the
 * background is refracted through a frosted, saturated blur, and a specular
 * highlight sweeps across once it has settled.
 */
export const LiquidGlassPill: React.FC<Props> = ({text, sub, at, size = 34, tone = 'dark', dot = true, exitAt, style}) => {
	const frame = useCurrentFrame();
	const s = spring({frame: frame - at, fps: FPS, config: {damping: 11, mass: 0.7, stiffness: 120}});
	const appear = progress(frame, at, 10, EASE_OUT);
	// liquid morph: wide & flat → tall & narrow → round
	const sx = interpolate(s, [0, 0.6, 1, 1.2], [0.25, 1.06, 1, 0.98], {extrapolateRight: 'clamp'});
	const sy = interpolate(s, [0, 0.6, 1, 1.2], [1.6, 0.9, 1, 1.02], {extrapolateRight: 'clamp'});
	const textIn = progress(frame, at + 8, 14, EASE_OUT);
	const sheen = progress(frame, at + 16, 26, EASE_IN_OUT);
	const out = exitAt === undefined ? 0 : progress(frame, exitAt, 10);
	const light = tone === 'light';
	const fg = light ? COLORS.black : '#FFFFFF';

	return (
		<div
			style={{
				display: 'inline-flex',
				position: 'relative',
				alignItems: 'center',
				gap: size * 0.35,
				padding: `${size * 0.32}px ${size * 0.7}px ${size * 0.34}px`,
				borderRadius: 9999,
				overflow: 'hidden',
				opacity: appear * (1 - out),
				transform: `scale(${sx * (1 - 0.15 * out)}, ${sy * (1 - 0.15 * out)})`,
				filter: appear < 1 ? `blur(${(1 - appear) * 8}px)` : undefined,
				background: light
					? 'linear-gradient(160deg, rgba(255,255,255,0.62) 0%, rgba(255,255,255,0.28) 55%, rgba(255,255,255,0.40) 100%)'
					: 'linear-gradient(160deg, rgba(255,255,255,0.30) 0%, rgba(255,255,255,0.08) 55%, rgba(255,255,255,0.16) 100%)',
				backdropFilter: 'blur(16px) saturate(190%) brightness(1.08)',
				WebkitBackdropFilter: 'blur(16px) saturate(190%) brightness(1.08)',
				border: `1.5px solid rgba(255,255,255,${light ? 0.85 : 0.5})`,
				boxShadow: [
					'inset 0 1.5px 1px rgba(255,255,255,0.9)',
					'inset 0 -10px 18px rgba(255,255,255,0.10)',
					`inset 0 0 0 1px rgba(255,255,255,${light ? 0.25 : 0.08})`,
					`0 14px 36px rgba(0,0,0,${light ? 0.16 : 0.35})`,
				].join(', '),
				whiteSpace: 'nowrap',
				...style,
			}}
		>
			{/* top specular lens */}
			<span
				style={{
					position: 'absolute',
					left: '8%',
					right: '8%',
					top: 2,
					height: '46%',
					borderRadius: 9999,
					background: 'linear-gradient(180deg, rgba(255,255,255,0.55), rgba(255,255,255,0))',
					pointerEvents: 'none',
				}}
			/>
			{/* moving sheen */}
			<span
				style={{
					position: 'absolute',
					top: 0,
					bottom: 0,
					width: '40%',
					left: `${-50 + sheen * 160}%`,
					background: 'linear-gradient(100deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.55) 50%, rgba(255,255,255,0) 100%)',
					transform: 'skewX(-18deg)',
					opacity: sheen > 0 && sheen < 1 ? 1 : 0,
					pointerEvents: 'none',
				}}
			/>
			{dot ? (
				<span
					style={{
						width: size * 0.36,
						height: size * 0.36,
						borderRadius: 9999,
						background: COLORS.yellow,
						boxShadow: `0 0 ${size * 0.5}px rgba(255,213,42,0.8), inset 0 1px 1px rgba(255,255,255,0.8)`,
						flexShrink: 0,
						opacity: textIn,
						transform: `scale(${textIn})`,
					}}
				/>
			) : null}
			<span
				style={{
					position: 'relative',
					display: 'flex',
					flexDirection: 'column',
					opacity: textIn,
					transform: `translateY(${(1 - textIn) * size * 0.4}px)`,
				}}
			>
				<span
					style={{
						fontFamily: FONTS.display,
						fontWeight: 900,
						fontSize: size,
						lineHeight: 1,
						letterSpacing: '-0.02em',
						color: fg,
						textShadow: light ? 'none' : '0 1px 8px rgba(0,0,0,0.35)',
						fontVariantNumeric: 'tabular-nums',
					}}
				>
					{text}
				</span>
				{sub ? (
					<span
						style={{
							fontFamily: FONTS.body,
							fontWeight: 700,
							fontSize: size * 0.36,
							letterSpacing: '0.08em',
							color: fg,
							opacity: 0.78,
							marginTop: size * 0.16,
							textTransform: 'uppercase',
						}}
					>
						{sub}
					</span>
				) : null}
			</span>
		</div>
	);
};
