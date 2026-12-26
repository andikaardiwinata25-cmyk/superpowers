"""Generate one MP3 per script line plus word timings (Dokter Brando-style voice).

Usage: python3 rehlata/tts.py naskah.txt OUT_DIR [rate] [pitch]
Writes OUT_DIR/00.mp3, 01.mp3, ... and OUT_DIR/words.json.
"""
import asyncio
import json
import os
import sys

import certifi

# The cloud container's proxy re-signs TLS; trust its CA bundle when present.
CA = "/root/.ccr/ca-bundle.crt"
if os.path.exists(CA):
    certifi.where = lambda: CA

import edge_tts  # noqa: E402

src, out = sys.argv[1:3]
rate = sys.argv[3] if len(sys.argv) > 3 else "+5%"
pitch = sys.argv[4] if len(sys.argv) > 4 else "+8Hz"
os.makedirs(out, exist_ok=True)
lines = [l.strip() for l in open(src) if l.strip()]


async def attempt(i, text):
    c = edge_tts.Communicate(
        text, "id-ID-ArdiNeural", rate=rate, pitch=pitch, boundary="WordBoundary"
    )
    words, audio = [], b""
    async for m in c.stream():
        if m["type"] == "audio":
            audio += m["data"]
        elif m["type"] == "WordBoundary":
            start = m["offset"] / 1e7
            words.append([m["text"], start, start + m["duration"] / 1e7])
    with open(f"{out}/{i:02d}.mp3", "wb") as f:
        f.write(audio)
    return {"text": text, "words": words}


async def one(i, text):
    for tries in range(4):
        try:
            return await attempt(i, text)
        except edge_tts.exceptions.EdgeTTSException:
            if tries == 3:
                raise
            await asyncio.sleep(1 + tries)


async def main():
    # One at a time: the service drops parallel connections.
    result = [await one(i, t) for i, t in enumerate(lines)]
    with open(f"{out}/words.json", "w") as f:
        json.dump(result, f, ensure_ascii=False)
    for i, r in enumerate(result):
        print(i, round(r["words"][-1][2], 2), r["text"])


asyncio.run(main())
