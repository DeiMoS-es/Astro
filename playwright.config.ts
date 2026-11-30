import { defineConfig } from '@playwright/test';

const puerto = 4323;

export default defineConfig({
  testDir: './tests/e2e',
  testMatch: '**/*.spec.ts',
  use: {
    baseURL: `http://127.0.0.1:${puerto}`,
    browserName: 'chromium',
  },
  webServer: {
    // Mantiene la vista previa en primer plano para que Playwright gestione el proceso.
    command: `pnpm build && pnpm preview --ignore-lock --host 127.0.0.1 --port ${puerto}`,
    port: puerto,
    reuseExistingServer: false,
    timeout: 60_000,
  },
});
