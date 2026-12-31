import { defineConfig } from '@playwright/test';

// Uses the dev server, because it reads .env.development.local (the local database).
// `npm run start` would read .env and make real bookings on the live one.
export default defineConfig({
  testDir: 'tests/e2e',
  globalSetup: './tests/e2e/global-setup.ts',
  timeout: 60_000,
  expect: { timeout: 10_000 }, // the first save after a restart also compiles
  // Edge is already on every Windows PC, so no separate browser download is needed.
  use: { baseURL: 'http://localhost:3000', channel: 'msedge' },
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:3000',
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
