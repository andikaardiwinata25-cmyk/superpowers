# Langit dan tekstur CC0 dari Poly Haven untuk adegan bandara 3D
D=public/v1/h; mkdir -p $D; cd $D; P=https://dl.polyhaven.org/file/ph-assets
for h in qwantani_dusk_2_puresky belfast_sunset_puresky qwantani_sunrise_puresky kloppenheim_06_puresky qwantani_night_puresky; do [ -s $h.hdr ] || curl -sfo $h.hdr $P/HDRIs/hdr/2k/${h}_2k.hdr & done
for t in concrete_floor_worn_001 asphalt_02 marble_01 aerial_beach_01; do for m in diff nor_gl rough; do [ -s ${t}_$m.jpg ] || curl -sfo ${t}_$m.jpg $P/Textures/jpg/2k/$t/${t}_${m}_2k.jpg & done; done; wait; ls -la
