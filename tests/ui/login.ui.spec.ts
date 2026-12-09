import { test } from '@playwright/test';
import { LoginPage } from '../../src/ui/pages/LoginPage';
import { LoginTestData } from '../../src/ui/testdata/LoginTestData';

test.describe('Login UI', () => {
  test('Verify login rejects an unauthorized MFA attempt', async ({ page }) => {
    // Increase timeout only for this test
    test.setTimeout(90_000);

    const loginPage = new LoginPage(page);

    await loginPage.open();

    await loginPage.verifyLoginPage();

    await loginPage.login(LoginTestData.username, LoginTestData.password);

    // This method enters OTP and verifies the Access Denied page
    await loginPage.enterLoginOtp(LoginTestData.otp);
  });
});
