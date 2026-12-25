// Uses existing Chromium and WebKit mobile projects; not physical devices.
import '../experiments/environment-rendering/tests/mobile-suite.js';

import {registerExportTests} from '../experiments/environment-rendering/tests/export-suite.js';
registerExportTests();

import {registerNavigationTests} from '../experiments/environment-rendering/tests/navigation-suite.js';
registerNavigationTests();
