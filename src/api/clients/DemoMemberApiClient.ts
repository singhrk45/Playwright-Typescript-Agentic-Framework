import type { APIRequestContext, APIResponse } from '@playwright/test';
import { config } from '@config/env';

export class DemoMemberApiClient {
  constructor(private readonly request: APIRequestContext) {}

  async postMember(body: unknown, headers: Record<string, string>): Promise<APIResponse> {
    return this.request.post(`${config.DEMO_API_BASE_URL}/demo/v1/members`, { data: body, headers });
  }
}
