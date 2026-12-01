#!/usr/bin/env python3
"""
Build src/config/voiceover.json: word-level timings for the canonical narration.

  python3 scripts/sync_voiceover.py              # use public/audio/arabella-voiceover.(mp3|wav|m4a) if present
  python3 scripts/sync_voiceover.py --estimate   # force an estimated timing (no audio needed)

With the real Arabella recording, faster-whisper transcribes it with word
timestamps and the transcript is aligned to the canonical script
(src/config/script.json), so subtitles keep the exact script spelling
(e.g. "4.500", "146,6") while using the timing of the actual voice.

Every scene boundary, animation cue and subtitle in the Remotion project is
derived from this file, so re-running this script re-syncs the whole video.
"""
import difflib
import json
import os
import re
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SCRIPT = os.path.join(ROOT, "src", "config", "script.json")
OUT = os.path.join(ROOT, "src", "config", "voiceover.json")
AUDIO_DIR = os.path.join(ROOT, "public", "audio")
MODEL = os.environ.get("WHISPER_MODEL", "/opt/rehlata/whisper-small")

# ---------------------------------------------------------------- tokenising

def tokenize():
    data = json.load(open(SCRIPT, encoding="utf-8"))
    words = []
    for scene in data["scenes"]:
        for si, sentence in enumerate(scene["sentences"]):
            key = False
            toks = sentence.split()
            for ti, tok in enumerate(toks):
                starts = tok.startswith("*")
                if starts:
                    key = True
                is_key = key
                if "*" in tok[1:]:
                    key = False
                text = tok.replace("*", "")
                words.append({
                    "text": text,
                    "key": is_key,
                    "scene": scene["id"],
                    "sentence": si,
                    "clauseEnd": bool(re.search(r"[,;:]$", text)),
                    "sentEnd": ti == len(toks) - 1,
                })
    return data, words


def norm(t):
    t = t.lower()
    t = re.sub(r"(?<=\d)[.,](?=\d)", "", t)  # 4.500 -> 4500, 146,6 -> 1466
    return re.sub(r"[^\w]", "", t)

# --------------------------------------------------------- spoken-length model

SATUAN = ["", "satu", "dua", "tiga", "empat", "lima", "enam", "tujuh", "delapan", "sembilan",
          "sepuluh", "sebelas"]


def terbilang(n):
    n = int(n)
    if n < 12:
        return SATUAN[n]
    if n < 20:
        return terbilang(n - 10) + " belas"
    if n < 100:
        return terbilang(n // 10) + " puluh " + terbilang(n % 10)
    if n < 200:
        return "seratus " + terbilang(n - 100)
    if n < 1000:
        return terbilang(n // 100) + " ratus " + terbilang(n % 100)
    if n < 2000:
        return "seribu " + terbilang(n - 1000)
    if n < 1000000:
        return terbilang(n // 1000) + " ribu " + terbilang(n % 1000)
    return terbilang(n // 1000000) + " juta " + terbilang(n % 1000000)


def spoken(text):
    t = text.lower()
    m = re.fullmatch(r"(\d+)\.(\d{3})\W*", t)
    if m:
        return terbilang(int(m.group(1) + m.group(2)))
    m = re.fullmatch(r"(\d+),(\d+)\W*", t)
    if m:
        return terbilang(m.group(1)) + " koma " + " ".join(terbilang(d) or "nol" for d in m.group(2))
    m = re.fullmatch(r"(\d+)\W*", t)
    if m:
        return terbilang(m.group(1))
    return t


def syllables(text):
    return max(1, len(re.findall(r"[aiueo]+", spoken(text))))

# ------------------------------------------------------------------ estimate

SYL = 0.150         # seconds per syllable (calm documentary read)
PAUSE_CLAUSE = 0.18
PAUSE_SENT = 0.45
PAUSE_SCENE = 0.70


def estimate(words):
    t = 0.0
    for i, w in enumerate(words):
        d = syllables(w["text"]) * SYL + 0.04
        w["start"], w["end"] = round(t, 3), round(t + d, 3)
        t += d
        nxt = words[i + 1] if i + 1 < len(words) else None
        if nxt and nxt["scene"] != w["scene"]:
            t += PAUSE_SCENE
        elif w["sentEnd"]:
            t += PAUSE_SENT
        elif w["clauseEnd"]:
            t += PAUSE_CLAUSE
        else:
            t += 0.02
    return words, round(words[-1]["end"] + 0.4, 3)

# --------------------------------------------------------------- real audio

def find_audio():
    for ext in ("mp3", "wav", "m4a", "aac", "flac"):
        p = os.path.join(AUDIO_DIR, f"arabella-voiceover.{ext}")
        if os.path.exists(p):
            return p
    return None


def duration_of(path):
    out = subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                                   "-of", "csv=p=0", path])
    return float(out.strip())


def load_pcm(path):
    """Decode with ffmpeg to 16 kHz mono float32 (avoids PyAV version issues)."""
    import numpy as np
    raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", "16000",
                                   "-f", "f32le", "-"])
    return np.frombuffer(raw, dtype=np.float32)


