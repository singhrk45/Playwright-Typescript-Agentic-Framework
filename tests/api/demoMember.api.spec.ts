import { test, expect } from '@fixtures/base.fixture';
import {
  CreateMemberResponseSchema,
  ErrorResponseSchema,
  ValidationErrorSchema,
} from '@api/models/demoMember.model';

const jsonHeaders = (token?: string): Record<string, string> => {
  const headers: Record<string, string> = { 'Content-Type': 'application/json', Accept: 'application/json' };
  if (token) headers.Authorization = 'Bearer ' + token;
  return headers;
};

const mockBearerToken = 'demo-mock-token';
const requireBearerToken = (): string => mockBearerToken;

const uniqueEmail = (n: number): string => 'jamie.demo101.' + n + '@example.test';

async function parseValidation(response: import('@playwright/test').APIResponse) {
  expect(response.status()).toBe(400);
  const body = await response.json();
  const parsed = ValidationErrorSchema.safeParse(body);
  expect(parsed.success).toBe(true);
  if (!parsed.success) throw new Error('Unexpected 400 response: ' + JSON.stringify(body));
  return parsed.data;
}

async function parseError(response: import('@playwright/test').APIResponse) {
  const body = await response.json();
  const parsed = ErrorResponseSchema.safeParse(body);
  expect(parsed.success).toBe(true);
  if (!parsed.success) throw new Error('Unexpected error response: ' + JSON.stringify(body));
  return parsed.data;
}

async function expectSuccess(
  response: import('@playwright/test').APIResponse,
  expected: { fullName: string; email: string },
) {
  expect(response.status()).toBe(201);
  const parsed = CreateMemberResponseSchema.safeParse(await response.json());
  expect(parsed.success).toBe(true);
  if (!parsed.success) throw new Error('Unexpected 201 response: ' + JSON.stringify(parsed.error.format()));
  expect(parsed.data.fullName).toBe(expected.fullName);
  expect(parsed.data.email).toBe(expected.email);
}

