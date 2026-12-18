import { defineConfig } from '@playwright/test';
import { common, desktopProjects, mobileProjects } from './browser-tests/projects.js';

export default defineConfig({
  ...common,
  testDir: './browser-tests',
  projects: [
    ...desktopProjects.map(project => ({ ...project, testMatch: /desktop\.spec\.js/ })),
    ...mobileProjects.map(project => ({ ...project, testMatch: /mobile\.spec\.js/ })),
  ],
  use: { ...common.use, baseURL: 'http://127.0.0.1:8080' },
  webServer: {
    command: 'npm run dev',
    url: 'http://127.0.0.1:8080/chapter1/',
    reuseExistingServer: false,
    timeout: 30_000,
  },
});
