import { test, expect } from '@fixtures/base.fixture';
import { GeocodingSearchBuilder } from '@data/builders/GeocodingSearchBuilder';

// QECOE-8947 - GET https://geocoding-api.open-meteo.com/v1/search (sample live contract)
// Source: docs/sample-live-geocoding/acceptance-criteria.md (AC-1..AC-4),
// docs/sample-live-geocoding/openapi.yaml, test cases/QECOE-8947.xlsx (TC-01..TC-04).
// No authentication is required; this is a real external service - execute
// only with explicit live-run authorization for this target.
test.describe('QECOE-8947 GET /v1/search - Live place lookup (Open-Meteo geocoding sample)', () => {
  test('QECOE-8947-TC-01 - Find known place Singapore returns exactly one result with expected fields', async ({
    geocodingApiClient,
  }) => {
    // Query parameters sent: name=Singapore, count=1, language=en, format=json
    const params = new GeocodingSearchBuilder().withName('Singapore').withCount(1).build();

    const { status, contentType, body } = await geocodingApiClient.search(params);

    // ===========================
    // HTTP Response Validation
    // ===========================
    expect(status).toBe(200);
    expect(contentType).toContain('application/json');

    // ===========================
    // Result Count Validation
    // ===========================
    expect(body.results).toHaveLength(1);

    // ===========================
    // Field Validation
    // ===========================
    const [place] = body.results ?? [];
    expect(place?.name).toBe('Singapore');
    expect(place?.country_code).toBe('SG');
    expect(place?.latitude).toBeGreaterThanOrEqual(-90);
    expect(place?.latitude).toBeLessThanOrEqual(90);
    expect(place?.longitude).toBeGreaterThanOrEqual(-180);
    expect(place?.longitude).toBeLessThanOrEqual(180);
  });

  test('QECOE-8947-TC-02 - Limiting results with count=2 returns one or two valid Singapore results', async ({
    geocodingApiClient,
  }) => {
    // Query parameters sent: name=Singapore, count=2, language=en, format=json
    const params = new GeocodingSearchBuilder().withName('Singapore').withCount(2).build();

    const { status, contentType, body } = await geocodingApiClient.search(params);

    expect(status).toBe(200);
    expect(contentType).toContain('application/json');

    const results = body.results ?? [];

    // ===========================
    // Result Count Validation
    // ===========================
    expect(results.length).toBeGreaterThanOrEqual(1);
    expect(results.length).toBeLessThanOrEqual(2);

    // ===========================
    // Field Validation (every returned item; no fixed order/count asserted)
    // ===========================
    for (const place of results) {
      expect(place.name).toBeTruthy();
      expect(place.latitude).toBeGreaterThanOrEqual(-90);
      expect(place.latitude).toBeLessThanOrEqual(90);
      expect(place.longitude).toBeGreaterThanOrEqual(-180);
      expect(place.longitude).toBeLessThanOrEqual(180);
    }
  });

  test('QECOE-8947-TC-03 - One-character search term produces no place results', async ({
    geocodingApiClient,
  }) => {
    // Query parameters sent: name=S, count=1, language=en, format=json
    const params = new GeocodingSearchBuilder().withName('S').withCount(1).build();

    const { status, contentType, body } = await geocodingApiClient.search(params);

    expect(status).toBe(200);
    expect(contentType).toContain('application/json');

    // `results` is either absent or an empty array - both represent "no place results".
    expect(body.results ?? []).toHaveLength(0);
  });

  test('QECOE-8947-TC-04 - Search term with no matching place produces no place results', async ({
    geocodingApiClient,
  }) => {
    // Query parameters sent: name=zzzxxyyzzzyyxw, count=1, language=en, format=json
    const params = new GeocodingSearchBuilder().withName('zzzxxyyzzzyyxw').withCount(1).build();

    const { status, contentType, body } = await geocodingApiClient.search(params);

    expect(status).toBe(200);
    expect(contentType).toContain('application/json');

    // `results` is either absent or an empty array - both represent "no place results".
    expect(body.results ?? []).toHaveLength(0);
  });
});
