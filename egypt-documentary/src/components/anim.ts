import {Easing, interpolate, spring} from 'remotion';
import {FPS} from '../config/timing';

export const EASE_OUT = Easing.bezier(0.16, 1, 0.3, 1); // expo-ish out, editorial snap
export const EASE_IN_OUT = Easing.bezier(0.65, 0, 0.35, 1);
export const EASE_IN = Easing.bezier(0.7, 0, 0.84, 0);

/** 0→1 progress starting at `at` over `dur` frames. */
export const progress = (frame: number, at: number, dur: number, easing = EASE_OUT) =>
	interpolate(frame, [at, at + dur], [0, 1], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
		easing,
	});

/** Snappy spring with no overshoot by default. */
export const pop = (frame: number, at: number, opts: {damping?: number; mass?: number; stiffness?: number} = {}) =>
	spring({
		frame: frame - at,
		fps: FPS,
		config: {damping: opts.damping ?? 200, mass: opts.mass ?? 0.6, stiffness: opts.stiffness ?? 140},
	});

/** Fade a layer in at `inAt` and out at `outAt` (both frames). */
export const fadeInOut = (frame: number, inAt: number, outAt: number, dur = 10) =>
	Math.min(progress(frame, inAt, dur), 1 - progress(frame, outAt - dur, dur, EASE_IN_OUT));

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
