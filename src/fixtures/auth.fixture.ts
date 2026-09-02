import { test as base, expect } from './base.fixture';
import { config } from '@config/env';
import type { Page } from '@playwright/test';

interface AuthFixtures {
  /** Bearer token obtained via API — never via a UI login form. */
  authToken: string;
  /** A `page` that already carries the auth token as a cookie/header. */
  authenticatedPage: Page;
}

/**
 * API-first auth: log in through the API layer (fast, reliable), then
 * inject the resulting session into the browser context. UI tests that
 * need to be logged in should use `authenticatedPage`, not click through
 * a login form — that's what the dedicated login-flow test is for.
 */
export const test = base.extend<AuthFixtures>({
  authToken: async ({ apiContext }, use) => {
    const response = await apiContext.post('/login', {
      data: { email: config.AUTH_USERNAME, password: config.AUTH_PASSWORD },
    });

    if (!response.ok()) {
      throw new Error(`Auth API login failed with status ${response.status()}`);
    }

    const body = (await response.json()) as { token: string };
    await use(body.token);
  },

  authenticatedPage: async ({ page, authToken }, use) => {
    await page.context().addCookies([
      {
        name: 'auth_token',
        value: authToken,
        url: config.UI_BASE_URL,
      },
    ]);
    await use(page);
  },
});

export { expect };