def transcribe(path):
    from faster_whisper import WhisperModel
    model = WhisperModel(MODEL, device="cpu", compute_type="int8")
    # No initial_prompt and no conditioning on previous text: both made whisper
    # hallucinate whole sentences on this calm narration.
    segments, _ = model.transcribe(load_pcm(path), language="id", word_timestamps=True, vad_filter=True,
                                   condition_on_previous_text=False, beam_size=5)
    out = []
    for seg in segments:
        for w in seg.words:
            out.append({"text": w.word.strip(), "start": float(w.start), "end": float(w.end)})
    return out


def align(words, heard):
    a = [norm(w["text"]) for w in words]
    b = [norm(h["text"]) for h in heard]
    sm = difflib.SequenceMatcher(None, a, b, autojunk=False)
    for w in words:
        w["start"] = w["end"] = None
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag == "equal":
            for k in range(i2 - i1):
                words[i1 + k]["start"] = heard[j1 + k]["start"]
                words[i1 + k]["end"] = heard[j1 + k]["end"]
        elif tag == "replace":
            spread(words[i1:i2], heard[j1]["start"], heard[j2 - 1]["end"])
    # fill words whisper skipped entirely, between their timed neighbours
    i = 0
    while i < len(words):
        if words[i]["start"] is None:
            j = i
            while j < len(words) and words[j]["start"] is None:
                j += 1
            t0 = words[i - 1]["end"] if i > 0 else 0.0
            t1 = words[j]["start"] if j < len(words) else t0 + 0.4 * (j - i)
            spread(words[i:j], t0, max(t1, t0 + 0.05))
            i = j
        else:
            i += 1
    matched = sum(1 for tag, i1, i2, *_ in sm.get_opcodes() if tag == "equal" for _ in range(i2 - i1))
    return words, matched


def spread(chunk, t0, t1):
    total = sum(syllables(w["text"]) for w in chunk) or 1
    t = t0
    for w in chunk:
        d = (t1 - t0) * syllables(w["text"]) / total
        w["start"], w["end"] = round(t, 3), round(t + d, 3)
        t += d

# --------------------------------------------------------------------- main

def main():
    data, words = tokenize()
    audio = None if "--estimate" in sys.argv else find_audio()
    if audio:
        print(f"Transcribing {os.path.relpath(audio, ROOT)} …")
        heard = transcribe(audio)
        print("Heard:", " ".join(h["text"] for h in heard))
        words, matched = align(words, heard)
        dur = duration_of(audio)
        source = "arabella"
        print(f"Aligned {matched}/{len(words)} script words exactly; rest interpolated.")
        rel = os.path.relpath(audio, os.path.join(ROOT, "public"))
    else:
        words, dur = estimate(words)
        source = "estimated"
        rel = None
        print("No Arabella recording found: wrote an ESTIMATED timing (video renders without voice).")
    for w in words:
        w["start"], w["end"] = round(w["start"], 3), round(w["end"], 3)
    json.dump({"source": source, "file": rel, "durationSec": round(dur, 3), "words": words},
              open(OUT, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(f"Wrote {os.path.relpath(OUT, ROOT)} — {len(words)} words, {dur:.2f}s, source={source}")
    for sc in data["scenes"]:
        ws = [w for w in words if w["scene"] == sc["id"]]
        print(f"  {sc['id']} {sc['title']:<16} {ws[0]['start']:6.2f}s → {ws[-1]['end']:6.2f}s")


if __name__ == "__main__":
    main()
