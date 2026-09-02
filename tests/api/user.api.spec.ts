import { test, expect } from '@fixtures/base.fixture';
import { UserBuilder } from '@data/builders/UserBuilder';

test.describe('User Service API', () => {
  test('Should create a user successfully', async ({ userApiClient }) => {
    // Payload that will be sent:
    //
    // {
    //   "userId": "test<timestamp>@yopmail.com",
    //   "mobile": "65-98988909",
    //   "email": "test145377@yopmail.com",
    //   "attributes": {
    //     "uid": "test145377@yopmail.com"
    //   }
    // }

    const payload = new UserBuilder().build();

    const response = await userApiClient.createUser(payload);

    // ===========================
    // Metadata Validation
    // ===========================

    expect(response.metadata.code).toBe(200);
    expect(response.metadata.status).toBe('OK');
    expect(response.metadata.transactionStatus).toBe('COMPLETED');
    expect(response.metadata.path).toBe('/user-service/api/sg/v1/user');

    expect(response.metadata.processingTimeMillis).toBeGreaterThan(0);
    expect(response.metadata.timestamp).toBeGreaterThan(0);
    expect(response.metadata.correlationId).toBeTruthy();

    // ===========================
    // Response Validation
    // ===========================

    expect(response.transactionToken).toBeTruthy();

    expect(response.body.userId).toBe(payload.email);
    expect(response.body.userId).toBe(payload.attributes.uid);
  });
});
