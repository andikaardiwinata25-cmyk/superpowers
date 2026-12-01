import {loadFont} from '@remotion/fonts';
import {staticFile} from 'remotion';

/** Fonts are self-hosted in public/fonts (Archivo + Inter, SIL OFL) so renders work offline. */
const FONT_FILES = [
	...[500, 700, 800, 900].map((w) => ({family: 'Archivo', weight: w})),
	...[500, 600, 700, 800].map((w) => ({family: 'Inter', weight: w})),
];
FONT_FILES.forEach(({family, weight}) => {
	loadFont({family, url: staticFile(`fonts/${family}-${weight}.woff2`), weight: String(weight), format: 'woff2'});
});

export const COLORS = {
	paper: '#F3F0E8',
	black: '#111111',
	yellow: '#FFD52A',
	charcoal: '#242424',
	grey: '#858585',
	// derived tints used for maps / diagrams
	paperDark: '#E4DED0',
	land: '#D8D1C1',
	line: '#C9C1AE',
} as const;

export const FONTS = {
	display: 'Archivo, Arial Black, sans-serif', // headlines, numbers
	body: 'Inter, Arial, sans-serif', // subtitles, labels
} as const;

/**
 * Global multiplier for headline / number sizes (revision: smaller, tighter type).
 * AnimatedTitle and DataCounter apply it automatically.
 */
export const TYPE_SCALE = 0.68;

export const TYPE = {
	mega: 300, // hero numbers
	huge: 190,
	headline: 112,
	title: 84,
	subhead: 52,
	label: 34,
	caption: 26,
	subtitle: 44,
} as const;

// 1080 x 1920 safe areas (Reels / TikTok UI overlays)
export const SAFE = {
	top: 170,
	bottom: 1920 - 300, // keep content above y=1620
	left: 72,
	right: 1080 - 140,
	subtitleY: 1395, // top edge of the subtitle block
} as const;

export const VIDEO = {
	width: 1080,
	height: 1920,
	fps: 30,
} as const;
