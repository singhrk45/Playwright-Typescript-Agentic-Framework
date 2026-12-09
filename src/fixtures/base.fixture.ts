import { test as base, expect, type APIRequestContext } from '@playwright/test';
import { config } from '@config/env';
import { UserApiClient } from '@api/clients/UserApiClient';
import { QueryMnpApiClient } from '@api/clients/QueryMnpApiClient';
import { DemoMemberApiClient } from '@api/clients/DemoMemberApiClient';
import { GeocodingApiClient } from '@api/clients/GeocodingApiClient';

/**
 * Shared fixtures for the automation framework.
 * Add new shared fixtures here as the framework grows.
 */
export interface Fixtures {
  apiContext: APIRequestContext;
  userApiClient: UserApiClient;
  queryMnpApiClient: QueryMnpApiClient;
  demoMemberApiClient: DemoMemberApiClient;
  geocodingApiClient: GeocodingApiClient;
}

export const test = base.extend<Fixtures>({
  /**
   * Dedicated API Request Context
   */
  apiContext: async ({ playwright }, use) => {
    const context = await playwright.request.newContext({
      baseURL: config.API_BASE_URL,
      timeout: config.API_REQUEST_TIMEOUT_MS,
    });

    await use(context);

    await context.dispose();
  },

  /**
   * API Client
   */
  userApiClient: async ({ apiContext }, use) => {
    await use(new UserApiClient(apiContext));
  },

  /**
   * Query MNP API Client
   */
  queryMnpApiClient: async ({ apiContext }, use) => {
    await use(new QueryMnpApiClient(apiContext));
  },

  demoMemberApiClient: async ({ apiContext }, use) => {
    await use(new DemoMemberApiClient(apiContext));
  },

  /**
   * Geocoding API Client (QECOE-8947 sample live contract)
   */
  geocodingApiClient: async ({ apiContext }, use) => {
    await use(new GeocodingApiClient(apiContext));
  },
});

export { expect };
