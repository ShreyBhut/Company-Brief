import { existsSync } from 'node:fs'
import { chromium, defineConfig, devices } from '@playwright/test'

const hasBundledChromium = existsSync(chromium.executablePath())

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:4173',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        launchOptions:
          process.env.CI || hasBundledChromium ? {} : { channel: 'msedge' },
      },
    },
  ],
  webServer: {
    command:
      'npm run build && npm run preview -- --port 4173 --host 127.0.0.1 --strictPort',
    url: 'http://127.0.0.1:4173',
    reuseExistingServer: !process.env.CI,
  },
})
