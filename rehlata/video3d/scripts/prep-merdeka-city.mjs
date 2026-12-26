// Turns OpenStreetMap vector tiles (OpenFreeMap) around Monas into compact city data.
// Usage: node scripts/prep-merdeka-city.mjs   ->  public/merdeka/city.bin + city.json
// Units: metres, x = east, z = south, origin = Monas.
import {VectorTile} from '@mapbox/vector-tile';
import {PbfReader as Pbf} from 'pbf';
import {execFileSync} from 'node:child_process';
import {writeFileSync} from 'node:fs';
import {ShapeUtils, Vector2} from 'three';
import {buildSync} from 'esbuild';

// Sample the camera path so buildings the camera would fly through can be left out.
buildSync({entryPoints: ['src/merdeka/timeline.ts'], bundle: true, format: 'esm', outfile: 'node_modules/.cache/timeline.mjs', logLevel: 'error'});
const {cameraAt, DURATION, SHOTS_SIGHT} = await import('../node_modules/.cache/timeline.mjs');
const camPts = [];
for (let t = 0; t < DURATION; t += 1 / 15) {
  const c = cameraAt(t);
  camPts.push([c.p.x, c.p.z, c.p.y, 5]);
  // keep the line of sight to low subjects open
  if (SHOTS_SIGHT.includes(c.shot)) for (let k = 0.1; k < 0.95; k += 0.05) { const q = c.p.clone().lerp(c.l, k); camPts.push([q.x, q.z, q.y, 1]); }
}
const segD = (px, pz, [ax, az], [bx, bz]) => { const dx = bx - ax, dz = bz - az; const k = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(px - ax - dx * k, pz - az - dz * k); };
const inside = (px, pz, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i][1] > pz !== r[j][1] > pz && px < ((r[j][0] - r[i][0]) * (pz - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
const blocks = (r, h) => {
  const xs = r.map((p) => p[0]), zs = r.map((p) => p[1]);
  const [x0, x1, z0, z1] = [Math.min(...xs) - 6, Math.max(...xs) + 6, Math.min(...zs) - 6, Math.max(...zs) + 6];
  return camPts.some(([x, z, y, m]) => x > x0 && x < x1 && z > z0 && z < z1 && h > y - m * 0.6 && (inside(x, z, r) || r.some((p, i) => i && segD(x, z, r[i - 1], p) < m)));
};
let dropped = 0;

const lon0 = 106.82715, lat0 = -6.17539, z = 14, n = 2 ** z;
const mlon = 111320 * Math.cos((lat0 * Math.PI) / 180);
const fx = (l) => ((l + 180) / 360) * n;
const fy = (l) => ((1 - Math.asinh(Math.tan((l * Math.PI) / 180)) / Math.PI) / 2) * n;
const curl = (u) => execFileSync('curl', ['-sf', '--compressed', u], {maxBuffer: 1e8});
const url = JSON.parse(curl('https://tiles.openfreemap.org/planet')).tiles[0];
const X = Math.floor(fx(lon0)), Y = Math.floor(fy(lat0));
const xy = ([lo, la]) => [(lo - lon0) * mlon, -(la - lat0) * 111320];

const pos = [], nor = [], uvs = [], seeds = [], idx = [], edges = [];
const roads = [], areas = [], named = {};
// Footprints replaced by hand-built landmarks: [x, z, radius, minHeight]
const heroes = [[0, 0, 60, 0], [417, -624, 60, 15], [-326, -583, 26, 0], [-612, 84, 40, 0], [390, 141, 70, 0]];
let count = 0;
let s = 7;
const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);

const addBuilding = (rings, h, base, cut) => {
  const ring = rings[0];
  const seed = rnd();
  const b0 = pos.length / 3;
  let u = 0;
  for (const r of rings) {
    for (let i = 0; i < r.length - 1; i++) {
      const [ax, az] = r[i], [bx, bz] = r[i + 1];
      const L = Math.hypot(bx - ax, bz - az);
      if (L < 0.3) continue;
      const nx = -(bz - az) / L, nz = (bx - ax) / L;
      const k = pos.length / 3;
      pos.push(ax, base, az, bx, base, bz, bx, h, bz, ax, h, az);
      for (let q = 0; q < 4; q++) { nor.push(nx, 0, nz); seeds.push(seed); }
      uvs.push(u, base, u + L, base, u + L, h, u, h);
      idx.push(k, k + 1, k + 2, k, k + 2, k + 3);
      u += L;
      if (!(cut(r[i]) && cut(r[i + 1]))) {
        edges.push(ax, h, az, bx, h, bz);
        // vertical edge only at real corners
        const p = r[(i - 1 + r.length - 1) % (r.length - 1)];
        const c = ((ax - p[0]) * (bx - ax) + (az - p[1]) * (bz - az)) / (Math.hypot(ax - p[0], az - p[1]) * L || 1);
        if (c < 0.9 && h - base > 5) edges.push(ax, base, az, ax, h, az);
        if (h > 45 && L > 8) for (let y = base + 16; y < h - 5; y += 16) edges.push(ax, y, az, bx, y, bz);
      }
    }
  }
  const contour = ring.slice(0, -1).map((p) => new Vector2(...p));
  const holes = rings.slice(1).map((r) => r.slice(0, -1).map((p) => new Vector2(...p)));
  const all = [contour, ...holes].flat();
  const k = pos.length / 3;
  for (const v of all) { pos.push(v.x, h, v.y); nor.push(0, 1, 0); uvs.push(0, h); seeds.push(seed); }
  for (const t of ShapeUtils.triangulateShape(contour, holes)) idx.push(k + t[0], k + t[1], k + t[2]);
  count++;
  return b0;
};

for (let x = X - 1; x <= X + 1; x++) for (let y = Y - 1; y <= Y + 1; y++) {
  const tile = new VectorTile(new Pbf(curl(url.replace('{z}', z).replace('{x}', x).replace('{y}', y))));
  const each = (name, fn) => {
    const L = tile.layers[name];
    for (let i = 0; L && i < L.length; i++) fn(L.feature(i));
  };
  const cut = ([mx, mz]) => {
    const tx = (fx(mx / mlon + lon0) - x), ty = (fy(-mz / 111320 + lat0) - y);
    return tx < 0.0002 || tx > 0.9998 || ty < 0.0002 || ty > 0.9998;
  };
  each('building', (f) => {
    const g = f.toGeoJSON(x, y, z).geometry;
    const polys = g.type === 'Polygon' ? [g.coordinates] : g.coordinates;
    for (const poly of polys) {
      const rings = poly.map((r) => r.map(xy));
      const r = rings[0];
      const cx = r.reduce((a, p) => a + p[0], 0) / r.length, cz = r.reduce((a, p) => a + p[1], 0) / r.length;
      let area = 0;
      for (let i = 0; i < r.length - 1; i++) area += r[i][0] * r[i + 1][1] - r[i + 1][0] * r[i][1];
      area = Math.abs(area) / 2;
      let h = f.properties.render_height ?? 5;
      const base = f.properties.render_min_height ?? 0;
      const d = Math.hypot(cx, cz);
      if (heroes.some(([hx, hz, hr, mh]) => Math.hypot(cx - hx, cz - hz) < hr && h > mh)) continue;
      if (d > 3200 || (d > 750 && area < 150 && h < 20) || (d > 1700 && h < 22 && area < 900) || (d > 2300 && h < 40) || area < 50) continue;
      // Tiles use 5 m when the height is unknown; estimate from footprint size.
      if (h === 5 && d > 480) h = Math.min(38, 5 + rnd() * Math.sqrt(area) * 0.55);
      if (blocks(r, h)) { dropped++; if (h > 25) console.log('camera path hits tall building', cx | 0, cz | 0, h | 0); continue; }
      addBuilding(rings, h, base, cut);
    }
  });
  each('transportation', (f) => {
    const c = f.properties.class;
    if (!/^(motorway|trunk|primary|secondary|tertiary|minor|path|rail)$/.test(c)) return;
    const g = f.toGeoJSON(x, y, z).geometry;
    const lines = g.type === 'LineString' ? [g.coordinates] : g.type === 'MultiLineString' ? g.coordinates : [];
    for (const l of lines) {
      const p = l.map(xy);
      if (Math.min(...p.map((q) => Math.hypot(...q))) > 2300) continue;
      if ((c === 'path' || c === 'minor') && Math.min(...p.map((q) => Math.hypot(...q))) > 1000) continue;
      roads.push({c, o: f.properties.oneway ?? 0, b: f.properties.brunnel ?? '', p: p.map((q) => q.map((v) => Math.round(v * 10) / 10))});
    }
  });
  each('transportation_name', (f) => {
    const nm = f.properties.name ?? '';
    if (!/^Jalan Medan Merdeka|Jalan Taman Wijaya|Jalan Veteran$|Jalan Perwira|Silang/.test(nm)) return;
    const g = f.toGeoJSON(x, y, z).geometry;
    for (const l of g.type === 'LineString' ? [g.coordinates] : g.coordinates) (named[nm] ??= []).push(l.map(xy).map((q) => q.map(Math.round)));
  });
  for (const layer of ['landcover', 'landuse', 'water']) each(layer, (f) => {
    const c = layer === 'water' ? 'water' : f.properties.class;
    if (!/^(grass|wood|park|water|pitch)$/.test(c)) return;
    const g = f.toGeoJSON(x, y, z).geometry;
    for (const poly of g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : []) {
      const r = poly.map((q) => q.map(xy).map((v) => v.map((w) => Math.round(w * 10) / 10)));
      if (Math.min(...r[0].map((q) => Math.hypot(...q))) < 1700) areas.push({c, r});
    }
  });
}
const parts = {
  position: new Float32Array(pos), normal: new Int8Array(nor.map((v) => Math.round(v * 127))),
  uv: new Float32Array(uvs), seed: new Float32Array(seeds), index: new Uint32Array(idx), edges: new Float32Array(edges),
};
const meta = {}; const bufs = []; let off = 0;
for (const [k, a] of Object.entries(parts)) {
  const b = Buffer.from(a.buffer); const pad = (4 - (b.length % 4)) % 4;
  meta[k] = [off, a.length]; bufs.push(b, Buffer.alloc(pad)); off += b.length + pad;
}
writeFileSync('public/merdeka/city.bin', Buffer.concat(bufs));
writeFileSync('public/merdeka/city.json', JSON.stringify({meta, roads, areas}));
console.log({count, dropped, tris: idx.length / 3, edges: edges.length / 6, mb: off / 1e6, roads: roads.length, areas: areas.length});
if (process.argv[2] === '-v') for (const k in named) console.log(k, JSON.stringify(named[k]).slice(0, 420));
