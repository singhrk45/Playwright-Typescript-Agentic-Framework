import { defineConfig, devices } from '@playwright/test';
import { config as loadEnv } from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// -----------------------------------------------------------------------------
// ESM-compatible __dirname
// -----------------------------------------------------------------------------
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// -----------------------------------------------------------------------------
// Load Environment Variables
// -----------------------------------------------------------------------------
loadEnv({
  path: path.resolve(__dirname, '.env'),
});

const testEnv = process.env.TEST_ENV ?? 'nonprod';

loadEnv({
  path: path.resolve(__dirname, `src/config/env/.env.${testEnv}`),
});

process.env.DEMO_API_BASE_URL = 'http://127.0.0.1:4180';

// -----------------------------------------------------------------------------
// Playwright Configuration
// -----------------------------------------------------------------------------
const authFile = path.resolve(__dirname, 'src/config/.auth/user.json');

export default defineConfig({
  testDir: './tests',

  webServer: {
    command: 'node ./scripts/demo-api-mock.mjs',
    url: 'http://127.0.0.1:4180',
    reuseExistingServer: true,
  },

  globalSetup: './src/config/clear-allure-results.ts',

  outputDir: './test-results',

  fullyParallel: true,

  forbidOnly: !!process.env.CI,

  retries: process.env.CI ? 2 : 0,

  workers: process.env.CI ? 4 : undefined,

  timeout: 30_000,

  expect: {
    timeout: 5_000,

    toHaveScreenshot: {
      maxDiffPixelRatio: 0.02,
    },
  },

  reporter: process.argv.includes('--list')
    ? [['list']]
    : [
        ['list'],
        ['html', { outputFolder: 'playwright-report', open: 'never' }],
        ['allure-playwright', { resultsDir: path.resolve(__dirname, 'allure-results') }],
        ['junit', { outputFile: 'test-results/junit-report.xml' }],
        ['json', { outputFile: 'test-results/run-results.json' }],
        ['./src/reporting/allure-html-reporter.mjs'],
      ],

  use: {
    baseURL: process.env.UI_BASE_URL,

    // trace: 'on-first-retry',

    // screenshot: 'only-on-failure',

    // video: 'retain-on-failure',

    trace: 'off',

    screenshot: 'off',

    video: 'off',

    actionTimeout: 10_000,

    navigationTimeout: 15_000,

    ignoreHTTPSErrors: true,

    extraHTTPHeaders: {
      Accept: 'application/json',
    },
  },

  projects: [
    // -------------------------------------------------------------------------
    // Authentication Setup
    // -------------------------------------------------------------------------
    {
      name: 'setup',
      testDir: './tests/setup',
      testMatch: /.*\.setup\.ts/,
    },

    // -------------------------------------------------------------------------
    // API
    // -------------------------------------------------------------------------
    {
      name: 'api',
      testDir: './tests/api',
      use: {
        baseURL: process.env.API_BASE_URL,
        ignoreHTTPSErrors: true,
      },
    },

    // -------------------------------------------------------------------------
    // Desktop Browsers
    // -------------------------------------------------------------------------
    {
      name: 'ui-chrome',
      dependencies: ['setup'],
      testDir: './tests/ui',
      use: {
        ...devices['Desktop Chrome'],
        channel: 'chrome',
        ignoreHTTPSErrors: true,
        storageState: authFile,
      },
    },

    {
      name: 'ui-firefox',
      dependencies: ['setup'],
      testDir: './tests/ui',
      use: {
        ...devices['Desktop Firefox'],
        ignoreHTTPSErrors: true,
        storageState: authFile,
      },
    },

    {
      name: 'ui-webkit',
      dependencies: ['setup'],
      testDir: './tests/ui',
      use: {
        ...devices['Desktop Safari'],
        ignoreHTTPSErrors: true,
        storageState: authFile,
      },
    },

    // -------------------------------------------------------------------------
    // Mobile
    // -------------------------------------------------------------------------
    {
      name: 'mobile-chrome',
      dependencies: ['setup'],
      testDir: './tests/ui',
      use: {
        ...devices['Pixel 7'],
        ignoreHTTPSErrors: true,
        storageState: authFile,
      },
    },

    {
      name: 'mobile-safari',
      dependencies: ['setup'],
      testDir: './tests/ui',
      use: {
        ...devices['iPhone 14'],
        ignoreHTTPSErrors: true,
        storageState: authFile,
      },
    },

    // -------------------------------------------------------------------------
    // End-to-End
    // -------------------------------------------------------------------------
    {
      name: 'e2e-chrome',
      dependencies: ['setup'],
      testDir: './tests/e2e',
      use: {
        ...devices['Desktop Chrome'],
        channel: 'chrome',
        ignoreHTTPSErrors: true,
        storageState: authFile,
      },
    },
  ],
});
