import { z } from 'zod';

/**
 * ==========================================================
 * Request Models
 * ==========================================================
 *
 * Narrow sample contract (docs/sample-live-geocoding/openapi.yaml): only the
 * four documented QECOE-8947 scenario inputs, not the full Open-Meteo
 * geocoding API.
 */

export const GeocodingSearchParamsSchema = z.object({
  name: z.enum(['Singapore', 'S', 'zzzxxyyzzzyyxw']),
  count: z.union([z.literal(1), z.literal(2)]),
  language: z.literal('en'),
  format: z.literal('json'),
});

export type GeocodingSearchParams = z.infer<typeof GeocodingSearchParamsSchema>;

/**
 * ==========================================================
 * Response Models
 * ==========================================================
 */

export const GeocodingPlaceSchema = z
  .object({
    name: z.string().min(1),
    latitude: z.number().min(-90).max(90),
    longitude: z.number().min(-180).max(180),
    country_code: z.string().optional(),
  })
  .passthrough();

export type GeocodingPlace = z.infer<typeof GeocodingPlaceSchema>;

export const GeocodingSearchResponseSchema = z
  .object({
    // Empty results may be represented by an absent `results` property or an
    // empty array (see acceptance-criteria.md AC-3 and AC-4).
    results: z.array(GeocodingPlaceSchema).optional(),
  })
  .passthrough();

export type GeocodingSearchResponse = z.infer<typeof GeocodingSearchResponseSchema>;
