import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate} from 'remotion';
import {Grain} from './components/Editorial';
import {SceneTransition, TransitionKind} from './components/SceneTransition';
import {Subtitle} from './components/Subtitle';
import {ASSETS} from './config/assets';
import {AUDIO} from './config/audio';
import {COLORS} from './config/theme';
import {FPS, SCENES, SceneId, TOTAL_FRAMES, VO, isSpeaking, sec} from './config/timing';
import {Scene01} from './scenes/Scene01';
import {Scene02} from './scenes/Scene02';
import {Scene03} from './scenes/Scene03';
import {Scene04} from './scenes/Scene04';
import {Scene05} from './scenes/Scene05';
import {Scene06} from './scenes/Scene06';
import {Scene07, outroStart} from './scenes/Scene07';

const SCENE_COMPONENTS: Record<SceneId, React.FC> = {
	s01: Scene01,
	s02: Scene02,
	s03: Scene03,
	s04: Scene04,
	s05: Scene05,
	s06: Scene06,
	s07: Scene07,
};

/** Transition used INTO each scene. s02 has its own reveal (riser + impact). */
const TRANSITION_IN: Partial<Record<SceneId, TransitionKind>> = {
	s02: 'flash',
	s03: 'wipe',
	s04: 'wipe',
	s05: 'wipe-dark',
	s06: 'dip',
	s07: 'dip',
};

// ---- music ducking: smoothed speech envelope, computed once
const DUCK = (() => {
	const env: number[] = new Array(TOTAL_FRAMES).fill(0);
	const att = 1 / Math.max(1, AUDIO.music.duckAttackSec * FPS);
	const rel = 1 / Math.max(1, AUDIO.music.duckReleaseSec * FPS);
	let v = 0;
	for (let f = 0; f < TOTAL_FRAMES; f++) {
		const target = isSpeaking(f) ? 1 : 0;
		v = target > v ? Math.min(target, v + att) : Math.max(target, v - rel);
		env[f] = v;
	}
	return env;
})();

const musicVolume = (f: number) => {
	const {bed, underVoice, fadeInSec, fadeOutSec} = AUDIO.music;
	const duck = DUCK[Math.min(f, DUCK.length - 1)] ?? 0;
	const level = bed + (underVoice - bed) * duck;
	const fade = Math.min(
		interpolate(f, [0, sec(fadeInSec)], [0, 1], {extrapolateRight: 'clamp'}),
		interpolate(f, [TOTAL_FRAMES - sec(fadeOutSec), TOTAL_FRAMES], [1, 0], {extrapolateLeft: 'clamp'}),
	);
	return level * fade;
};

export const Documentary: React.FC = () => {
	const s07 = SCENES.find((s) => s.id === 's07')!;
	return (
		<AbsoluteFill style={{background: COLORS.black}}>
			{SCENES.map((s) => {
				const C = SCENE_COMPONENTS[s.id];
				return (
					<Sequence key={s.id} from={s.from} durationInFrames={s.durationInFrames} name={`${s.id} · ${s.title}`}>
						<C />
					</Sequence>
				);
			})}

			<Grain />

			{/* subtitles sit under the transition panels so a wipe cleanly covers everything */}
			<Subtitle darkFromFrame={s07.from + outroStart()} />

			{SCENES.slice(1).map((s) => {
				const kind = TRANSITION_IN[s.id];
				if (!kind) return null;
				const half = kind === 'flash' ? 5 : 9;
				return (
					<Sequence key={`t-${s.id}`} from={s.from - half} durationInFrames={half * 2} name={`transition → ${s.id}`}>
						<SceneTransition kind={kind} half={half} />
					</Sequence>
				);
			})}

			{/* ---------------- audio ---------------- */}
			{ASSETS.audio.voiceover ? (
				<Sequence from={sec(VO.offsetSec)} name="Arabella voice-over">
					<Audio src={ASSETS.audio.voiceover} volume={AUDIO.voiceover} />
				</Sequence>
			) : null}
			{AUDIO.music.enabled ? <Audio src={ASSETS.audio.music} volume={musicVolume} loop name="music" /> : null}
		</AbsoluteFill>
	);
};
