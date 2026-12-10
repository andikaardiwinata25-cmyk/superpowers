"""Bitcoin explainer, 30 s, 9:16 — style of the 13-principles reference video.

python3 render_bitcoin.py            -> bitcoin.mp4 (with vo.wav)
python3 render_bitcoin.py --frames 0,150,300   -> preview PNGs only
"""
import argparse
import math
import os
import random
import subprocess
import sys
from functools import lru_cache
from multiprocessing import Pool

from PIL import Image, ImageDraw, ImageFilter, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "../../.claude/skills/animation-principles/tools"))
from motion import (anticipate, arc, bounce_height, clamp, ease, lerp,  # noqa: E402
                    overshoot, spring, squash_stretch, wobble)

W, H, FPS, SS = 720, 1280, 30, 2
DUR = 30.0
N = int(DUR * FPS)

BG = (9, 34, 31)
GRID = (24, 64, 57)
NEON = (205, 245, 55)
YELLOW = (255, 228, 0)
ORANGE = (247, 147, 26)
ORANGE_D = (196, 105, 10)
GOLD = (255, 205, 60)
RED = (235, 64, 64)
GREEN = (70, 215, 110)
BLUE = (30, 80, 235)
WIN_BLUE = (0, 0, 170)
WHITE = (245, 245, 245)
BLACK = (12, 12, 12)
CARD = (22, 24, 28)


def S(v):
    return int(round(v * SS))


# ----------------------------------------------------------------- fonts
FONTS = {"oswald": os.path.expanduser("~/.fonts/Oswald.ttf"),
         "mont": os.path.expanduser("~/.fonts/Montserrat.ttf")}


@lru_cache(None)
def font(name, size, weight="Bold"):
    f = ImageFont.truetype(FONTS[name], S(size))
    try:
        f.set_variation_by_name(weight)
    except Exception:
        pass
    return f


# ----------------------------------------------------------------- backgrounds
@lru_cache(None)
def grid_bg(dark=False):
    im = Image.new("RGB", (S(W), S(H)), BG)
    d = ImageDraw.Draw(im)
    step = S(40)
    for x in range(0, S(W), step):
        d.line([(x, 0), (x, S(H))], fill=GRID, width=SS)
    for y in range(0, S(H), step):
        d.line([(0, y), (S(W), y)], fill=GRID, width=SS)
    for i in range(0, S(W), step * 4):  # stronger major lines
        d.line([(i, 0), (i, S(H))], fill=(32, 82, 72), width=SS * 2)
    cx, cy = S(W / 2), S(H + 80)
    for r in (420, 700, 980):  # cutting-mat arcs
        d.arc([cx - S(r), cy - S(r), cx + S(r), cy + S(r)], 180, 360, fill=(36, 88, 78), width=SS * 2)
    for a in range(195, 345, 15):
        x2 = cx + S(980) * math.cos(math.radians(a))
        y2 = cy + S(980) * math.sin(math.radians(a))
        d.line([(cx, cy), (x2, y2)], fill=(28, 74, 66), width=SS)
    im = im.filter(ImageFilter.GaussianBlur(SS * 0.6))
    vig = Image.new("L", im.size, 0)
    vd = ImageDraw.Draw(vig)
    vd.ellipse([-S(300), -S(200), S(W + 300), S(H + 200)], fill=255)
    vig = vig.filter(ImageFilter.GaussianBlur(S(160)))
    black = Image.new("RGB", im.size, (2, 10, 9))
    im = Image.composite(im, black, vig)
    if dark:
        im = Image.blend(im, Image.new("RGB", im.size, (3, 12, 11)), 0.55).filter(ImageFilter.GaussianBlur(S(6)))
    return im


@lru_cache(None)
def sky_bg():
    im = Image.new("RGB", (S(W), S(H)))
    d = ImageDraw.Draw(im)
    for y in range(S(H)):
        p = y / S(H)
        c = tuple(int(lerp(a, b, p)) for a, b in zip((40, 120, 220), (150, 200, 245)))
        d.line([(0, y), (S(W), y)], fill=c)
    rnd = random.Random(3)
    clouds = Image.new("RGBA", im.size, (0, 0, 0, 0))
    cd = ImageDraw.Draw(clouds)
    for _ in range(14):
        cx, cy = rnd.uniform(-50, W + 50), rnd.uniform(650, 950)
        for _ in range(5):
            r = rnd.uniform(30, 70)
            ox, oy = rnd.uniform(-70, 70), rnd.uniform(-20, 20)
            cd.ellipse([S(cx + ox - r), S(cy + oy - r), S(cx + ox + r), S(cy + oy + r)], fill=(255, 255, 255, 230))
    clouds = clouds.filter(ImageFilter.GaussianBlur(S(8)))
    im.paste(clouds, (0, 0), clouds)
    d = ImageDraw.Draw(im)
    d.rectangle([0, S(1060), S(W), S(H)], fill=(96, 160, 70))
    for i in range(16):  # pine trees
        x = rnd.uniform(-30, W + 30)
        h = rnd.uniform(220, 360)
        base = rnd.uniform(1060, 1110)
        col = (20 + rnd.randint(0, 20), 70 + rnd.randint(0, 30), 40)
        for k in range(5):
            y0 = base - h + k * h / 6
            wdt = 35 + k * 22
            d.polygon([(S(x), S(y0)), (S(x - wdt), S(y0 + h / 4)), (S(x + wdt), S(y0 + h / 4))], fill=col)
        d.rectangle([S(x - 6), S(base - 30), S(x + 6), S(base)], fill=(80, 50, 30))
    return im.filter(ImageFilter.GaussianBlur(S(7)))  # shallow depth of field (staging)


