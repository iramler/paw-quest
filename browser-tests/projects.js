import { devices } from '@playwright/test';

const desktop = { viewport: { width: 1180, height: 720 }, reducedMotion: 'reduce' };
export const desktopProjects = [
  { name: 'chromium', use: { ...devices['Desktop Chrome'], ...desktop, ...(process.env.PAW_CHROMIUM_EXECUTABLE ? { launchOptions: { executablePath: process.env.PAW_CHROMIUM_EXECUTABLE } } : {}) } },
  { name: 'firefox', use: { ...devices['Desktop Firefox'], ...desktop } },
  { name: 'webkit', use: { ...devices['Desktop Safari'], ...desktop } },
];
export const mobileProjects = [
  { name: 'chromium-mobile', use: { ...devices['Pixel 7'], viewport: { width: 915, height: 412 }, reducedMotion: 'reduce', ...(process.env.PAW_CHROMIUM_EXECUTABLE ? { launchOptions: { executablePath: process.env.PAW_CHROMIUM_EXECUTABLE } } : {}) } },
  { name: 'webkit-mobile', use: { ...devices['iPhone 13'], viewport: { width: 844, height: 390 }, reducedMotion: 'reduce' } },
];
export const common = {
  timeout: 90_000,
  expect: { timeout: 15_000 },
  workers: process.env.CI ? 1 : 2,
  retries: 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: { trace: 'retain-on-failure', screenshot: 'only-on-failure' },
};
