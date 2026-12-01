import React, {useMemo} from 'react';
import {useCurrentFrame} from 'remotion';
import {COLORS, FONTS, SAFE, TYPE} from '../config/theme';
import {FPS, SCENES, SceneId, WORDS, Word} from '../config/timing';
import {EASE_OUT, progress} from './anim';

export type SubtitleTheme = 'light' | 'dark';

/** Text colour per scene: 'light' = white text (dark backgrounds), 'dark' = black text (paper). */
export const SUBTITLE_THEME: Record<SceneId, SubtitleTheme> = {
	s01: 'light',
	s02: 'light',
	s03: 'dark',
	s04: 'dark',
	s05: 'light',
	s06: 'light',
	s07: 'light',
};

const MAX_WORDS = 4;
const MAX_CHARS = 28;

type Phrase = {words: Word[]; from: number; to: number; scene: SceneId};

/** Group words into short readable phrases, breaking on punctuation. */
export const buildPhrases = (words: Word[]): Phrase[] => {
	const phrases: Word[][] = [];
	let cur: Word[] = [];
	words.forEach((w, i) => {
		cur.push(w);
		const chars = cur.map((c) => c.text).join(' ').length;
		const next = words[i + 1];
		const nextChars = next ? chars + 1 + next.text.length : 0;
		const breakHere =
			!next ||
			w.sentEnd ||
			w.clauseEnd ||
			next.scene !== w.scene ||
			cur.length >= MAX_WORDS ||
			nextChars > MAX_CHARS;
		if (breakHere) {
			phrases.push(cur);
			cur = [];
		}
	});
	return phrases.map((ws, i) => {
		const nextStart = phrases[i + 1]?.[0].start ?? Infinity;
		const end = ws[ws.length - 1].end;
		return {
			words: ws,
			scene: ws[0].scene as SceneId,
			from: Math.round((ws[0].start - 0.08) * FPS),
			// hold through short gaps, but clear the screen in real pauses
			to: Math.round(Math.min(nextStart - 0.04, end + 0.5) * FPS),
		};
	});
};

const PHRASES = buildPhrases(WORDS);

/** `darkFromFrame`: phrases starting after this frame use black text (e.g. over the paper end card). */
export const Subtitle: React.FC<{
	darkFromFrame?: number;
	/** Per-range colour overrides (absolute frames), e.g. a dark photo inside a paper scene. */
	overrides?: {from: number; to: number; theme: SubtitleTheme}[];
}> = ({darkFromFrame = Infinity, overrides = []}) => {
	const frame = useCurrentFrame();
	const phrase = useMemo(() => PHRASES.find((p) => frame >= p.from && frame < p.to), [frame]);
	if (!phrase) return null;

	const override = overrides.find((o) => phrase.from + 3 >= o.from && phrase.from < o.to);
	const theme: SubtitleTheme = override ? override.theme : phrase.from >= darkFromFrame ? 'dark' : SUBTITLE_THEME[phrase.scene];
	const base = theme === 'light' ? COLORS.paper : COLORS.black;
	const t = frame / FPS;
	const enter = progress(frame, phrase.from, 6, EASE_OUT);
	const exit = progress(frame, phrase.to - 4, 4);
	const sceneTitle = SCENES.find((s) => s.id === phrase.scene)?.title;

	return (
		<div
			aria-label={sceneTitle}
			style={{
				position: 'absolute',
				left: SAFE.left,
				right: 1080 - SAFE.right + 40,
				top: SAFE.subtitleY,
				display: 'flex',
				justifyContent: 'center',
				flexWrap: 'wrap',
				columnGap: 12,
				rowGap: 4,
				fontFamily: FONTS.body,
				fontWeight: 800,
				fontSize: TYPE.subtitle,
				lineHeight: 1.12,
				letterSpacing: '-0.01em',
				textAlign: 'center',
				opacity: enter * (1 - exit),
				transform: `perspective(700px) translateY(${(1 - enter) * 16}px) rotateX(${(1 - enter) * -35}deg)`,
				transformOrigin: '50% 100%',
				textShadow: theme === 'light' ? '0 2px 18px rgba(0,0,0,0.65), 0 1px 3px rgba(0,0,0,0.6)' : 'none',
			}}
		>
			{phrase.words.map((w, i) => {
				const spoken = t >= w.start - 0.03;
				const active = spoken && t < w.end + 0.05;
				const mark = w.key && spoken ? progress(frame, Math.round(w.start * FPS), 5) : 0;
				return (
					<span
						key={i}
						style={{
							position: 'relative',
							display: 'inline-block',
							padding: w.key ? '0 10px' : 0,
							margin: w.key ? '0 -4px' : 0,
							color: w.key && mark > 0.4 ? COLORS.black : base,
							opacity: spoken ? 1 : 0.42,
							transform: active ? 'translateY(-2px)' : 'none',
							textShadow: w.key && mark > 0.4 ? 'none' : undefined,
						}}
					>
						{w.key ? (
							<span
								style={{
									position: 'absolute',
									left: 0,
									top: -3,
									bottom: -5,
									width: `${mark * 100}%`,
									background: COLORS.yellow,
									zIndex: -1,
								}}
							/>
						) : null}
						{w.text}
					</span>
				);
			})}
		</div>
	);
};
