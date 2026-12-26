"""Synthesises the soundtrack and mixes the voice-over for PaketMerdeka.

Usage: python3 scripts/make-merdeka-audio.py VO_DIR   (VO_DIR made by rehlata/tts.py)
Everything except the voice is generated here, so there is no licensed music.
"""
import json
import subprocess
import sys

import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt

SR, DUR = 44100, 69.6
N = int(SR * DUR)
T = np.arange(N) / SR
rg = np.random.default_rng(3)
vo_dir = sys.argv[1]
STARTS = [0.6, 5.3, 7.6, 11.2, 15.2, 21.2, 24.4, 29.6, 34.3, 39, 42.0, 48.6, 50.6, 53.0, 59.0, 62.4]


def filt(x, f, kind, order=2):
    return sosfilt(butter(order, f, kind, fs=SR, output="sos"), x, axis=0)


def env(points):
    return np.interp(T, [p[0] for p in points], [p[1] for p in points])


mus, fx = np.zeros((N, 2)), np.zeros((N, 2))


def put(bus, t, x, g=1.0, pan=0.0):
    i = int(t * SR)
    x = x[: max(0, N - i)]
    bus[i : i + len(x), 0] += x * g * np.sqrt((1 - pan) / 2) * 1.4
    bus[i : i + len(x), 1] += x * g * np.sqrt((1 + pan) / 2) * 1.4


def tt(d):
    return np.arange(int(d * SR)) / SR


def boom(d=2.6, f=42):
    t = tt(d)
    return np.sin(2 * np.pi * (f * t + 26 * (1 - np.exp(-t * 9)) / 2.2)) * np.exp(-t * 2.0) + filt(rg.normal(size=len(t)), 900, "low") * np.exp(-t * 16) * 1.2


def whoosh(d, up=True):
    t = tt(d)
    k = t / d
    e = (k**2.4 if up else (1 - k) ** 2) * np.minimum(1, (1 - k) * 25)
    n = rg.normal(size=len(t))
    lo, hi = filt(n, 500, "low"), filt(n, [700, 5200], "band")
    m = k if up else 1 - k
    return (lo * (1 - m) * 2 + hi * m) * e


def bell(f, d=2.4):  # bronze, saron-like
    t = tt(d)
    x = sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * q) for r, a, q in [(1, 1, 1.8), (2.76, 0.45, 3.5), (5.4, 0.22, 7), (8.9, 0.1, 12)])
    return x * np.minimum(1, t * 400)


def tick(f=2400):
    t = tt(0.06)
    return np.sin(2 * np.pi * f * t) * np.exp(-t * 90)


# --- Harmony: D minor-ish pelog colour, resolving to D major at the reveal
BPM = 112
beat = 60 / BPM
bars = [(0, [38, 45, 50, 53]), (10.4, [34, 41, 50, 53]), (21, [36, 43, 51, 55]), (29, [34, 41, 50, 53]), (38.7, [38, 45, 50, 57]), (46.2, [33, 45, 49, 52]), (52.8, [38, 45, 54, 57]), (58.7, [43, 50, 54, 59]), (62.4, [38, 45, 54, 62])]
midi = lambda m: 440 * 2 ** ((m - 69) / 12)
for i, (a, ch) in enumerate(bars):
    b = bars[i + 1][0] if i + 1 < len(bars) else DUR
    t = tt(b - a + 0.8)
    e = np.minimum(1, t / 0.9) * np.minimum(1, (t[-1] - t) / 0.8)
    for n in ch:
        for det, pan in [(-0.06, -0.6), (0.05, 0.6), (0, 0)]:
            f = midi(n + det)
            s = sum(np.sin(2 * np.pi * f * h * t + h) / h ** 1.5 for h in range(1, 7))
            put(mus, a, filt(s * e, 1300 if n > 48 else 420, "low"), 0.05, pan)

