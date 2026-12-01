import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, Sequence, interpolate, useCurrentFrame} from 'remotion';
import {EASE_OUT, progress} from './components/anim';
import {Grain} from './components/Editorial';
import {SceneTransition, TransitionKind} from './components/SceneTransition';
import {Subtitle} from './components/Subtitle';
import {ASSETS} from './config/assets';
import {AUDIO} from './config/audio';
import {COLORS} from './config/theme';
import {FPS, INTRO, SCENES, SceneId, TOTAL_FRAMES, VO, isSpeaking, sec} from './config/timing';
import {Scene01} from './scenes/Scene01';
import {Scene02} from './scenes/Scene02';
import {Scene03, khufuStart} from './scenes/Scene03';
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

/** Transition used INTO each scene. */
const TRANSITION_IN: Partial<Record<SceneId, TransitionKind>> = {
	s02: 'flash',
	s03: 'wipe',
	s04: 'wipe',
	s05: 'wipe-dark',
	s06: 'dip',
	s07: 'dip',
};

// ---- ducking: smoothed speech envelope, computed once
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
const duckAt = (f: number) => DUCK[Math.max(0, Math.min(f, DUCK.length - 1))] ?? 0;

const OPENING_END = sec(INTRO.soundSec);
const MUSIC_START = Math.max(0, OPENING_END - sec(AUDIO.music.fadeInSec));

/** Opening clip sound: plays through the opening picture and keeps running under scene 1–2. */
const openingVolume = (f: number) => {
	const {bed, underVoice, fadeOutSec} = AUDIO.opening;
	const level = bed + (underVoice - bed) * duckAt(f);
	const fade = interpolate(f, [OPENING_END - sec(fadeOutSec), OPENING_END], [1, 0], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});
	return level * fade;
};

/** Music bed, `local` is relative to MUSIC_START. */
const musicVolume = (local: number) => {
	const f = local + MUSIC_START;
	const {bed, underVoice, fadeInSec, fadeOutSec} = AUDIO.music;
	const level = bed + (underVoice - bed) * duckAt(f);
	const fade = Math.min(
		interpolate(local, [0, sec(fadeInSec)], [0, 1], {extrapolateRight: 'clamp'}),
		interpolate(f, [TOTAL_FRAMES - sec(fadeOutSec), TOTAL_FRAMES], [1, 0], {extrapolateLeft: 'clamp'}),
	);
	return level * fade;
};

/** The supplied opening clip, with a slow 3D push so it flows into scene 1. */
const Opening: React.FC = () => {
	const frame = useCurrentFrame();
	const end = sec(INTRO.videoSec);
	const t = frame / end;
	return (
		<AbsoluteFill style={{background: COLORS.black, perspective: 1600}}>
			<AbsoluteFill
				style={{
					transform: `scale(${1.02 + 0.06 * t}) rotateX(${2 - 4 * t}deg) rotateY(${-2 + 4 * t}deg)`,
					opacity: 1 - progress(frame, end - 8, 8),
				}}
			>
				<OffthreadVideo src={ASSETS.intro.video} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

/** Every scene enters with a short 3D dolly (tilted plane settling flat). */
const SceneDolly: React.FC<{children: React.ReactNode; enabled: boolean}> = ({children, enabled}) => {
	const frame = useCurrentFrame();
	const p = enabled ? progress(frame, 0, 22, EASE_OUT) : 1;
	return (
		<AbsoluteFill style={{perspective: 1800, background: COLORS.black}}>
			<AbsoluteFill
				style={{
					transform: `translateZ(${(1 - p) * -260}px) rotateX(${(1 - p) * 9}deg) rotateY(${(1 - p) * -6}deg)`,
					transformOrigin: '50% 60%',
				}}
			>
				{children}
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

export const Documentary: React.FC = () => {
	const s07 = SCENES.find((s) => s.id === 's07')!;
	const s03 = SCENES.find((s) => s.id === 's03')!;
	return (
		<AbsoluteFill style={{background: COLORS.black}}>
			<Sequence durationInFrames={sec(INTRO.videoSec)} name="Opening clip">
				<Opening />
			</Sequence>

			{SCENES.map((s) => {
				const C = SCENE_COMPONENTS[s.id];
				return (
					<Sequence key={s.id} from={s.from} durationInFrames={s.durationInFrames} name={`${s.id} · ${s.title}`}>
						<SceneDolly enabled={s.id !== 's01'}>
							<C />
						</SceneDolly>
					</Sequence>
				);
			})}

			<Grain />

			{/* subtitles sit under the transition panels so a wipe cleanly covers everything */}
			<Subtitle
				darkFromFrame={s07.from + outroStart()}
				overrides={[{from: s03.from + khufuStart(), to: s03.from + s03.durationInFrames, theme: 'light'}]}
			/>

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
			{AUDIO.opening.enabled ? (
				<Sequence durationInFrames={OPENING_END} name="Opening sound">
					<Audio src={ASSETS.intro.sound} volume={openingVolume} />
				</Sequence>
			) : null}
			{ASSETS.audio.voiceover ? (
				<Sequence from={sec(VO.offsetSec)} name="Arabella voice-over">
					<Audio src={ASSETS.audio.voiceover} volume={AUDIO.voiceover} />
				</Sequence>
			) : null}
			{AUDIO.music.enabled ? (
				<Sequence from={MUSIC_START} name="Music bed">
					<Audio src={ASSETS.audio.music} volume={musicVolume} loop />
				</Sequence>
			) : null}
		</AbsoluteFill>
	);
};
