import React from 'react';
import {AbsoluteFill, Img, useCurrentFrame} from 'remotion';
import {AnimatedTitle} from '../components/AnimatedTitle';
import {EASE_IN_OUT, pop, progress} from '../components/anim';
import {DataCounter} from '../components/DataCounter';
import {ChapterTag, Footnote, Sfx} from '../components/Editorial';
import {ImageParallax} from '../components/ImageParallax';
import {LiquidGlassPill} from '../components/LiquidGlassPill';
import {Timeline, timelineX} from '../components/Timeline';
import {ASSETS} from '../config/assets';
import {COLORS, FONTS} from '../config/theme';
import {cues, scene} from '../config/timing';

/** 05 — World record: dark editorial frame, timeline 2560 BCE → 1311 CE, "3,800 YEARS". */
export const Scene05: React.FC = () => {
	const frame = useCurrentFrame();
	const S = scene('s05');
	const c = cues('s05');
	const tIntro = c('bukan hanya');
	const tPyr = c('Piramida Agung Giza');
	const tTallest = c('tertinggi di dunia');
	const t3800 = c('3.800');

	const big = pop(frame, t3800, {damping: 14, mass: 0.7, stiffness: 120});
	const introOut = progress(frame, tPyr - 6, 12);
	const photo = progress(frame, 0, 20);

	return (
		<AbsoluteFill style={{background: COLORS.charcoal}}>
			<Img
				src={ASSETS.historical.patternDark}
				style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.16}}
			/>
			{/* Great Pyramid (aerial freeze frame), desaturated, fading into the dark page */}
			<AbsoluteFill style={{opacity: photo * (1 - 0.55 * progress(frame, t3800, 16))}}>
				<ImageParallax src={ASSETS.pyramid.heroStill} from={{scale: 1.25, y: 80}} to={{scale: 1.12, y: 0}} grade="grayscale(0.85) brightness(0.55) contrast(1.15)" />
				<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(36,36,36,0.2) 0%, rgba(36,36,36,0.65) 45%, rgba(36,36,36,1) 72%)'}} />
			</AbsoluteFill>

			{/* intro line */}
			<div style={{position: 'absolute', left: 72, right: 72, top: 560, opacity: 1 - introOut}}>
				<AnimatedTitle lines={['BUKAN HANYA', '[UKURANNYA]']} at={tIntro} size={110} />
			</div>

			{/* 3,800 YEARS */}
			<div
				style={{
					position: 'absolute',
					left: 60,
					right: 60,
					top: 230,
					opacity: Math.min(1, big * 1.4),
					transform: `scale(${0.85 + 0.15 * big})`,
					transformOrigin: 'left top',
				}}
			>
				<div style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 22, letterSpacing: '0.2em', color: COLORS.paper, marginBottom: 4}}>
					STRUKTUR TERTINGGI DI DUNIA SELAMA
				</div>
				<DataCounter from={0} to={3800} locale="en" at={t3800} duration={26} size={300} color={COLORS.yellow} />
				<div style={{fontFamily: FONTS.display, fontWeight: 900, fontSize: 104, lineHeight: 0.85, color: COLORS.paper, letterSpacing: '-0.035em'}}>
					YEARS
				</div>
			</div>

			{/* "TERTINGGI" tag before the number */}
			<div style={{position: 'absolute', left: 72, top: 600, opacity: progress(frame, tTallest, 10) * (1 - progress(frame, t3800 - 4, 8))}}>
				<AnimatedTitle lines={['[TERTINGGI]', 'DI DUNIA']} at={tTallest} size={120} />
			</div>

			{/* timeline lies on a 3D floor and rises as the record is revealed */}
			<AbsoluteFill
				style={{
					transform: `perspective(1300px) rotateX(${38 - 30 * progress(frame, tPyr, 40, EASE_IN_OUT)}deg)`,
					transformOrigin: '50% 57%',
				}}
			>
			<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
				<Timeline
					x={90}
					y={1080}
					width={900}
					domain={[-2700, 2026]}
					drawAt={tPyr}
					color={COLORS.paper}
					ticks={[
						{year: -2500, label: '2500 SM'},
						{year: -2000},
						{year: -1500, label: '1500 SM'},
						{year: -1000},
						{year: -500, label: '500 SM'},
						{year: 0},
						{year: 500, label: '500 M'},
						{year: 1000},
						{year: 1500, label: '1500 M'},
						{year: 2000},
					]}
					fill={{fromYear: -2560, toYear: 1311, at: tTallest, duration: Math.max(30, t3800 - tTallest + 14)}}
					events={[
						{year: -2560, label: '', at: tPyr + 10, highlight: true, side: 'bottom'},
						{year: 1311, label: '', at: t3800 + 10, side: 'bottom'},
					]}
					hideEventLabels
					labelSize={26}
				/>
			</svg>
			{/* years as liquid glass ovals */}
			<div style={{position: 'absolute', left: Math.max(56, timelineX(-2560, 90, 900, [-2700, 2026]) - 50), top: 1172}}>
				<LiquidGlassPill text="±2560 SM" sub="selesai dibangun" at={tPyr + 14} size={32} />
			</div>
			<div style={{position: 'absolute', right: Math.max(56, 1080 - timelineX(1311, 90, 900, [-2700, 2026]) - 110), top: 1172}}>
				<LiquidGlassPill text="±1311 M" sub="Katedral Lincoln" at={t3800 + 14} size={32} dot={false} />
			</div>
			</AbsoluteFill>

			<Footnote
				text="Rekor berakhir ketika menara Katedral Lincoln (Inggris) selesai, sekitar tahun 1311 M."
				at={t3800 + 24}
				y={1330}
			/>
			<ChapterTag index={4} title={S.title} />
			<Sfx name="whoosh" at={tIntro - 6} />
			<Sfx name="riser" at={Math.max(0, t3800 - 120)} maxSec={4.1} volume={0.35} />
			<Sfx name="impact" at={t3800} volume={0.9} />
			<Sfx name="counter" at={t3800 - 2} maxSec={1} />
			{/* digital counting while the record bar fills the timeline */}
			<Sfx name="counter" at={tTallest} maxSec={Math.max(1, (t3800 - tTallest) / 30)} volume={0.35} />
			<Sfx name="pop" at={t3800 + 10} />
			<Sfx name="pop" at={tPyr + 10} />
		</AbsoluteFill>
	);
};
