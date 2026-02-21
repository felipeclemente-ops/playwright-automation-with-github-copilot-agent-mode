import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  forbidOnly: false,
  retries: 1, // Retry flaky tests once
  workers: 1, // Sequential execution for reliability monitoring
  reporter: 'html',
  timeout: 60000, // Increase global test timeout to 60s
  expect: {
    timeout: 10000, // Increase expect timeout to 10s
  },
  use: {
    baseURL: 'https://www.saucedemo.com/',
    trace: 'on-first-retry', // Capture traces only on retry (evidence of flakes)
    screenshot: 'only-on-failure', // Capture screenshots on failures
    navigationTimeout: 30000, // Increase navigation timeout
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],

  webServer: undefined, // No local server needed - testing external URL
});
