"""Render a 9:16 practice demo of the animation principles (PIL + ffmpeg).

    python3 demo_principles.py -o demo.mp4

Scenes (30 fps, 720x1280):
  1. Bad vs Good: linear slide vs bounce with arcs, squash & stretch, ghost trail
  2. Kinetic title: words pop in with anticipation + overshoot, keyword highlight
  3. Follow through + secondary action: block slides in, top keeps wobbling,
     "head" lags behind the "body"
"""
import argparse
import math
import os
import subprocess
import sys

from PIL import Image, ImageDraw, ImageFilter, ImageFont

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from motion import (anticipate, arc, bounce_height, clamp, ease, ghost_trail,  # noqa: E402
                    lerp, overshoot, progress, spring, squash_stretch, stagger, wobble)

W, H, FPS, SS = 720, 1280, 30, 2  # SS = supersampling for smooth edges
BG = (11, 38, 34)
GRID = (28, 70, 62)
NEON = (200, 240, 60)
YELLOW = (255, 230, 0)
RED = (230, 60, 60)
GREEN = (80, 220, 110)
WHITE = (240, 240, 240)


def font(size, bold=True):
    for p in ["/usr/share/fonts/truetype/montserrat/Montserrat-Bold.ttf",
              os.path.expanduser("~/.fonts/Montserrat-Bold.ttf"),
              "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold
              else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"]:
        if os.path.exists(p):
            return ImageFont.truetype(p, size * SS)
    return ImageFont.load_default()


def background():
    im = Image.new("RGB", (W * SS, H * SS), BG)
    d = ImageDraw.Draw(im)
    step = 48 * SS
    for x in range(0, W * SS, step):
        d.line([(x, 0), (x, H * SS)], fill=GRID, width=SS)
    for y in range(0, H * SS, step):
        d.line([(0, y), (W * SS, y)], fill=GRID, width=SS)
    cx, cy = W * SS // 2, H * SS
    for r in (500, 800):  # cutting-mat arcs like the reference video
        d.arc([cx - r * SS, cy - r * SS, cx + r * SS, cy + r * SS], 180, 360, fill=GRID, width=SS)
    return im


BASE = None


def s(v):
    return v * SS


def ellipse(d, cx, cy, rx, ry, fill):
    d.ellipse([s(cx - rx), s(cy - ry), s(cx + rx), s(cy + ry)], fill=fill)


def label(d, x, y, text, dot):
    f = font(20)
    d.rounded_rectangle([s(x), s(y), s(x + 260), s(y + 40)], radius=s(12), fill=(20, 20, 24))
    ellipse(d, x + 22, y + 20, 7, 7, dot)
    d.text((s(x + 40), s(y + 8)), text, font=f, fill=WHITE)


# ------------------------------------------------------------------ scene 1
def scene_bad_good(f, n):
    im = BASE.copy()
    d = ImageDraw.Draw(im)
    t = f / n
    # BAD: linear, no arc, no squash, constant speed
    label(d, 40, 120, "Bad Animation", RED)
    d.line([s(40), s(470), s(680), s(470)], fill=WHITE, width=s(3))
    bx = lerp(80, 640, (t * 2) % 1)
    ellipse(d, bx, 440, 30, 30, WHITE)

    # GOOD: bounce on arcs, ease, squash & stretch, ghost trail (#1 #3 #4 #6)
    label(d, 40, 620, "Smooth Animation", GREEN)
    floor = 1080
    d.line([s(40), s(floor), s(680), s(floor)], fill=WHITE, width=s(3))

    def pos(fr):
        u = clamp(fr / n)
        h, imp = bounce_height(u, 300, bounces=3)
        return lerp(80, 640, ease("out_quad", u)), floor - 30 - h, imp

    for (gx, gy, _), a in ghost_trail(pos, f, count=4, gap=2):
        c = tuple(int(lerp(BG[i], WHITE[i], a * 0.5)) for i in range(3))
        ellipse(d, gx, gy, 30, 30, c)
    x, y, imp = pos(f)
    _, y_prev, _ = pos(f - 1)
    vy = y - y_prev
    along, across = squash_stretch(vy, 25, impact=imp, max_stretch=0.25, max_squash=0.35)
    ry, rx = 30 * along, 30 * across
    ellipse(d, x, min(y, floor - ry), rx, ry, NEON)
    return im


# ------------------------------------------------------------------ scene 2
def scene_title(f, n):
    im = BASE.copy()
    d = ImageDraw.Draw(im)
    words = [("Animasi", WHITE, None), ("jadi", WHITE, None),
             ("SMOOTH", (10, 10, 10), YELLOW), ("pakai", WHITE, None),
             ("13", NEON, None), ("prinsip", NEON, None)]
    fbig = font(58)
    lines = [words[:2], words[2:3], words[3:]]
    i = 0
    for li, line in enumerate(lines):
        widths = [d.textlength(w + " ", font=fbig) / SS for w, _, _ in line]
        x = (W - sum(widths)) / 2
        y0 = 460 + li * 110
        for (w, col, box), ww in zip(line, widths):
            start = stagger(i, step=6, start=6)
            p = progress(f, start, 14)
            if p > 0:
                # anticipation: dip down a bit first, then pop up with overshoot
                yy = y0 + 40 * (1 - anticipate(p, back=0.2, split=0.25))
                sc = lerp(0.6, 1.0, overshoot(p, wobbles=1.2, decay=5))
                alpha = clamp(p * 3)
                layer = Image.new("RGBA", im.size, (0, 0, 0, 0))
                ld = ImageDraw.Draw(layer)
                tw = d.textlength(w, font=fbig) / SS
                if box:
                    bp = ease("out_expo", progress(f, start + 6, 10))
                    ld.rectangle([s(x - 8), s(yy - 4), s(x - 8 + (tw + 16) * bp), s(yy + 80)], fill=box)
                ld.text((s(x), s(yy)), w, font=fbig, fill=col + (int(255 * alpha),))
                if sc != 1:
                    cx, cy = s(x + tw / 2), s(yy + 40)
                    layer = layer.resize((int(layer.width * sc), int(layer.height * sc)))
                    canvas = Image.new("RGBA", im.size, (0, 0, 0, 0))
                    canvas.paste(layer, (int(cx - cx * sc), int(cy - cy * sc)))
                    layer = canvas
                if col == NEON:  # glow like "The Difference"
                    glow = layer.filter(ImageFilter.GaussianBlur(s(10)))
                    im.paste(glow, (0, 0), glow)
                im.paste(layer, (0, 0), layer)
            x += ww
            i += 1
    return im


# ------------------------------------------------------------------ scene 3
def scene_follow(f, n):
    im = BASE.copy()
    d = ImageDraw.Draw(im)
    floor = 900
    d.line([s(40), s(floor), s(680), s(floor)], fill=WHITE, width=s(3))
    d.text((s(40), s(160)), "Follow Through", font=font(40), fill=WHITE)
    d.text((s(40), s(215)), "+ Secondary Action", font=font(28, False), fill=NEON)
    # main block slides in with spring (stops at frame ~25)
    stop = 25
    x = spring(f, FPS, damping=26, stiffness=170, from_=-150, to=300)
    lean = wobble(f - stop, amp=0.35, freq=2.2, decay=3.2) if f > stop else \
        -0.25 * clamp(f / stop)  # drag while moving, wobble after stop
    bw, bh, segs = 70, 260, 60
    for k in range(segs):  # bend the block: top lags more than bottom
        h = k / segs
        off = lean * bh * h * h
        y1 = floor - bh * (k + 1) / segs
        d.rectangle([s(x + off), s(y1), s(x + off + bw), s(y1 + bh / segs + 1)], fill=WHITE)
    # secondary: character with head lagging body by 3 frames
    bx = spring(f - 8, FPS, damping=14, stiffness=140, from_=760, to=520)
    hx = spring(f - 11, FPS, damping=10, stiffness=140, from_=760, to=520)
    ellipse(d, bx, floor - 45, 45, 45, NEON)
    ellipse(d, hx, floor - 120, 28, 28, NEON)
    return im


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("-o", "--out", default="demo_principles.mp4")
    a = ap.parse_args()
    global BASE
    BASE = background()
    scenes = [(scene_bad_good, 120), (scene_title, 90), (scene_follow, 90)]
    ff = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24",
                           "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-c:v", "libx264",
                           "-pix_fmt", "yuv420p", "-crf", "18", a.out], stdin=subprocess.PIPE)
    prev = None
    for si, (fn, n) in enumerate(scenes):
        for f in range(n):
            frame = fn(f, n).resize((W, H), Image.LANCZOS)
            # transition: blur-in from previous scene over 8 frames (like the reference)
            if prev is not None and f < 8:
                k = ease("out_cubic", f / 8)
                frame = Image.blend(prev.filter(ImageFilter.GaussianBlur(12 * k)),
                                    frame.filter(ImageFilter.GaussianBlur(12 * (1 - k))), k)
            ff.stdin.write(frame.tobytes())
            last = frame
        prev = last
    ff.stdin.close()
    ff.wait()
    print(a.out)


if __name__ == "__main__":
    main()
