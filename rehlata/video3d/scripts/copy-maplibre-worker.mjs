// Serve MapLibre's worker locally so map renders do not depend on a CDN.
import {cpSync, mkdirSync, readdirSync} from 'node:fs';

const from = new URL('../node_modules/maplibre-gl/dist/', import.meta.url);
const to = new URL('../public/maplibre/', import.meta.url);
mkdirSync(to, {recursive: true});
for (const file of readdirSync(from)) {
  if (/^maplibre-gl-(worker|shared)\.mjs$/.test(file)) {
    cpSync(new URL(file, from), new URL(file, to));
  }
}