test.describe('DEMO-101 POST /demo/v1/members', () => {
  test('DEMO-API-001 / TC-01 - Nominal enrollment and omitted defaults', async ({ demoMemberApiClient }) => {
    const body = { fullName: 'Jamie Example', email: uniqueEmail(1) };
    const response = await demoMemberApiClient.postMember(body, jsonHeaders(requireBearerToken()));
    await expectSuccess(response, body);
    const parsed = CreateMemberResponseSchema.parse(await response.json());
    expect(parsed.marketingOptIn).toBe(false);
    expect(parsed).not.toHaveProperty('phone');
  });

  test('DEMO-API-002 / TC-02 - One-character name and explicit opt-in', async ({ demoMemberApiClient }) => {
    const body = { fullName: 'A', email: uniqueEmail(2), marketingOptIn: true };
    const response = await demoMemberApiClient.postMember(body, jsonHeaders(requireBearerToken()));
    await expectSuccess(response, body);
    expect(CreateMemberResponseSchema.parse(await response.json()).marketingOptIn).toBe(true);
  });

  test('DEMO-API-003 / TC-03 - Valid E.164 phone is retained', async ({ demoMemberApiClient }) => {
    const body = { fullName: 'Jamie Example', email: uniqueEmail(3), phone: '+6591234567' };
    const response = await demoMemberApiClient.postMember(body, jsonHeaders(requireBearerToken()));
    await expectSuccess(response, body);
    expect(CreateMemberResponseSchema.parse(await response.json()).phone).toBe('+6591234567');
  });

  test('DEMO-API-004 / TC-04 - Missing bearer token', async ({ demoMemberApiClient }) => {
    const response = await demoMemberApiClient.postMember(
      { fullName: 'Jamie Example', email: uniqueEmail(4) },
      jsonHeaders(),
    );
    expect(response.status()).toBe(401);
    expect((await parseError(response)).code).toBe('AUTH_REQUIRED');
  });

  test('DEMO-API-005 / TC-05 - Invalid bearer token', async ({ demoMemberApiClient }) => {
    const response = await demoMemberApiClient.postMember(
      { fullName: 'Jamie Example', email: uniqueEmail(5) },
      jsonHeaders('invalid-demo-token-not-authorized'),
    );
    expect(response.status()).toBe(401);
    expect((await parseError(response)).code).toBe('INVALID_TOKEN');
  });

  test('DEMO-API-006 / TC-06 - Missing fullName', async ({ demoMemberApiClient }) => {
    const body = await parseValidation(
      await demoMemberApiClient.postMember({ email: uniqueEmail(6) }, jsonHeaders(requireBearerToken())),
    );
    expect(body.fields).toContainEqual({ field: 'fullName', code: 'REQUIRED' });
  });

  test('DEMO-API-007 / TC-07 - Empty fullName', async ({ demoMemberApiClient }) => {
    const body = await parseValidation(
      await demoMemberApiClient.postMember(
        { fullName: '', email: uniqueEmail(7) },
        jsonHeaders(requireBearerToken()),
      ),
    );
    expect(body.fields).toContainEqual({ field: 'fullName', code: 'INVALID_VALUE' });
  });

  test('DEMO-API-008 / TC-08 - Whitespace-only fullName', async ({ demoMemberApiClient }) => {
    const body = await parseValidation(
      await demoMemberApiClient.postMember(
        { fullName: '   ', email: uniqueEmail(8) },
        jsonHeaders(requireBearerToken()),
      ),
    );
    expect(body.fields).toContainEqual({ field: 'fullName', code: 'INVALID_VALUE' });
  });

  test('DEMO-API-009 / TC-09 - 80-character fullName boundary', async ({ demoMemberApiClient }) => {
    const fullName = 'A'.repeat(80);
    const body = { fullName, email: uniqueEmail(9) };
    const response = await demoMemberApiClient.postMember(body, jsonHeaders(requireBearerToken()));
    await expectSuccess(response, body);
  });

  test('DEMO-API-010 / TC-10 - 81-character fullName rejected', async ({ demoMemberApiClient }) => {
    const body = await parseValidation(
      await demoMemberApiClient.postMember(
        { fullName: 'A'.repeat(81), email: uniqueEmail(10) },
        jsonHeaders(requireBearerToken()),
      ),
    );
    expect(body.fields).toContainEqual({ field: 'fullName', code: 'TOO_LONG' });
  });

  test('DEMO-API-011 / TC-11 - Missing email', async ({ demoMemberApiClient }) => {
    const body = await parseValidation(
      await demoMemberApiClient.postMember({ fullName: 'Jamie Example' }, jsonHeaders(requireBearerToken())),
    );
    expect(body.fields).toContainEqual({ field: 'email', code: 'REQUIRED' });
  });

  test('DEMO-API-012 / TC-12 - Malformed email', async ({ demoMemberApiClient }) => {
    const body = await parseValidation(
      await demoMemberApiClient.postMember(
        { fullName: 'Jamie Example', email: 'not-an-email' },
        jsonHeaders(requireBearerToken()),
      ),
    );
    expect(body.fields).toContainEqual({ field: 'email', code: 'INVALID_FORMAT' });
  });

  test('DEMO-API-013 / TC-13 - Email longer than 254 characters', async ({ demoMemberApiClient }) => {
    const email = 'a'.repeat(242) + '@example.test';
    expect(email.length).toBe(255);
    const body = await parseValidation(
      await demoMemberApiClient.postMember(
        { fullName: 'Jamie Example', email },
        jsonHeaders(requireBearerToken()),
      ),
    );
    expect(body.fields).toContainEqual({ field: 'email', code: 'TOO_LONG' });
  });

  test('DEMO-API-014 / TC-14 - Malformed optional phone', async ({ demoMemberApiClient }) => {
    const body = await parseValidation(
      await demoMemberApiClient.postMember(
        { fullName: 'Jamie Example', email: uniqueEmail(14), phone: '12345' },
        jsonHeaders(requireBearerToken()),
      ),
    );
    expect(body.fields).toContainEqual({ field: 'phone', code: 'INVALID_FORMAT' });
  });

  test('DEMO-API-016 / TC-16 - Unsupported request media type', async ({ demoMemberApiClient }) => {
    const body = JSON.stringify({ fullName: 'Jamie Example', email: uniqueEmail(16) });
    const headers = {
      'Content-Type': 'text/plain',
      Accept: 'application/json',
      Authorization: 'Bearer ' + requireBearerToken(),
    };
    const response = await demoMemberApiClient.postMember(body, headers);
    expect(response.status()).toBe(415);
    expect((await parseError(response)).code).toBe('UNSUPPORTED_MEDIA_TYPE');
  });

  test('DEMO-API-017 / TC-17 - Unknown request property', async ({ demoMemberApiClient }) => {
    const body = await parseValidation(
      await demoMemberApiClient.postMember(
        { fullName: 'Jamie Example', email: uniqueEmail(17), unexpectedField: 'test' },
        jsonHeaders(requireBearerToken()),
      ),
    );
    expect(body.fields).toContainEqual({ field: 'unexpectedField', code: 'UNKNOWN_FIELD' });
  });
});
