// node stills.mjs <bundle> <outdir> <comp> t1,t2,... : beberapa frame sekaligus dengan satu browser
import {createRequire} from 'node:module';
const require = createRequire(process.cwd() + '/');
const {openBrowser, selectComposition, renderStill} = require('@remotion/renderer');
const [b, out, id, ts] = process.argv.slice(2);
const o = {browserExecutable: '/opt/pw-browsers/chromium', chromeMode: 'chrome-for-testing', chromiumOptions: {gl: 'swangle'}};
const br = await openBrowser('chrome', o);
const composition = await selectComposition({serveUrl: b, id, puppeteerInstance: br, ...o});
const q = ts.split(',');
await Promise.all([0, 1, 2].map(async () => {
  while (q.length) {const t = q.shift(); const frame = Math.min(composition.durationInFrames - 1, Math.round(t * 30));
    try {await renderStill({serveUrl: b, composition, frame, output: `${out}/${id}_${String(frame).padStart(5, '0')}.jpeg`, imageFormat: 'jpeg', scale: 0.4, timeoutInMilliseconds: 100000, puppeteerInstance: br, ...o});} catch (e) {console.log(t, e.message.slice(0, 300));}}
}));
await br.close({silent: true});
