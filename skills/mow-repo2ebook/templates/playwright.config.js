import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  timeout: 30000,
  use: {
    baseURL: 'http://127.0.0.1:4193',
    // 如在无 Chrome 的 CI 环境运行，可移除 channel 改用 Playwright 自带 Chromium
    channel: 'chrome',
    headless: true,
  },
  webServer: {
    command: 'npx vite preview --host 127.0.0.1 --port 4193',
    url: 'http://127.0.0.1:4193',
    reuseExistingServer: !process.env.CI,
    timeout: 30000,
  },
});
