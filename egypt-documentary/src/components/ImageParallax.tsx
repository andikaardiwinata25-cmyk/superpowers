import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {EASE_IN_OUT, EASE_OUT, progress} from './anim';

type Move = {scale: number; x?: number; y?: number; rx?: number; ry?: number};

type Props = {
	src: string;
	kind?: 'image' | 'video';
	/** Start / end camera state across the clip (frames 0 → durationInFrames). rx/ry = 3D tilt in degrees. */
	from?: Move;
	to?: Move;
	/** Override motion range (frames, relative to the Sequence). */
	range?: [number, number];
	objectPosition?: string;
	/** Colour grade, applied as CSS filter. */
	grade?: string;
	/** For video: start offset in seconds and playback rate. */
	startFromSec?: number;
	playbackRate?: number;
	/**
	 * 'cover' fills the frame (may crop). 'fit' shows the WHOLE image as a 3D card
	 * floating over a blurred, darkened copy of itself — nothing is cut off.
	 */
	fit?: 'cover' | 'fit';
	/** For fit mode: card width in px and vertical centre. */
	cardWidth?: number;
	cardCenterY?: number;
	/** Children are rendered inside the transformed layer, so overlays stick to the image. */
	children?: React.ReactNode;
	style?: React.CSSProperties;
};

/** Unified warm documentary grade so mixed sources feel consistent. */
export const GRADE = {
	warm: 'saturate(0.92) contrast(1.06) sepia(0.08)',
	dark: 'brightness(0.42) saturate(0.85) contrast(1.1)',
	mono: 'grayscale(1) contrast(1.12) brightness(0.9)',
	paper: 'saturate(0.85) contrast(1.02) sepia(0.12)',
};

/** Default gentle 3D drift so every still feels like a camera move in space. */
const DEFAULT_TILT = {from: {rx: 3, ry: -5}, to: {rx: -1, ry: 4}};

/**
 * Camera move for stills and footage: scale, pan and a subtle 3D tilt.
 * Deterministic, frame based.
 */
export const ImageParallax: React.FC<Props> = ({
	src,
	kind = 'image',
	from = {scale: 1.08},
	to = {scale: 1.18},
	range,
	objectPosition = '50% 50%',
	grade = GRADE.warm,
	startFromSec = 0,
	playbackRate = 1,
	fit = 'cover',
	cardWidth = 960,
	cardCenterY = 820,
	children,
	style,
}) => {
	const frame = useCurrentFrame();
	const {durationInFrames, fps} = useVideoConfig();
	const [a, b] = range ?? [0, durationInFrames];
	const t = interpolate(frame, [a, b], [0, 1], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
		easing: EASE_IN_OUT,
	});
	const L = (k: keyof Move, def: number) => {
		const f = (from[k] as number | undefined) ?? def;
		const e = (to[k] as number | undefined) ?? def;
		return f + (e - f) * t;
	};
	const s = L('scale', 1);
	const x = L('x', 0);
	const y = L('y', 0);
	const rx = (from.rx ?? DEFAULT_TILT.from.rx) + ((to.rx ?? DEFAULT_TILT.to.rx) - (from.rx ?? DEFAULT_TILT.from.rx)) * t;
	const ry = (from.ry ?? DEFAULT_TILT.from.ry) + ((to.ry ?? DEFAULT_TILT.to.ry) - (from.ry ?? DEFAULT_TILT.from.ry)) * t;

	const media = (fitMode: 'cover' | 'contain', extra?: React.CSSProperties): React.ReactNode =>
		kind === 'video' ? (
			<OffthreadVideo
				src={src}
				muted
				startFrom={Math.round(startFromSec * fps)}
				playbackRate={playbackRate}
				style={{width: '100%', height: '100%', objectFit: fitMode, objectPosition, filter: grade, ...extra}}
			/>
		) : (
			<Img src={src} style={{width: '100%', height: '100%', objectFit: fitMode, objectPosition, filter: grade, ...extra}} />
		);

	if (fit === 'fit') {
		const enter = progress(frame, 0, 26, EASE_OUT);
		return (
			<AbsoluteFill style={{overflow: 'hidden', perspective: 1500, ...style}}>
				{/* blurred backdrop fills the frame */}
				<AbsoluteFill style={{transform: `scale(${1.25 + 0.05 * t})`}}>
					{media('cover', {filter: `${grade} blur(38px) brightness(0.45)`})}
				</AbsoluteFill>
				{/* full image as a floating 3D card */}
				<div
					style={{
						position: 'absolute',
						left: (1080 - cardWidth) / 2,
						width: cardWidth,
						top: cardCenterY,
						transform: `translateY(-50%) translate(${x}px, ${y}px) scale(${s * (0.9 + 0.1 * enter)}) rotateX(${rx + (1 - enter) * 22}deg) rotateY(${ry + (1 - enter) * -18}deg)`,
						transformStyle: 'preserve-3d',
						boxShadow: '0 40px 90px rgba(0,0,0,0.65)',
						outline: '3px solid rgba(243,240,232,0.85)',
						outlineOffset: -3,
						opacity: enter,
					}}
				>
					{kind === 'video' ? media('contain') : <Img src={src} style={{width: '100%', height: 'auto', display: 'block', filter: grade}} />}
					{children}
				</div>
			</AbsoluteFill>
		);
	}

	return (
		<AbsoluteFill style={{overflow: 'hidden', perspective: 1600, ...style}}>
			<AbsoluteFill
				style={{
					transform: `translate(${x}px, ${y}px) scale(${s + 0.06}) rotateX(${rx}deg) rotateY(${ry}deg)`,
					transformOrigin: '50% 50%',
				}}
			>
				{media('cover')}
				{children}
			</AbsoluteFill>
		</AbsoluteFill>
	);
};
