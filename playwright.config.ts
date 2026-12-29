import { defineConfig, devices } from '@playwright/test';

const e2ePort = process.env.E2E_PORT ?? '3000';
const externalURL = process.env.PLAYWRIGHT_TEST_BASE_URL;
const baseURL = externalURL || `http://localhost:${e2ePort}`;

export default defineConfig({
  testDir: './e2e',

  testMatch: '**/*.spec.ts',

  fullyParallel: true,

  forbidOnly: !!process.env.CI,

  retries: process.env.CI ? 2 : 0,

  workers: process.env.CI ? 1 : undefined,

  reporter: 'html',

  webServer: process.env.CI && !externalURL ? {
    command: 'npm run start',
    env: { PORT: e2ePort },
    url: baseURL,
    timeout: 120_000,
    reuseExistingServer: false,
  } : undefined,

  use: {
    baseURL,
    locale: 'ko-KR',

    trace: 'on-first-retry',
  },


  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
