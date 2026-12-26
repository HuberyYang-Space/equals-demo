import { existsSync } from 'node:fs'
import process from 'node:process'
import { defineConfig } from '@playwright/test'

const port = 4178
const baseURL = `http://127.0.0.1:${port}`
const localChrome = !process.env.CI && process.platform === 'darwin' && existsSync('/Applications/Google Chrome.app')

export default defineConfig({
  testDir: './tests/e2e',
  use: {
    baseURL,
    channel: process.env.PW_CHANNEL || (localChrome ? 'chrome' : undefined),
    viewport: { width: 1440, height: 960 },
    trace: 'retain-on-failure',
  },
  webServer: {
    command: `pnpm preview --host 127.0.0.1 --port ${port} --strictPort`,
    url: baseURL,
  },
})