# ----------------------------------------------------------------- drawing helpers
def paste_center(base, layer, cx, cy, scale=1.0, alpha=1.0, rot=0.0, blur=0.0):
    if alpha <= 0.01 or scale <= 0.01:
        return
    if scale != 1.0:
        layer = layer.resize((max(1, int(layer.width * scale)), max(1, int(layer.height * scale))), Image.BICUBIC)
    if rot:
        layer = layer.rotate(rot, resample=Image.BICUBIC, expand=True)
    if blur > 0.3:
        pad = int(blur * 3)
        big = Image.new("RGBA", (layer.width + 2 * pad, layer.height + 2 * pad), (0, 0, 0, 0))
        big.paste(layer, (pad, pad))
        layer = big.filter(ImageFilter.GaussianBlur(blur))
    if alpha < 1:
        a = layer.getchannel("A").point(lambda v: int(v * alpha))
        layer.putalpha(a)
    base.alpha_composite(layer, (int(S(cx) - layer.width / 2), int(S(cy) - layer.height / 2)))


@lru_cache(512)
def word_layer(text, fname, size, color, box=None, weight="Bold", glow=False):
    f = font(fname, size, weight)
    l, t, r, b = f.getbbox(text)
    pad = S(14) + (S(16) if glow else 0)
    w, h = r - l + pad * 2, b - t + pad * 2
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    if box:
        d.rectangle([pad - S(10), pad - S(6), w - pad + S(10), h - pad + S(6)], fill=box)
    d.text((pad - l, pad - t), text, font=f, fill=color)
    if glow:
        g = im.filter(ImageFilter.GaussianBlur(S(9)))
        out = Image.new("RGBA", im.size, (0, 0, 0, 0))
        out.alpha_composite(g)
        out.alpha_composite(g)
        out.alpha_composite(im)
        im = out
    return im


def text_w(text, fname, size, weight="Bold"):
    f = font(fname, size, weight)
    l, _, r, _ = f.getbbox(text)
    return (r - l) / SS


def pop_word(base, t, start, text, cx, cy, fname="oswald", size=60, color=WHITE, box=None,
             glow=False, weight="Bold", out_at=None, dur=0.45):
    """Kinetic word: blur-in + anticipation dip + overshoot scale (#2 #3 #5)."""
    p = clamp((t - start) / dur)
    if p <= 0:
        return
    q = 1.0
    if out_at is not None:
        q = 1 - clamp((t - out_at) / 0.25)
        if q <= 0:
            return
    lay = word_layer(text, fname, size, color, box, weight, glow)
    dy = 28 * (1 - anticipate(p, back=0.18, split=0.2))
    sc = lerp(0.55, 1.0, overshoot(p, wobbles=1.3, decay=5.5))
    blur = S(10) * (1 - ease("out_cubic", p)) + S(10) * (1 - q)
    paste_center(base, lay, cx, cy + dy - 18 * (1 - q), sc, clamp(p * 3) * q, blur=blur)


def line_words(base, t, words, cy, size=60, fname="oswald", gap=16, out_at=None):
    """words: [(start, text, color, box, glow)] centred on one line."""
    widths = [text_w(w[1], fname, size) for w in words]
    x = W / 2 - (sum(widths) + gap * (len(words) - 1)) / 2
    for (st, tx, col, box, gl), wd in zip(words, widths):
        pop_word(base, t, st, tx, x + wd / 2, cy, fname, size, col, box, gl, out_at=out_at)
        x += wd + gap


