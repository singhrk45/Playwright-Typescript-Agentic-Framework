import { randomUUID } from 'crypto';

import { BaseApiClient } from './BaseApiClient';
import { config } from '@config/env';

import {
  CreateUserRequest,
  CreateUserRequestSchema,
  CreateUserResponse,
  CreateUserResponseSchema,
} from '@api/models/user.model';

/**
 * User Service API Client
 */
export class UserApiClient extends BaseApiClient {
  /**
   * Create User
   */
  async createUser(payload: CreateUserRequest): Promise<CreateUserResponse> {
    // Validate request payload before sending
    CreateUserRequestSchema.parse(payload);

    return this.post('/api/sg/v1/idaas/user-service/user', payload, CreateUserResponseSchema, {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',

        'x-client-id': config.CLIENT_ID,
        'x-channel-id': config.CHANNEL_ID,
        'x-agent-id': config.AGENT_ID,
        'x-correlation-id': randomUUID(),
        'Api-key': config.API_KEY,
      },
    });
  }
}
