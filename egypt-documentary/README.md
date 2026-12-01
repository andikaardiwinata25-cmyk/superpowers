# Misteri Piramida Mesir — Rehlata Tour

Vox-inspired vertical documentary explainer (Instagram Reels / TikTok), built with
**Remotion + React + TypeScript**.

| | |
|---|---|
| Resolution | 1080 × 1920 (9:16) |
| Frame rate | 30 fps |
| Duration | opening 6.25 s + voice-over 99.8 s + 3.2 s end card ≈ 110 s |
| Language | Bahasa Indonesia |
| Export | MP4, H.264 |

---

## Voice-over

`public/audio/arabella-voiceover.mp3` was generated in ElevenLabs with the voice
**Arabella – Mysterious and Emotive** (`Z3R5wn05IrDiVCyEkUrK`, model
`eleven_multilingual_v2`, 99.8 s). Numbers were written out in words in the TTS
text ("empat ribu lima ratus") so they are pronounced correctly; subtitles still
show the numerals from `src/config/script.json`.

`src/config/voiceover.json` holds the word timings measured from that recording
(`"source": "arabella"`, 165/177 words matched exactly, the rest interpolated).

### Replacing the voice-over

```bash
cp <new-file>.mp3 public/audio/arabella-voiceover.mp3
bash ../rehlata/setup.sh        # once per container: faster-whisper + model
npm run sync                    # re-times every scene, cue and subtitle
```

`npm run sync` transcribes the recording with word timestamps (faster-whisper),
aligns it to the canonical script and rewrites `voiceover.json`. Because **every
scene boundary, animation trigger and subtitle is derived from that file**, the
whole video re-syncs automatically. If the narration deviates from the script,
edit `src/config/script.json` to match and run `npm run sync` again.

## Opening

`public/assets/intro/opening.mp4` (6.25 s of sepia archive images, supplied by
the client) plays first. Its soundtrack (`public/audio/opening-sound.mp3`,
23.9 s) keeps running after the picture ends, ducked under the narration, and
cross-fades into the music bed (`AUDIO.opening` in `src/config/audio.ts`).

## Quick start

```bash
npm install
npm run studio          # preview in Remotion Studio
npm run render          # → out/misteri-piramida-mesir.mp4
```

Render options used by `npm run render`:
`--codec=h264 --crf=16 --audio-bitrate=320k` (high quality H.264, yuv420p).
For a smaller upload file use `--crf=20`.

---

## Project structure

```
egypt-documentary/
├── public/
│   ├── audio/
│   │   ├── arabella-voiceover.mp3      ElevenLabs Arabella narration
│   │   ├── opening-sound.mp3           soundtrack of the opening clip
│   │   ├── background-music.mp3        ElevenLabs Music, instrumental, 90 s
│   │   └── sfx/                        whoosh, impact, riser, pop, map-scan,
│   │                                   counter, stone-rumble, shimmer
│   ├── assets/
│   │   ├── intro/       opening.mp4 (client opening clip)
│   │   ├── pyramid/     giza-drone.mp4 (+ two freeze frames), giza-dusk, giza-satellite
│   │   ├── historical/  papyrus, hieroglyph pattern, scholar photo, inscribed stone
│   │   ├── maps/        antique Nile map, parchment texture
│   │   └── infographic/ blueprint, two cutaways, three construction illustrations
│   ├── brand/           rehlata-logo.png (official logo, transparent)
│   └── fonts/           Archivo + Inter (SIL OFL), self-hosted for offline renders
├── scripts/
│   ├── sync_voiceover.py   audio → word timings (or estimate without audio)
│   └── preview-frames.mjs  render chosen frames to JPG for QA
├── src/
│   ├── components/   AnimatedTitle, MapAnimation, Timeline, DataCounter,
│   │                 MeasurementLine, Subtitle, ImageParallax, SceneTransition,
│   │                 BrandOutro, Editorial (Grain, ChapterTag, Tag, Callout,
│   │                 Footnote, Sfx), anim (easing helpers)
│   ├── scenes/       Scene01 … Scene07
│   ├── config/       script.json · voiceover.json · timing.ts · theme.ts ·
│   │                 assets.ts · audio.ts
│   ├── Documentary.tsx   assembles scenes, transitions, subtitles, audio mix
│   ├── Root.tsx
│   └── index.ts
└── package.json
```

## Centralised configuration

| File | What it controls |
|---|---|
| `src/config/script.json` | Narration text per scene. `*asterisks*` = yellow keywords in subtitles. |
| `src/config/voiceover.json` | Generated word timings (do not edit by hand, run `npm run sync`). |
| `src/config/timing.ts` | Lead-in, end-card hold, scene cut lead, `cues()` helper (cue frame = when a phrase is spoken). |
| `src/config/theme.ts` | Colours, fonts, type scale, safe areas, subtitle position. |
| `src/config/assets.ts` | Every image / video / audio path, logo switch. |
| `src/config/audio.ts` | Voice, music bed, ducking under voice, fades, per-SFX volume. |
| `src/components/Subtitle.tsx` | `SUBTITLE_THEME` (white/black per scene), words per phrase. |

Scenes reference narration directly, e.g. `const c = cues('s04'); c('146,6')`
returns the frame where Arabella says "146,6", so animations stay synced when
the timing changes.

## Visual identity

- Palette: off-white `#F3F0E8`, black `#111111`, yellow `#FFD52A`,
  charcoal `#242424`, grey `#858585`.
