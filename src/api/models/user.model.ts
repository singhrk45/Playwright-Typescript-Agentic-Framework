import { z } from 'zod';

/**
 * ==========================================================
 * Request Models
 * ==========================================================
 */

export const AttributesSchema = z.object({
  uid: z.string().email(),
});

export type Attributes = z.infer<typeof AttributesSchema>;

export const CreateUserRequestSchema = z.object({
  userId: z.string().email(),
  mobile: z.string(),
  email: z.string().email(),
  attributes: AttributesSchema,
});

export type CreateUserRequest = z.infer<typeof CreateUserRequestSchema>;

/**
 * ==========================================================
 * Response Models
 * ==========================================================
 */

export const MetadataSchema = z.object({
  code: z.number(),
  status: z.string(),
  processingTimeMillis: z.number(),
  timestamp: z.number(),
  correlationId: z.string(),
  transactionStatus: z.string(),
  path: z.string(),
});

export type Metadata = z.infer<typeof MetadataSchema>;

export const UserBodySchema = z.object({
  userId: z.string().email(),
});

export type UserBody = z.infer<typeof UserBodySchema>;

export const CreateUserResponseSchema = z.object({
  transactionToken: z.string(),
  metadata: MetadataSchema,
  body: UserBodySchema,
});

export type CreateUserResponse = z.infer<typeof CreateUserResponseSchema>;
