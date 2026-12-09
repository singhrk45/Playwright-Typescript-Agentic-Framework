import type { GeocodingSearchParams } from '@api/models/geocoding.model';

/**
 * Builds query parameters for GET /v1/search (QECOE-8947 sample live
 * geocoding contract). Defaults to the AC-1 scenario
 * (name=Singapore, count=1, language=en, format=json).
 */
export class GeocodingSearchBuilder {
  private readonly params: GeocodingSearchParams;

  constructor() {
    this.params = {
      name: 'Singapore',
      count: 1,
      language: 'en',
      format: 'json',
    };
  }

  withName(name: GeocodingSearchParams['name']): GeocodingSearchBuilder {
    this.params.name = name;
    return this;
  }

  withCount(count: GeocodingSearchParams['count']): GeocodingSearchBuilder {
    this.params.count = count;
    return this;
  }

  build(): GeocodingSearchParams {
    return structuredClone(this.params);
  }
}
