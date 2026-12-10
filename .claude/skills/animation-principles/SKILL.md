---
name: animation-principles
description: Use EVERY time the user asks to make, edit, fix, polish or review an animation or motion graphic (text animation, logo reveal, transitions, kinetic typography, bouncing objects, UI motion, Remotion/ffmpeg/Python-rendered motion, "animasinya kaku", "bikin lebih smooth"). Applies the 13 animation principles learned from the user's reference video ("13 principles every motion designer should understand") plus that video's editing style, with ready-made easing/physics helpers in tools/motion.py.
---

# Animation Principles (13 prinsip) — dipraktikkan di setiap edit animasi

Dipelajari dari video referensi user (IG reel, 9:16, 75 dtk):
*"Ever wondered why some animations feel so smooth and professional while
others just look like objects moving on a screen? The difference is
animation principles."* Rincian per detik ada di `reference/video-breakdown.md`.

User berbahasa Indonesia dan bukan programmer: jawab dalam Bahasa Indonesia
sederhana, kerjakan langsung, kirim file jadi. Kalau videonya untuk Rehlata,
pakai juga skill `rehlata-video` (gaya subtitle, warna, VO).

## Aturan inti

Animasi yang "cuma objek pindah di layar" = gerak linear, durasi sama rata,
tanpa persiapan, tanpa sisa gerak. Setiap kali mengedit animasi, **wajib**
lewati checklist di bawah dan sebutkan ke user prinsip mana yang diterapkan
(1 baris per prinsip, singkat).

## 13 prinsip → aturan praktis (angka default @30 fps)

| # | Prinsip | Artinya | Cara menerapkan (default) |
|---|---------|---------|---------------------------|
| 1 | **Timing & Spacing** | Atur lama gerak & perubahan kecepatannya | Gerak kecil/UI 6–9 frame (0.2–0.3 s), gerak objek 12–18 f, masuk-judul 15–24 f. Jarak antar-frame rapat di ujung, renggang di tengah. Objek berat = lebih lambat. |
| 2 | **Anticipation** | Siapkan penonton sebelum gerak utama | Sebelum lompat/melesat: mundur/jongkok kecil 10–20% dari jarak gerak, 4–8 frame, lalu gerak utama (`motion.anticipate`). |
| 3 | **Ease In & Ease Out** | Percepat & perlambat secara alami | Jangan pernah `linear` untuk posisi/skala. Masuk layar → ease-out (`out_cubic`/`out_expo`); keluar layar → ease-in; pindah A→B di layar → ease-in-out. |
| 4 | **Squash & Stretch** | Kelenturan & benturan lewat perubahan bentuk | Volume tetap: `sx = 1/sy`. Saat jatuh cepat stretch 1.15–1.3 di arah gerak; saat menyentuh lantai squash 0.7–0.8, 2–4 frame (`motion.squash_stretch`). |
| 5 | **Follow Through** | Bagian sekunder tetap bergerak setelah objek utama berhenti | Setelah berhenti: overshoot + osilasi teredam (`motion.spring`/`motion.overshoot`, damping 10–14). Contoh video: balok berhenti, puncaknya masih bergoyang. |
| 6 | **Arcs** | Lintasan melengkung terasa lebih alami | Gerak diagonal/lempar pakai lintasan parabola/bezier (`motion.arc`), bukan garis lurus. |
| 7 | **Staging** | Arahkan perhatian ke yang penting | Satu fokus per momen: perbesar objek utama, sisanya diredupkan/blur/abu (video: 1 titik besar hitam, lainnya abu-abu kecil). Background blur saat ada teks penting. |
| 8 | **Straight Ahead & Pose to Pose** | Gerak terus-menerus vs. pose kunci dulu | Default pose-to-pose: tentukan keyframe (pose) dulu, isi dengan easing. Straight-ahead untuk efek organik (partikel, api, goyang acak) — pakai noise/fisika per frame. |
| 9 | **Secondary Action** | Gerak pendukung kecil agar lengkap | Tambahkan 1 gerak kecil pendukung: kepala telat sedikit dari badan (delay 2–4 f), bayangan mengecil, partikel/debu saat mendarat, teks kecil ikut goyang. Jangan mengalahkan aksi utama. |
| 10 | **Slow In & Slow Out** | Transformasi (rotasi/skala/warna) mulai & selesai perlahan | Rotasi, skala, opacity, warna juga di-ease — bukan hanya posisi. |
| 11 | **Exaggeration** | Gerak penting dibuat lebih terlihat | Lebihkan 20–50% dari "realistis" untuk momen kunci (skala pop 1.0→1.15→1.0, lompatan lebih tinggi, squash lebih dalam). Hanya di momen kunci. |
| 12 | **Solid Form** | Geometri, perspektif & ruang konsisten | Objek 3D/kartu/kotak tetap proporsional saat berputar; titik hilang & bayangan konsisten; jangan ada elemen "melar" tanpa sengaja. Ukuran objek di jarak yang sama tetap sama. |
| 13 | **Appeal** | Animasi menarik & memuaskan | Komposisi rapi/simetris, warna aksen 1 (video: merah tua; outro: hijau neon), akhir gerak "settle" yang enak dilihat, tidak ada jitter. |

