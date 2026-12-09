import { expect, test } from '@playwright/test';
import { redactQueryParams, redactSensitiveData, redactUrl } from '@utils/redact';

test.describe('Sensitive data redaction', () => {
  test('redacts credentials and personal data recursively while preserving diagnostics', () => {
    expect(
      redactSensitiveData({
        Authorization: 'Bearer token',
        request: {
          email: 'person@example.test',
          mobile: '+6591234567',
          operation: 'query',
        },
        attempts: [1, { password: 'secret' }],
      }),
    ).toEqual({
      Authorization: '<redacted>',
      request: {
        email: '<redacted>',
        mobile: '<redacted>',
        operation: 'query',
      },
      attempts: [1, { password: '<redacted>' }],
    });
  });

  test('redacts URL values and query parameters in logs and attachments', () => {
    expect(redactUrl('/members?email=person%40example.test&page=2')).toBe(
      '/members?email=%3Credacted%3E&page=%3Credacted%3E',
    );
    expect(redactUrl('https://api.example.test/members?token=secret')).toBe(
      'https://api.example.test/members?token=%3Credacted%3E',
    );
    expect(redactQueryParams({ email: 'person@example.test', page: 2 })).toEqual({
      email: '<redacted>',
      page: '<redacted>',
    });
  });
});
