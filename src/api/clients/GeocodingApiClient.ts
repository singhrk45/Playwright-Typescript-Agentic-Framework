import { BaseApiClient, type ApiResponseWithMetadata } from './BaseApiClient';
import { config } from '@config/env';

import {
  GeocodingSearchParams,
  GeocodingSearchParamsSchema,
  GeocodingSearchResponse,
  GeocodingSearchResponseSchema,
} from '@api/models/geocoding.model';

export type GeocodingSearchResult = ApiResponseWithMetadata<GeocodingSearchResponse>;

/**
 * Open-Meteo Geocoding API Client - sample live contract (QECOE-8947).
 * Public read-only service; no authentication required.
 */
export class GeocodingApiClient extends BaseApiClient {
  private readonly endpoint = `${config.GEOCODING_API_BASE_URL}/v1/search`;

  /**
   * Search for a place by name (GET /v1/search).
   */
  async search(params: GeocodingSearchParams): Promise<GeocodingSearchResult> {
    // Validate request query params before sending
    GeocodingSearchParamsSchema.parse(params);

    return this.getWithMetadata(this.endpoint, GeocodingSearchResponseSchema, { params });
  }
}
