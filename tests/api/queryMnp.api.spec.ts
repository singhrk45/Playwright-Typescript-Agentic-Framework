import { test, expect } from '@fixtures/base.fixture';
import { QueryMnpBuilder } from '@data/builders/QueryMnpBuilder';

test.describe('Query MNP Service API', () => {
  test('Should return operator and lineType for a valid service identifier', async ({
    queryMnpApiClient,
  }) => {
    // Payload that will be sent:
    //
    // {
    //   "interactionId": "12345679876",
    //   "callerIdentity": "test",
    //   "operation": "All",
    //   "serviceIdentifier": "96767571"
    // }

    const payload = new QueryMnpBuilder().build();

    const response = await queryMnpApiClient.queryMnp(payload);

    // ===========================
    // Field Presence Validation
    // ===========================

    expect(response).toHaveProperty('operator');
    expect(response).toHaveProperty('lineType');

    // ===========================
    // Value Validation
    // ===========================

    expect(response.operator).toBeTruthy();
    expect(response.lineType).toBeTruthy();
  });
});
