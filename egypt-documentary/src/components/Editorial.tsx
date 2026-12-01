import React from 'react';
import {AbsoluteFill, Audio, Sequence, useCurrentFrame} from 'remotion';
import {ASSETS, SfxName} from '../config/assets';
import {AUDIO} from '../config/audio';
import {COLORS, FONTS, SAFE} from '../config/theme';
import {EASE_OUT, progress} from './anim';

/** Animated film grain + vignette: gives every scene the same printed, editorial texture. */
export const Grain: React.FC<{opacity?: number; vignette?: number}> = ({opacity = 0.09, vignette = 0.35}) => {
	const frame = useCurrentFrame();
	const seed = frame % 8; // deterministic flicker
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			<svg width="100%" height="100%" style={{position: 'absolute', inset: 0, opacity, mixBlendMode: 'overlay'}}>
				<filter id={`grain-${seed}`}>
					<feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={seed} stitchTiles="stitch" />
					<feColorMatrix type="saturate" values="0" />
				</filter>
				<rect width="100%" height="100%" filter={`url(#grain-${seed})`} />
			</svg>
			<AbsoluteFill
				style={{background: `radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(0,0,0,${vignette}) 100%)`}}
			/>
		</AbsoluteFill>
	);
};

/** Small chapter marker, top-left: "02 / PIRAMIDA AGUNG". */
export const ChapterTag: React.FC<{index: number; title: string; dark?: boolean}> = ({index, title, dark}) => {
	const frame = useCurrentFrame();
	const p = progress(frame, 4, 14, EASE_OUT);
	const fg = dark ? COLORS.black : COLORS.paper;
	return (
		<div
			style={{
				position: 'absolute',
				top: SAFE.top - 40,
				left: SAFE.left,
				display: 'flex',
				alignItems: 'center',
				gap: 16,
				fontFamily: FONTS.body,
				fontWeight: 700,
				fontSize: 20,
				letterSpacing: '0.18em',
				color: fg,
				opacity: p,
				transform: `translateX(${(1 - p) * -24}px)`,
				textTransform: 'uppercase',
			}}
		>
			<span style={{background: COLORS.yellow, color: COLORS.black, padding: '6px 12px', fontWeight: 800, lineHeight: 1}}>
				{String(index + 1).padStart(2, '0')}
			</span>
			<span style={{opacity: 0.85}}>{title}</span>
		</div>
	);
};

/** Labels that separate evidence from hypothesis. */
export const Tag: React.FC<{kind: 'hipotesis' | 'bukti' | 'ilustrasi' | 'fakta'; style?: React.CSSProperties}> = ({kind, style}) => {
	const map = {
		hipotesis: {text: 'HIPOTESIS', bg: 'transparent', fg: COLORS.yellow, border: COLORS.yellow},
		bukti: {text: 'BUKTI ARKEOLOGIS', bg: COLORS.yellow, fg: COLORS.black, border: COLORS.yellow},
		ilustrasi: {text: 'ILUSTRASI', bg: 'transparent', fg: COLORS.grey, border: COLORS.grey},
		fakta: {text: 'FAKTA', bg: COLORS.black, fg: COLORS.yellow, border: COLORS.black},
	}[kind];
	return (
		<span
			style={{
				display: 'inline-block',
				fontFamily: FONTS.body,
				fontWeight: 800,
				fontSize: 17,
				letterSpacing: '0.16em',
				padding: '5px 10px',
				border: `3px solid ${map.border}`,
				background: map.bg,
				color: map.fg,
				...style,
			}}
		>
			{map.text}
		</span>
	);
};

/** Callout card with a leader line pointing at (px, py). Absolute coordinates in the 1080x1920 frame. */
export const Callout: React.FC<{
	at: number;
	x: number;
	y: number;
	px: number;
	py: number;
	width?: number;
	tag?: React.ComponentProps<typeof Tag>['kind'];
	title: string;
	body?: string;
	dark?: boolean;
	exitAt?: number;
}> = ({at, x, y, px, py, width = 520, tag, title, body, dark = true, exitAt}) => {
	const frame = useCurrentFrame();
	const line = progress(frame, at, 12, EASE_OUT);
	const card = progress(frame, at + 6, 20, EASE_OUT);
	const out = exitAt === undefined ? 0 : progress(frame, exitAt, 10);
	const bg = dark ? 'rgba(17,17,17,0.92)' : COLORS.paper;
	const fg = dark ? COLORS.paper : COLORS.black;
	// leader goes from target point to the nearest card edge
	const ex = px < x ? x : px > x + width ? x + width : px;
	const ey = y + 30;
	return (
		<AbsoluteFill style={{opacity: 1 - out, pointerEvents: 'none'}}>
			<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
				<circle cx={px} cy={py} r={10 * line} fill={COLORS.yellow} stroke={COLORS.black} strokeWidth={3} />
				<line x1={px} y1={py} x2={px + (ex - px) * line} y2={py + (ey - py) * line} stroke={COLORS.yellow} strokeWidth={4} />
			</svg>
			<div
				style={{
					position: 'absolute',
					left: x,
					top: y,
					width,
					background: bg,
					color: fg,
					padding: '22px 26px 24px',
					borderLeft: `8px solid ${COLORS.yellow}`,
					opacity: card,
					transform: `perspective(1100px) translateY(${(1 - card) * 30}px) rotateY(${(1 - card) * -38}deg) rotateX(${(1 - card) * 12}deg)`,
					transformOrigin: '0% 50%',
					boxShadow: '0 18px 50px rgba(0,0,0,0.35)',
				}}
			>
				{tag ? <Tag kind={tag} style={{marginBottom: 14}} /> : null}
				<div style={{fontFamily: FONTS.display, fontWeight: 900, fontSize: 30, lineHeight: 1.02, letterSpacing: '-0.01em', textTransform: 'uppercase'}}>
					{title}
				</div>
				{body ? (
					<div style={{fontFamily: FONTS.body, fontWeight: 500, fontSize: 22, lineHeight: 1.28, marginTop: 8, opacity: 0.86}}>
						{body}
					</div>
				) : null}
			</div>
		</AbsoluteFill>
	);
};

/** Source / footnote line, bottom-left above the subtitle zone. */
export const Footnote: React.FC<{text: string; dark?: boolean; at?: number; y?: number}> = ({text, dark, at = 8, y = 1320}) => {
	const frame = useCurrentFrame();
	return (
		<div
			style={{
				position: 'absolute',
				left: SAFE.left,
				right: 1080 - SAFE.right,
				top: y,
				fontFamily: FONTS.body,
				fontWeight: 600,
				fontSize: 20,
				letterSpacing: '0.04em',
				color: dark ? COLORS.charcoal : COLORS.paper,
				opacity: 0.7 * progress(frame, at, 12),
			}}
		>
			{text}
		</div>
	);
};

/** One-shot sound effect at a frame (relative to the parent Sequence), with a short fade-out when trimmed. */
export const Sfx: React.FC<{name: SfxName; at: number; volume?: number; maxSec?: number}> = ({name, at, volume, maxSec = 6}) => {
	const dur = Math.max(2, Math.round(maxSec * 30));
	const gain = (volume ?? AUDIO.sfx[name]) * AUDIO.sfx.master;
	const fade = Math.min(8, Math.floor(dur / 2));
	return (
		<Sequence from={Math.max(0, at)} durationInFrames={dur} layout="none" name={`sfx:${name}`}>
			<Audio src={ASSETS.audio.sfx[name]} volume={(f) => gain * Math.min(1, (dur - f) / fade)} />
		</Sequence>
	);
};
