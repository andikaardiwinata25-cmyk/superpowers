# Misteri Piramida Mesir — Rehlata Tour

Vox-inspired vertical documentary explainer (Instagram Reels / TikTok), built with
**Remotion + React + TypeScript**.

| | |
|---|---|
| Resolution | 1080 × 1920 (9:16) |
| Frame rate | 30 fps |
| Duration | follows the voice-over (+0.8 s lead-in, +3.2 s end card) |
| Language | Bahasa Indonesia |
| Export | MP4, H.264 |

---

## ⚠️ Status of the voice-over

The Arabella recording has **not** been added yet. The Google Drive audio link
provided (`…/1p3Mycz_2VNaAONphtgQrZsb5Ug7IIUdS`) returns *not found*, and no
Arabella / pyramid narration exists in the parent folder, the `sfx` folder, or the
ElevenLabs flows connected to this account.

Until the file is added, the project runs on an **estimated** timing
(`src/config/voiceover.json` → `"source": "estimated"`) and renders **without a
voice** — no placeholder or regenerated voice is used.

### Adding the real recording (2 commands)

```bash
# 1. put the original ElevenLabs file here (mp3/wav/m4a all fine)
cp ~/Downloads/<arabella-file>.mp3 public/audio/arabella-voiceover.mp3

# 2. re-time the whole video to the real narration
bash ../rehlata/setup.sh        # once per container: faster-whisper + model
npm run sync
```

`npm run sync` transcribes the recording with word timestamps (faster-whisper),
aligns it to the canonical script (`src/config/script.json`) and rewrites
`src/config/voiceover.json` with `"source": "arabella"`. Because **every scene
boundary, animation trigger and subtitle is derived from that file**, the whole
video re-syncs automatically: scenes cut ~0.35 s before their first word,
numbers land on the spoken number, subtitles follow the real pacing and pauses,
and the voice-over track is switched on. The audio itself is used untouched.

> If Arabella deviates from the script (an extra or missing word), edit
> `src/config/script.json` to match what she says and run `npm run sync` again.

---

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
│   │   ├── arabella-voiceover.mp3      ← ADD (original ElevenLabs Arabella)
│   │   ├── background-music.mp3        ElevenLabs Music, instrumental, 90 s
│   │   └── sfx/                        whoosh, impact, riser, pop, map-scan,
│   │                                   counter, stone-rumble, shimmer
│   ├── assets/
│   │   ├── pyramid/     giza-drone.mp4 (+ two freeze frames), giza-dusk, giza-satellite
│   │   ├── historical/  papyrus, hieroglyph pattern, scholar photo, inscribed stone
│   │   ├── maps/        antique Nile map, parchment texture
│   │   └── infographic/ blueprint, two cutaways, three construction illustrations
│   ├── brand/           rehlata-logo.png ← ADD (optional, see Branding)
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

No Rehlata logo file was found in Drive, so the end card uses a typographic
wordmark (pyramid mark + REHLATA / TOUR). To use the official logo, add
`public/brand/rehlata-logo.png` (transparent PNG) and set
`ASSETS.brand.hasLogo = true` in `src/config/assets.ts`.

## Audio

- Voice-over: original Arabella file, gain `AUDIO.voiceover` (1.0), never processed.
- Music: instrumental bed generated with ElevenLabs Music for this video;
  `bed` 0.30 between lines, automatically **ducked to 0.11 under narration**
  (attack 0.25 s / release 0.6 s, computed from the word timings), 1.2 s fade-in,
  2.5 s fade-out, looped if the voice-over runs longer than 90 s.
- SFX: the account's own ElevenLabs sound effects + Drive `sfx` folder, master 0.55.

## QA checklist (before publishing)

- [ ] `npm run sync` reports a high match count (e.g. 170/177 words).
- [ ] Studio scrub: each number lands on the spoken number, scene cuts sit in pauses.
- [ ] Subtitles: no line over two rows, none overlapping titles.
- [ ] Mix: voice clearly on top on phone speakers; music audible only in pauses.
- [ ] End card holds ~3 s after "Rehlata Tour".
- [ ] Render: `npm run render`, then check the MP4 on a phone.
