import React from 'react';
import {useCurrentFrame} from 'remotion';
import {COLORS, FONTS} from '../config/theme';
import {EASE_IN_OUT, EASE_OUT, progress} from './anim';

export type TimelineEvent = {
	year: number; // negative = BCE
	label: string;
	sub?: string;
	at: number; // frame the marker appears
	side?: 'top' | 'bottom';
	highlight?: boolean;
};

type Props = {
	x: number;
	y: number;
	width: number;
	domain: [number, number];
	/** Years at which to draw minor ticks + labels. */
	ticks?: {year: number; label?: string}[];
	events?: TimelineEvent[];
	/** Yellow progress fill between two years. */
	fill?: {fromYear: number; toYear: number; at: number; duration: number};
	drawAt?: number;
	color?: string;
	accent?: string;
	labelSize?: number;
	/** Hide the SVG event texts (when years are shown as LiquidGlassPill overlays instead). */
	hideEventLabels?: boolean;
};

/** x position of a year on a timeline laid out with the same props. */
export const timelineX = (year: number, x: number, width: number, domain: [number, number]) =>
	x + ((year - domain[0]) / (domain[1] - domain[0])) * width;

/** Horizontal editorial timeline (render inside a full-frame <svg>). */
export const Timeline: React.FC<Props> = ({
	x,
	y,
	width,
	domain,
	ticks = [],
	events = [],
	fill,
	drawAt = 0,
	color = COLORS.paper,
	accent = COLORS.yellow,
	labelSize = 26,
	hideEventLabels = false,
}) => {
	const frame = useCurrentFrame();
	const sx = (year: number) => timelineX(year, x, width, domain);
	const draw = progress(frame, drawAt, 24, EASE_IN_OUT);
	const fp = fill ? progress(frame, fill.at, fill.duration, EASE_IN_OUT) : 0;

	return (
		<g>
			<line x1={x} x2={x + width * draw} y1={y} y2={y} stroke={color} strokeWidth={4} opacity={0.6} />
			{ticks.map((t, i) => {
				const tx = sx(t.year);
				const o = progress(frame, drawAt + (i / Math.max(1, ticks.length)) * 24, 6);
				return (
					<g key={i} opacity={o}>
						<line x1={tx} x2={tx} y1={y - 10} y2={y + 10} stroke={color} strokeWidth={2} opacity={0.6} />
						{t.label ? (
							<text
								x={tx}
								y={y + 44}
								fill={color}
								opacity={0.55}
								fontFamily={FONTS.body}
								fontWeight={600}
								fontSize={labelSize * 0.8}
								textAnchor="middle"
							>
								{t.label}
							</text>
						) : null}
					</g>
				);
			})}
			{fill ? (
				<rect
					x={sx(fill.fromYear)}
					y={y - 9}
					width={(sx(fill.toYear) - sx(fill.fromYear)) * fp}
					height={18}
					fill={accent}
				/>
			) : null}
			{events.map((e, i) => {
				const p = progress(frame, e.at, 14, EASE_OUT);
				const ex = sx(e.year);
				const top = (e.side ?? 'top') === 'top';
				const stem = 70;
				return (
					<g key={i} opacity={p}>
						<circle cx={ex} cy={y} r={14 * p} fill={e.highlight ? accent : color} stroke={COLORS.black} strokeWidth={3} />
						<line
							x1={ex}
							x2={ex}
							y1={top ? y - 16 : y + 16}
							y2={top ? y - 16 - stem * p : y + 16 + stem * p}
							stroke={e.highlight ? accent : color}
							strokeWidth={3}
						/>
						{hideEventLabels ? null : (
						<text
							x={ex}
							y={top ? y - stem - 52 : y + stem + 58}
							fill={e.highlight ? accent : color}
							fontFamily={FONTS.display}
							fontWeight={900}
							fontSize={labelSize * 1.5}
							textAnchor="middle"
						>
							{e.label}
						</text>
						)}
						{e.sub && !hideEventLabels ? (
							<text
								x={ex}
								y={top ? y - stem - 20 : y + stem + 92}
								fill={color}
								opacity={0.75}
								fontFamily={FONTS.body}
								fontWeight={600}
								fontSize={labelSize * 0.85}
								textAnchor="middle"
							>
								{e.sub}
							</text>
						) : null}
					</g>
				);
			})}
		</g>
	);
};
