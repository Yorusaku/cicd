import { defineConfig, devices } from '@playwright/test'

// 与 Vite 的 base 保持一致：本地是 /，CI 里是 /<repo>/
const appBase = process.env.APP_BASE ?? '/'
const appUrl = `http://localhost:4173${appBase}`

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: appUrl,
    trace: 'on-first-retry'
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  // 跑在真实构建产物上，不是 dev server
  webServer: {
    command: 'pnpm --filter @demo/web preview --port 4173',
    url: appUrl,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000
  }
})
