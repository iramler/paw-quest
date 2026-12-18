import { defineConfig } from '@playwright/test';
import { common, desktopProjects } from './browser-tests/projects.js';

export default defineConfig({
  ...common,
  testDir: './browser-tests',
  testMatch: /production\.spec\.js/,
  projects: desktopProjects,
  use: { ...common.use, baseURL: 'https://iramler.github.io/paw-quest/' },
  outputDir: 'test-results/production',
});
