import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {EASE_IN_OUT} from './anim';

type Move = {scale: number; x?: number; y?: number};

type Props = {
	src: string;
	kind?: 'image' | 'video';
	/** Start / end camera state across the clip (frames 0 → durationInFrames). */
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

/**
 * Ken Burns / camera move for stills and footage. Deterministic, frame based.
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
	const s = from.scale + (to.scale - from.scale) * t;
	const x = (from.x ?? 0) + ((to.x ?? 0) - (from.x ?? 0)) * t;
	const y = (from.y ?? 0) + ((to.y ?? 0) - (from.y ?? 0)) * t;
	const media: React.CSSProperties = {
		width: '100%',
		height: '100%',
		objectFit: 'cover',
		objectPosition,
		filter: grade,
	};
	return (
		<AbsoluteFill style={{overflow: 'hidden', ...style}}>
			<AbsoluteFill style={{transform: `translate(${x}px, ${y}px) scale(${s})`, transformOrigin: '50% 50%'}}>
				{kind === 'video' ? (
					<OffthreadVideo
						src={src}
						muted
						startFrom={Math.round(startFromSec * fps)}
						playbackRate={playbackRate}
						style={media}
					/>
				) : (
					<Img src={src} style={media} />
				)}
				{children}
			</AbsoluteFill>
		</AbsoluteFill>
	);
};