- Type: **Archivo** Black/ExtraBold for uppercase headlines and numbers,
  **Inter** for labels and subtitles.
- Editorial devices: highlighter sweeps, chapter tags, leader-line callouts,
  measurement lines, timelines, a d3-geo orthographic map, animated film grain.
- Safe areas: content stays between y = 130 and y = 1620; subtitles start at
  y = 1395, centred, max ~24 characters per line.

## Scene map (narrative → visuals)

| # | Narration | Visuals |
|---|---|---|
| 01 | "Bayangkan, 4.500 tahun…" | Black → rolling **4.500 TAHUN LALU** → dark aerial over the mastaba fields → "TANPA CRANE / ALAT BERAT / TEKNOLOGI MODERN" with crossed boxes, riser into the reveal |
| 02 | "…Piramida Agung Giza…" | Full-colour aerial reveal, **THE GREAT PYRAMID OF GIZA**, flash freeze-frame, outline of Khufu's pyramid + Khafre label, coordinates |
| 03 | "…2560 sebelum Masehi… Firaun Khufu" | Globe → Africa → Egypt (yellow) → Nile → Giza marker; **c. 2560 BCE** + timeline; Khufu panel with cartouche |
| 04 | "146,6 meter… 45 lantai… 2,3 juta blok" | True-proportion elevation (base 230 m, 51.8°), measurement line + counter **146.6 METERS**, 45-floor tower (labelled *ilustrasi*), blocks assembling course by course, **2.3 MILLION STONE BLOCKS** |
| 05 | "…tertinggi di dunia… 3.800 tahun" | Dark page, timeline 2560 BCE → ±1311 CE (Lincoln Cathedral) filling in yellow, oversized **3,800 YEARS** |
| 06 | "Bagaimana… para peneliti…" | Limestone close-up, giant **?**, sledge (*hipotesis*) vs. Wadi al-Jarf papyri (*bukti arkeologis*), precision (*fakta*), three ramp schematics each labelled *hipotesis*, research photo |
| 07 | "…Jelajahi… bersama Rehlata Tour" | Hazy wide aerial of Giza zooming out, **MESIR. PERADABAN YANG MELAMPAUI ZAMANNYA.**, Rehlata Tour end card + **EXPLORE EGYPT WITH REHLATA TOUR** |

## Historical accuracy notes

- Dates/figures used: c. 2560 BCE; Khufu (4th Dynasty, Old Kingdom; "Cheops" in
  Greek); original height ≈146.6 m (≈138.5 m today); base ≈230 m; slope ≈51.8°;
  ≈2.3 million blocks (estimate); tallest structure for ≈3,800 years until
  Lincoln Cathedral's spire (c. 1311 CE).
- The 45-floor comparison is tagged **ILUSTRASI**.
- Construction methods are tagged **HIPOTESIS**; physical evidence (Wadi al-Jarf
  papyri, the Khufu-era logbook of limestone transport from Tura) is tagged
  **BUKTI ARKEOLOGIS**; measured facts are tagged **FAKTA**.
- **Footage check:** in the supplied drone clip, 0–3 s shows Khufu's pyramid
  (front, truncated apex) with Khafre behind; 17–29 s shows **Khafre's** pyramid
  (casing stones still at the apex). Only the 0–3 s shot is labelled as the Great
  Pyramid; the Khafre shots are used only as unlabelled Giza atmosphere.
- Map: Natural Earth 1:110m via `world-atlas`; the Nile course is simplified.
- Drive images not used (off-topic for this story): sphinx etching sheet,
  sarcophagus, Vitruvian Man.

## Branding

`public/brand/rehlata-logo.png` is the official Rehlata Tour logo (white surround
removed, transparent). It swings in in 3D on the end card above the CTA
**EXPLORE EGYPT WITH REHLATA TOUR**.

## Motion style

- Type: global `TYPE_SCALE` (0.68) in `src/config/theme.ts`, tight leading and
  negative tracking.
- 3D: headline words flip up around their baseline, numbers rise in on the X axis,
  every scene enters with a short 3D dolly, stills drift with a subtle 3D tilt,
  the map plane tilts back over Egypt, the technical drawing orbits, the timeline
  rises from a 3D floor, callouts swing in, the logo spins in.
- Landscape illustrations use `ImageParallax fit="fit"`: the whole image is shown
  as a floating 3D card over a blurred copy of itself, so nothing is cropped.

## Audio

- Voice-over: original Arabella file, gain `AUDIO.voiceover` (1.0), never processed.
- Music: instrumental bed generated with ElevenLabs Music for this video;
  `bed` 0.30 between lines, automatically **ducked to 0.11 under narration**
  (attack 0.25 s / release 0.6 s, computed from the word timings), 1.2 s fade-in,
  2.5 s fade-out, looped if the voice-over runs longer than 90 s.
- SFX: the account's own ElevenLabs sound effects + Drive `sfx` folder, master 0.55.

## QA checklist (before publishing)

- [x] `npm run sync`: 165/177 words matched exactly.
- [ ] Studio scrub: each number lands on the spoken number, scene cuts sit in pauses.
- [ ] Subtitles: no line over two rows, none overlapping titles.
- [ ] Mix: voice clearly on top on phone speakers; music audible only in pauses.
- [ ] End card holds ~3 s after "Rehlata Tour".
- [ ] Render: `npm run render`, then check the MP4 on a phone.
