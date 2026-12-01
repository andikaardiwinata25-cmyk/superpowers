import React from 'react';
import {AbsoluteFill, Img, useCurrentFrame} from 'remotion';
import {AnimatedTitle} from '../components/AnimatedTitle';
import {EASE_IN_OUT, EASE_OUT, progress} from '../components/anim';
import {ChapterTag, Footnote, Sfx, Tag} from '../components/Editorial';
import {MapAnimation} from '../components/MapAnimation';
import {Timeline} from '../components/Timeline';
import {ASSETS} from '../config/assets';
import {COLORS, FONTS} from '../config/theme';
import {cues, scene} from '../config/timing';

const GIZA = {lon: 31.1342, lat: 29.9792};

/** 03 — Context: globe → Africa → Egypt → Giza, date + timeline, then Pharaoh Khufu. */
export const Scene03: React.FC = () => {
	const frame = useCurrentFrame();
	const S = scene('s03');
	const c = cues('s03');
	const tBuilt = c('dibangun');
	const tYear = c('2560');
	const tKhufu = c('Firaun Khufu');
	const end = S.durationInFrames;

	const mapKeys = [
		{at: 0, lon: 5, lat: 18, scale: 330},
		{at: tBuilt, lon: 22, lat: 8, scale: 560},
		{at: c('sekitar'), lon: 30, lat: 27, scale: 1900},
		{at: tYear, lon: 30.8, lat: 28.6, scale: 3300},
		{at: end, lon: 31.0, lat: 29.2, scale: 3800},
	];

	const date = progress(frame, tYear, 16, EASE_OUT);
	const khufuIn = progress(frame, tKhufu - 6, 18, EASE_IN_OUT);

	return (
		<AbsoluteFill style={{background: COLORS.paper}}>
			<Img
				src={ASSETS.maps.parchment}
				style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.12, mixBlendMode: 'multiply'}}
			/>
			{/* map plane tilts back into 3D as we arrive in Egypt */}
			<AbsoluteFill style={{perspective: 1500}}>
			<AbsoluteFill style={{transform: `rotateX(${24 * progress(frame, c('sekitar'), 40, EASE_IN_OUT)}deg) rotateZ(${-4 * progress(frame, c('sekitar'), 60, EASE_IN_OUT)}deg) scale(${1 + 0.12 * progress(frame, c('sekitar'), 40, EASE_IN_OUT)})`, transformOrigin: '50% 55%'}}>
			<MapAnimation
				keys={mapKeys}
				cy={820}
				highlight={{id: '818', at: tBuilt + 6, label: 'MESIR', labelLonLat: [29.2, 25.2]}}
				nileAt={c('sekitar')}
				marker={{...GIZA, at: c('tahun'), label: 'GIZA', sub: 'Tepi barat Sungai Nil'}}
			/>
			</AbsoluteFill>
			</AbsoluteFill>

			{/* date block */}
			<div style={{position: 'absolute', left: 72, top: 200, opacity: date, transform: `translateY(${(1 - date) * -20}px)`}}>
				<div style={{display: 'inline-block', background: COLORS.black, padding: '14px 24px 18px'}}>
					<div style={{fontFamily: FONTS.display, fontWeight: 900, fontSize: 78, lineHeight: 1, color: COLORS.yellow, letterSpacing: '-0.035em'}}>
						c. 2560 BCE
					</div>
				</div>
				<div style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 22, color: COLORS.black, marginTop: 12, letterSpacing: '0.06em'}}>
					± 2560 SEBELUM MASEHI · DINASTI KE-4
				</div>
			</div>

			{/* timeline strip */}
			<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
				<rect x={0} y={1110} width={1080} height={200} fill={COLORS.paper} opacity={0.9 * progress(frame, tYear, 10)} />
				<Timeline
					x={96}
					y={1230}
					width={880}
					domain={[-3000, 2026]}
					drawAt={tYear}
					color={COLORS.black}
					accent={COLORS.black}
					ticks={[
						{year: -3000, label: '3000 SM'},
						{year: -2000, label: '2000 SM'},
						{year: -1000, label: '1000 SM'},
						{year: 0, label: '0'},
						{year: 1000, label: '1000 M'},
						{year: 2026},
					]}
					events={[
						{year: -2560, label: '2560 SM', at: tYear + 8, highlight: true, side: 'top'},
						{year: 2026, label: 'HARI INI', at: tYear + 18, side: 'top'},
					]}
					labelSize={24}
				/>
			</svg>

			{/* Pharaoh Khufu panel slides in */}
			<AbsoluteFill style={{transform: `perspective(1400px) translateX(${(1 - khufuIn) * 105}%) rotateY(${(1 - khufuIn) * -55}deg)`, transformOrigin: '0% 50%'}}>
				<div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 1350, background: COLORS.black, overflow: 'hidden'}}>
					<Img
						src={ASSETS.historical.papyrus}
						style={{
							position: 'absolute',
							inset: 0,
							width: '100%',
							height: '100%',
							objectFit: 'cover',
							opacity: 0.38,
							filter: 'sepia(0.3) contrast(1.1)',
							transform: `scale(${1.1 + 0.05 * progress(frame, tKhufu, end - tKhufu)})`,
						}}
					/>
					<div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(17,17,17,0.2), rgba(17,17,17,0.92) 70%)'}} />
					{/* cartouche */}
					<svg width={200} height={433} style={{position: 'absolute', right: 110, top: 300, transform: `perspective(900px) rotateY(${(1 - khufuIn) * 70 - 12 + 6 * Math.sin(frame / 30)}deg)`}} viewBox="0 0 240 520">
						<rect
							x={20}
							y={20}
							width={200}
							height={450}
							rx={100}
							fill="none"
							stroke={COLORS.yellow}
							strokeWidth={10}
							pathLength={1}
							strokeDasharray={1}
							strokeDashoffset={1 - progress(frame, tKhufu, 24, EASE_IN_OUT)}
						/>
						<line x1={40} x2={200} y1={500} y2={500} stroke={COLORS.yellow} strokeWidth={12} opacity={progress(frame, tKhufu + 18, 8)} />
						<text
							x={120}
							y={245}
							textAnchor="middle"
							fill={COLORS.paper}
							fontFamily={FONTS.display}
							fontWeight={900}
							fontSize={58}
							letterSpacing="0.1em"
							writingMode="tb"
							opacity={progress(frame, tKhufu + 10, 12)}
						>
							KHUFU
						</text>
					</svg>
					<div style={{position: 'absolute', left: 72, top: 800, right: 72}}>
						<div style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 22, letterSpacing: '0.24em', color: COLORS.yellow, opacity: khufuIn}}>
							FIRAUN
						</div>
						<AnimatedTitle lines={['KHUFU']} at={tKhufu} size={210} color={COLORS.paper} />
						<div style={{fontFamily: FONTS.body, fontWeight: 600, fontSize: 24, lineHeight: 1.32, color: COLORS.paper, opacity: progress(frame, tKhufu + 12, 14), marginTop: 14}}>
							Raja Dinasti ke-4, Kerajaan Lama Mesir.
							<br />
							Orang Yunani menyebutnya <b>Cheops</b>.
						</div>
						<div style={{marginTop: 26, opacity: progress(frame, tKhufu + 20, 12)}}>
							<Tag kind="fakta" style={{background: COLORS.yellow, color: COLORS.black, borderColor: COLORS.yellow}} />
							<span style={{fontFamily: FONTS.body, fontWeight: 600, fontSize: 20, color: COLORS.paper, marginLeft: 14, opacity: 0.8}}>
								Patung utuhnya yang dikenal hanya setinggi ±7,5 cm
							</span>
						</div>
					</div>
				</div>
			</AbsoluteFill>

			{khufuIn < 0.5 ? <Footnote dark text="Peta: Natural Earth · Alur Sungai Nil disederhanakan" y={1330} /> : null}
			<ChapterTag index={2} title={S.title} dark={khufuIn < 0.5} />
			<Sfx name="mapScan" at={tBuilt} />
			<Sfx name="pop" at={c('tahun')} />
			<Sfx name="impact" at={tYear} volume={0.45} />
			<Sfx name="whoosh" at={tKhufu - 8} />
		</AbsoluteFill>
	);
};
