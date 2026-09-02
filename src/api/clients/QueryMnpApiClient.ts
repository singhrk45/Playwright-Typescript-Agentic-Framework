import { BaseApiClient } from './BaseApiClient';
import { config } from '@config/env';

import {
  QueryMnpRequest,
  QueryMnpRequestSchema,
  QueryMnpResponse,
  QueryMnpResponseSchema,
} from '@api/models/queryMnp.model';

/**
 * Query MNP Service API Client
 */
export class QueryMnpApiClient extends BaseApiClient {
  private readonly endpoint = `${config.MNP_API_BASE_URL}/api/sg/v1/cscaoi-cnpms-as/QueryMNP/QueryMNPService`;

  /**
   * Query MNP details (operator, line type) for a service identifier.
   */
  async queryMnp(payload: QueryMnpRequest): Promise<QueryMnpResponse> {
    // Validate request payload before sending
    QueryMnpRequestSchema.parse(payload);

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      'api-key': config.MNP_API_KEY,
    };

    if (config.MNP_COOKIE) {
      headers.Cookie = config.MNP_COOKIE;
    }

    return this.post(this.endpoint, payload, QueryMnpResponseSchema, { headers });
  }
}
