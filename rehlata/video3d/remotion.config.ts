import {existsSync} from 'node:fs';
import {Config} from '@remotion/cli/config';

// WebGL is required for Three.js. The cloud container has no GPU, so use software rendering.
Config.setChromiumOpenGlRenderer('swangle');
Config.setVideoImageFormat('jpeg');
Config.setOverwriteOutput(true);

// Remotion's own browser download may be blocked; prefer the preinstalled one.
const chromium = '/opt/pw-browsers/chromium';
if (existsSync(chromium)) {
  Config.setBrowserExecutable(chromium);
  Config.setChromeMode('chrome-for-testing');
}
