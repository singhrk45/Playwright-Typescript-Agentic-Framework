import { test } from '../../src/fixtures/base.fixture';
import { expect } from '@playwright/test';

import { LoginPage } from '../../src/ui/pages/LoginPage';
import { UserBuilder } from '../../src/data/builders/UserBuilder';

test.describe('Password Reset E2E', () => {
  test('Verify user can reset password successfully', async ({ page, userApiClient }) => {
    test.setTimeout(120000);

    // -------------------------------------------------------
    // Create User
    // -------------------------------------------------------

    const userId = `test${Date.now()}@yopmail.com`;

    const payload = new UserBuilder().withUserId(userId).withEmail(userId).withUid(userId).build();

    const response = await userApiClient.createUser(payload);

    expect(response.metadata.code).toBe(200);

    // -------------------------------------------------------
    // UI
    // -------------------------------------------------------

    const loginPage = new LoginPage(page);

    await loginPage.open();

    await loginPage.clickHaveTroubleLoggingIn();

    await loginPage.enterForgotPasswordEmail(userId);

    await loginPage.clickGetOtp();

    await loginPage.enterOtp('000000');

    await loginPage.resetPassword('Password@123');

    await loginPage.verifyPasswordResetSuccessful();

    await loginPage.clickBackToLogin();

    await loginPage.verifyLoginPage();
  });
});
