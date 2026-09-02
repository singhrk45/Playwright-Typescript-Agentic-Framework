import { expect, type Locator, type Page } from '@playwright/test';

export abstract class BasePage {
  protected constructor(protected readonly page: Page) {}

  // ============================================================
  // Navigation
  // ============================================================

  async navigate(url: string): Promise<void> {
    await this.page.goto(url, {
      waitUntil: 'domcontentloaded',
    });

    await this.page.waitForLoadState('domcontentloaded');
  }

  // ============================================================
  // Wait Helpers
  // ============================================================

  async waitForVisible(locator: Locator): Promise<void> {
    await locator.waitFor({
      state: 'visible',
      timeout: 15000,
    });

    await expect(locator).toBeVisible();
  }

  async waitForHidden(locator: Locator): Promise<void> {
    await locator.waitFor({
      state: 'hidden',
      timeout: 15000,
    });
  }

  async waitForEnabled(locator: Locator): Promise<void> {
    await locator.waitFor({
      state: 'visible',
      timeout: 15000,
    });

    await expect(locator).toBeEnabled();
  }

  // ============================================================
  // Actions
  // ============================================================

  async click(locator: Locator): Promise<void> {
    await this.waitForVisible(locator);

    await locator.scrollIntoViewIfNeeded();

    await locator.click();
  }

  async fill(locator: Locator, value: string): Promise<void> {
    await this.waitForVisible(locator);

    await locator.scrollIntoViewIfNeeded();

    await locator.clear();
    await locator.fill(value);
  }

  async clearAndFill(locator: Locator, value: string): Promise<void> {
    await this.waitForVisible(locator);

    await locator.scrollIntoViewIfNeeded();

    await locator.clear();

    await locator.fill(value);
  }

  async getText(locator: Locator): Promise<string> {
    await this.waitForVisible(locator);

    return (await locator.textContent())?.trim() ?? '';
  }

  // ============================================================
  // Page
  // ============================================================

  async waitForPageLoad(): Promise<void> {
    await this.page.waitForLoadState('domcontentloaded');
  }

  async wait(seconds: number): Promise<void> {
    await this.page.waitForTimeout(seconds * 1000);
  }

  async takeScreenshot(name: string): Promise<void> {
    await this.page.screenshot({
      path: `test-results/screenshots/${name}.png`,
      fullPage: true,
    });
  }
}
