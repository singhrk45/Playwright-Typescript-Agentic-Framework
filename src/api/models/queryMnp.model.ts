import { z } from 'zod';

/**
 * ==========================================================
 * Request Models
 * ==========================================================
 */

export const QueryMnpRequestSchema = z.object({
  interactionId: z.string().min(1),
  callerIdentity: z.string().min(1),
  operation: z.string().min(1),
  serviceIdentifier: z.string().min(1),
});

export type QueryMnpRequest = z.infer<typeof QueryMnpRequestSchema>;

/**
 * ==========================================================
 * Response Models
 * ==========================================================
 */

export const QueryMnpResponseSchema = z.object({
  operator: z.string(),
  lineType: z.string(),
});

export type QueryMnpResponse = z.infer<typeof QueryMnpResponseSchema>;
