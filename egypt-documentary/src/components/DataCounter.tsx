import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {COLORS, FONTS, TYPE_SCALE} from '../config/theme';
import {EASE_OUT, progress} from './anim';

type Props = {
	from?: number;
	to: number;
	at: number;
	duration?: number;
	decimals?: number;
	/** 'id' → 4.500 / 146,6 ; 'en' → 4,500 / 146.6 */
	locale?: 'id' | 'en';
	prefix?: string;
	suffix?: string;
	size?: number;
	color?: string;
	weight?: number;
	style?: React.CSSProperties;
	/** Display a custom string once the count finishes (e.g. "2,3 JUTA"). */
	finalText?: string;
};

const fmt = (n: number, decimals: number, locale: 'id' | 'en') => {
	const fixed = n.toFixed(decimals);
	const [int, dec] = fixed.split('.');
	const thou = locale === 'id' ? '.' : ',';
	const point = locale === 'id' ? ',' : '.';
	const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, thou);
	return dec ? `${grouped}${point}${dec}` : grouped;
};

/** Rolling number counter with tabular figures (no width jitter). */
export const DataCounter: React.FC<Props> = ({
	from = 0,
	to,
	at,
	duration = 36,
	decimals = 0,
	locale = 'id',
	prefix = '',
	suffix = '',
	size = 200,
	color = COLORS.black,
	weight = 900,
	style,
	finalText,
}) => {
	const frame = useCurrentFrame();
	const p = progress(frame, at, duration, EASE_OUT);
	const value = interpolate(p, [0, 1], [from, to]);
	const appear = progress(frame, at - 6, 14);
	const done = finalText && p >= 1;
	return (
		<div
			style={{
				fontFamily: FONTS.display,
				fontWeight: weight,
				fontSize: size * TYPE_SCALE,
				lineHeight: 0.9,
				letterSpacing: '-0.045em',
				color,
				fontVariantNumeric: 'tabular-nums',
				opacity: appear,
				whiteSpace: 'nowrap',
				transform: `perspective(900px) rotateX(${(1 - appear) * -70}deg) translateZ(${(1 - p) * 40}px)`,
				transformOrigin: '50% 100%',
				...style,
			}}
		>
			{done ? finalText : `${prefix}${fmt(value, decimals, locale)}${suffix}`}
		</div>
	);
};
