"""Helpers for the 13 animation principles. Pure Python, no dependencies.

Import from anywhere:
    import sys; sys.path.insert(0, ".claude/skills/animation-principles/tools")
    from motion import *

All time inputs are normalised t in [0, 1] unless the name says frame.
"""
import math

# ---------------------------------------------------------------- easing (#3, #10)
C1 = 1.70158
C2 = C1 * 1.525
C3 = C1 + 1


def _bounce(t):
    n, d = 7.5625, 2.75
    if t < 1 / d:
        return n * t * t
    if t < 2 / d:
        t -= 1.5 / d
        return n * t * t + 0.75
    if t < 2.5 / d:
        t -= 2.25 / d
        return n * t * t + 0.9375
    t -= 2.625 / d
    return n * t * t + 0.984375


EASINGS = {
    "linear": lambda t: t,
    "in_quad": lambda t: t * t,
    "out_quad": lambda t: 1 - (1 - t) ** 2,
    "in_out_quad": lambda t: 2 * t * t if t < 0.5 else 1 - (-2 * t + 2) ** 2 / 2,
    "in_cubic": lambda t: t ** 3,
    "out_cubic": lambda t: 1 - (1 - t) ** 3,
    "in_out_cubic": lambda t: 4 * t ** 3 if t < 0.5 else 1 - (-2 * t + 2) ** 3 / 2,
    "in_expo": lambda t: 0.0 if t == 0 else 2 ** (10 * t - 10),
    "out_expo": lambda t: 1.0 if t == 1 else 1 - 2 ** (-10 * t),
    "in_out_sine": lambda t: -(math.cos(math.pi * t) - 1) / 2,
    "in_back": lambda t: C3 * t ** 3 - C1 * t * t,                 # anticipation (#2)
    "out_back": lambda t: 1 + C3 * (t - 1) ** 3 + C1 * (t - 1) ** 2,  # overshoot (#5)
    "in_out_back": lambda t: ((2 * t) ** 2 * ((C2 + 1) * 2 * t - C2)) / 2 if t < 0.5
    else ((2 * t - 2) ** 2 * ((C2 + 1) * (t * 2 - 2) + C2) + 2) / 2,
    "out_bounce": _bounce,
}


def clamp(x, lo=0.0, hi=1.0):
    return max(lo, min(hi, x))


def ease(name, t):
    return EASINGS[name](clamp(t))


def lerp(a, b, p):
    return a + (b - a) * p


def progress(frame, start, duration):
    """0..1 progress of a segment that starts at `start` and lasts `duration` frames."""
    return clamp((frame - start) / max(duration, 1e-9))


def interp(frame, keys):
    """Pose-to-pose (#8). keys = [(frame, value, easing_to_next), ...] sorted by frame.
    value may be a number or a tuple of numbers."""
    if frame <= keys[0][0]:
        return keys[0][1]
    for (f0, v0, e), (f1, v1, _) in zip(keys, keys[1:]):
        if frame <= f1:
            p = ease(e or "in_out_cubic", (frame - f0) / (f1 - f0))
            if isinstance(v0, (tuple, list)):
                return tuple(lerp(a, b, p) for a, b in zip(v0, v1))
            return lerp(v0, v1, p)
    return keys[-1][1]


# ---------------------------------------------------------------- physics (#5, #9)
def spring(frame, fps=30, damping=12.0, stiffness=120.0, mass=1.0, from_=0.0, to=1.0):
    """Damped spring like Remotion's spring(): goes from_ -> to with natural overshoot."""
    if frame <= 0:
        return from_
    t = frame / fps
    w0 = math.sqrt(stiffness / mass)
    zeta = damping / (2 * math.sqrt(stiffness * mass))
    if zeta < 1:
        wd = w0 * math.sqrt(1 - zeta * zeta)
        x = math.exp(-zeta * w0 * t) * (math.cos(wd * t) + zeta * w0 / wd * math.sin(wd * t))
    else:
        x = math.exp(-w0 * t) * (1 + w0 * t)
    return to + (from_ - to) * x


def overshoot(t, wobbles=1.5, decay=6.0):
    """0..1 that overshoots past 1 then settles (follow-through, #5).
    More wobbles = more bouncy; higher decay = settles faster."""
    t = clamp(t)
    return 1.0 if t >= 1 else 1 - math.exp(-decay * t) * math.cos(wobbles * math.pi * t)


def wobble(frame_since_stop, amp, fps=30, freq=3.0, decay=5.0):
    """Decaying oscillation after an object stops (follow-through / secondary action)."""
    if frame_since_stop < 0:
        return 0.0
    t = frame_since_stop / fps
    return amp * math.exp(-decay * t) * math.sin(2 * math.pi * freq * t)


def anticipate(t, back=0.15, split=0.3, main="out_cubic"):
    """#2: first move backwards by `back` (fraction of the move), then perform the move.
    Returns 0..1 progress (dips below 0 during the wind-up)."""
    t = clamp(t)
    if t < split:
        return -back * ease("in_out_sine", t / split)
    return lerp(-back, 1.0, ease(main, (t - split) / (1 - split)))


def delayed(frame, delay):
    """Secondary action (#9): same motion, a few frames later."""
    return frame - delay


def stagger(index, step=3, start=0):
    """Start frame for item `index` in a staggered group (word-by-word, cards)."""
    return start + index * step


# ---------------------------------------------------------------- shape & path (#4, #6)
def squash_stretch(velocity, max_v, impact=0.0, max_stretch=0.3, max_squash=0.3):
    """#4, volume-preserving. velocity along the motion axis; impact 0..1 at contact.
    Returns (scale_along_motion, scale_across). along*across == 1."""
    s = 1 + max_stretch * clamp(abs(velocity) / max_v) - max_squash * clamp(impact)
    s = max(s, 0.3)
    return s, 1 / s


def arc(p, start, end, height):
    """#6: parabolic path from start to end peaking `height` px above the straight line."""
    x = lerp(start[0], end[0], p)
    y = lerp(start[1], end[1], p) - height * 4 * p * (1 - p)
    return x, y


def bezier(p, p0, p1, p2, p3):
    u = 1 - p
    return tuple(u ** 3 * a + 3 * u * u * p * b + 3 * u * p * p * c + p ** 3 * d
                 for a, b, c, d in zip(p0, p1, p2, p3))


def bounce_height(t, h0, bounces=3, decay=0.5):
    """Bouncing ball height (0 = floor) for t in 0..1; each bounce `decay` x lower.
    Returns (height, impact) where impact ~1 right at a floor contact."""
    if t >= 1:
        return 0.0, 0.0  # at rest: no squash
    durs = [math.sqrt(decay ** i) for i in range(bounces + 1)]
    total = sum(durs)
    acc = 0.0
    for i, d in enumerate(durs):
        seg = d / total
        if t <= acc + seg or i == bounces:
            u = clamp((t - acc) / seg)
            if i == 0:  # first fall from h0: half parabola
                h = h0 * (1 - u * u)
            else:
                h = h0 * decay ** i * 4 * u * (1 - u)
            impact = max(0.0, 1 - min(u, 1 - u) * 12) if (i > 0 or u > 0.5) else 0.0
            return h, impact
        acc += seg
    return 0.0, 0.0


def ghost_trail(fn, frame, count=4, gap=2):
    """Onion-skin trail like the reference video: returns [(value, alpha), ...] oldest first."""
    return [(fn(frame - k * gap), 0.15 + 0.6 * (1 - k / count)) for k in range(count, 0, -1)]


__all__ = [n for n in dir() if not n.startswith("_")]
