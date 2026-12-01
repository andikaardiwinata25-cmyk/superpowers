import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {COLORS} from '../config/theme';
import {EASE_IN_OUT} from './anim';

export type TransitionKind = 'wipe' | 'wipe-dark' | 'flash' | 'dip';

/**
 * Overlay centred on a scene cut. Mount it in a Sequence that starts
 * `half` frames before the cut and lasts `2 * half` frames.
 *  - wipe: yellow editorial panel sweeps across (covers the cut)
 *  - wipe-dark: charcoal panel with a yellow leading edge
 *  - flash: short white flash (freeze-frame / reveal)
 *  - dip: dip to black
 */
export const SceneTransition: React.FC<{kind: TransitionKind; half?: number}> = ({kind, half = 9}) => {
	const frame = useCurrentFrame();
	if (kind === 'flash' || kind === 'dip') {
		const o = interpolate(frame, [0, half, half * 2], [0, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
		return <AbsoluteFill style={{background: kind === 'flash' ? '#FFFFFF' : COLORS.black, opacity: kind === 'flash' ? o * 0.85 : o}} />;
	}
	// panel enters from the left, fully covers at the cut, exits to the right
	const x = interpolate(frame, [0, half, half * 2], [-1.15, 0, 1.15], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
		easing: EASE_IN_OUT,
	});
	const main = kind === 'wipe' ? COLORS.yellow : COLORS.charcoal;
	return (
		<AbsoluteFill style={{overflow: 'hidden'}}>
			<AbsoluteFill
				style={{
					transform: `translateX(${x * 100}%) skewX(-8deg)`,
					width: '125%',
					left: '-12%',
				}}
			>
				<div style={{position: 'absolute', inset: 0, background: main}} />
				<div style={{position: 'absolute', top: 0, bottom: 0, right: 0, width: 26, background: kind === 'wipe' ? COLORS.black : COLORS.yellow}} />
			</AbsoluteFill>
		</AbsoluteFill>
	);
};
