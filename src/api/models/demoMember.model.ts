import { z } from 'zod';

export const CreateMemberRequestSchema = z
  .object({
    fullName: z.string(),
    email: z.string(),
    phone: z.string().optional(),
    marketingOptIn: z.boolean().optional(),
  })
  .strict();

export type CreateMemberRequest = z.infer<typeof CreateMemberRequestSchema>;

export const CreateMemberResponseSchema = z
  .object({
    memberId: z.string().uuid(),
    fullName: z.string(),
    email: z.string(),
    phone: z.string().optional(),
    marketingOptIn: z.boolean(),
    createdAt: z.string().datetime({ offset: false }),
  })
  .strict();

export type CreateMemberResponse = z.infer<typeof CreateMemberResponseSchema>;

export const FieldErrorSchema = z
  .object({
    field: z.string(),
    code: z.enum(['REQUIRED', 'INVALID_VALUE', 'TOO_LONG', 'INVALID_FORMAT', 'UNKNOWN_FIELD']),
  })
  .strict();

export const ValidationErrorSchema = z
  .object({
    code: z.literal('INVALID_REQUEST'),
    message: z.string(),
    fields: z.array(FieldErrorSchema).min(1),
  })
  .strict();

export type ValidationError = z.infer<typeof ValidationErrorSchema>;

export const ErrorResponseSchema = z
  .object({
    code: z.enum([
      'AUTH_REQUIRED',
      'INVALID_TOKEN',
      'EMAIL_ALREADY_REGISTERED',
      'UNSUPPORTED_MEDIA_TYPE',
      'INTERNAL_ERROR',
    ]),
    message: z.string(),
  })
  .strict();

export type ErrorResponse = z.infer<typeof ErrorResponseSchema>;
