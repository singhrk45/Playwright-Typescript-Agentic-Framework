import { config } from '@config/env';
import { logger } from './logger';

export interface RetryOptions {
  attempts?: number;
  delayMs?: number;
}

/**
 * Generic retry wrapper for flaky-by-nature operations (eventual-consistency
 * APIs, async notification delivery, etc). Prefer Playwright's built-in
 * auto-waiting/expect.poll for UI/assertions — this is for arbitrary
 * async operations that aren't a Locator or an expect().
 */
export async function retry<T>(fn: () => Promise<T>, options: RetryOptions = {}): Promise<T> {
  const attempts = options.attempts ?? config.DEFAULT_RETRY_COUNT + 1;
  const delayMs = options.delayMs ?? 500;

  let lastError: unknown;
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      logger.warn(`Attempt ${attempt}/${attempts} failed: ${(error as Error).message}`);
      if (attempt < attempts) {
        await new Promise((resolve) => setTimeout(resolve, delayMs));
      }
    }
  }
  throw lastError;
}
