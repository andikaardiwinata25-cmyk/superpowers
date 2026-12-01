import React from 'react';
import {AbsoluteFill, Img, interpolate, useCurrentFrame} from 'remotion';
import {AnimatedTitle} from '../components/AnimatedTitle';
import {EASE_IN_OUT, EASE_OUT, progress} from '../components/anim';
import {ChapterTag, Sfx, Tag} from '../components/Editorial';
import {LiquidGlassPill} from '../components/LiquidGlassPill';
import {Timeline, timelineX} from '../components/Timeline';
import {ASSETS} from '../config/assets';
import {COLORS, FONTS} from '../config/theme';
import {cues, scene} from '../config/timing';

/** Frame (scene-relative) where the Khufu painting takes over — used for subtitle colour. */
export const khufuStart = () => cues('s03')('Firaun Khufu') - 6;

type MapPhotoProps = {
	src: string;
	w: number; // natural image size
	h: number;
	focus: [number, number]; // point of interest in image pixels
	anchor?: [number, number]; // where the focus sits on screen
	scale: number;
	opacity: number;
	tilt?: number;
	marker?: {at: number; label: string; sub?: string};
};

/** A photographic/illustrated map, positioned so `focus` stays on `anchor` while zooming. */
const MapPhoto: React.FC<MapPhotoProps> = ({src, w, h, focus, anchor = [540, 760], scale, opacity, tilt = 0, marker}) => {
	const frame = useCurrentFrame();
	const mp = marker ? progress(frame, marker.at, 16, EASE_OUT) : 0;
	const pulse = marker ? (((frame - marker.at) % 40) + 40) % 40 / 40 : 0;
	return (
		<AbsoluteFill style={{opacity, perspective: 1600}}>
			<AbsoluteFill style={{transform: `rotateX(${tilt}deg)`, transformOrigin: `${anchor[0]}px ${anchor[1]}px`}}>
				<div
					style={{
						position: 'absolute',
						left: 0,
						top: 0,
						width: w,
						height: h,
						transformOrigin: '0 0',
						transform: `translate(${anchor[0] - focus[0] * scale}px, ${anchor[1] - focus[1] * scale}px) scale(${scale})`,
					}}
				>
					<Img src={src} style={{width: w, height: h, display: 'block'}} />
				</div>
				{marker && mp > 0 ? (
					<div style={{position: 'absolute', left: anchor[0], top: anchor[1]}}>
						<div
							style={{
								position: 'absolute',
								left: -22 - pulse * 40,
								top: -22 - pulse * 40,
								width: 44 + pulse * 80,
								height: 44 + pulse * 80,
								borderRadius: 9999,
								border: `4px solid ${COLORS.yellow}`,
								opacity: (1 - pulse) * mp,
							}}
						/>
						<div
							style={{
								position: 'absolute',
								left: -13,
								top: -13,
								width: 26,
								height: 26,
								borderRadius: 9999,
								background: COLORS.yellow,
								border: `4px solid ${COLORS.black}`,
								transform: `scale(${mp})`,
							}}
						/>
					</div>
				) : null}
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

/** 03 — Context: world map → illustrated Egypt → Nile delta at Giza, date + timeline, then Pharaoh Khufu. */
export const Scene03: React.FC = () => {
	const frame = useCurrentFrame();
	const S = scene('s03');
	const c = cues('s03');
	const tBuilt = c('dibangun');
	const tEgypt = c('sekitar');
	const tGiza = c('tahun');
	const tYear = c('2560');
	const tKhufu = c('Firaun Khufu');
	const kStart = khufuStart();
	const end = S.durationInFrames;

	const ease = (a: number, b: number) => interpolate(frame, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE_IN_OUT});

	// world map: push towards Egypt
	const worldS = 1.5 * Math.pow(4.2 / 1.5, ease(4, tEgypt + 8)); // whole world → Egypt (log zoom)
	const worldO = 1 - progress(frame, tEgypt - 4, 12);
	// illustrated Egypt & Nile map
	const egyptS = 3.0 + 1.3 * ease(tEgypt - 4, tYear + 8);
	const egyptO = progress(frame, tEgypt - 4, 12) * (1 - progress(frame, tYear - 6, 12));
	// illustrated Nile delta, pyramids of Giza
	const deltaS = 2.35 + 0.35 * ease(tYear - 6, kStart + 20);
	const deltaO = progress(frame, tYear - 6, 12);

	const khufuIn = progress(frame, kStart, 20, EASE_IN_OUT);
	const TL = {x: 110, y: 1225, width: 860, domain: [-3000, 2026] as [number, number]};

	return (
		<AbsoluteFill style={{background: COLORS.paper}}>
			<MapPhoto src={ASSETS.maps.world} w={1200} h={800} focus={[632, 365]} scale={worldS} opacity={worldO} tilt={6 * ease(0, tEgypt)} />
			{/* Egypt glow on the world map */}
			<AbsoluteFill style={{opacity: worldO * progress(frame, 6, 14)}}>
				<div
					style={{
						position: 'absolute',
						left: 540 - 140,
						top: 760 - 140,
						width: 280,
						height: 280,
						borderRadius: 9999,
						border: `5px solid ${COLORS.yellow}`,
						boxShadow: '0 0 40px rgba(255,213,42,0.7), inset 0 0 40px rgba(255,213,42,0.35)',
						transform: `scale(${(1.3 - 0.3 * progress(frame, 6, 16, EASE_OUT)) * (worldS / 2.6)})`,
					}}
				/>
				<div style={{position: 'absolute', left: 0, right: 0, top: 940, display: 'flex', justifyContent: 'center'}}>
					<LiquidGlassPill text="MESIR" at={10} size={40} tone="light" dot={false} />
				</div>
			</AbsoluteFill>
			<MapPhoto src={ASSETS.maps.egypt} w={1100} h={844} focus={[505, 238]} anchor={[540, 700]} scale={egyptS} opacity={egyptO} tilt={8 * ease(tEgypt, tYear)} marker={{at: tGiza - 2, label: 'GIZA'}} />
			<MapPhoto src={ASSETS.maps.delta} w={1200} h={1177} focus={[243, 391]} scale={deltaS} opacity={deltaO} tilt={10 - 4 * ease(tYear, end)} marker={{at: tYear + 4, label: 'GIZA'}} />

			{/* place label */}
			<div
				style={{
					position: 'absolute',
					left: 0,
					right: 0,
					top: 820,
					display: 'flex',
					justifyContent: 'center',
					opacity: 1 - progress(frame, kStart - 6, 8),
				}}
			>
				<LiquidGlassPill text="GIZA" sub="tepi barat Sungai Nil" at={tGiza + 2} size={40} tone="light" dot={false} />
			</div>

			{/* soft paper fade at the bottom keeps subtitles legible on busy maps */}
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(243,240,232,0) 60%, rgba(243,240,232,0.85) 70%, rgba(243,240,232,0.95) 100%)'}} />

			{/* date: liquid glass oval */}
			<div style={{position: 'absolute', left: 72, top: 205}}>
				<LiquidGlassPill text="c. 2560 BCE" sub="± 2560 sebelum Masehi · Dinasti ke-4" at={tYear} size={66} tone="light" />
			</div>

			{/* timeline with glass year ovals */}
			<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
				<Timeline
					{...TL}
					drawAt={tYear}
					color={COLORS.black}
					accent={COLORS.black}
					hideEventLabels
					ticks={[
						{year: -3000, label: '3000 SM'},
						{year: -2000, label: '2000 SM'},
						{year: -1000, label: '1000 SM'},
						{year: 0, label: '0'},
						{year: 1000, label: '1000 M'},
						{year: 2026},
					]}
					events={[
						{year: -2560, label: '', at: tYear + 8, highlight: true, side: 'top'},
						{year: 2026, label: '', at: tYear + 18, side: 'top'},
					]}
					labelSize={24}
				/>
			</svg>
			<div style={{position: 'absolute', left: Math.max(60, timelineX(-2560, TL.x, TL.width, TL.domain) - 40), top: TL.y - 150}}>
				<LiquidGlassPill text="2560 SM" at={tYear + 12} size={30} tone="light" />
			</div>
			<div style={{position: 'absolute', right: 1080 - timelineX(2026, TL.x, TL.width, TL.domain) - 30, top: TL.y - 150}}>
				<LiquidGlassPill text="HARI INI" at={tYear + 22} size={30} tone="light" dot={false} />
			</div>

			{/* Pharaoh Khufu — full-bleed painting swings in in 3D */}
			<AbsoluteFill
				style={{
					opacity: khufuIn > 0 ? 1 : 0,
					transform: `perspective(1500px) translateX(${(1 - khufuIn) * 100}%) rotateY(${(1 - khufuIn) * -60}deg)`,
					transformOrigin: '0% 50%',
					background: COLORS.black,
				}}
			>
				<AbsoluteFill style={{overflow: 'hidden'}}>
					<Img
						src={ASSETS.historical.khufu}
						style={{
							width: '100%',
							height: '100%',
							objectFit: 'cover',
							objectPosition: '30% 40%',
							transform: `scale(${1.12 - 0.08 * progress(frame, kStart, end - kStart + 20)}) translateY(${-16 * progress(frame, kStart, end - kStart + 20)}px)`,
							filter: 'saturate(0.95) contrast(1.05)',
						}}
					/>
				</AbsoluteFill>
				<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(17,17,17,0.55) 0%, rgba(17,17,17,0) 22%, rgba(17,17,17,0) 45%, rgba(17,17,17,0.85) 68%, rgba(17,17,17,0.92) 100%)'}} />
				<div style={{position: 'absolute', left: 72, right: 72, top: 1000}}>
					<div style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 22, letterSpacing: '0.24em', color: COLORS.yellow, opacity: khufuIn}}>FIRAUN</div>
					<AnimatedTitle lines={['KHUFU']} at={tKhufu} size={200} color={COLORS.paper} />
					<div style={{fontFamily: FONTS.body, fontWeight: 600, fontSize: 24, lineHeight: 1.32, color: COLORS.paper, opacity: progress(frame, tKhufu + 10, 14), marginTop: 12}}>
						Raja Dinasti ke-4, Kerajaan Lama Mesir. Orang Yunani menyebutnya <b>Cheops</b>.
					</div>
					<div style={{marginTop: 16, opacity: progress(frame, tKhufu + 16, 12)}}>
						<Tag kind="ilustrasi" style={{color: COLORS.paper, borderColor: 'rgba(243,240,232,0.6)'}} />
					</div>
				</div>
			</AbsoluteFill>

			<ChapterTag index={2} title={S.title} dark={khufuIn < 0.5} />
			<Sfx name="mapScan" at={tBuilt} />
			<Sfx name="whoosh" at={tEgypt - 6} volume={0.35} />
			<Sfx name="pop" at={tGiza} />
			<Sfx name="impact" at={tYear} volume={0.45} />
			<Sfx name="pop" at={tYear + 12} volume={0.25} />
			<Sfx name="whoosh" at={kStart} />
		</AbsoluteFill>
	);
};
