import { test, expect } from '@fixtures/base.fixture';
import { UserBuilder } from '@data/builders/UserBuilder';
import { LoginPage } from '@ui/pages/LoginPage';

/**
 * Demonstrates the API+UI synergy pattern from the proposal:
 *   1. Create data via API (fast, no UI clicks)
 *   2. Verify related information in the UI
 * Replace with a real Singtel flow once specs are provided
 * (e.g. create an order via API, verify it renders in the dashboard).
 * Run: npm run test:e2e
 */
test.describe('User creation E2E @e2e', () => {
  test('creates a user via API, then confirms login page is reachable', async ({ page, userApiClient }) => {
    // Step 1 — API-first data setup
    const payload = new UserBuilder().build();
    const created = await userApiClient.createUser(payload);
    expect(created.transactionToken).toBeTruthy();
    expect(created.body.userId).toBe(payload.email);

    // Step 2 — UI verification
    const loginPage = new LoginPage(page);
    await loginPage.open();
    await loginPage.verifyLoginPage();
  });
});
