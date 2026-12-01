/** Mix settings. All values are linear gain (1 = unchanged). */
export const AUDIO = {
	voiceover: 1.0,
	/** Sound of the opening clip: full level over the opening, ducked under narration, then hands over to the music bed. */
	opening: {
		enabled: true,
		bed: 0.32, // the clip's own track is mastered hot (-11.5 LUFS)
		underVoice: 0.07,
		fadeOutSec: 3,
	},
	music: {
		enabled: true,
		bed: 0.3, // when nobody is speaking
		underVoice: 0.11, // ducked level under narration
		duckAttackSec: 0.25,
		duckReleaseSec: 0.6,
		/** Music bed fades in while the opening sound fades out. */
		fadeInSec: 4,
		fadeOutSec: 2.5,
	},
	sfx: {
		master: 0.55,
		whoosh: 0.5,
		impact: 0.75,
		riser: 0.45,
		pop: 0.35,
		mapScan: 0.45,
		counter: 0.6, // digital counting under every moving number / build-up
		stone: 0.5,
		shimmer: 0.45,
		logoReveal: 0.85,
		sparkle: 0.6,
	},
} as const;
