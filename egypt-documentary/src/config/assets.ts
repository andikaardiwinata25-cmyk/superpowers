import {staticFile} from 'remotion';
import voiceover from './voiceover.json';

/**
 * Every visual/audio asset used by the video, in one place.
 * Visuals come from the Google Drive folder "asset piramida".
 * SFX are the user's own ElevenLabs generations + Drive "sfx" folder.
 */
export const ASSETS = {
	intro: {
		// supplied opening clip (6.25 s picture) and its full 23.9 s soundtrack
		video: staticFile('assets/intro/opening.mp4'),
		sound: staticFile('audio/opening-sound.mp3'),
	},
	pyramid: {
		drone: staticFile('assets/pyramid/giza-drone.mp4'), // 720x1280, 40.8s aerial footage
		heroStill: staticFile('assets/pyramid/giza-hero-still.jpg'), // freeze frame of drone @ 19.0s
		silhouetteStill: staticFile('assets/pyramid/giza-silhouette-still.jpg'), // freeze frame @ 25.5s
		dusk: staticFile('assets/pyramid/giza-dusk.jpg'),
		satellite: staticFile('assets/pyramid/giza-satellite.jpg'),
	},
	historical: {
		papyrus: staticFile('assets/historical/hieroglyph-papyrus.jpg'),
		khufu: staticFile('assets/historical/khufu-painting.jpg'), // client-supplied painting (illustration)
		// closing montage (client-supplied illustrations)
		obelisk: staticFile('assets/historical/obelisk-sketch.jpg'),
		stela: staticFile('assets/historical/stela-torchlight.jpg'),
		scribe: staticFile('assets/historical/scribe-papyrus.jpg'),
		patternDark: staticFile('assets/historical/hieroglyph-pattern-dark.jpg'),
		scholar: staticFile('assets/historical/scholar-hieroglyph-wall.jpg'),
		stone: staticFile('assets/historical/inscribed-stone.jpg'),
	},
	maps: {
		nile: staticFile('assets/maps/nile-antique-map.jpg'),
		// client-supplied maps for scene 03 (world → Egypt → Nile delta)
		world: staticFile('assets/maps/world-parchment.jpg'), // 1200x800
		egypt: staticFile('assets/maps/egypt-nile-illustrated.jpg'), // 1100x844
		delta: staticFile('assets/maps/nile-delta-illustrated.jpg'), // 1200x1177
		parchment: staticFile('assets/maps/parchment-astrolabe.jpg'),
	},
	infographic: {
		blueprint: staticFile('assets/infographic/pyramid-blueprint.jpg'),
		cutawayChambers: staticFile('assets/infographic/cutaway-chambers.jpg'),
		cutawayCore: staticFile('assets/infographic/cutaway-core.jpg'),
		ramp: staticFile('assets/infographic/hypothesis-ramp.jpg'),
		sledge: staticFile('assets/infographic/hypothesis-sledge.jpg'),
		workers: staticFile('assets/infographic/hypothesis-workers.jpg'),
	},
	brand: {
		// Official logo (white surround removed → transparent PNG).
		hasLogo: true,
		logo: staticFile('brand/rehlata-logo.png'),
	},
	audio: {
		voiceover: voiceover.file ? staticFile(voiceover.file) : null,
		music: staticFile('audio/background-music.mp3'),
		sfx: {
			whoosh: staticFile('audio/sfx/whoosh.mp3'),
			impact: staticFile('audio/sfx/impact.mp3'),
			riser: staticFile('audio/sfx/riser.mp3'),
			pop: staticFile('audio/sfx/pop.mp3'),
			mapScan: staticFile('audio/sfx/map-scan.mp3'),
			counter: staticFile('audio/sfx/counter.mp3'),
			stone: staticFile('audio/sfx/stone-rumble.mp3'),
			shimmer: staticFile('audio/sfx/shimmer.mp3'),
			logoReveal: staticFile('audio/sfx/logo-reveal.mp3'), // airy whoosh → glass chime
			sparkle: staticFile('audio/sfx/sparkle.mp3'), // golden glint
		},
	},
} as const;

export type SfxName = keyof typeof ASSETS.audio.sfx;