intens = env([(0, 0.35), (7, 0.5), (7.4, 0.9), (20, 1), (33.9, 1), (34.1, 0), (38.5, 0), (38.8, 1), (45.8, 1.25), (46.2, 0.2), (47.9, 0.1), (50.5, 0.25), (51.7, 0), (52.8, 1), (58.6, 1.1), (62.4, 0.9), (66.2, 0.7), (66.6, 0)])
k = 0
t0 = 0.0
while t0 < 66.4:
    ch = [c for a, c in bars if t0 >= a][-1]
    g = intens[int(t0 * SR)]
    if g > 0.05:
        t = tt(0.21)
        f = midi(ch[0] + (12 if k % 8 in (3, 6) else 0))
        saw = 2 * ((f * t) % 1) - 1
        put(mus, t0, filt(saw * np.exp(-t * 14), 500 + 900 * g, "low"), 0.30 * g)
        if k % 4 == 0 and g > 0.6:
            q = tt(0.3)
            put(mus, t0, np.sin(2 * np.pi * (46 * q + 5.5 * (1 - np.exp(-q * 32)))) * np.exp(-q * 11), 0.62 * g)
        if k % 8 == 4 and g > 0.8:
            q = tt(0.22)
            put(mus, t0, filt(rg.normal(size=len(q)), [900, 6000], "band") * np.exp(-q * 20), 0.17 * g)
        if g > 0.6:
            q = tt(0.05)
            put(mus, t0, filt(rg.normal(size=len(q)), 7000, "high") * np.exp(-q * 85), 0.06 * g * (1.5 if k % 2 else 0.8), 0.3 if k % 2 else -0.3)
        arp = ch[1:] + [ch[1] + 12]
        if g > 0.75:
            put(mus, t0, bell(midi(arp[(k * 3) % 4] + 24), 0.5), 0.028 * g, np.sin(k) * 0.7)
    k += 1
    t0 = k * beat / 4

# Bronze motif on each new place, bigger at the reveal
for a, notes in [(1.3, [62, 63, 69]), (13.2, [62, 63, 69, 70]), (23.0, [62, 65, 69]), (30.5, [62, 63, 67]), (40.6, [62, 63, 69, 74]), (51.75, [62, 66, 69, 74, 78]), (65.94, [62, 66, 69, 74, 81])]:
    for i, n in enumerate(notes):
        put(mus, a + i * 0.13, bell(midi(n + 12), 3), 0.10, (-1) ** i * 0.4)

# --- Effects
CUTS = [3.7, 7.4, 14.2, 16.4, 19.0, 23.9, 26.6, 31.4, 41.8, 55.7]
for c in CUTS:
    put(fx, c - 0.55, whoosh(0.6), 0.22, rg.uniform(-0.5, 0.5))
    put(fx, c, boom(1.0, 50), 0.22)
for a, d in [(10.3, 3.4), (21.0, 2.8), (29.0, 2.3), (38.7, 3.0)]:
    put(fx, a, whoosh(d * 0.55, False), 0.30, -0.5)
    put(fx, a + d * 0.3, whoosh(d * 0.7), 0.34, 0.5)
for s in [1.6, 13.4, 23.5, 30.9, 41.0]:  # scan wave
    t = tt(1.5)
    put(fx, s, boom(2.4), 0.42)
    put(fx, s, np.sin(2 * np.pi * (260 * t + 900 * t**2)) * np.exp(-t * 3.2), 0.05)
for a, b in [(17.0, 20.4), (26.6, 28.9), (36.0, 38.4), (45.0, 47.9)]:  # light being absorbed
    t = tt(b - a)
    kk = t / t[-1]
    sh = sum(np.sin(2 * np.pi * midi(74 + n) * (1 + 0.06 * kk) * t + n) for n in (0, 7, 12, 14)) * (0.5 + 0.5 * np.sin(2 * np.pi * (6 + 10 * kk) * t))
    put(fx, a, sh * kk**1.5 * np.minimum(1, (1 - kk) * 12), 0.03)
    put(fx, b - 0.05, boom(1.6, 38), 0.45)
rain = filt(rg.normal(size=(N, 2)), [900, 7500], "band") * 0.035
rain *= env([(0, 0), (1.5, 0), (3, 1), (9.8, 1), (11, 0), (13, 0), (14, 1), (20.5, 1), (21.3, 0), (23, 0), (24, 1), (28.6, 1), (29.3, 0), (30.5, 0), (31.4, 1), (34.0, 1), (34.12, 0), (38.5, 0), (40.4, 0), (41.6, 1), (51, 0.7), (58.6, 0.5), (59.4, 0), (DUR, 0)])[:, None]
fx += rain
for a, b, v in [(7.3, 10.6, 1.0), (19.0, 21.1, 0.9), (26.6, 29.1, 0.9)]:  # motorbike
    t = tt(b - a)
    f = 62 + 26 * (1 - np.exp(-t * 1.2)) + 2 * np.sin(t * 9)
    ph = np.cumsum(f) / SR
    m = np.tanh(3 * sum(np.sin(2 * np.pi * ph * h) / h for h in (1, 2, 3, 5))) * (0.8 + 0.2 * np.sin(2 * np.pi * ph / 2))
    put(fx, a, filt(m, 620, "low") * np.minimum(1, t * 3) * np.minimum(1, (t[-1] - t) * 2.5), 0.10 * v)