@lru_cache(64)
def coin_face(r, color=ORANGE, rim=ORANGE_D):
    im = Image.new("RGBA", (S(2 * r + 8), S(2 * r + 8)), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    c = S(r + 4)
    d.ellipse([c - S(r), c - S(r), c + S(r), c + S(r)], fill=rim)
    d.ellipse([c - S(r * 0.86), c - S(r * 0.86), c + S(r * 0.86), c + S(r * 0.86)], fill=color)
    d.ellipse([c - S(r * 0.86), c - S(r * 0.86), c + S(r * 0.6), c + S(r * 0.6)],
              fill=tuple(min(255, v + 18) for v in color))  # soft highlight
    d.ellipse([c - S(r * 0.8), c - S(r * 0.8), c + S(r * 0.8), c + S(r * 0.8)], fill=color)
    f = font("mont", int(r * 1.15), "Black")
    l, tt, rr, b = f.getbbox("B")
    bw, bh = rr - l, b - tt
    x0, y0 = c - bw / 2 - l, c - bh / 2 - tt
    for dx in (-0.22, 0.12):  # the two vertical strokes of the bitcoin sign
        sx = c + dx * bw
        d.rectangle([sx, c - bh / 2 - S(r * 0.14), sx + S(r * 0.09), c + bh / 2 + S(r * 0.14)], fill=WHITE)
    d.text((x0, y0), "B", font=f, fill=WHITE)
    return im


def draw_coin(base, cx, cy, r, spin=0.0, sx=1.0, sy=1.0, alpha=1.0, color=ORANGE, rim=ORANGE_D, glow=0.0):
    """Coin seen from the front; `spin` rotates around the vertical axis (#12 solid form)."""
    face = coin_face(r, color, rim)
    k = abs(math.cos(spin))
    edge = S(r * 0.16) * math.sin(spin) if k < 0.999 else 0
    w = max(1, int(face.width * max(k, 0.04) * sx))
    h = max(1, int(face.height * sy))
    lay = Image.new("RGBA", (w + abs(int(edge)) + 4, h), (0, 0, 0, 0))
    if edge:  # thickness band = consistent volume while turning
        band = Image.new("RGBA", (w, h), (0, 0, 0, 0))
        ImageDraw.Draw(band).ellipse([0, 0, w - 1, h - 1], fill=rim + (255,))
        for i in range(0, abs(int(edge)), 2):
            lay.alpha_composite(band, (i if edge > 0 else abs(int(edge)) - i, 0))
    fl = face.resize((w, h), Image.BICUBIC)
    if math.cos(spin) < 0:
        fl = Image.new("RGBA", fl.size, (0, 0, 0, 0))
        ImageDraw.Draw(fl).ellipse([0, 0, w - 1, h - 1], fill=color + (255,))
    lay.alpha_composite(fl, (abs(int(edge)) if edge > 0 else 0, 0))
    if glow > 0:
        g = Image.new("RGBA", (lay.width + S(160), lay.height + S(160)), (0, 0, 0, 0))
        ImageDraw.Draw(g).ellipse([S(60), S(60), g.width - S(60), g.height - S(60)], fill=color + (int(150 * glow),))
        g = g.filter(ImageFilter.GaussianBlur(S(30)))
        base.alpha_composite(g, (int(S(cx) - g.width / 2), int(S(cy) - g.height / 2)))
    paste_center(base, lay, cx, cy, alpha=alpha)


def rounded(d, box, r, fill, outline=None, width=0):
    d.rounded_rectangle([S(box[0]), S(box[1]), S(box[2]), S(box[3])], radius=S(r), fill=fill,
                        outline=outline, width=S(width) if width else 0)


def card(base, box, label, dot, alpha=1.0):
    lay = Image.new("RGBA", (S(box[2] - box[0] + 40), S(box[3] - box[1] + 40)), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    w, h = box[2] - box[0], box[3] - box[1]
    sh = Image.new("RGBA", lay.size, (0, 0, 0, 0))
    ImageDraw.Draw(sh).rounded_rectangle([S(20), S(30), S(w + 20), S(h + 26)], radius=S(34), fill=(0, 0, 0, 160))
    lay.alpha_composite(sh.filter(ImageFilter.GaussianBlur(S(12))))
    d.rounded_rectangle([S(20), S(20), S(w + 20), S(h + 20)], radius=S(34), fill=CARD + (255,),
                        outline=(60, 64, 70, 255), width=S(3))
    d.rounded_rectangle([S(34), S(58), S(w + 6), S(h + 6)], radius=S(24), fill=(10, 11, 13, 255))
    d.ellipse([S(42), S(34), S(52), S(44)], fill=dot)
    d.text((S(60), S(30)), label, font=font("mont", 14, "SemiBold"), fill=(200, 200, 200))
    return lay


def bubble(base, t, start, text, cx, cy, end=None):
    p = clamp((t - start) / 0.5)
    if p <= 0:
        return
    q = 1 - clamp((t - end) / 0.25) if end else 1
    if q <= 0:
        return
    f = font("mont", 22, "SemiBold")
    tw = text_w(text, "mont", 22, "SemiBold")
    lay = Image.new("RGBA", (S(tw + 60), S(70)), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    d.rounded_rectangle([S(4), S(4), S(tw + 52), S(52)], radius=S(24), fill=BLUE, outline=(120, 160, 255), width=S(2))
    d.polygon([(S(36), S(50)), (S(52), S(50)), (S(40), S(66))], fill=BLUE)
    d.text((S(28), S(14)), text, font=f, fill=WHITE)
    rot = -14 * (1 - overshoot(p, wobbles=1.6, decay=5))  # tilts in, settles straight (#5)
    paste_center(base, lay, cx, cy, lerp(0.3, 1, overshoot(p)), clamp(p * 4) * q, rot, blur=S(6) * (1 - q))


def retro_window(base, box, num, title, t_title, t, alpha=1.0):
    x0, y0, x1, y1 = box
    lay = Image.new("RGBA", (S(x1 - x0 + 30), S(y1 - y0 + 30)), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    w, h = x1 - x0, y1 - y0
    sh = Image.new("RGBA", lay.size, (0, 0, 0, 0))
    ImageDraw.Draw(sh).rectangle([S(10), S(14), S(w + 14), S(h + 14)], fill=(0, 0, 0, 120))
    lay.alpha_composite(sh.filter(ImageFilter.GaussianBlur(S(8))))
    d.rectangle([0, 0, S(w), S(h)], fill=(250, 250, 250), outline=(150, 150, 150), width=S(2))
    d.rectangle([S(3), S(3), S(w - 3), S(22)], fill=WIN_BLUE)
    d.text((S(w / 2 - 40), S(5)), "File Manager", font=font("mont", 12, "SemiBold"), fill=WHITE)
    for i, m in enumerate(["File", "Disk", "Tree", "View", "Options", "Window", "Help"]):
        d.text((S(8 + i * 52), S(27)), m, font=font("mont", 11, "Medium"), fill=BLACK)
    d.rectangle([S(6), S(46), S(w - 6), S(62)], outline=(140, 140, 140), width=S(1))
    d.text((S(12), S(47)), "C: [WIN311]", font=font("mont", 10, "Medium"), fill=BLACK)
    d.rectangle([S(3), S(70), S(w - 3), S(88)], fill=WIN_BLUE)
    d.text((S(w / 2 - 34), S(72)), "C:\\*.* - [BTC]", font=font("mont", 11, "SemiBold"), fill=WHITE)
    base.alpha_composite(lay, (S(x0), S(y0)))
    # title swaps with blur (like the reference)
    for i, (nn, tt, ts) in enumerate(zip(num, title, t_title)):
        te = t_title[i + 1] if i + 1 < len(t_title) else 1e9
        p = clamp((t - ts) / 0.35)
        q = 1 - clamp((t - te) / 0.2)
        a = min(p, q)
        if a <= 0:
            continue
        paste_center(base, word_layer(f"({nn}) Fakta Bitcoin", "mont", 17, (40, 40, 40), None, "Medium"),
                     x0 + 20 + text_w(f"({nn}) Fakta Bitcoin", "mont", 17, "Medium") / 2, y0 + 112, alpha=a,
                     blur=S(8) * (1 - a))
        lw = text_w(tt, "mont", 34, "Bold")
        paste_center(base, word_layer(tt, "mont", 34, BLACK, None, "Bold"), x0 + 20 + lw / 2, y0 + 150, alpha=a,
                     blur=S(10) * (1 - a))


# ================================================================= SCENES
# Scene boundaries (seconds) follow the voice-over sentences.
T1, T2, T3, T4, T5, T6 = 0.0, 4.72, 11.0, 17.5, 23.15, 26.3


def scene1(t):
    """Hook: signpost 'Pernah dengar BITCOIN?' + coin drops (squash & stretch, bounces, arcs)."""
    im = sky_bg().convert("RGBA").copy()
    d = ImageDraw.Draw(im)
    # signpost slides up with overshoot
    py = lerp(500, 0, overshoot(clamp(t / 0.55), wobbles=1.2, decay=6))
    d.rectangle([S(352), S(250 + py), S(368), S(1080)], fill=(150, 150, 155))
    d.rectangle([S(352), S(250 + py), S(358), S(1080)], fill=(190, 190, 195))
    # board 1
    rounded(d, (170, 270 + py, 550, 370 + py), 10, (25, 80, 55), outline=(230, 230, 230), width=4)
    # board 2 arrow — swings in late (secondary action)
    sw = wobble(t * FPS - 12, amp=10, freq=1.6, decay=3.2) if t > 0.4 else 0
    ox = lerp(-420, 0, ease("out_back", clamp((t - 0.3) / 0.5)))
    pts = [(130, 400), (540, 400), (600, 460), (540, 520), (130, 520)]
    cxp, cyp = 360, 460
    rp = [(cxp + (x - cxp) * math.cos(math.radians(sw)) - (y - cyp) * math.sin(math.radians(sw)) + ox,
           cyp + (x - cxp) * math.sin(math.radians(sw)) + (y - cyp) * math.cos(math.radians(sw)) + py)
          for x, y in pts]
    d.polygon([(S(x), S(y)) for x, y in rp], fill=(25, 80, 55), outline=(230, 230, 230))
    pop_word(im, t, 0.05, "Pernah", 262, 320 + py, "mont", 40, WHITE, None, weight="Bold")
    pop_word(im, t, 0.42, "dengar", 455, 320 + py, "mont", 40, BLACK, YELLOW, weight="Bold")
    pop_word(im, t, 0.75, "BITCOIN?", 345 + ox, 460 + py, "oswald", 64, NEON, None, glow=True)

    # coin falls and bounces from 1.55 s
    tc = t - 1.55
    if tc > 0:
        floor = 990
        r = 95
        u = clamp(tc / 2.0)
        h, imp = bounce_height(u, 520, bounces=3, decay=0.42)
        h2, _ = bounce_height(clamp((tc - 1 / FPS) / 2.0), 520, bounces=3, decay=0.42)
        vy = h2 - h
        along, across = squash_stretch(vy * FPS / 60, 10, impact=imp, max_stretch=0.25, max_squash=0.35)
        x = lerp(470, 360, ease("out_cubic", u))  # slight drift = arc path (#6)
        cy = floor - r * along - h
        spin = ease("out_cubic", u) * math.pi * 4
        glow = clamp((tc - 2.0) / 0.5)
        # shadow shrinks when the coin is high (secondary action)
        sh = clamp(1 - h / 600)
        d.ellipse([S(x - r * sh), S(floor - 10), S(x + r * sh), S(floor + 10)], fill=(40, 70, 30))
        draw_coin(im, x, cy, r, spin=spin, sx=across, sy=along, glow=glow * 0.8)
    # "jutaan orang" — people converge on the coin (staging: they're small & dark)
    if t > 3.75:
        rnd = random.Random(7)
        for i in range(22):
            a = rnd.uniform(0, 2 * math.pi)
            st = 3.75 + i * 0.025
            p = ease("out_cubic", clamp((t - st) / 0.6))
            sx_, sy_ = 360 + math.cos(a) * 520, 900 + math.sin(a) * 520
            ex, ey = 360 + math.cos(a) * rnd.uniform(150, 230), 960 + math.sin(a) * rnd.uniform(40, 120)
            hx, hy = arc(p, (sx_, sy_), (ex, ey), 80)
            c = (30, 40, 50)
            d.ellipse([S(hx - 11), S(hy - 34), S(hx + 11), S(hy - 12)], fill=c)
            d.rounded_rectangle([S(hx - 16), S(hy - 10), S(hx + 16), S(hy + 26)], radius=S(12), fill=c)
    # captions
    line_words(im, t, [(1.7, "Nggak", WHITE, None, False), (2.0, "bisa", WHITE, None, False),
                       (2.3, "dipegang", BLACK, YELLOW, False)], 620, 46, out_at=3.2)
    line_words(im, t, [(3.2, "Diburu", WHITE, None, False), (3.6, "jutaan", NEON, None, True),
                       (3.85, "orang", WHITE, None, False)], 620, 54)
    # white flash out of the coin (transition like the reference)
    if t > 4.35:
        p = ease("in_cubic", clamp((t - 4.35) / 0.37))
        fl = Image.new("RGBA", im.size, (0, 0, 0, 0))
        rr = lerp(60, 1400, p)
        ImageDraw.Draw(fl).rounded_rectangle([S(360 - rr * 0.8), S(900 - rr), S(360 + rr * 0.8), S(900 + rr)],
                                             radius=S(40), fill=(255, 255, 255, 255))
        im.alpha_composite(fl.filter(ImageFilter.GaussianBlur(S(25))))
    return im


def scene2(t):
    """Uang digital, 2009, Satoshi Nakamoto — device card on grid."""
    im = grid_bg().convert("RGBA").copy()
    lt = t - T2
    # huge faded word behind (depth / staging)
    big = word_layer("BITCOIN", "oswald", 150, (70, 110, 100), None, "Bold")
    paste_center(im, big, 360 - lt * 8, 210, alpha=0.35 * clamp(lt / 0.6))
    # card enters from below with overshoot
    p = clamp(lt / 0.6)
    cy_off = lerp(700, 0, overshoot(p, wobbles=1.1, decay=6))
    sc = lerp(0.8, 1.0, ease("out_cubic", p))
    label = "Uang Digital" if lt < 3.3 else "Misterius"
    dot = GREEN if lt < 3.3 else RED
    cl = card(im, (70, 330, 650, 860), label, dot)
    content = Image.new("RGBA", cl.size, (0, 0, 0, 0))
    # content A: spinning coin + year counter
    sw = ease("in_out_cubic", clamp((lt - 3.15) / 0.4))  # whip to content B
    ccx = 310 - sw * 620
    cx_off = 0
    sub = Image.new("RGBA", (S(W), S(H)), (0, 0, 0, 0))
    if sw < 1:
        spin = lt * 2.2 + 0.8 * math.sin(lt * 1.3)
        draw_coin(sub, 360 - sw * 600, 560, 120, spin=spin, glow=0.9)
        yr = int(round(lerp(2000, 2009, ease("out_expo", clamp((lt - 1.9) / 1.0)))))
        if lt > 1.9:
            pop_word(sub, lt, 1.9, str(yr), 360 - sw * 600, 760, "oswald", 70, NEON, None, glow=True)
    if sw > 0:  # content B: silhouette + "?"
        bx = 360 + (1 - sw) * 600
        dd = ImageDraw.Draw(sub)
        dd.ellipse([S(bx - 70), S(440), S(bx + 70), S(580)], fill=(55, 60, 66))
        dd.rounded_rectangle([S(bx - 130), S(590), S(bx + 130), S(780)], radius=S(90), fill=(55, 60, 66))
        pop_word(sub, lt, 3.6, "?", bx, 510, "oswald", 110, NEON, None, glow=True)
        # typewriter name
        name = "Satoshi Nakamoto"
        k = int(clamp((lt - 4.8) / 0.8) * len(name))
        if k:
            txt = name[:k] + ("_" if int(lt * 6) % 2 else "")
            paste_center(sub, word_layer(txt, "mont", 30, WHITE, None, "Bold"),
                         bx - (text_w(name, "mont", 30) - text_w(txt, "mont", 30)) / 2, 815)
    # mask sub-content to the card's screen
    mask = Image.new("L", sub.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle([S(84), S(368), S(636), S(846)], radius=S(24), fill=255)
    if sw > 0 and sw < 1:  # motion blur during the whip
        sub = sub.filter(ImageFilter.BoxBlur(S(6) * math.sin(math.pi * sw)))
    sub.putalpha(Image.composite(sub.getchannel("A"), Image.new("L", sub.size, 0), mask))
    whole = Image.new("RGBA", (S(W), S(H)), (0, 0, 0, 0))
    whole.alpha_composite(cl, (S(70 - 20), S(330 - 20)))
    whole.alpha_composite(sub)
    layer = whole.resize((int(whole.width * sc), int(whole.height * sc)), Image.BICUBIC)
    im.alpha_composite(layer, (int(S(W) * (1 - sc) / 2), int(S(H) * (1 - sc) / 2 + S(cy_off))))
    bubble(im, t, T2 + 1.9, "Lahir tahun 2009", 250, 300, end=T2 + 3.2)
    bubble(im, t, T2 + 3.6, "Identitas: ???", 470, 300)
    # bottom headline (The Difference style)
    line_words(im, t, [(T2 + 0.55, "Uang", WHITE, None, False), (T2 + 0.85, "Digital", NEON, None, True)],
               960, 78, out_at=T2 + 3.1)
    line_words(im, t, [(T2 + 3.35, "Sosok", WHITE, None, False), (T2 + 4.15, "Misterius", NEON, None, True)],
               960, 78)
    return im


def scene3(t):
    """Retro window: (1) Tanpa Bank, (2) Blockchain."""
    im = sky_bg().convert("RGBA").copy()
    lt = t - T3
    p = clamp(lt / 0.5)
    oy = lerp(900, 0, overshoot(p, wobbles=1.1, decay=6.5))
    shake = wobble(lt * FPS - 22, amp=8, freq=5, decay=7) if lt > 0.7 else 0  # impact of the X stamp
    x0, y0 = 80 + shake, 170 + oy
    box = (x0, y0, x0 + 560, y0 + 860)
    retro_window(im, box, [1, 2], ["Tanpa Bank", "Blockchain"], [T3 + 0.1, T3 + 1.85], t)
    d = ImageDraw.Draw(im)
    cx, cy = x0 + 280, y0 + 470
    if lt < 2.0:  # bank icon + red X
        a = 1 - clamp((lt - 1.7) / 0.3)
        lay = Image.new("RGBA", (S(320), S(300)), (0, 0, 0, 0))
        dl = ImageDraw.Draw(lay)
        dl.polygon([(S(160), S(10)), (S(10), S(90)), (S(310), S(90))], fill=BLACK)
        for i in range(4):
            dl.rectangle([S(40 + i * 72), S(105), S(66 + i * 72), S(240)], fill=BLACK)
        dl.rectangle([S(15), S(250), S(305), S(280)], fill=BLACK)
        pb = clamp(lt / 0.5)
        paste_center(im, lay, cx, cy, lerp(0.5, 1, ease("out_back", pb)), a * clamp(pb * 3))
        px = clamp((lt - 0.62) / 0.25)
        if px > 0:
            xl = Image.new("RGBA", (S(360), S(360)), (0, 0, 0, 0))
            dx = ImageDraw.Draw(xl)
            dx.line([(S(30), S(30)), (S(330), S(330))], fill=RED, width=S(34))
            dx.line([(S(330), S(30)), (S(30), S(330))], fill=RED, width=S(34))
            # exaggeration: stamps in from 2.2x
            paste_center(im, xl, cx, cy, lerp(2.2, 1.0, ease("out_back", px)), a * clamp(px * 2))
    else:  # blockchain: blocks arrive on arcs, chain links, computers around
        lt2 = lt - 1.85
        pos = [(cx - 160, cy - 60), (cx, cy - 110), (cx + 160, cy - 60), (cx + 80, cy + 90), (cx - 80, cy + 90)]
        arrived = []
        for i, (bx, by) in enumerate(pos):
            st = 0.15 + i * 0.22
            pb = clamp((lt2 - st) / 0.55)
            if pb <= 0:
                continue
            q = ease("out_cubic", pb)
            hx, hy = arc(q, (bx + (1 if i % 2 else -1) * 140, by + 360), (bx, by), 160)
            sc = lerp(0.4, 1, overshoot(pb, wobbles=1.2))
            hl = i == 2 and lt2 > 3.0  # staging: one block highlighted later
            lay = Image.new("RGBA", (S(100), S(100)), (0, 0, 0, 0))
            dl = ImageDraw.Draw(lay)
            dl.rounded_rectangle([S(4), S(4), S(96), S(96)], radius=S(10), fill=ORANGE if hl else BLACK)
            for k in range(3):
                dl.rectangle([S(18), S(26 + k * 18), S(82 - k * 12), S(32 + k * 18)], fill=(170, 170, 170))
            rot = (1 - ease("out_cubic", pb)) * (40 if i % 2 else -40)
            paste_center(im, lay, hx, hy, sc, clamp(pb * 3), rot)
            if pb >= 1:
                arrived.append((bx, by))
        for (ax, ay), (bx, by) in zip(arrived, arrived[1:]):
            d.line([(S(ax), S(ay)), (S(bx), S(by))], fill=BLACK, width=S(6))
        # computers around
        if lt2 > 1.9:
            for i in range(8):
                a = i / 8 * 2 * math.pi - math.pi / 2
                st = 1.9 + i * 0.12
                pc = clamp((lt2 - st) / 0.45)
                if pc <= 0:
                    continue
                r = 245
                mx, my = cx + math.cos(a) * r, cy + math.sin(a) * r * 0.95
                # dashed link to centre
                for k in range(0, 10, 2):
                    f0, f1 = k / 10 * pc, (k + 1) / 10 * pc
                    d.line([(S(lerp(mx, cx, f0 * 0.55)), S(lerp(my, cy, f0 * 0.55))),
                            (S(lerp(mx, cx, f1 * 0.55)), S(lerp(my, cy, f1 * 0.55)))], fill=(150, 150, 150), width=S(2))
                lay = Image.new("RGBA", (S(70), S(64)), (0, 0, 0, 0))
                dl = ImageDraw.Draw(lay)
                dl.rounded_rectangle([S(4), S(4), S(66), S(44)], radius=S(5), fill=(120, 120, 120))
                dl.rectangle([S(10), S(10), S(60), S(38)], fill=(225, 235, 245))
                dl.rectangle([S(30), S(44), S(40), S(54)], fill=(120, 120, 120))
                dl.rectangle([S(18), S(54), S(52), S(60)], fill=(120, 120, 120))
                paste_center(im, lay, mx, my, lerp(0.3, 1, overshoot(pc)), clamp(pc * 3))
                # data pulse travelling to the chain (secondary action)
                pp = ((lt2 - st) * 1.4) % 1
                if pc >= 1:
                    px_, py_ = lerp(mx, cx, pp * 0.55), lerp(my, cy, pp * 0.55)
                    d.ellipse([S(px_ - 5), S(py_ - 5), S(px_ + 5), S(py_ + 5)], fill=ORANGE)
        if lt2 > 2.0:
            pop_word(im, t, T3 + 1.85 + 2.0, "Buku besar dunia", cx, y0 + 800, "mont", 24, (60, 60, 60), None,
                     weight="SemiBold")
    return im


def scene4(t):
    """21 juta koin -> emas digital."""
    im = grid_bg().convert("RGBA").copy()
    lt = t - T4
    up = ease("in_out_cubic", clamp((lt - 3.0) / 0.6))  # counter moves up for 'emas digital'
    pc = clamp((lt - 0.2) / 1.6)
    n = int(round(21_000_000 * ease("out_expo", pc)))
    s = f"{n:,}".replace(",", ".")
    pop_word(im, t, T4 + 0.1, "Jumlah maksimal", 360, 250 - up * 120, "mont", 28, WHITE, None, weight="SemiBold",
             out_at=T4 + 3.0)
    # counter: exaggeration pop when it lands
    land = clamp((lt - 1.8) / 0.5)
    sc = 1 + 0.18 * math.sin(math.pi * land) if 0 < land < 1 else 1
    if lt > 0.2:
        a = 1 - 0.6 * up
        paste_center(im, word_layer(s, "oswald", 104, NEON, None, "Bold", True), 360, 360 - up * 170, sc * (1 - 0.35 * up),
                     alpha=a * clamp((lt - 0.2) * 4))
    pop_word(im, t, T4 + 1.45, "koin", 360, 470 - up * 230, "oswald", 52, WHITE, None, out_at=T4 + 3.0)
    # coin stacks (side view), drop one by one with squash + follow-through
    gold = ease("in_out_cubic", clamp((lt - 3.2) / 0.8))
    col = tuple(int(lerp(a, b, gold)) for a, b in zip(ORANGE, GOLD))
    rim = tuple(int(lerp(a, b, gold)) for a, b in zip(ORANGE_D, (190, 140, 20)))
    d = ImageDraw.Draw(im)
    floor = 1090
    for si, sx in enumerate((200, 360, 520)):
        count = (6, 9, 7)[si]
        wob = 0.0
        for k in range(count):
            st = 0.35 + si * 0.12 + k * 0.2
            p = clamp((lt - st) / 0.35)
            if p <= 0:
                break
            target = floor - k * 26
            y = lerp(target - 1150, target, ease("in_quad", p))
            squash = 1 - 0.35 * math.exp(-((lt - st - 0.35) * 18) ** 2) if p >= 1 else 1
            wob = wobble((lt - st - 0.35) * FPS, amp=6, freq=2.4, decay=4) if p >= 1 else wob
            off = wob * (k / max(count, 1))  # higher coins sway more (follow-through)
            w = 78 / squash ** 0.5
            hh = 26 * squash
            d.ellipse([S(sx + off - w), S(y - hh / 2 + 12), S(sx + off + w), S(y + hh / 2 + 12)], fill=rim)
            d.rectangle([S(sx + off - w), S(y), S(sx + off + w), S(y + 12)], fill=rim)
            d.ellipse([S(sx + off - w), S(y - hh / 2), S(sx + off + w), S(y + hh / 2)], fill=col)
            d.ellipse([S(sx + off - w * 0.7), S(y - hh / 3), S(sx + off + w * 0.7), S(y + hh / 3)],
                      outline=rim, width=S(2))
    # shine sweep across gold stacks
    if gold > 0 and lt < 5.6:
        sp = clamp((lt - 3.6) / 0.9)
        shine = Image.new("RGBA", im.size, (0, 0, 0, 0))
        xs = lerp(-100, 820, sp)
        ImageDraw.Draw(shine).polygon([(S(xs), S(820)), (S(xs + 60), S(820)), (S(xs - 40), S(1140)),
                                       (S(xs - 100), S(1140))], fill=(255, 255, 255, 140))
        im.alpha_composite(shine.filter(ImageFilter.GaussianBlur(S(8))))
    line_words(im, t, [(T4 + 3.65, "EMAS", BLACK, YELLOW, False), (T4 + 4.85, "DIGITAL", NEON, None, True)],
               420, 92)
    pop_word(im, t, T4 + 3.1, "karena langka...", 360, 560, "mont", 28, WHITE, None, weight="SemiBold")
    return im


PRICE = [0.15, 0.35, 0.28, 0.55, 0.48, 0.82, 0.30, 0.42, 0.20, 0.60, 0.52, 0.90]


def scene5(t):
    """Harga naik turun — red-dot card, chart drawn with exaggerated shake."""
    im = grid_bg().convert("RGBA").copy()
    lt = t - T5
    p = clamp(lt / 0.45)
    ox = lerp(760, 0, overshoot(p, wobbles=1.0, decay=6))
    line_words(im, t, [(T5 + 0.05, "Hati-hati!", BLACK, YELLOW, False)], 200, 74)
    box = (50 + ox, 300, 670 + ox, 880)
    cl = card(im, box, "Harga Bitcoin", RED)
    im.alpha_composite(cl, (S(box[0] - 20), S(box[1] - 20)))
    d = ImageDraw.Draw(im)
    gx0, gx1, gy0, gy1 = box[0] + 50, box[2] - 40, 420, 820
    for k in range(5):
        y = lerp(gy0, gy1, k / 4)
        d.line([(S(gx0), S(y)), (S(gx1), S(y))], fill=(40, 44, 50), width=S(1))
    prog = ease("in_out_sine", clamp((lt - 0.35) / 2.4)) * (len(PRICE) - 1)
    pts = [(lerp(gx0, gx1, i / (len(PRICE) - 1)), lerp(gy1, gy0, v)) for i, v in enumerate(PRICE)]
    shake = 0.0
    for i in range(int(prog) + 1):
        if i + 1 >= len(pts):
            break
        f = clamp(prog - i)
        if f <= 0:
            break
        (ax, ay), (bx, by) = pts[i], pts[i + 1]
        ex, ey = lerp(ax, bx, f), lerp(ay, by, f)
        c = GREEN if by < ay else RED
        d.line([(S(ax), S(ay)), (S(ex), S(ey))], fill=c, width=S(7))
        d.ellipse([S(ax - 4), S(ay - 4), S(ax + 4), S(ay + 4)], fill=c)
        if by > ay and f < 1 and (ay - by) < -150:  # big crash -> screen shake (exaggeration)
            shake = 10 * math.sin(lt * 70)
        lead = (ex, ey, c)
    if prog > 0:
        ex, ey, c = lead
        g = Image.new("RGBA", (S(80), S(80)), (0, 0, 0, 0))
        ImageDraw.Draw(g).ellipse([S(20), S(20), S(60), S(60)], fill=c + (200,))
        paste_center(im, g.filter(ImageFilter.GaussianBlur(S(8))), ex, ey)
        d.ellipse([S(ex - 9), S(ey - 9), S(ex + 9), S(ey + 9)], fill=WHITE)
    line_words(im, t, [(T5 + 1.55, "NAIK", GREEN, None, True), (T5 + 1.9, "&", WHITE, None, False),
                       (T5 + 2.1, "TURUN", RED, None, True)], 990, 84)
    if shake:
        im = im.transform(im.size, Image.AFFINE, (1, 0, S(shake), 0, 1, S(shake * 0.4)), resample=Image.BILINEAR)
    return im


def scene6(t):
    """Outro: neon sweep + 'Bitcoin itu masa depan uang, atau cuma tren?'"""
    im = grid_bg(dark=True).convert("RGBA").copy()
    lt = t - T6
    # neon curve sweeping across (like the reference outro)
    sp = ease("out_cubic", clamp(lt / 0.9))
    neon = Image.new("RGBA", im.size, (0, 0, 0, 0))
    dn = ImageDraw.Draw(neon)
    pts = []
    for i in range(60):
        u = i / 59 * sp
        pts.append((lerp(-80, 820, u), 260 - 180 * math.sin(u * math.pi * 0.9) + 120 * u))
    if len(pts) > 1:
        dn.line([(S(x), S(y)) for x, y in pts], fill=NEON + (255,), width=S(28), joint="curve")
        pts2 = [(W - x + 40, H - y + 40) for x, y in pts]
        dn.line([(S(x), S(y)) for x, y in pts2], fill=NEON + (255,), width=S(24), joint="curve")
    g = neon.filter(ImageFilter.GaussianBlur(S(14)))
    im.alpha_composite(g)
    im.alpha_composite(neon)
    # coin pops with anticipation, keeps spinning
    pc = clamp((lt - 0.2) / 0.6)
    if pc > 0:
        sc = lerp(0.2, 1, overshoot(pc, wobbles=1.3))
        yb = 420 + 40 * (1 - anticipate(pc, back=0.25))
        draw_coin(im, 360, yb - 6 * math.sin(lt * 3), 90 * sc, spin=lt * 2.5, glow=1.0)
    line_words(im, t, [(T6 + 0.3, "Bitcoin", WHITE, None, False), (T6 + 0.68, "itu", WHITE, None, False)], 600, 48)
    line_words(im, t, [(T6 + 1.04, "MASA", NEON, None, True), (T6 + 1.3, "DEPAN", NEON, None, True),
                       (T6 + 1.62, "UANG?", NEON, None, True)], 700, 78)
    line_words(im, t, [(T6 + 1.88, "atau", WHITE, None, False), (T6 + 2.22, "cuma", WHITE, None, False)], 810, 48)
    line_words(im, t, [(T6 + 2.55, "TREN?", BLACK, YELLOW, False)], 905, 88)
    pop_word(im, t, T6 + 3.05, "Tulis jawabanmu di komentar", 360, 1050, "mont", 26, (220, 220, 220), None,
             weight="SemiBold")
    return im


SCENES = [(T1, scene1), (T2, scene2), (T3, scene3), (T4, scene4), (T5, scene5), (T6, scene6)]


def scene_at(t):
    fn = SCENES[0][1]
    for st, f in SCENES:
        if t >= st:
            fn = f
    return fn


def render(i):
    t = i / FPS
    im = scene_at(t)(t)
    # transitions: blur-zoom in for 7 frames at each scene start (except the flash after scene 1)
    for k, (st, _) in enumerate(SCENES[1:], 1):
        if st <= t < st + 0.3:
            p = ease("out_cubic", (t - st) / 0.3)
            if k == 1:  # coming out of white flash
                white = Image.new("RGBA", im.size, (255, 255, 255, 255))
                im = Image.blend(white, im, p)
            else:
                z = lerp(1.08, 1.0, p)
                im = im.resize((int(im.width * z), int(im.height * z)), Image.BILINEAR)
                l, tp = (im.width - S(W)) // 2, (im.height - S(H)) // 2
                im = im.crop((l, tp, l + S(W), tp + S(H))).filter(ImageFilter.GaussianBlur(S(10) * (1 - p)))
        if st - 0.2 <= t < st and k != 1:  # blur out of the previous scene
            p = (t - (st - 0.2)) / 0.2
            im = im.filter(ImageFilter.GaussianBlur(S(10) * ease("in_cubic", p)))
    if t > DUR - 0.35:
        im = Image.blend(im, Image.new("RGBA", im.size, (0, 0, 0, 255)), ease("in_cubic", (t - (DUR - 0.35)) / 0.35))
    return im.convert("RGB").resize((1080, 1920), Image.LANCZOS).tobytes()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--frames")
    ap.add_argument("-o", default=os.path.join(HERE, "bitcoin.mp4"))
    a = ap.parse_args()
    if a.frames:
        for f in map(int, a.frames.split(",")):
            Image.frombytes("RGB", (1080, 1920), render(f)).resize((360, 640)).save(f"/tmp/claude-0/s/679819842291/scratchpad/f{f}.png")
        return
    ff = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", "1080x1920",
                           "-r", str(FPS), "-i", "-", "-i", os.path.join(HERE, "vo.wav"),
                           "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p",
                           "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", a.o],
                          stdin=subprocess.PIPE)
    with Pool(os.cpu_count()) as pool:
        for i, b in enumerate(pool.imap(render, range(N), chunksize=4)):
            ff.stdin.write(b)
            if i % 150 == 0:
                print(i, flush=True)
    ff.stdin.close()
    ff.wait()
    print(a.o)


if __name__ == "__main__":
    main()
