import type {VideoEntry} from '../engine/VideoShell';
import {v01} from './v01';
import {v02} from './v02';
import {v03} from './v03';
import {v04} from './v04';
import {v05} from './v05';
import {v06} from './v06';
import {v07} from './v07';
import {v08} from './v08';
import {v09} from './v09';
import {v10} from './v10';

/** Every video the engine knows about. Add new ones here (see docs/PRODUCTION.md). */
export const VIDEOS: Record<string, VideoEntry> = {v01, v02, v03, v04, v05, v06, v07, v08, v09, v10};
