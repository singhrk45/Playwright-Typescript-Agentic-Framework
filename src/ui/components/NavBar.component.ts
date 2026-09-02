import type { Page, Locator } from '@playwright/test';

/**
 * Reusable component object — for UI pieces that appear on multiple pages
 * (nav bars, modals, toasts). Composed into page objects rather than
 * duplicating the same locators across every page that shows them.
 */
export class NavBarComponent {
  readonly root: Locator;
  readonly searchButton: Locator;

  constructor(page: Page) {
    this.root = page.getByRole('navigation');
    this.searchButton = this.root.getByRole('button', { name: 'Search' });
  }

  async openSearch(): Promise<void> {
    await this.searchButton.click();
  }
}
