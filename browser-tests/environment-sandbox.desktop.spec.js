// Sandbox-specific test implementation lives with the local-only experiment.
// Existing Playwright projects run it in each desktop browser; no workflow changes.
import '../experiments/environment-rendering/tests/browser-suite.js';
import '../experiments/environment-rendering/tests/performance-suite.js';
import '../experiments/environment-rendering/tests/traversal-suite.js';

import {registerExportTests} from '../experiments/environment-rendering/tests/export-suite.js';
registerExportTests();

import {registerNavigationTests} from '../experiments/environment-rendering/tests/navigation-suite.js';
registerNavigationTests();
