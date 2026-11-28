import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  timeout: 60_000,
  retries: 0,
  reporter: [['list']],
  use: { baseURL: 'http://localhost:3100', ...devices['Desktop Chrome'] },
  webServer: {
    // Fake key: the tests mock /api/study so no real AI calls are made
    command: 'GEMINI_API_KEY=test-key npx next start -p 3100',
    url: 'http://localhost:3100',
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
