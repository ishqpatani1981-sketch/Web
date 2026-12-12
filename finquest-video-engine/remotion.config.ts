import {Config} from '@remotion/cli/config';

// Use the pre-installed headless shell when present (cloud sandbox); Remotion
// downloads its own copy elsewhere.
import fs from 'node:fs';
const shell = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
if (fs.existsSync(shell)) Config.setBrowserExecutable(shell);
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(95);
Config.setConcurrency(4);
