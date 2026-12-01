import React from 'react';
import {Composition} from 'remotion';
import {Documentary} from './Documentary';
import {VIDEO} from './config/theme';
import {TOTAL_FRAMES} from './config/timing';

export const RemotionRoot: React.FC = () => (
	<Composition
		id="MisteriPiramida"
		component={Documentary}
		durationInFrames={TOTAL_FRAMES}
		fps={VIDEO.fps}
		width={VIDEO.width}
		height={VIDEO.height}
	/>
);
