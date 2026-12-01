import React from 'react';
import {useCurrentFrame} from 'remotion';
import {COLORS, FONTS, TYPE_SCALE} from '../config/theme';
import {EASE_OUT, progress} from './anim';

type Props = {
	/** Lines of text. Wrap a word in [brackets] to give it a yellow marker highlight. */
	lines: string[];
	at: number; // frame (relative to parent Sequence)
	size?: number;
	color?: string;
	markerColor?: string;
	markerTextColor?: string;
	font?: string;
	weight?: number;
	align?: 'left' | 'center' | 'right';
	lineHeight?: number;
	letterSpacing?: number;
	staggerFrames?: number;
	/** Delay before the marker sweeps in, after the word appears. */
	markerDelay?: number;
	uppercase?: boolean;
	style?: React.CSSProperties;
	/** Frame at which the title exits (slides up and out). */
	exitAt?: number;
};

/**
 * Editorial kinetic headline: each word rises out of a mask, important words
 * receive a yellow highlighter sweep.
 */
export const AnimatedTitle: React.FC<Props> = ({
	lines,
	at,
	size = 112,
	color = COLORS.paper,
	markerColor = COLORS.yellow,
	markerTextColor = COLORS.black,
	font = FONTS.display,
	weight = 900,
	align = 'left',
	lineHeight = 1.02,
	letterSpacing = -0.03,
	staggerFrames = 3,
	markerDelay = 4,
	uppercase = true,
	style,
	exitAt,
}) => {
	const frame = useCurrentFrame();
	let wordIndex = 0;
	const exit = exitAt === undefined ? 0 : progress(frame, exitAt, 12);

	return (
		<div
			style={{
				fontFamily: font,
				fontWeight: weight,
				fontSize: size * TYPE_SCALE,
				lineHeight,
				letterSpacing: `${letterSpacing}em`,
				color,
				textAlign: align,
				textTransform: uppercase ? 'uppercase' : 'none',
				opacity: 1 - exit,
				transform: `translateY(${-exit * 40}px)`,
				...style,
			}}
		>
			{lines.map((line, li) => (
				<div
					key={li}
					style={{
						display: 'flex',
						flexWrap: 'wrap',
						justifyContent: align === 'center' ? 'center' : align === 'right' ? 'flex-end' : 'flex-start',
						columnGap: '0.22em',
						perspective: 900,
					}}
				>
					{line.split(/\s+/).map((raw, wi, all) => {
						const m0 = raw.match(/^\[(.+)\]([.,!?:;]*)$/);
						// consecutive marked words share one continuous highlighter bar
						const joinNext = Boolean(m0) && !m0![2] && /^\[.+\]/.test(all[wi + 1] ?? '');
						const marked = Boolean(m0);
						const word = m0 ? m0[1] : raw;
						const trail = m0 ? m0[2] : '';
						const start = at + wordIndex++ * staggerFrames;
						const p = progress(frame, start, 22, EASE_OUT);
						const m = marked ? progress(frame, start + markerDelay, 12, EASE_OUT) : 0;
						return (
							<span
								key={wi}
								style={{
									display: 'inline-block',
									paddingBottom: '0.06em',
									marginBottom: '-0.06em',
									transformStyle: 'preserve-3d',
								}}
							>
								<span
									style={{
										display: 'inline-block',
										// 3D flip-up: each word swings in from below around its baseline
										transform: `translateY(${(1 - p) * 45}%) translateZ(${(1 - p) * -120}px) rotateX(${(1 - p) * -88}deg)`,
										transformOrigin: '50% 100%',
										opacity: Math.min(1, p * 1.6),
										filter: p < 1 ? `blur(${(1 - p) * 6}px)` : undefined,
									}}
								>
									<span
										style={{
											position: 'relative',
											display: 'inline-block',
											padding: marked ? '0 0.14em' : 0,
											margin: marked ? '0 0.02em' : 0,
											color: marked && m > 0.5 ? markerTextColor : color,
										}}
									>
										{marked ? (
											<span
												style={{
													position: 'absolute',
													left: 0,
													// generous highlighter: extends above the caps and below the baseline
													top: '-0.03em',
													bottom: '-0.09em',
													width: joinNext ? `calc(${m * 100}% + ${m * 0.3}em)` : `${m * 100}%`,
													background: markerColor,
													zIndex: -1,
												}}
											/>
										) : null}
										{word}
									</span>
									{trail}
								</span>
							</span>
						);
					})}
				</div>
			))}
		</div>
	);
};
