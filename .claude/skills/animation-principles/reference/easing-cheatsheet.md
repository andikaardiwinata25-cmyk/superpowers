# Easing & spring — padanan antar-tool

| Kegunaan | motion.py | CSS cubic-bezier | Remotion | ffmpeg expr (t=0..1 → p) |
|----------|-----------|------------------|----------|--------------------------|
| Masuk layar / muncul | `out_cubic` | `(0.33, 1, 0.68, 1)` | `Easing.out(Easing.cubic)` | `1-pow(1-t,3)` |
| Masuk cepat, berhenti halus | `out_expo` | `(0.16, 1, 0.3, 1)` | `Easing.out(Easing.exp)` | `1-pow(2,-10*t)` |
| Keluar layar | `in_cubic` | `(0.32, 0, 0.67, 0)` | `Easing.in(Easing.cubic)` | `pow(t,3)` |
| Pindah A→B | `in_out_cubic` | `(0.65, 0, 0.35, 1)` | `Easing.inOut(Easing.cubic)` | `if(lt(t,0.5),4*t^3,1-pow(-2*t+2,3)/2)` |
| Pop dengan overshoot | `out_back` | `(0.34, 1.56, 0.64, 1)` | `Easing.out(Easing.back(1.7))` | — |
| Anticipation + overshoot | `in_out_back` | `(0.68, -0.6, 0.32, 1.6)` | `Easing.inOut(Easing.back(1.7))` | — |
| Pantulan | `out_bounce` | — | `Easing.bounce` | — |
| Follow-through organik | `spring(f, fps, damping=12, stiffness=120)` | — | `spring({frame, fps, config:{damping:12, stiffness:120}})` | — |

Spring preset:
- Snappy UI: damping 20, stiffness 200 (hampir tanpa overshoot)
- Pop teks/judul: damping 12, stiffness 150 (sedikit overshoot)
- Bouncy/cartoon: damping 8, stiffness 120 (goyang jelas)
- Berat/lambat: damping 15, stiffness 60, mass 2
