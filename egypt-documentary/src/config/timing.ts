import voiceover from './voiceover.json';
import script from './script.json';
import {VIDEO} from './theme';

/**
 * AUDIO-FIRST TIMING
 * Everything (scene boundaries, animation triggers, subtitles) is derived from
 * voiceover.json, which `npm run sync` builds from the real Arabella recording.
 */

export type Word = {
	text: string;
	key: boolean;
	scene: string;
	sentence: number;
	clauseEnd: boolean;
	sentEnd: boolean;
	start: number; // seconds, relative to the voice-over file
	end: number;
};

export const FPS = VIDEO.fps;

/** Opening clip (public/assets/intro/opening.mp4): its picture lasts 6.25 s,
 *  its sound (public/audio/opening-sound.mp3) keeps running under the documentary. */
export const INTRO = {
	videoSec: 6.25,
	soundSec: 23.9,
};

export const VO = {
	source: voiceover.source as 'arabella' | 'estimated',
	durationSec: voiceover.durationSec,
	/** Narration starts this long after frame 0 (opening clip + short breath). */
	offsetSec: INTRO.videoSec + 0.6,
	/** How long the final branded frame holds after the voice ends. */
	tailSec: 3.2,
};

export const WORDS: Word[] = (voiceover.words as Word[]).map((w) => ({
	...w,
	start: w.start + VO.offsetSec,
	end: w.end + VO.offsetSec,
}));

export const sec = (s: number) => Math.round(s * FPS);

export const TOTAL_FRAMES = sec(VO.offsetSec + VO.durationSec + VO.tailSec);

/** Visual scene cut happens slightly before the first word of the scene. */
const SCENE_LEAD_SEC = 0.35;

export type SceneId = 's01' | 's02' | 's03' | 's04' | 's05' | 's06' | 's07';

export type SceneTiming = {
	id: SceneId;
	title: string;
	index: number;
	from: number; // frame
	durationInFrames: number;
	firstWord: number; // frame
	lastWord: number; // frame (end of last word)
};

export const SCENES: SceneTiming[] = (() => {
	const ids = script.scenes.map((s) => s.id as SceneId);
	const starts = ids.map((id, i) => {
		if (i === 0) return sec(INTRO.videoSec);
		const first = WORDS.find((w) => w.scene === id)!;
		return sec(first.start - SCENE_LEAD_SEC);
	});
	return ids.map((id, i) => {
		const ws = WORDS.filter((w) => w.scene === id);
		const from = starts[i];
		const to = i + 1 < ids.length ? starts[i + 1] : TOTAL_FRAMES;
		return {
			id,
			title: script.scenes[i].title,
			index: i,
			from,
			durationInFrames: to - from,
			firstWord: sec(ws[0].start),
			lastWord: sec(ws[ws.length - 1].end),
		};
	});
})();

export const scene = (id: SceneId) => SCENES.find((s) => s.id === id)!;

const norm = (t: string) =>
	t
		.toLowerCase()
		.replace(/(?<=\d)[.,](?=\d)/g, '')
		.replace(/[^\p{L}\p{N}]/gu, '');

/**
 * Absolute frame at which `phrase` starts being spoken (inside scene `id`).
 * `edge: 'end'` returns the frame where the phrase finishes.
 */
export const cueFrame = (
	id: SceneId,
	phrase: string,
	edge: 'start' | 'end' = 'start',
	occurrence = 0,
): number => {
	const target = phrase.split(/\s+/).map(norm);
	const ws = WORDS.filter((w) => w.scene === id);
	let seen = 0;
	for (let i = 0; i + target.length <= ws.length; i++) {
		if (target.every((t, k) => norm(ws[i + k].text) === t)) {
			if (seen++ === occurrence) {
				return sec(edge === 'start' ? ws[i].start : ws[i + target.length - 1].end);
			}
		}
	}
	throw new Error(`Cue "${phrase}" not found in scene ${id}`);
};

/** Cue helper bound to a scene, returning frames relative to the scene start. */
export const cues = (id: SceneId) => {
	const s = scene(id);
	return (phrase: string, edge: 'start' | 'end' = 'start', occurrence = 0) =>
		cueFrame(id, phrase, edge, occurrence) - s.from;
};

/** Speech activity (0/1) at an absolute frame, used for music ducking. */
export const isSpeaking = (frame: number, padSec = 0.15) => {
	const t = frame / FPS;
	return WORDS.some((w) => t >= w.start - padSec && t <= w.end + padSec);
};
