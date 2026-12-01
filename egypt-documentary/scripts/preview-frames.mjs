// Render selected frames to PNG for quick visual QA.
// usage: node scripts/preview-frames.mjs out/frames 120 300 450 ...
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';

const [outDir, ...frames] = process.argv.slice(2);
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const composition = await selectComposition({serveUrl, id: 'MisteriPiramida'});
for (const f of frames.map(Number)) {
	await renderStill({serveUrl, composition, frame: f, output: path.join(outDir, `f${String(f).padStart(5, '0')}.jpg`), imageFormat: 'jpeg', jpegQuality: 80, scale: 0.5});
	process.stdout.write(`${f} `);
}
console.log('done');