## Checklist setiap kali diminta edit animasi

1. **Pahami** aksi utama & pesan tiap shot (apa yang harus dilihat penonton?).
2. **Pose to pose**: tulis keyframe (waktu, posisi, skala, rotasi, opacity).
3. **Timing**: cek durasi tiap gerak vs. tabel di atas; variasikan (jangan semua sama).
4. **Easing**: ganti semua linear → kurva yang tepat (#3, #10).
5. **Anticipation** sebelum gerak besar, **follow-through/overshoot** setelahnya.
6. **Arcs** untuk lintasan non-horizontal/vertikal.
7. **Squash & stretch** untuk benda lentur/benturan (bukan untuk teks kaku/logo, kecuali gaya cartoon).
8. **Secondary action** 1 buah, kecil, telat beberapa frame.
9. **Staging**: satu fokus; redupkan/blur sisanya; teks di area aman.
10. **Exaggeration** hanya di 1–2 momen kunci.
11. **Solid form & appeal**: cek proporsi, konsistensi, akhir gerak yang settle.
12. **Render & lihat**: ambil frame dengan ffmpeg (`fps=6,tile`) dan *lihat sendiri*
    sebelum kirim; cek gerak tidak patah/jitter. Kirim dengan SendUserFile.
13. Laporkan singkat: prinsip yang dipakai + apa yang berubah.

## Gaya editing dari video referensi (pakai bila user minta "gaya seperti video itu")

- **Kinetic typography kata-per-kata**: tiap kata muncul dengan pop/slide kecil +
  blur-in; kata kunci diberi kotak highlight kuning (#FFE600) teks hitam, atau
  hijau-neon (#C8F03C) dengan glow. Font condensed tebal (mis. Bebas/Oswald-like)
  untuk judul, sans biasa untuk caption kecil.
- **Transisi**: (a) white flash/glow-burst yang meledak dari objek ke shot berikut;
  (b) blur + fade (zoom blur) antar-scene; (c) whip/slide horizontal dengan motion
  blur; (d) kartu/window "terbang" masuk dengan overshoot.
- **Background**: grid gelap hijau-teal dengan garis busur/derajat (gaya
  cutting-mat/blueprint) + vignette; atau langit biru + pohon (foto) blur.
- **Frame/device mockup**: konten di dalam kartu bulat gelap dengan label kecil
  ("Smooth Animation" titik hijau vs "Bad Animation" titik merah) dan
  speech-bubble biru "Smooth & Professional 🔥" yang pop-in.
- **Demo per prinsip**: jendela retro ala OS lama (title bar biru, menu kecil),
  judul "(n) Animation Principle" + nama prinsip, demo bentuk hitam sederhana
  (bola, kotak, roda) di atas garis lantai; **onion-skin/ghost trail** abu-abu
  dan **lintasan putus-putus** untuk memperlihatkan spacing & arc.
- **Window transition**: window lama blur-out sambil window baru masuk dari
  bawah dengan ease-out + sedikit overshoot.
- **Outro**: kartu ungu-neon bertumpuk (stagger), garis neon hijau melengkung
  menyapu layar, teks "Put this **Principles** into Motion!" muncul kata per kata.
- **Ritme**: satu prinsip ±4–5 dtk, sinkron dengan narasi; ganti visual pada
  setiap kalimat baru.

## Alat bantu

`tools/motion.py` (Python murni, tanpa dependensi) berisi easing & helper
prinsip: `ease(name, t)`, `interp(frame, keyframes)`, `anticipate`, `overshoot`,
`spring`, `squash_stretch`, `arc`, `stagger`, `ghost_trail`. Rumus sama
dipakai di Remotion (`spring({damping, stiffness, mass})`, `Easing.out(Easing.cubic)`)
atau CSS (`cubic-bezier`) — lihat tabel padanan di `reference/easing-cheatsheet.md`.

`tools/demo_principles.py` me-render video demo 9:16 (PIL + ffmpeg) yang
memperlihatkan bad vs good animation; dipakai sebagai contoh cara pakai helper:

```bash
python3 .claude/skills/animation-principles/tools/demo_principles.py -o demo.mp4
```
