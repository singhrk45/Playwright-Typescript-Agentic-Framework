import { rm } from 'node:fs/promises';
import path from 'node:path';
import type { FullConfig } from '@playwright/test';

export default async function clearAllureResults(config: FullConfig): Promise<void> {
  if (!config.configFile) {
    throw new Error('Cannot clear Allure results without a Playwright configuration file.');
  }

  await rm(path.join(path.dirname(config.configFile), 'allure-results'), {
    recursive: true,
    force: true,
  });
}