# time stops: tape-stop, silence, slow heartbeat, clock ticks
t = tt(0.7)
put(fx, 34.1, np.sin(2 * np.pi * (320 * t - 215 * t**2)) * (1 - t / 0.7), 0.20)
for i, s in enumerate(np.arange(34.9, 38.3, 0.85)):
    put(fx, s, boom(0.5, 44), 0.30)
    put(fx, s + 0.2, boom(0.4, 40), 0.18)
    put(fx, s, tick(1900 if i % 2 else 2500), 0.12)
# climb riser, dive, landing, reveal
t = tt(4.0)
kk = t / 4
put(fx, 42.0, sum(np.sin(2 * np.pi * midi(n) * (t + kk**2 * 0.9)) for n in (50, 57, 62)) * kk**2, 0.06)
put(fx, 46.2, whoosh(1.8), 0.62)
put(fx, 48.0, boom(3.2, 36), 0.85)
put(fx, 50.85, whoosh(0.9), 0.36)
put(fx, 51.75, boom(3.6, 36), 0.95)
for s in [52.85, 53.1, 55.95, 56.55, 58.0]:  # beams
    put(fx, s, boom(1.8, 48), 0.42)
    t = tt(1.2)
    put(fx, s, filt(rg.normal(size=len(t)), [1500, 6000], "band") * np.exp(-t * 5), 0.10)
for s in [62.5, 64.22]:
    put(fx, s, boom(1.2, 48), 0.40)
put(fx, 65.94, boom(3.6, 34), 0.95)
for s in [0.25, 10.65, 21.05, 29.05, 38.75]:  # HUD text ticks
    for i in range(9):
        put(fx, s + i * 0.055, tick(2100 + 300 * (i % 3)), 0.045, 0.3)

# Reverb on music and effects
L = int(1.8 * SR)
ir = rg.normal(size=(L, 2)) * np.exp(-np.arange(L) / SR * 3.6)[:, None]
ir = filt(ir, 4200, "low")
ir /= np.sqrt((ir**2).sum(0))
bed = mus * 0.95 + fx
wet = np.stack([fftconvolve(bed[:, c], ir[:, c])[:N] for c in (0, 1)], 1)
bed = np.tanh((bed + wet * 0.22) * 0.8)

# Voice, with side-chain ducking
vo = np.zeros(N)
for i, s in enumerate(STARTS):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", f"{vo_dir}/{i:02d}.mp3", "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32).astype(float)
    a = int(s * SR)
    x = x[: N - a]
    vo[a : a + len(x)] += x
vo = filt(vo, 85, "high")
lvl = np.sqrt(filt(vo**2, 6, "low", 1).clip(0))
vo = vo / np.sqrt((vo[np.abs(vo) > 0.01] ** 2).mean()) * 0.17
duck = 1 - 0.62 * np.clip(filt((lvl > 0.012).astype(float), 3.5, "low", 1), 0, 1)
out = bed * 0.42 * duck[:, None] + np.tanh(vo * 1.25)[:, None] * 0.95
out *= env([(0, 0), (0.15, 1), (68.4, 1), (69.5, 0), (DUR, 0)])[:, None]
out = np.tanh(out * 1.05)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-i", "-", "-af", "loudnorm=I=-14:TP=-1:LRA=11", "-ar", "48000", "-b:a", "256k", "public/merdeka/mix.mp3"], input=out.astype(np.float32).tobytes(), check=True)
rms = lambda x: 20 * np.log10(np.sqrt((x**2).mean()) + 1e-9)
m = lvl > 0.012
print("voice dB", round(rms(vo[m] * 0.95), 1), "bed under voice dB", round(rms((bed * 0.42 * duck[:, None])[m]), 1), "bed elsewhere", round(rms((bed * 0.42)[~m]), 1))
