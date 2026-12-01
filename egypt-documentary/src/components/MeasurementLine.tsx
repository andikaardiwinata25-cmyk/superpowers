import React from 'react';
import {useCurrentFrame} from 'remotion';
import {COLORS, FONTS} from '../config/theme';
import {EASE_IN_OUT, progress} from './anim';

type Props = {
	x: number;
	yTop: number;
	yBottom: number;
	at: number;
	duration?: number;
	color?: string;
	label?: string;
	labelSide?: 'left' | 'right';
	ticks?: number; // intermediate ticks
	strokeWidth?: number;
};

/**
 * Vertical technical dimension line that grows bottom→top with end caps,
 * evenly spaced ticks and an optional rotated label.
 * Must be rendered inside an absolutely positioned full-frame <svg>.
 */
export const MeasurementLine: React.FC<Props> = ({
	x,
	yTop,
	yBottom,
	at,
	duration = 40,
	color = COLORS.black,
	label,
	labelSide = 'left',
	ticks = 9,
	strokeWidth = 4,
}) => {
	const frame = useCurrentFrame();
	const p = progress(frame, at, duration, EASE_IN_OUT);
	const y = yBottom - (yBottom - yTop) * p;
	const capW = 26;
	const topCap = progress(frame, at + duration - 4, 8);
	const labelOpacity = progress(frame, at + duration * 0.5, 12);
	return (
		<g>
			<line x1={x - capW} x2={x + capW} y1={yBottom} y2={yBottom} stroke={color} strokeWidth={strokeWidth} />
			<line x1={x} x2={x} y1={yBottom} y2={y} stroke={color} strokeWidth={strokeWidth} />
			{Array.from({length: ticks}).map((_, i) => {
				const ty = yBottom - ((i + 1) / (ticks + 1)) * (yBottom - yTop);
				if (ty < y) return null;
				return <line key={i} x1={x - 10} x2={x + 10} y1={ty} y2={ty} stroke={color} strokeWidth={2} />;
			})}
			<line
				x1={x - capW * topCap}
				x2={x + capW * topCap}
				y1={yTop}
				y2={yTop}
				stroke={color}
				strokeWidth={strokeWidth}
			/>
			{/* arrow head */}
			<path d={`M ${x - 12} ${y + 18} L ${x} ${y} L ${x + 12} ${y + 18}`} fill="none" stroke={color} strokeWidth={strokeWidth} opacity={p < 1 ? 1 : 0} />
			{label ? (
				<text
					x={labelSide === 'left' ? x - 26 : x + 26}
					y={(yTop + yBottom) / 2}
					fill={color}
					opacity={labelOpacity}
					fontFamily={FONTS.body}
					fontWeight={700}
					fontSize={24}
					letterSpacing="0.12em"
					textAnchor="middle"
					transform={`rotate(-90 ${labelSide === 'left' ? x - 26 : x + 26} ${(yTop + yBottom) / 2})`}
				>
					{label}
				</text>
			) : null}
		</g>
	);
};
