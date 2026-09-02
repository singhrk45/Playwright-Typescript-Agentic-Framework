import { test as setup } from '@fixtures/base.fixture';
import { config } from '@config/env';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

/**
 * -----------------------------------------------------------------------------
 * ESM-compatible __dirname
 * -----------------------------------------------------------------------------
 */
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * GLOBAL AUTH SETUP — runs once before the projects that depend on it
 * (see playwright.config.ts: `dependencies: ['setup']`), not once per test.
 *
 * WHY THIS PATTERN, ALONGSIDE THE PER-TEST `authenticatedPage` FIXTURE
 * (src/fixtures/auth.fixture.ts) — THEY SOLVE DIFFERENT PROBLEMS:
 *   - This file: log in ONCE, reuse the same session across an entire test
 *     project. Cheapest option when most tests can safely share one session.
 *   - authenticatedPage fixture: fresh, isolated session PER TEST. Needed
 *     when tests mutate account-level state and would interfere with each
 *     other if they shared a session (e.g. changing account settings).
 * Use this for the common case; use the fixture when isolation matters.
 *
 * Either way: authentication happens via the API, never by clicking through
 * a login form — faster and not dependent on the login UI being stable.
 */
const authFile = path.resolve(__dirname, '../../src/config/.auth/user.json');

setup('authenticate via API and persist storage state', async ({ apiContext }) => {
  const authDir = path.dirname(authFile);
  fs.mkdirSync(authDir, { recursive: true });

  const response = await apiContext.post('/login', {
    data: {
      email: config.AUTH_USERNAME,
      password: config.AUTH_PASSWORD,
    },
  });

  if (!response.ok()) {
    const errorBody = await response.text();
    throw new Error(
      `Auth setup failed: login API returned ${response.status()} - ${errorBody || 'unknown error'}`,
    );
  }

  await apiContext.storageState({
    path: authFile,
  });
});
