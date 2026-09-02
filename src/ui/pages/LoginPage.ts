import { expect, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class LoginPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  // ============================================================
  // Login Page
  // ============================================================

  private readonly username = this.page.locator(
    'input[name="username"][data-testid="inputField"][type="text"]',
  );

  private readonly password = this.page.locator(
    'input[name="password"][data-testid="inputField"][type="password"]',
  );

  private readonly loginButton = this.page.locator('button[type="submit"]');

  private readonly forgotPasswordLink = this.page.getByText('Have trouble logging in?');

  // ============================================================
  // Forgot Password
  // ============================================================

  private readonly forgotEmail = this.page.locator('input[data-testid="inputField"]').last();

  private readonly getOtpButton = this.page.getByRole('button', { name: 'Get OTP' });

  // ============================================================
  // OTP
  // ============================================================

  private readonly otpInputs = this.page.locator('.dls-otp-input--inputStyle');

  // ============================================================
  // Reset Password
  // ============================================================

  private readonly newPassword = this.page.locator('[data-testid="inputField"]').nth(0);

  private readonly confirmPassword = this.page.locator('[data-testid="inputField"]').nth(1);

  private readonly confirmButton = this.page.getByRole('button', { name: 'Confirm' });

  // ============================================================
  // Password Reset Success
  // ============================================================

  private readonly passwordResetSuccessfulHeading = this.page.getByRole('heading', {
    name: /Password reset successful/i,
  });

  private readonly backToLoginButton = this.page.getByRole('button', {
    name: /Back to login/i,
  });

  // ============================================================
  // Access Denied
  // ============================================================

  private readonly accessDeniedHeading = this.page.getByRole('heading', {
    name: /Access Denied/i,
  });

  private readonly goToLoginButton = this.page.getByRole('button', {
    name: /Go to Login/i,
  });

  // ============================================================
  // Navigation
  // ============================================================

  async open(): Promise<void> {
    await this.navigate(
      'https://onepass.uat3.test.aws.singtel.com/sso/mfa?flowId=b580c6d0-d4dd-46fc-9bb8-4095741e8c0b',
    );
  }

  // ============================================================
  // Login
  // ============================================================

  async login(username: string, password: string): Promise<void> {
    await this.waitForVisible(this.username);
    await this.waitForVisible(this.password);

    await this.username.clear();
    await this.username.fill(username);

    await expect(this.username).toHaveValue(username);

    await this.password.clear();
    await this.password.pressSequentially(password);

    await expect(this.password).toHaveValue(password);

    await this.click(this.loginButton);
  }

  // ============================================================
  // Login OTP
  // ============================================================

  async enterLoginOtp(otp: string): Promise<void> {
    await this.waitForVisible(this.otpInputs.first());

    const digits = otp.split('');

    for (let i = 0; i < digits.length; i++) {
      await this.otpInputs.nth(i).fill(digits[i]);
    }

    // Wait until Access Denied page is displayed
    await expect(this.accessDeniedHeading).toBeVisible({
      timeout: 60000,
    });
  }

  // ============================================================
  // Forgot Password OTP (DO NOT CHANGE)
  // ============================================================

  async enterOtp(otp: string): Promise<void> {
    await this.waitForVisible(this.otpInputs.first());

    const digits = otp.split('');

    for (let i = 0; i < digits.length; i++) {
      await this.otpInputs.nth(i).fill(digits[i]);
    }

    await expect(this.confirmButton).toBeVisible({
      timeout: 15000,
    });
  }

  // ============================================================
  // Reset Password
  // ============================================================

  async resetPassword(password: string): Promise<void> {
    await expect(this.confirmButton).toBeVisible({
      timeout: 15000,
    });

    await this.newPassword.clear();
    await this.newPassword.fill(password);

    await this.confirmPassword.clear();
    await this.confirmPassword.fill(password);

    await this.click(this.confirmButton);
  }

  // ============================================================
  // Password Reset Success
  // ============================================================

  async verifyPasswordResetSuccessful(): Promise<void> {
    await expect(this.passwordResetSuccessfulHeading).toBeVisible();
  }

  async clickBackToLogin(): Promise<void> {
    await this.click(this.backToLoginButton);
  }

  // ============================================================
  // Access Denied
  // ============================================================

  async verifyAccessDenied(): Promise<void> {
    await this.page.waitForURL('**/wfm/web/unauthorized', {
      timeout: 30000,
      waitUntil: 'load',
    });

    await expect(this.accessDeniedHeading).toBeVisible({
      timeout: 30000,
    });
  }

  async clickGoToLogin(): Promise<void> {
    // Wait until the button appears.
    await this.goToLoginButton.waitFor({
      state: 'visible',
      timeout: 60000,
    });

    await this.goToLoginButton.click();

    // Wait until Login page comes back.
    await this.username.waitFor({
      state: 'visible',
      timeout: 60000,
    });
  }
  // ============================================================
  // Login Page
  // ============================================================

  async verifyLoginPage(): Promise<void> {
    await this.waitForVisible(this.username);
    await this.waitForVisible(this.password);
    await this.waitForVisible(this.loginButton);
  }

  // ============================================================
  // Forgot Password
  // ============================================================

  async clickHaveTroubleLoggingIn(): Promise<void> {
    await this.click(this.forgotPasswordLink);
  }

  async enterForgotPasswordEmail(email: string): Promise<void> {
    await this.waitForVisible(this.forgotEmail);

    await this.forgotEmail.clear();
    await this.forgotEmail.fill(email);

    await expect(this.forgotEmail).toHaveValue(email);
  }

  async clickGetOtp(): Promise<void> {
    await this.click(this.getOtpButton);
  }
}
